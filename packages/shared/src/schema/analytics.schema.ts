import { z } from 'zod';

// points activity
export const pointsActivityTypes = ['this_week', 'this_month'] as const;

export type PointsActivityType = (typeof pointsActivityTypes)[number];

export const pointsActivityQuery = z.object({
  type: z.enum(pointsActivityTypes).default('this_week'),
});

export type PointsActivityQuery = z.infer<typeof pointsActivityQuery>;

export const PointsActivityItemSchema = z.object({
  label: z.string(),
  points: z.number(),
});

export const PointsActivityResponseSchema = z.array(PointsActivityItemSchema);

export type PointsActivityItem = z.infer<typeof PointsActivityItemSchema>;
export type PointsActivityResponse = z.infer<typeof PointsActivityResponseSchema>;

export const WeeklyLeaderboardsLimit = z.object({
  limit: z.coerce.number().int().positive(),
});

export type WeeklyLeaderboardsQuery = z.infer<typeof WeeklyLeaderboardsLimit>;

export const CategoryInsightSchema = z.object({
  message: z.string(),
  categoryId: z.string().nullable(),
  category: z.string().nullable(),
  categoryAccuracy: z.number().nullable(),
  overallAccuracy: z.number().nullable(),
  difference: z.number().nullable(),
});

export type CategoryInsightResponse = z.infer<typeof CategoryInsightSchema>;

export const categoriesAnsweredRanges = [
  'today',
  'last7days',
  'last30days',
] as const;

export type CategoriesAnsweredRange = (typeof categoriesAnsweredRanges)[number];

export const categoriesAnsweredQuery = z.object({
  range: z.enum(categoriesAnsweredRanges).default('today'),
});

export type CategoriesAnsweredQuery = z.infer<typeof categoriesAnsweredQuery>;

export const CategoriesAnsweredItemSchema = z.object({
  categoryId: z.string(),
  name: z.string(),
  count: z.number().int(),
  percentage: z.number(),
});

export const CategoriesAnsweredResponseSchema = z.object({
  totalQuizzes: z.number().int(),
  categories: z.array(CategoriesAnsweredItemSchema),
});

export type CategoriesAnsweredItem = z.infer<
  typeof CategoriesAnsweredItemSchema
>;
export type CategoriesAnsweredResponse = z.infer<
  typeof CategoriesAnsweredResponseSchema
>;


export const AnswersGroupByCategorySchema = z.object({
  categoryName:z.string(),
  averageScore: z.number().int().min(0).max(100),
  sessions:z.array(
    z.object({
      sessionId:z.string(),
      quizSessionMode: z.string(), 
      joinedAt: z.iso.datetime(),
      correctAnswer: z.number(),
      totalQuestions: z.number()
    })
  )
})

export type AnswersGroupByCategory = z.infer<typeof AnswersGroupByCategorySchema>

export const AnswersGroupByCategoryListSchema = z.array(AnswersGroupByCategorySchema);

export type AnswersGroupByCategoryList = z.infer<typeof AnswersGroupByCategoryListSchema>;