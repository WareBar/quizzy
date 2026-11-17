// create to avoid circular import errors between quiz and session schema

import { z } from 'zod';
import { QuizResponseSchema } from './quiz.schema.js';
import { SessionResponseSchema } from './session.schema.js';

export const QuizWithSessionResponseSchema = z.object({
  quiz: QuizResponseSchema,
  session: SessionResponseSchema,
});

export type QuizWithSessionResponse = z.infer<typeof QuizWithSessionResponseSchema>;