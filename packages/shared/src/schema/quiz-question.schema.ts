import { z } from 'zod';
import { QuestionResponseSchema } from './question.schema.js';
import { createListResponseSchema, listPaginationSchema } from './pagination.schema.js';

export const quizQuestionSortable = ['quizId', 'questionId', 'position'] as const;

export type QuizQuestionSortField = (typeof quizQuestionSortable)[number];

export const listQuizQuestionQuery = z
  .object({
    quizId: z.uuid().optional(),
    questionId: z.uuid().optional(),
    position: z.coerce.number().int().min(1).optional(),

    sort: z.enum(quizQuestionSortable).default('position'),
  })
  .extend(listPaginationSchema.shape);

export type ListQuizQuestionQuery = z.infer<typeof listQuizQuestionQuery>;

export const quizQuestionFilters = {
  quizId: { op: 'equals' },
  questionId: { op: 'equals' },
  position: { op: 'equals' },
} as const;

export const CreateQuizQuestionSchema = z.object({
  quizId: z.uuid(),
  questionId: z.uuid(),
  position: z.number().int().min(1, 'Position must be at least 1'),
});

export type CreateQuizQuestionInput = z.infer<typeof CreateQuizQuestionSchema>;

export const UpdateQuizQuestionSchema = z.object({
  position: z.number().int().min(1, 'Position must be at least 1').optional(),
});

export type UpdateQuizQuestionInput = z.infer<typeof UpdateQuizQuestionSchema>;

export const QuizQuestionResponseSchema = CreateQuizQuestionSchema.extend({
  question: QuestionResponseSchema.optional(),
});

export type QuizQuestionResponse = z.infer<typeof QuizQuestionResponseSchema>;

export const QuizQuestionsResponseSchema = z.array(QuizQuestionResponseSchema);

export const QuizQuestionListResponseSchema = createListResponseSchema(
  QuizQuestionResponseSchema,
);

export type QuizQuestionListResponse = z.infer<typeof QuizQuestionListResponseSchema>;
