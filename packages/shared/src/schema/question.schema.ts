import { z } from 'zod';
import { CategoryResponseSchema } from './category.schema.js';
import {
  CreateQuestionChoiceSchema,
  ChoiceResponseSchema,
  ChoiceWithAnswersSchema,
  PlayChoiceSchema,
} from './choice.schema.js';
import { createListResponseSchema, listPaginationSchema } from './pagination.schema.js';

export const questionSortable = [
  'id',
  'categoryId',
  'questionText',
  'points',
  'createdAt',
  'updatedAt',
] as const;

export type QuestionSortField = (typeof questionSortable)[number];

export const listQuestionQuery = z
  .object({
    categoryId: z.uuid().optional(),
    questionText: z.string().min(1).max(500).optional(),
    points: z.coerce.number().int().optional(),
    search: z.string().min(1).max(100).optional(),

    sort: z.enum(questionSortable).default('createdAt'),
  })
  .extend(listPaginationSchema.shape);

export type ListQuestionQuery = z.infer<typeof listQuestionQuery>;

export const questionFilters = {
  categoryId: { op: 'equals' },
  questionText: { op: 'contains' },
  points: { op: 'equals' },
  search: {
    fields: ['questionText'],
    op: 'contains',
  },
} as const;

export const CreateQuestionSchema = z.object({
  categoryId: z.uuid('Invalid category id'),
  questionText: z.string().min(1, 'Question text is required'),
  points: z.number().int().min(1, 'Points must be at least 1').default(1),
  choices: z
    .array(CreateQuestionChoiceSchema)
    .min(2, 'A question needs at least 2 choices')
    .refine((choices) => choices.some((choice) => choice.isCorrect), {
      message: 'At least one choice must be correct',
    }),
});

export type CreateQuestionInput = z.infer<typeof CreateQuestionSchema>;

export const UpdateQuestionSchema = z.object({
  categoryId: z.uuid('Invalid category id').optional(),
  questionText: z.string().min(1, 'Question text is required').optional(),
  points: z.number().int().min(1, 'Points must be at least 1').optional(),
});

export type UpdateQuestionInput = z.infer<typeof UpdateQuestionSchema>;

export const QuestionResponseSchema = z.object({
  id: z.uuid(),
  categoryId: z.uuid(),
  questionText: z.string(),
  points: z.number().int(),
  choices: z.array(ChoiceResponseSchema),
  category: CategoryResponseSchema.optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type QuestionResponse = z.infer<typeof QuestionResponseSchema>;

export const QuestionsResponseSchema = z.array(QuestionResponseSchema);

export const QuestionListResponseSchema = createListResponseSchema(QuestionResponseSchema);

export type QuestionListResponse = z.infer<typeof QuestionListResponseSchema>;

export const QuestionWithAnswersResponseSchema = QuestionResponseSchema.extend({
  choices: z.array(ChoiceWithAnswersSchema),
});

export type QuestionWithAnswersResponse = z.infer<typeof QuestionWithAnswersResponseSchema>;

export const QuestionWithAnswersListResponseSchema = createListResponseSchema(
  QuestionWithAnswersResponseSchema,
);

export type QuestionWithAnswersListResponse = z.infer<
  typeof QuestionWithAnswersListResponseSchema
>;

// Question as sent to players during a game
export const PlayQuestionSchema = QuestionResponseSchema.omit({
  choices: true,
  category: true,
}).extend({
  choices: z.array(PlayChoiceSchema),
});

export type PlayQuestion = z.infer<typeof PlayQuestionSchema>;
