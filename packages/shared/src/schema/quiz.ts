import { z } from "zod";

export const QuizSource = z.enum(["MANUAL", "AI"]);
export const QuizMode = z.enum(["SOLO", "LIVE"]);
export const SessionStatus = z.enum(["LOBBY", "ACTIVE", "FINISHED"]);

export const choiceInput = z.object({
  choiceText: z.string().min(1),
  isCorrect: z.boolean(),
  explanation: z.string().optional(),
});

export const questionInput = z.object({
  questionText: z.string().min(1),
  points: z.number().int().positive().default(1),
  choices: z
    .array(choiceInput)
    .min(2)
    .refine((c) => c.filter((x) => x.isCorrect).length === 1, {
      message: "Exactly one choice must be correct",
    }),
});

export const createQuizSchema = z.object({
  title: z.string().min(1).max(120),
  categoryId: z.uuid().optional(),
  source: QuizSource.default("MANUAL"),
  questions: z.array(questionInput).min(1),
});

export const generateQuizSchema = z.object({
  topic: z.string().min(2),
  numQuestions: z.number().int().min(1).max(20),
});

export const joinSessionSchema = z.object({
  joinCode: z.string().length(6),
  nickname: z.string().min(1).max(30),
});

export const submitAnswerSchema = z.object({
  questionId: z.uuid(),
  choiceId: z.uuid(),
});

// Types inferred from the schemas
export type CreateQuizInput = z.infer<typeof createQuizSchema>;
export type GenerateQuizInput = z.infer<typeof generateQuizSchema>;
export type JoinSessionInput = z.infer<typeof joinSessionSchema>;
export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;