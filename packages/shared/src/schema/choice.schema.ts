import { z } from 'zod';
import { AnsweredByUserSchema } from './user.schema.js';
import { createListResponseSchema, listPaginationSchema } from './pagination.schema.js';

export const choiceSortable = [
  'id',
  'questionId',
  'choiceText',
  'isCorrect',
] as const;

export type ChoiceSortField = (typeof choiceSortable)[number];

export const listChoiceQuery = z
  .object({
    questionId: z.uuid().optional(),
    choiceText: z.string().min(1).max(500).optional(),
    isCorrect: z.boolean().optional(),
    search: z.string().min(1).max(100).optional(),

    sort: z.enum(choiceSortable).default('choiceText'),
  })
  .extend(listPaginationSchema.shape);

export type ListChoiceQuery = z.infer<typeof listChoiceQuery>;

export const choiceFilters = {
  questionId: { op: 'equals' },
  choiceText: { op: 'contains' },
  isCorrect: { op: 'equals' },
  search: {
    fields: ['choiceText'],
    op: 'contains',
  },
} as const;

export const CreateChoiceSchema = z.object({
  questionId: z.uuid(),
  choiceText: z.string().min(1, 'Choice text is required'),
  isCorrect: z.boolean().default(false),
  explanation: z.string().optional().nullable(),
});

export type CreateChoiceInput = z.infer<typeof CreateChoiceSchema>;

// Choices are usually created together with their question, so the questionId
// is supplied by the parent record rather than the client.
export const CreateQuestionChoiceSchema = CreateChoiceSchema.omit({ questionId: true });

export type CreateQuestionChoiceInput = z.infer<typeof CreateQuestionChoiceSchema>;

export const UpdateChoiceSchema = z.object({
  choiceText: z.string().min(1, 'Choice text is required').optional(),
  isCorrect: z.boolean().optional(),
  explanation: z.string().optional().nullable(),
});

export type UpdateChoiceInput = z.infer<typeof UpdateChoiceSchema>;

export const ChoiceResponseSchema = z.object({
  id: z.uuid(),
  questionId: z.uuid(),
  choiceText: z.string(),
  isCorrect: z.boolean(),
  explanation: z.string().nullable(),
});

export type ChoiceResponse = z.infer<typeof ChoiceResponseSchema>;

export const ChoiceWithAnswersSchema = ChoiceResponseSchema.extend({
  answeredBy: z.array(AnsweredByUserSchema),
});

export type ChoiceWithAnswers = z.infer<typeof ChoiceWithAnswersSchema>;

export const ChoicesResponseSchema = z.array(ChoiceResponseSchema);

export const ChoiceListResponseSchema = createListResponseSchema(ChoiceResponseSchema);

export type ChoiceListResponse = z.infer<typeof ChoiceListResponseSchema>;

// What players see while a question is live (no answer leaks)
export const PlayChoiceSchema = ChoiceResponseSchema.omit({
  isCorrect: true,
  explanation: true,
});

export type PlayChoice = z.infer<typeof PlayChoiceSchema>;
