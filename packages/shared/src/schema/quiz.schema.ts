import { z } from 'zod';
import { CategoryResponseSchema } from './category.schema.js';
import { CreateQuestionSchema } from './question.schema.js';
import { QuizQuestionResponseSchema } from './quiz-question.schema.js';
import { UserResponseSchema } from './user.schema.js';
import { createListResponseSchema, listPaginationSchema } from './pagination.schema.js';
import { QuizSource } from './enums.schema.js';
import { GenericStat } from './stats.schema.js';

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

const quizBase = CreateQuizSchema.omit({ hostId: true });


export const SoloQuizSchema = quizBase.extend({
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  mode: z.literal('SOLO'),
});

export const LiveQuizSchema = quizBase.extend({
  questions: z.array(CreateQuestionSchema).min(1),
  mode: z.literal('LIVE'),
});

export type LiveQuizInput = z.infer<typeof LiveQuizSchema>;

export const CreateQuizByModeSchema = z.discriminatedUnion('mode', [
  SoloQuizSchema,
  LiveQuizSchema,
]);


export type CreateQuizByModeInput = z.infer<typeof CreateQuizByModeSchema>;

export const CreateSoloQuiz = CreateQuizSchema.omit({hostId:true}).extend({
  difficulty: z.enum(['EASY','MEDIUM','HARD']),
})
export type CreateSoloQuizInput = z.infer<typeof CreateSoloQuiz>;


export const UpdateQuizSchema = z.object({
  categoryId: z.uuid().optional().nullable(),
  title: z.string().min(1, 'Title is required').max(120).optional(),
  source: QuizSource.optional(),
});

export type UpdateQuizInput = z.infer<typeof UpdateQuizSchema>;


export const QuizResponseSchema = CreateQuizSchema.omit({ categoryId: true }).extend({
  id: z.uuid(),
  createdAt: z.coerce.date(),
  host: UserResponseSchema.optional(),
  category: CategoryResponseSchema.pick({ id: true, name: true }).nullable().optional(),
  questions: z.array(QuizQuestionResponseSchema).optional(),
});


export const QuizWithMetaDataSchema = QuizResponseSchema.extend({
  questionCount: z.number().int(),
  sessionCount: z.number().int()
})

export type QuizWithMetaData = z.infer<typeof QuizWithMetaDataSchema>


export type QuizResponse = z.infer<typeof QuizResponseSchema>;

export const QuizzesResponseSchema = z.array(QuizResponseSchema);

export const QuizListResponseSchema = createListResponseSchema(QuizResponseSchema);
export const QuizListWithMetaDataSchema = createListResponseSchema(QuizWithMetaDataSchema)

export type QuizListWithMetaData = z.infer<typeof QuizListWithMetaDataSchema>

export type QuizListResponse = z.infer<typeof QuizListResponseSchema>;



// stats
export const QuizStats = GenericStat

export const QuizStatsList = z.array(QuizStats)

export type QuizStatsResponse = z.infer<typeof QuizStats>
export type QuizStatsListResponse = z.infer<typeof QuizStatsList>