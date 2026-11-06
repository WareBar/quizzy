import { z } from 'zod';
import { CategoryResponseSchema } from './category.schema.js';
import { CreateQuestionSchema } from './question.schema.js';
import { QuizQuestionResponseSchema } from './quiz-question.schema.js';
import { UserResponseSchema } from './user.schema.js';
import { createListResponseSchema, listPaginationSchema } from './pagination.schema.js';
import { SessionResponseSchema } from './session.schema.js';
import { QuizSource, QuizMode } from './enums.schema.js';

export const quizSortable = [
  'id',
  'hostId',
  'categoryId',
  'title',
  'source',
  'createdAt',
] as const;

export type QuizSortField = (typeof quizSortable)[number];

export const listQuizQuery = z
  .object({
    hostId: z.uuid().optional(),
    categoryId: z.uuid().optional(),
    title: z.string().min(1).max(120).optional(),
    source: QuizSource.optional(),
    search: z.string().min(1).max(100).optional(),

    sort: z.enum(quizSortable).default('createdAt'),
  })
  .extend(listPaginationSchema.shape);

export type ListQuizQuery = z.infer<typeof listQuizQuery>;

export const quizFilters = {
  hostId: { op: 'equals' },
  categoryId: { op: 'equals' },
  title: { op: 'contains' },
  source: { op: 'equals' },
  search: {
    fields: ['title'],
    op: 'contains',
  },
} as const;

export const CreateQuizSchema = z.object({
  hostId: z.uuid(),
  categoryId: z.uuid().optional().nullable(),
  title: z.string().min(1, 'Title is required').max(120),
  source: QuizSource.default('MANUAL'),
});

export type CreateQuizInput = z.infer<typeof CreateQuizSchema>;

export const CreateQuizWithQuestionsSchema = CreateQuizSchema.omit({ hostId: true }).extend({
  questions: z.array(CreateQuestionSchema).min(1),
  mode: QuizMode.default("SOLO")
});

export type CreateQuizWithQuestionInput = z.infer<typeof CreateQuizWithQuestionsSchema>;


// export const CreateQuizWithSessionSchema = CreateQuizWithQuestionsSchema.extend({
//     mode: QuizMode.default("SOLO"),
//   });
// export type CreateQuizWithSessionInput = z.infer<typeof CreateQuizWithSessionSchema>;


export const UpdateQuizSchema = z.object({
  categoryId: z.uuid().optional().nullable(),
  title: z.string().min(1, 'Title is required').max(120).optional(),
  source: QuizSource.optional(),
});

export type UpdateQuizInput = z.infer<typeof UpdateQuizSchema>;


export const QuizResponseSchema = CreateQuizSchema.extend({
  id: z.uuid(),
  createdAt: z.coerce.date(),
  host: UserResponseSchema.optional(),
  category: CategoryResponseSchema.nullable().optional(),
  questions: z.array(QuizQuestionResponseSchema).optional(),
});


export type QuizResponse = z.infer<typeof QuizResponseSchema>;

export const QuizzesResponseSchema = z.array(QuizResponseSchema);

export const QuizListResponseSchema = createListResponseSchema(QuizResponseSchema);

export type QuizListResponse = z.infer<typeof QuizListResponseSchema>;
