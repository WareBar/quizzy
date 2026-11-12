# Quizzy

**Small questions. Bright minds. Good company.**

Quizzy is a quiz platform where you can pick a topic and play at your own pace, or bring everyone together for a live quiz night. Hosts can build quizzes by hand or generate questions with AI, then review and edit everything before the quiz is created.

> **Status:** MVP in active development. Quizzy is a Turborepo monorepo with a Fastify API (`apps/server`), a React web app (`apps/client`), and shared Zod schemas (`packages/shared`).

---

## Table of contents

- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [AI quiz generation](#ai-quiz-generation)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Features

### Play your way

- **Solo play:** pick a topic from the dashboard and play at your own pace.
- **Live quizzes:** a host starts a session, shares a short join code or link, and everyone plays together in real time.
- **A world of topics:** questions are organized by category (science, history, art, music, geography, and more).

### Learn as you play

- **Explanations:** the correct choice can carry an explanation, so each answer is a small "aha" moment.
- **Points and bonuses:** correct answers earn the question's points, with a speed bonus for the top 3 fastest players.
- **Leaderboards:** each session has its own leaderboard, and the app is built toward a weekly global board.

### Host tools

- **Manual quiz creation:** write your own questions and choices, set their order, and build a quiz in the dashboard.
- **AI quiz generation:** describe a topic and the host gets a set of generated questions. The output is **fully editable before the quiz is created**: reword questions, change or remove choices, fix the correct answer, edit explanations, add or delete questions, and only then save. Nothing generated goes live until the host approves it.
- **Reusable quizzes:** run the same quiz as many times as you like. Every run is its own session with its own participants and results.
- **Configurable timer:** set the seconds per question for each session.

---

## How it works

Quizzy separates **content** from **play**:

| Concept | What it is |
|---------|-----------|
| **Quiz** | The reusable content: title, category, and an ordered list of questions. Source is `MANUAL` or `AI`. |
| **Quiz session** | One play-through of a quiz: mode (`SOLO` or `LIVE`), join code, status, timer, participants, and results. |
| **Participant** | A user inside one session. Answers belong to the participant, so replays and repeat sessions never collide. |

A solo play is simply a session with one participant. A live game moves through `LOBBY` → `ACTIVE` → `FINISHED`.

The data model lives in [`apps/server/prisma/schema.prisma`](./apps/server/prisma/schema.prisma). For a visual overview, see [`apps/server/db.dbdiagram`](./apps/server/db.dbdiagram) and [`apps/server/db.dbml`](./apps/server/db.dbml).

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Turborepo + pnpm workspaces |
| Language | TypeScript |
| Backend | Fastify 5 |
| Validation | Zod (shared schemas via `@quizzy/shared`) |
| Database | PostgreSQL |
| ORM | Prisma 7 (with the `pg` driver adapter) |
| Authentication | JWT (`@fastify/jwt`) + bcryptjs |
| Frontend | React 19 + Vite |
| Routing | React Router 7 |
| Data fetching | TanStack Query |
| Styling / UI | Tailwind CSS v4 + shadcn/ui (Base UI) |
| HTTP client | Axios |
| AI generation | Google Gemini (`@google/genai`), reviewed by the host before saving |

---

## Project structure

```
quizzy/
├── apps/
│   ├── client/              # React web app (Vite)
│   │   └── src/
│   │       ├── pages/       # Landing, auth, dashboard, host tools
│   │       ├── components/  # UI and shared components
│   │       ├── context/     # Auth and theme providers
│   │       └── hooks/       # Query and data hooks
│   └── server/              # Fastify API
│       ├── prisma/          # Schema and migrations
│       └── src/
│           ├── modules/     # auth, users, quiz, category, session, ai
│           ├── plugins/     # Prisma, JWT, query builder
│           └── config/      # Environment validation
├── packages/
│   └── shared/              # Zod schemas and shared types
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

---

## Getting started

### Prerequisites

- **Node.js** 20 or later
- **pnpm** 10 or later (`corepack enable` is recommended)
- **PostgreSQL** 14 or later
- A **Google Gemini API key** for AI quiz generation

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/WareBar/quizzy.git
cd quizzy

# 2. Install all workspace dependencies
pnpm install
```

### Environment variables

Create `apps/server/.env` from the example file:

```bash
cp apps/server/.env.example apps/server/.env
```

Then fill in the values:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/quizzy"
JWT_SECRET="change-me"
GEMINI_API_KEY="your-gemini-api-key"
```

Optionally, point the client at the API by creating `apps/client/.env`:

```env
VITE_BACKEND_URL=127.0.0.1:3000
```

> The client prepends `http` for localhost addresses and `https` otherwise, so do not include the protocol in `VITE_BACKEND_URL`.

Never commit your `.env` files.

### Database setup

```bash
# Apply migrations and generate the Prisma client
pnpm --filter @quizzy/server prisma:migrate
pnpm --filter @quizzy/server prisma:generate
```

### Run the app

```bash
pnpm dev
```

Turbo starts both apps with hot reload:

- Web app: <http://localhost:5173>
- API: <http://localhost:3000>
- Health check: <http://localhost:3000/health>

### Useful commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Run all apps in development mode |
| `pnpm build` | Build all apps |
| `pnpm lint` | Lint all apps |
| `pnpm typecheck` | Type-check all apps |
| `pnpm --filter @quizzy/server prisma:studio` | Open Prisma Studio |

---

## AI quiz generation

1. The host chooses a topic, difficulty, and number of questions.
2. The backend asks Google Gemini to produce questions with choices, a correct answer, and an explanation for each.
3. The host reviews the generated draft and can edit, replace, reorder, or delete anything.
4. Only when the host confirms is the quiz saved, with `source = AI`.

Generated content is a draft, not a final result. The host is always the editor of record.

---

## Roadmap

- [x] Turborepo monorepo with pnpm workspaces and shared Zod schemas
- [x] Fastify API with Prisma, PostgreSQL, and JWT authentication
- [x] Frontend shell: landing page, auth, dashboard, and profile
- [x] Manual quiz creation with the question builder
- [x] AI quiz generation wired into the host review flow
- [ ] Solo play flow
- [x] Live sessions with join codes and real-time updates
- [x] Per-session leaderboards and top-3 speed bonus
- [ ] Daily streaks and a weekly global leaderboard
- [x] Guest players (join with just a code and nickname)

---

## Contributing

This is currently a personal project. Issues and suggestions are welcome.

## License

MIT

---

© 2025 Quizzy
