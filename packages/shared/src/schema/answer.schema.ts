import { z } from 'zod';
import { ChoiceResponseSchema } from './choice.schema.js';
import { QuestionResponseSchema } from './question.schema.js';
import {
  booleanFilterSchema,
  createListResponseSchema,
  listPaginationSchema,
} from './pagination.schema.js';

export const answerSortable = [
  'id',
  'participantId',
  'questionId',
  'choiceId',
  'isCorrect',
  'totalPoints',
  'answeredAt',
] as const;

export type AnswerSortField = (typeof answerSortable)[number];

export const listAnswerQuery = z
  .object({
    participantId: z.uuid().optional(),
    questionId: z.uuid().optional(),
    choiceId: z.uuid().optional(),
    isCorrect: booleanFilterSchema.optional(),
    totalPoints: z.coerce.number().int().min(0).optional(),

    sort: z.enum(answerSortable).default('answeredAt'),
  })
  .extend(listPaginationSchema.shape);

export type ListAnswerQuery = z.infer<typeof listAnswerQuery>;

export const answerFilters = {
  participantId: { op: 'equals' },
  questionId: { op: 'equals' },
  choiceId: { op: 'equals' },
  isCorrect: { op: 'equals' },
  totalPoints: { op: 'equals' },
} as const;

export const CreateAnswerSchema = z.object({
  participantId: z.uuid(),
  questionId: z.uuid(),
  choiceId: z.uuid(),
  isCorrect: z.boolean(),
  totalPoints: z.number().int().min(0).default(0),
  answeredAt: z.coerce.date().optional(),
});

export type CreateAnswerInput = z.infer<typeof CreateAnswerSchema>;

export const UpdateAnswerSchema = z.object({
  isCorrect: z.boolean().optional(),
  totalPoints: z.number().int().min(0).optional(),
  answeredAt: z.coerce.date().optional(),
});

export type UpdateAnswerInput = z.infer<typeof UpdateAnswerSchema>;

export const AnswerResponseSchema = CreateAnswerSchema.extend({
  id: z.uuid(),
  answeredAt: z.coerce.date(),
  question: QuestionResponseSchema.optional(),
  choice: ChoiceResponseSchema.optional(),
});

export type AnswerResponse = z.infer<typeof AnswerResponseSchema>;

export const AnswersResponseSchema = z.array(AnswerResponseSchema);

export const AnswerListResponseSchema = createListResponseSchema(AnswerResponseSchema);

export type AnswerListResponse = z.infer<typeof AnswerListResponseSchema>;

export const QuestionAnswersSchema = z.object({
  id: z.uuid(),
  questionText: z.string(),
  explanation: z.string(),
  choices: z.array(
    z.object({
      id: z.uuid(),
      choiceText: z.string(),
      isCorrect: z.boolean(),
      count: z.number().int(),
      answeredBy: z.array(
        z.object({
          id: z.uuid(),
          avatar: z.string().nullable(),
          username: z.string(),
          nickname: z.string(),
          userId: z.uuid(),
          totalPoints: z.number(),
        }),
      ),
    }),
  ),
});

export type QuestionAnswers = z.infer<typeof QuestionAnswersSchema>;

export const QuestionAnswersListSchema = z.array(QuestionAnswersSchema);

export type QuestionAnswersList = z.infer<typeof QuestionAnswersListSchema>;