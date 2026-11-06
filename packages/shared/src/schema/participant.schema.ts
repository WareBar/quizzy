import { z } from 'zod';
import { AnswerResponseSchema } from './answer.schema.js';
import { UserResponseSchema } from './user.schema.js';
import { createListResponseSchema, listPaginationSchema } from './pagination.schema.js';

export const participantSortable = [
  'id',
  'sessionId',
  'userId',
  'nickname',
  'joinedAt',
] as const;

export type ParticipantSortField = (typeof participantSortable)[number];

export const listParticipantQuery = z
  .object({
    sessionId: z.uuid().optional(),
    userId: z.uuid().optional(),
    nickname: z.string().min(1).max(50).optional(),
    search: z.string().min(1).max(100).optional(),

    sort: z.enum(participantSortable).default('joinedAt'),
  })
  .extend(listPaginationSchema.shape);

export type ListParticipantQuery = z.infer<typeof listParticipantQuery>;

export const participantFilters = {
  sessionId: { op: 'equals' },
  userId: { op: 'equals' },
  nickname: { op: 'contains' },
  search: {
    fields: ['nickname'],
    op: 'contains',
  },
} as const;

export const CreateParticipantSchema = z.object({
  sessionId: z.uuid(),
  userId: z.uuid(),
  nickname: z.string().min(1, 'Nickname is required').max(50),
  joinedAt: z.coerce.date().optional(),
});

export type CreateParticipantInput = z.infer<typeof CreateParticipantSchema>;

export const UpdateParticipantSchema = z.object({
  nickname: z.string().min(1, 'Nickname is required').max(50).optional(),
  joinedAt: z.coerce.date().optional(),
});

export type UpdateParticipantInput = z.infer<typeof UpdateParticipantSchema>;

export const ParticipantResponseSchema = CreateParticipantSchema.extend({
  id: z.uuid(),
  joinedAt: z.coerce.date(),
  user: UserResponseSchema.optional(),
  answers: z.array(AnswerResponseSchema).optional(),
});

export type ParticipantResponse = z.infer<typeof ParticipantResponseSchema>;

export const ParticipantsResponseSchema = z.array(ParticipantResponseSchema);

export const ParticipantListResponseSchema = createListResponseSchema(
  ParticipantResponseSchema,
);

export type ParticipantListResponse = z.infer<typeof ParticipantListResponseSchema>;
