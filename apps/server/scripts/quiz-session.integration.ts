import "dotenv/config";
import assert from "node:assert/strict";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { QuizService } from "../src/modules/quiz/quiz.service.js";
import { SessionService } from "../src/modules/session/session.service.js";
import { QuestionService } from "../src/modules/question/question.service.js";
import type { AppCache } from "../src/plugins/cache.js";
import { ValidationError } from "../src/errors.js";
import { DIFFICULTY_POINTS, QUESTION_COUNTS } from "@quizzy/shared";

const prefix = `itest_${Date.now()}`;

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
const cacheStub: AppCache = {
  key: (namespace, id, stamp) => `${namespace}:${id}:${stamp}`,
  get: async () => null,
  set: async () => {},
  getStamp: async () => 0,
  bumpStamp: async () => {},
};
const sessionService = new SessionService(prisma);
const quizService = new QuizService(
  prisma,
  sessionService,
  new QuestionService(prisma),
  cacheStub,
);

const createdUserIds: string[] = [];
const createdQuizIds: string[] = [];
const createdSessionIds: string[] = [];
const createdCategoryIds: string[] = [];
const createdQuestionIds: string[] = [];

let passed = 0;
const failures: string[] = [];

const check = (name: string, fn: () => void | Promise<void>) => {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed += 1;
      console.log(`  PASS ${name}`);
    })
    .catch((error) => {
      failures.push(name);
      console.error(`  FAIL ${name}`);
      console.error(`       ${error instanceof Error ? error.message : String(error)}`);
      if (error instanceof Error && error.stack) {
        console.error(error.stack.split("\n").slice(1, 6).join("\n"));
      }
    });
};

const makeUser = async (label: string) => {
  const user = await prisma.user.create({
    data: {
      username: `${prefix}_${label}`,
      email: `${prefix}_${label}@example.test`,
      password: "test",
      firstName: label,
      lastName: "Test",
    },
  });
  createdUserIds.push(user.id);
  return user;
};

const choiceData = (questionLabel: string, correctIndex = 0) =>
  ["A", "B", "C", "D"].map((letter, index) => ({
    choiceText: `${questionLabel} choice ${letter}`,
    isCorrect: index === correctIndex,
    explanation: `Explanation for ${questionLabel} choice ${letter}`,
  }));

const makeQuestion = async (
  categoryId: string,
  label: string,
  points: number,
) => {
  const question = await prisma.question.create({
    data: {
      categoryId,
      questionText: `${label}?`,
      points,
      choices: { create: choiceData(label) },
    },
    include: { choices: true },
  });
  createdQuestionIds.push(question.id);
  return question;
};

const correctChoice = async (questionId: string) => {
  const choice = await prisma.choice.findFirst({ where: { questionId, isCorrect: true } });
  assert.ok(choice, `expected a correct choice for question ${questionId}`);
  return choice;
};

const wrongChoice = async (questionId: string) => {
  const choice = await prisma.choice.findFirst({ where: { questionId, isCorrect: false } });
  assert.ok(choice, `expected a wrong choice for question ${questionId}`);
  return choice;
};

const cleanup = async () => {
  try {
    if (createdSessionIds.length)
      await prisma.quizSession.deleteMany({ where: { id: { in: createdSessionIds } } });
    if (createdQuizIds.length)
      await prisma.quiz.deleteMany({ where: { id: { in: createdQuizIds } } });
    if (createdCategoryIds.length)
      await prisma.question.deleteMany({ where: { categoryId: { in: createdCategoryIds } } });
    if (createdCategoryIds.length)
      await prisma.category.deleteMany({ where: { id: { in: createdCategoryIds } } });
    if (createdUserIds.length)
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  } catch (error) {
    console.error("cleanup failed:", error);
  }
};

