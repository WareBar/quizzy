# Quiz Platform: Database Schema

## Overview

The schema separates **content** (what a quiz is) from **play** (one run of that quiz):

- **Content:** `categories`, `questions`, `choices`, `quizzes`, `quiz_questions`
- **Play:** `quiz_sessions`, `quiz_participants`, `user_answers`
- **Identity:** `users`

### Why `quizzes` and `quiz_sessions` are separate

A **quiz** is the reusable content: a title, a category, and an ordered list of questions. A **quiz session** is one play-through of that content: its mode (solo or live), join code, status, timer, who joined, and when it ran. Think of a recipe versus a dinner service.

Keeping them apart gives us:

- **Reruns without copying.** A host creates a quiz once and runs it for Class A on Monday and Class B on Friday. That's one `quizzes` row and two `quiz_sessions` rows, with no cloning of questions.
- **Independent results.** Each session has its own participants, answers, and leaderboard. Session 1's scores never mix with Session 2's.
- **Mode belongs to the play, not the content.** The same quiz can be played solo today and live tomorrow, so `mode` (`SOLO` / `LIVE`) lives on `quiz_sessions`. A solo play is simply a session with `mode = SOLO` and one participant.
- **Clean state.** Quiz fields describe the quiz and never change per run. Session fields (`status`, `current_question_index`, `question_started_at`, `started_at`, `ended_at`) change constantly during a game. Mixing them in one table would make a quiz row both permanent content and temporary game state.
- **Cross-run analytics.** Questions like "how did this quiz perform across all its runs?" become a simple join on `quiz_id`.

The host of a session is always `quizzes.host_id`, so there is no duplicate host column on the session.

### Why answers belong to `quiz_participants`, not `users`

A `quiz_participants` row means "this user in this session". It is unique per session and user, so Maria in Session 1 and Maria in Session 2 are different rows. Attaching answers to the participant means:

- The same user can answer the same question again in a replay or another session.
- Per-session leaderboards and the top-3 bonus can be computed by grouping on the session.
- Deleting a session cascades cleanly through its participants to their answers.

Attaching answers directly to `users` with `UNIQUE (user_id, question_id)` would allow only one answer per question, ever, and would lose track of which session it belonged to.

## Entity Relationship Diagram

```mermaid
---
config:
  layout: elk
---
erDiagram
    direction LR

    users ||--o{ quizzes : hosts
    users ||--o{ quiz_participants : joins

    quizzes ||--o{ quiz_sessions : "played as"
    quizzes ||--o{ quiz_questions : includes
    quiz_sessions ||--o{ quiz_participants : has
    quiz_participants ||--o{ user_answers : submits

    categories |o--o{ quizzes : groups
    categories ||--o{ questions : contains
    questions ||--o{ quiz_questions : "used in"
    questions ||--o{ choices : has
    questions ||--o{ user_answers : "answered in"
    choices ||--o{ user_answers : "picked in"

    users {
        uuid id PK
        varchar first_name
        varchar last_name
        varchar username UK
        varchar email UK
        varchar password
        timestamptz created_at
        timestamptz updated_at
    }
    categories {
        uuid id PK
        varchar name UK
    }
    questions {
        uuid id PK
        uuid category_id FK
        text question_text
        int points
        timestamptz created_at
        timestamptz updated_at
    }
    choices {
        uuid id PK
        uuid question_id FK
        text choice_text
        boolean is_correct
        text explanation
    }
    quizzes {
        uuid id PK
        uuid host_id FK
        uuid category_id FK
        varchar title
        QuizSource source
        timestamptz created_at
    }
    quiz_questions {
        uuid quiz_id PK, FK
        uuid question_id PK, FK
        int position
    }
    quiz_sessions {
        uuid id PK
        uuid quiz_id FK
        QuizMode mode
        varchar join_code UK
        SessionStatus status
        int seconds_per_question
        int current_question_index
        timestamptz question_started_at
        timestamptz created_at
        timestamptz started_at
        timestamptz ended_at
    }
    quiz_participants {
        uuid id PK
        uuid session_id FK
        uuid user_id FK
        varchar nickname
        timestamptz joined_at
    }
    user_answers {
        uuid id PK
        uuid participant_id FK
        uuid question_id FK
        uuid choice_id FK
        boolean is_correct
        int response_time_ms
        int total_points
        timestamptz answered_at
    }
```

