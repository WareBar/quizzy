import { z } from 'zod';
import { SessionStatus } from './enums.schema.js';
import { QuizMode } from './enums.schema.js';


export const LeaderboardEntrySchema = z.object({
  participantId: z.uuid(),
  nickname: z.string(),
  totalPoints: z.number().int(),
});
export const LeaderboardListSchema = z.array(LeaderboardEntrySchema)

export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>
export type LeaderboardList = z.infer<typeof LeaderboardListSchema>

export const ClientQuestionSchema = z.object({
  id: z.uuid(),
  questionText: z.string(),
  points: z.number().int(),
  index: z.number().int(),
  total: z.number().int(),
  choices: z.array(z.object({ id: z.uuid(), choiceText: z.string() })), // never isCorrect
});

export type ClientQuestion = z.infer<typeof ClientQuestionSchema>;

export const RoomSnapshotSchema = z.object({
  sessionId: z.uuid(),
  sessionHostId: z.uuid(),
  quizTitle: z.string(),
  joinCode: z.string(),
  status: SessionStatus,
  mode: QuizMode,
  secondsPerQuestion: z.number().int(),
  currentQuestion: ClientQuestionSchema.nullable(),
  questionStartedAt: z.string().nullable(),
  participants: z.array(z.object({ id: z.uuid(), nickname: z.string() })),
  leaderboard: LeaderboardListSchema,
});

export type RoomSnapshot = z.infer<typeof RoomSnapshotSchema>;

//what the client send
export const ClientEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('join'), nickname: z.string().min(1).max(50) }),
  z.object({ type: z.literal('ready') }),
  z.object({ type: z.literal('answer'), questionId: z.uuid(), choiceId: z.uuid() }),
  z.object({ type: z.literal('start') }),
  z.object({
    type: z.literal('next_question'),
    expectedQuestionIndex: z.number().int().nonnegative(),
    expectedStartedAt: z.string(),
  }),
  z.object({ type: z.literal('end') }),
]);
export type ClientEvent = z.infer<typeof ClientEventSchema>;


//what the server send to the browser
export const ServerEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('room_state'), payload: RoomSnapshotSchema }),
  z.object({ type: z.literal('participant_joined'), payload: z.object({ id: z.uuid(), nickname: z.string() }) }),
  z.object({ type: z.literal('participant_left'), payload: z.object({ participantId: z.uuid() }) }),
  z.object({ type: z.literal('question_started'), payload: ClientQuestionSchema.extend({ startedAt: z.string() }) }),
  z.object({ type: z.literal('answer_ack'), payload: z.object({ questionId: z.uuid(), isCorrect: z.boolean(), totalPoints: z.number().int() }) }),
  z.object({ type: z.literal('leaderboard'), payload: z.array(LeaderboardEntrySchema) }),
  z.object({ type: z.literal('session_finished'), payload: z.array(LeaderboardEntrySchema) }),
  z.object({ type: z.literal('error'), payload: z.object({ code: z.string(), detail: z.string() }) }),
]);
export type ServerEvent = z.infer<typeof ServerEventSchema>;


export const JoinSchema = z.object({joinCode:z.string()})
export type JoinType = z.infer<typeof JoinSchema>;



