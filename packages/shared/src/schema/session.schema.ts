import { z } from 'zod';
import { QuizResponseSchema } from './quiz.schema.js';
import { QuizMode, SessionStatus } from './enums.schema.js';
import { ParticipantResponseSchema } from './participant.schema.js';
import { createListResponseSchema, listPaginationSchema } from './pagination.schema.js';

// export const SessionStatus = z.enum(['LOBBY', 'ACTIVE', 'FINISHED']);
// export type SessionStatusType = z.infer<typeof SessionStatus>;

export const sessionSortable = [
  'id',
  'quizId',
  'mode',
  'joinCode',
  'status',
  'secondsPerQuestion',
  'currentQuestionIndex',
  'createdAt',
  'startedAt',
  'endedAt',
] as const;

export type SessionSortField = (typeof sessionSortable)[number];

export const listSessionQuery = z
  .object({
    quizId: z.uuid().optional(),
    joinCode: z.string().min(1).max(20).optional(),
    mode: QuizMode.optional(),
    status: SessionStatus.optional(),
    search: z.string().min(1).max(100).optional(),

    sort: z.enum(sessionSortable).default('createdAt'),
  })
  .extend(listPaginationSchema.shape);

export type ListSessionQuery = z.infer<typeof listSessionQuery>;

export const sessionFilters = {
  quizId: { op: 'equals' },
  joinCode: { op: 'equals' },
  mode: { op: 'equals' },
  status: { op: 'equals' },
  search: {
    fields: ['joinCode'],
    op: 'contains',
  },
} as const;

export const CreateSessionSchema = z.object({
  quizId: z.uuid(),
  mode: QuizMode.default('SOLO'),
  status: SessionStatus.default('LOBBY'),
  secondsPerQuestion: z
    .number()
    .int('Must be a whole number')
    .min(20, 'Must be at least 20')
    .default(20),

  currentQuestionIndex: z.number().int('Must be a whole number').min(0).optional().nullable(),
  questionStartedAt: z.coerce.date().optional().nullable(),

  startedAt: z.coerce.date().optional().nullable(),
  endedAt: z.coerce.date().optional().nullable(),
});

export type CreateSessionInput = z.infer<typeof CreateSessionSchema>;

export const UpdateSessionSchema = z.object({
  mode: QuizMode.optional(),
  status: SessionStatus.optional(),
  secondsPerQuestion: z
    .number()
    .int('Must be a whole number')
    .min(20, 'Must be at least 20')
    .optional(),

  currentQuestionIndex: z.number().int('Must be a whole number').min(0).optional().nullable(),
  questionStartedAt: z.coerce.date().optional().nullable(),

  startedAt: z.coerce.date().optional().nullable(),
  endedAt: z.coerce.date().optional().nullable(),
});

export type UpdateSessionInput = z.infer<typeof UpdateSessionSchema>;

export const SessionResponseSchema = CreateSessionSchema.extend({
  id: z.uuid(),
  joinCode: z.string().nullable(),
  currentQuestionIndex: z.number().int().nullable(),
  questionStartedAt: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  startedAt: z.coerce.date().nullable(),
  endedAt: z.coerce.date().nullable(),
  quiz: QuizResponseSchema.optional(),
  participants: z.array(ParticipantResponseSchema).optional(),
});

export type SessionResponse = z.infer<typeof SessionResponseSchema>;

export const SessionsResponseSchema = z.array(SessionResponseSchema);

export const SessionListResponseSchema = createListResponseSchema(SessionResponseSchema);

export type SessionListResponse = z.infer<typeof SessionListResponseSchema>;

// Kept for backwards compatibility with the original export name.
export const SessionListReponseSchema = SessionListResponseSchema;

// joinSession
export const JoinSessionSchema = z.object({
  sessionId: z.uuid(),
  joinCode: z.string(),
  userId: z.uuid(),
  nickname: z.string(),
});

export type JoinSessionInput = z.infer<typeof JoinSessionSchema>;