## Enums

| Enum | Values | Used by |
|------|--------|---------|
| `QuizSource` | `MANUAL`, `AI` | `quizzes.source` (default `MANUAL`) |
| `SessionStatus` | `LOBBY`, `ACTIVE`, `FINISHED` | `quiz_sessions.status` (default `LOBBY`) |
| `QuizMode` | `SOLO`, `LIVE` | `quiz_sessions.mode` (default `SOLO`) |

## Constraints

| Table | Constraint | Purpose |
|-------|-----------|---------|
| `user_answers` | `UNIQUE (participant_id, question_id)` | Within one session, a player answers each question once |
| `quiz_questions` | `PRIMARY KEY (quiz_id, question_id)` | A question appears once per quiz |
| `quiz_questions` | `UNIQUE (quiz_id, position)` | Fixed question order within a quiz |
| `quiz_participants` | `UNIQUE (session_id, user_id)` | A user joins a session once |
| `quiz_sessions` | `UNIQUE (join_code)` | Short invite code, e.g. `K7P2QX`; `NULL` for solo sessions |
| `users` | `UNIQUE (username)`, `UNIQUE (email)` | No duplicate accounts |
| `categories` | `UNIQUE (name)` | No duplicate categories |

## Delete Behavior

| Relation | Rule |
|----------|------|
| `quiz_questions.quiz_id` → `quizzes` | `ON DELETE CASCADE` |
| `quiz_participants.session_id` → `quiz_sessions` | `ON DELETE CASCADE` |
| `choices.question_id` → `questions` | `ON DELETE CASCADE` |
| `user_answers.participant_id` → `quiz_participants` | `ON DELETE CASCADE` |

All other foreign keys use the default (restrict), so a quiz, question, or user can't be deleted while other rows still depend on it.

## Indexes

Postgres doesn't index foreign keys automatically, so these are added explicitly: `quizzes(host_id)`, `quizzes(category_id)`, `quiz_questions(question_id)`, `quiz_sessions(quiz_id)`, `quiz_participants(user_id)`, `questions(category_id)`, `choices(question_id)`, `user_answers(question_id)`, `user_answers(choice_id)`.

## Scoring

`user_answers.total_points` is the base `questions.points` plus any top-3 speed bonus, and is `0` for a wrong answer (the default is `0` so a forgotten value never awards points). `is_correct` and `response_time_ms` are stored so the leaderboard and bonus can be computed without re-deriving them.

## Live Game State

For `LIVE` sessions, `current_question_index` and `question_started_at` let the server know which question is active and enforce the timer (`question_started_at + seconds_per_question`). Both are `NULL` for sessions that haven't started.

## Notes

- The diagram uses the ELK layout (`layout: elk` in the header) so lines are straight with right-angle corners instead of curves. It renders in mermaid.live, Mermaid CLI 11+, and tools with the ELK plugin. If your viewer ignores it, the lines fall back to curves; the header and `direction LR` line are safe to keep.
- **Not enforced by the schema (handle in application code):**
  - The submitted `choice_id` must belong to the `question_id` being answered.
  - Answers must arrive before `question_started_at + seconds_per_question`.
  - Passwords must be hashed and emails lowercased before saving.
  - `LIVE` sessions need a generated unique `join_code`.
- Participants must currently be registered users. To support guests joining with only a code and nickname, make `quiz_participants.user_id` nullable.
- Questions are shared through `quiz_questions`, so editing a question changes every quiz that uses it. If that becomes a problem, copy questions per quiz instead.