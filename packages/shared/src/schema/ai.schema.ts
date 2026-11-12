import { z } from 'zod';
import { Difficulty } from './enums.schema.js';

export const GenerateQuizSchema = z.object({
  title: z.string().min(1, 'Title is required').max(120),
  topic: z.string().min(1, 'Topic is required').max(200),
  categoryId: z.uuid('Invalid category id'),
  difficulty: Difficulty,
  questionCount: z.number().int().min(1).max(20).default(5),
});

export type GenerateQuizInput = z.infer<typeof GenerateQuizSchema>;

export const AiChoiceSchema = z.object({
  choiceText: z.string().min(1),
  isCorrect: z.boolean(),
});

export type AiChoice = z.infer<typeof AiChoiceSchema>;

export const AiQuestionSchema = z.object({
  questionText: z.string().min(1),
  explanation: z.string().min(1),
  choices: z.array(AiChoiceSchema).length(4),
});

export type AiQuestion = z.infer<typeof AiQuestionSchema>;

export const AiQuizResponseSchema = z.object({
  topicMatchesCategory: z.boolean(),
  mismatchReason: z.string().nullable(),
  questions: z.array(AiQuestionSchema),
});

export type AiQuizResponse = z.infer<typeof AiQuizResponseSchema>;
