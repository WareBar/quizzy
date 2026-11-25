//barrel file just re-exports everything:
import z from "zod";

export const idParams = z.object({ id: z.string().uuid() });
export type idParamsType = z.infer<typeof idParams>

export * from "./schema/stats.schema.js"
export * from "./schema/auth.schema.js"
export * from "./schema/enums.schema.js"
export * from "./schema/user.schema.js"
export * from "./schema/analytics.schema.js"
export * from "./schema/category.schema.js"
export * from "./schema/quiz.schema.js"
export * from "./schema/quiz-question.schema.js"
export * from "./schema/question.schema.js"
export * from "./schema/choice.schema.js"
export * from "./schema/session.schema.js"
export * from "./schema/participant.schema.js"
export * from "./schema/answer.schema.js"
export * from "./schema/pagination.schema.js"
export * from "./schema/quiz-with-session.schema.js"
export * from "./schema/session.events.schema.js"
export * from "./session-timer.js"
export * from "./schema/ai.schema.js"
export {
  difficultyOptions,
  DIFFICULTY_POINTS,
  QUESTION_COUNTS,
  isDifficulty,
  type DifficultyOption,
} from "./difficulty.js"
