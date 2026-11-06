
// this separation of enums is important to avoid circular import between the schemas
import { z } from 'zod';

export const QuizSource = z.enum(['MANUAL', 'AI']);
export type QuizSourceType = z.infer<typeof QuizSource>;

export const QuizMode = z.enum(['SOLO', 'LIVE']);
export type QuizModeType = z.infer<typeof QuizMode>;

export const SessionStatus = z.enum(['LOBBY', 'ACTIVE', 'FINISHED']);
export type SessionStatusType = z.infer<typeof SessionStatus>;