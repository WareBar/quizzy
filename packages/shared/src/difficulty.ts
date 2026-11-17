import type { DifficultyType } from "./schema/enums.schema.js"
import type { CreateQuestionInput } from "./schema/question.schema.js"

export type DifficultyOption = {
    id: DifficultyType
    value: string
    points: CreateQuestionInput["points"]
}

export const difficultyOptions: DifficultyOption[] = [
    { id: "EASY", value: "Easy", points: 20 },
    { id: "MEDIUM", value: "Medium", points: 40 },
    { id: "HARD", value: "Hard", points: 60 },
]

export const DIFFICULTY_POINTS: Record<DifficultyType, CreateQuestionInput["points"]> =
    Object.fromEntries(
        difficultyOptions.map((option) => [option.id, option.points])
    ) as Record<DifficultyType, CreateQuestionInput["points"]>

export const QUESTION_COUNTS: Record<string, number> = {
    EASY: 10,
    MEDIUM: 7,
    HARD: 5,
}

export const isDifficulty = (value: string): value is DifficultyType =>
    difficultyOptions.some((option) => option.id === value)