const run = async () => {
  const host = await makeUser("host");
  const playerOne = await makeUser("player1");
  const playerTwo = await makeUser("player2");
  const playerThree = await makeUser("player3");
  const playerFour = await makeUser("player4");

  const category = await prisma.category.create({
    data: { name: `${prefix}_category`, description: "integration test category" },
  });
  createdCategoryIds.push(category.id);

  const easyPoints = DIFFICULTY_POINTS.EASY;
  const easyCount = QUESTION_COUNTS.EASY;
  for (let index = 0; index < easyCount + 2; index += 1) {
    await makeQuestion(category.id, `${prefix}_easy_${index}`, easyPoints);
  }

  // ---------------------------------------------------------------- SOLO CREATE
  let solo: Awaited<ReturnType<typeof quizService.create>> | undefined;
  await check("SOLO quiz creation returns quiz + session", async () => {
    solo = await quizService.create(
      {
        title: `${prefix} solo quiz`,
        source: "MANUAL",
        categoryId: category.id,
        mode: "SOLO",
        difficulty: "EASY",
      },
      host.id,
    );
    createdQuizIds.push(solo.quiz.id);
    createdSessionIds.push(solo.session.id);

    assert.equal(solo.quiz.title, `${prefix} solo quiz`);
    assert.equal(solo.quiz.hostId, host.id);
    assert.equal(solo.session.quizId, solo.quiz.id);
    assert.equal(solo.session.mode, "SOLO");
    assert.equal(solo.session.status, "LOBBY");
    assert.ok(solo.session.joinCode, "solo session should still expose a join code");
  });

  await check("SOLO quiz includes random EASY questions at the expected points", async () => {
    assert.ok(solo);
    const quiz = await prisma.quiz.findUniqueOrThrow({
      where: { id: solo.quiz.id },
      include: {
        questions: {
          orderBy: { position: "asc" },
          include: { question: { include: { choices: true } } },
        },
      },
    });

    assert.equal(quiz.questions.length, easyCount);
    assert.equal(new Set(quiz.questions.map((q) => q.position)).size, easyCount);
    for (const link of quiz.questions) {
      assert.equal(link.question.points, easyPoints);
      assert.equal(link.question.categoryId, category.id);
      assert.equal(link.question.choices.length, 4);
    }
  });

  await check("SOLO session auto-starts with the host joined", async () => {
    assert.ok(solo);
    const sessionId = solo.session.id;

    const started = await sessionService.getSnapshot(sessionId);
    assert.equal(started.status, "ACTIVE");
    assert.ok(started.currentQuestion, "current question should be exposed after auto-start");
    assert.equal(started.currentQuestion?.index, 0);
    assert.equal(started.currentQuestion?.total, easyCount);
    assert.ok(started.questionStartedAt, "questionStartedAt should be set");
    assert.equal(started.participants.length, 1, "host is auto-joined for solo");
  });

  await check("SOLO session lifecycle: answer, advance, finish", async () => {
    assert.ok(solo);
    const sessionId = solo.session.id;

    await assert.rejects(
      () => sessionService.start(sessionId, playerTwo.id),
      /Only the host/,
      "non-host cannot start a session",
    );

    await assert.rejects(
      () => sessionService.start(sessionId, host.id),
      /not in the lobby/,
      "an auto-started solo session cannot be started again",
    );

    const participant = await sessionService.join(sessionId, playerOne.id, "Solo Player");

    const started = await sessionService.getSnapshot(sessionId);
    const firstQuestion = started.currentQuestion!;
    const answer = await sessionService.submitAnswer(
      sessionId,
      participant.id,
      firstQuestion.id,
      (await correctChoice(firstQuestion.id)).id,
    );
    assert.equal(answer.isCorrect, true);
    assert.equal(answer.totalPoints, easyPoints + 3);

    const afterAnswer = await sessionService.getSnapshot(sessionId);
    assert.equal(afterAnswer.leaderboard[0]?.participantId, participant.id);
    assert.equal(afterAnswer.leaderboard[0]?.totalPoints, easyPoints + 3);

    let steps = 0;
    let snapshot = afterAnswer;
    while (snapshot.status !== "FINISHED" && steps < easyCount + 2) {
      await sessionService.nextQuestion(sessionId, host.id);
      snapshot = await sessionService.getSnapshot(sessionId);
      steps += 1;
    }
    assert.equal(snapshot.status, "FINISHED");
    assert.ok(steps > 0, "session should have advanced through questions");

    const firstCorrect = await correctChoice(firstQuestion.id);
    await assert.rejects(
      () =>
        sessionService.submitAnswer(
          sessionId,
          participant.id,
          firstQuestion.id,
          firstCorrect.id,
        ),
      /not active/,
      "answers after finish are rejected",
    );
  });

  // ---------------------------------------------------------------- LIVE CREATE
  let live: Awaited<ReturnType<typeof quizService.create>> | undefined;
  await check("LIVE quiz creation returns quiz + session", async () => {
    live = await quizService.create(
      {
        title: `${prefix} live quiz`,
        source: "MANUAL",
        categoryId: category.id,
        mode: "LIVE",
        questions: [
          {
            categoryId: category.id,
            questionText: `${prefix} live q1`,
            points: 40,
            choices: choiceData("live q1"),
          },
          {
            categoryId: category.id,
            questionText: `${prefix} live q2`,
            points: 40,
            choices: choiceData("live q2", 2),
          },
        ],
      },
      host.id,
    );
    createdQuizIds.push(live.quiz.id);
    createdSessionIds.push(live.session.id);

    assert.equal(live.session.mode, "LIVE");
    assert.equal(live.session.status, "LOBBY");
    assert.equal(live.session.joinCode?.length, 6);
  });

  await check("LIVE quiz persists supplied questions with positions and choices", async () => {
    assert.ok(live);
    const quiz = await prisma.quiz.findUniqueOrThrow({
      where: { id: live.quiz.id },
      include: {
        questions: {
          orderBy: { position: "asc" },
          include: { question: { include: { choices: true } } },
        },
      },
    });
    assert.equal(quiz.questions.length, 2);
    assert.deepEqual(quiz.questions.map((q) => q.position), [0, 1]);
    assert.equal(quiz.questions[0].question.questionText, `${prefix} live q1`);
    assert.equal(quiz.questions[1].question.questionText, `${prefix} live q2`);
    assert.equal(quiz.questions[0].question.points, 40);
    assert.equal(quiz.questions[1].question.choices.filter((c) => c.isCorrect).length, 1);
  });

  await check("LIVE session: join upsert, start, speed bonus, leaderboard, review, finish", async () => {
    assert.ok(live);
    const sessionId = live.session.id;

    const p1 = await sessionService.join(sessionId, playerOne.id, "Player One");
    const p2 = await sessionService.join(sessionId, playerTwo.id, "Player Two");
    const p3 = await sessionService.join(sessionId, playerThree.id, "Player Three");
    const p4 = await sessionService.join(sessionId, playerFour.id, "Player Four");

    const renamed = await sessionService.join(sessionId, playerOne.id, "Player One Renamed");
    assert.equal(renamed.id, p1.id);
    assert.equal(renamed.nickname, "Player One Renamed");

    const lobby = await sessionService.getSnapshot(sessionId);
    assert.equal(lobby.participants.length, 4);
    assert.equal(lobby.status, "LOBBY");

    await sessionService.start(sessionId, host.id);
    const active = await sessionService.getSnapshot(sessionId);
    assert.equal(active.status, "ACTIVE");
    const q1 = active.currentQuestion!;
    assert.equal(q1.index, 0);
    assert.equal(q1.total, 2);
    assert.ok(q1.choices.every((choice) => !("isCorrect" in choice)));

    const q1Correct = await correctChoice(q1.id);
    const q1Wrong = await wrongChoice(q1.id);

    const a1 = await sessionService.submitAnswer(sessionId, p1.id, q1.id, q1Correct.id);
    const a2 = await sessionService.submitAnswer(sessionId, p2.id, q1.id, q1Correct.id);
    const a3 = await sessionService.submitAnswer(sessionId, p3.id, q1.id, q1Correct.id);
    const a4 = await sessionService.submitAnswer(sessionId, p4.id, q1.id, q1Wrong.id);

    assert.deepEqual(
      [a1.totalPoints, a2.totalPoints, a3.totalPoints, a4.totalPoints],
      [43, 42, 41, 0],
      "top-three correct answers receive a descending speed bonus",
    );
    assert.equal(a4.isCorrect, false);

    const leaderboard = (await sessionService.getSnapshot(sessionId)).leaderboard;
    assert.deepEqual(
      leaderboard.map((row) => [row.nickname, row.totalPoints]),
      [
        ["Player One Renamed", 43],
        ["Player Two", 42],
        ["Player Three", 41],
        ["Player Four", 0],
      ],
    );

    await sessionService.nextQuestion(sessionId, host.id);
    const second = await sessionService.getSnapshot(sessionId);
    assert.equal(second.currentQuestion?.index, 1);
    const q2 = second.currentQuestion!;
    await sessionService.submitAnswer(sessionId, p2.id, q2.id, (await correctChoice(q2.id)).id);
    await sessionService.submitAnswer(sessionId, p1.id, q2.id, (await wrongChoice(q2.id)).id);

    await sessionService.nextQuestion(sessionId, host.id);
    const finished = await sessionService.getSnapshot(sessionId);
    assert.equal(finished.status, "FINISHED");
    assert.equal(finished.leaderboard[0].nickname, "Player Two");
    assert.equal(
      finished.leaderboard[0].totalPoints,
      85,
      "42 from q1 + (40 + 3 speed bonus) from q2",
    );

    const hostReview = await sessionService.answerReview(sessionId, host.id);
    assert.equal(hostReview.length, 2);
    assert.equal(hostReview[0].choices.find((c) => c.isCorrect)?.count, 3);
    assert.equal(hostReview[1].choices.find((c) => c.isCorrect)?.count, 1);
    assert.ok(hostReview[0].explanation);

    const playerReview = await sessionService.answerReview(sessionId, playerOne.id);
    const p1Answered = playerReview.flatMap((q) => q.choices.flatMap((c) => c.answeredBy));
    assert.ok(p1Answered.every((p) => p.userId === playerOne.id));
    assert.equal(p1Answered.length, 2);

    await assert.rejects(
      () => sessionService.start(sessionId, host.id),
      /not in the lobby/,
      "session cannot be restarted after finishing",
    );
  });

  await check("LIVE session rejects answers for the wrong current question", async () => {
    assert.ok(live);
    // create a fresh live session directly to test validation in isolation
    const fresh = await sessionService.create({ quizId: live.quiz.id, mode: "LIVE" });
    createdSessionIds.push(fresh.id);
    const player = await sessionService.join(fresh.id, playerOne.id, "Wrong Question Player");
    await sessionService.start(fresh.id, host.id);
    const snapshot = await sessionService.getSnapshot(fresh.id);
    const current = snapshot.currentQuestion!;
    const quiz = await prisma.quiz.findUniqueOrThrow({
      where: { id: live.quiz.id },
      include: { questions: { orderBy: { position: "asc" } } },
    });
    const other = quiz.questions.find((q) => q.questionId !== current.id)!;
    const choice = await correctChoice(other.questionId);
    await assert.rejects(
      () => sessionService.submitAnswer(fresh.id, player.id, other.questionId, choice.id),
      (error) => {
        assert.ok(error instanceof ValidationError);
        assert.equal(error.code, "VALIDATION_FAILED");
        assert.ok(error.meta?.fields?.currentQuestion);
        return true;
      },
      "answer for a non-current question is rejected",
    );
  });
};

run()
  .catch((error) => {
    console.error("FATAL:", error);
    failures.push("fatal");
  })
  .finally(async () => {
    await cleanup();
    await prisma.$disconnect();
    console.log(`\n${passed} passed, ${failures.length} failed`);
    if (failures.length) {
      console.error("Failed checks:", failures.join(", "));
      process.exitCode = 1;
    }
  });
