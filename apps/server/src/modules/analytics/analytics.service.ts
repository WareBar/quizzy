import { PrismaClient } from '../../generated/prisma/client.js';
import type {
  AnswersGroupByCategoryList,
  CategoriesAnsweredRange,
  CategoriesAnsweredResponse,
  CategoryInsightResponse,
  PointsActivityResponse,
  PointsActivityType,
} from '@quizzy/shared';

export class AnalyticsService {
  constructor(private prisma: PrismaClient) {}

  async pointsActivity(
    id: string,
    type: PointsActivityType,
  ): Promise<PointsActivityResponse> {
    const now = new Date();

    // date range
    let start: Date;
    let end: Date;

    if (type === "this_week") {
      const diffToMonday = (now.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
      end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
    } else {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    }

    const answers = await this.prisma.userAnswer.findMany({
      where: {
        participant: { userId: id },
        answeredAt: { gte: start, lt: end },
      },
      select: { totalPoints: true, answeredAt: true },
    });

    // this week: 7 days
    if (type === "this_week") {
      const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const points = new Array(7).fill(0);

      for (const a of answers) {
        if (!a.answeredAt) continue;
        const idx = (a.answeredAt.getDay() + 6) % 7;
        points[idx] += Number(a.totalPoints ?? 0);
      }

      return labels.map((label, i) => ({ label, points: points[i] }));
    }

    // this month: 4 weekly buckets (days 1-7, 8-14, 15-21, 22-end)
    const weeks = new Array(4).fill(0);

    for (const a of answers) {
      if (!a.answeredAt) continue;
      const idx = Math.min(Math.floor((a.answeredAt.getDate() - 1) / 7), 3);
      weeks[idx] += Number(a.totalPoints ?? 0);
    }

    return weeks.map((p, i) => ({ label: `Week ${i + 1}`, points: p }));
  }

  async weeklyLeaderboard(limit: number) {
    // get this week dates
    const now = new Date();

    // date range
    let start: Date;
    let end: Date;

    const diffToMonday = (now.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
    end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);

    //! i have decided to use raw sql for getting the distinct users and their total points
    // the option was to use groupBy in userAnswer but it didnt have userId fields and groupBy doesnt allow non-scalar fields to be used
    //another option was to denormalize userAnswer and add userId fields in there, but taht would cause a backfill and prone to mis-sync
    const rows = await this.prisma.$queryRaw<
      { user_id: string; username: string; total_points: bigint | null }[]
    >`
      SELECT
        u."id" AS user_id,
        u."username",
        SUM(a."total_points") AS total_points
      FROM "user_answers" a
      JOIN "quiz_participants" p ON p."id" = a."participant_id"
      JOIN "users" u ON u."id" = p."user_id"
      WHERE a."answered_at" >= ${start}
        AND a."answered_at" <  ${end}
      GROUP BY u."id", u."username"
      ORDER BY total_points DESC, u."id"
      LIMIT ${limit}
    `;

    // used participantId and nickname instead to comply with schema of leaderboard
    const leaderboard = rows.map((r) => ({
      participantId: r.user_id,
      nickname: r.username,
      totalPoints: Number(r.total_points ?? 0),
    }));

    return leaderboard;
  }

  async categoryInsight(id: string): Promise<CategoryInsightResponse> {
    const participations = await this.prisma.quizParticipant.findMany({
      where: { userId: id, session: { status: 'FINISHED' } },
      select: {
        session: {
          select: {
            quiz: {
              select: {
                questions: {
                  select: {
                    question: {
                      select: { category: { select: { id: true, name: true } } },
                    },
                  },
                },
              },
            },
          },
        },
        answers: {
          select: {
            isCorrect: true,
            question: { select: { categoryId: true } },
          },
        },
      },
    });

    let totalQuestions = 0;
    let overallCorrect = 0;

    const categoryStats = new Map<
      string,
      { name: string; correct: number; total: number }
    >();

    for (const p of participations) {
      // per-category counts for this one session
      const perCategory = new Map<
        string,
        { name: string; total: number; correct: number }
      >();

      // total = every question in the quiz
      for (const qq of p.session.quiz.questions) {
        const { id, name } = qq.question.category;
        const c = perCategory.get(id) ?? { name, total: 0, correct: 0 };
        c.total++;
        perCategory.set(id, c);
      }

      // correct = only answers the user got right
      for (const a of p.answers) {
        if (a.isCorrect) {
          const c = perCategory.get(a.question.categoryId);
          if (c) c.correct++;
        }
      }

      for (const [categoryId, c] of perCategory) {
        totalQuestions += c.total;
        overallCorrect += c.correct;

        const g = categoryStats.get(categoryId) ?? {
          name: c.name,
          correct: 0,
          total: 0,
        };
        g.correct += c.correct;
        g.total += c.total;
        categoryStats.set(categoryId, g);
      }
    }

    if (totalQuestions === 0) {
      return {
        message: 'Answer a few questions to see how you perform by category.',
        categoryId: null,
        category: null,
        categoryAccuracy: null,
        overallAccuracy: null,
        difference: null,
      };
    }

    const overallAccuracy = overallCorrect / totalQuestions;

    let best: {
      categoryId: string;
      category: string;
      accuracy: number;
      difference: number;
    } | null = null;

    for (const [categoryId, { name, correct, total }] of categoryStats) {
      const accuracy = correct / total;
      const difference = accuracy - overallAccuracy;

      if (!best || difference > best.difference) {
        best = { categoryId, category: name, accuracy, difference };
      }
    }

    const difference = Math.round(best.difference * 100);
    const comparison = difference >= 0 ? 'more accurately' : 'less accurately';

    return {
      message: `You answer ${best.category} questions ${Math.abs(difference)}% ${comparison} than your overall average.`,
      categoryId: best.categoryId,
      category: best.category,
      categoryAccuracy: Math.round(best.accuracy * 100),
      overallAccuracy: Math.round(overallAccuracy * 100),
      difference,
    };
  }

  async categoriesAnswered(
    id: string,
    range: CategoriesAnsweredRange,
  ): Promise<CategoriesAnsweredResponse> {

    
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + 1,
    );

    if (range === 'last7days') {
      start.setDate(start.getDate() - 6);
    } else if (range === 'last30days') {
      start.setDate(start.getDate() - 29);
    }

    const totalQuizzes = await this.prisma.quizParticipant.count({
      where: {
        userId: id,
        session: { status: 'FINISHED' },
        joinedAt: { gte: start, lt: end },
      },
    });

    const answers = await this.prisma.userAnswer.findMany({
      where: {
        participant: { userId: id, session:{status:'FINISHED'} },
        answeredAt: { gte: start, lt: end },
      },
      select: {
        question: {
          select: {
            category: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (answers.length === 0) {
      return { totalQuizzes, categories: [] };
    }

    const categoryStats = new Map<
      string,
      { categoryId: string; name: string; count: number }
    >();

    for (const answer of answers) {
      const category = answer.question.category;
      const current = categoryStats.get(category.id) ?? {
        categoryId: category.id,
        name: category.name,
        count: 0,
      };

      current.count += 1;
      categoryStats.set(category.id, current);
    }

    const categories = [...categoryStats.values()].sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name),
    );

    const percentages = categories.map((category) =>
      Math.floor((category.count / answers.length) * 100),
    );
    const remaining =
      100 - percentages.reduce((total, percentage) => total + percentage, 0);
    const remainders = categories
      .map((category, index) => ({
        index,
        remainder: (category.count / answers.length) * 100 - percentages[index],
      }))
      .sort((a, b) => b.remainder - a.remainder);

    for (let index = 0; index < remaining; index += 1) {
      percentages[remainders[index].index] += 1;
    }

    return {
      totalQuizzes,
      categories: categories.map((category, index) => ({
        ...category,
        percentage: percentages[index],
      })),
    };
  }





  
  async answersGroupByCategory(userId: string): Promise<AnswersGroupByCategoryList> {

    const participations = await this.prisma.quizParticipant.findMany({
      where: { userId, session:{status:'FINISHED'} },
      select: {
        joinedAt: true,
        session: {
          select: {
            id: true,
            mode: true,
            quiz: {
              select: {
                questions: {
                  select: {
                    question: {
                      select: { category: { select: { id: true, name: true } } },
                    },
                  },
                },
              },
            },
          },
        },
        answers: {
          select: {
            isCorrect: true,
            question: { select: { categoryId: true } },
          },
        },
      },orderBy:{joinedAt: 'desc'},
    });

    type SessionAgg = {
      sessionId: string;
      quizSessionMode: string;
      joinedAt: string;
      correctAnswer: number;
      totalQuestions: number;
    };

    const grouped = new Map<
      string,
      {
        categoryName: string;
        correct: number;
        total: number;
        sessions: SessionAgg[];
      }
    >();

    for (const p of participations) {
      // per-category counts for this one session
      const perCategory = new Map<
        string,
        { name: string; total: number; correct: number }
      >();

      // total = every question in the quiz
      for (const qq of p.session.quiz.questions) {
        const { id, name } = qq.question.category;
        const c = perCategory.get(id) ?? { name, total: 0, correct: 0 };
        c.total++;
        perCategory.set(id, c);
      }

      // correct = only answers the user got right
      for (const a of p.answers) {
        if (a.isCorrect) {
          const c = perCategory.get(a.question.categoryId);
          if (c) c.correct++;
        }
      }

      // merge this session into the overall category groups
      for (const [categoryId, c] of perCategory) {
        const g = grouped.get(categoryId) ?? {
          categoryName: c.name,
          correct: 0,
          total: 0,
          sessions: [],
        };

        g.correct += c.correct;
        g.total += c.total
        g.sessions.push({
          sessionId: p.session.id,
          quizSessionMode: p.session.mode,
          joinedAt: p.joinedAt.toISOString(),
          correctAnswer: c.correct,
          totalQuestions: c.total,
        });

        grouped.set(categoryId, g);
      }
    }

    return [...grouped.values()].map((g) => ({
      categoryName: g.categoryName,
      averageScore: g.total ? Math.round((g.correct / g.total) * 100) : 0,
      sessions: g.sessions,
    }));
  }


}
