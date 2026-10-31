import { Type, Static } from "@sinclair/typebox";
import { ChoiceResponse, CreateChoice } from "../choice/choice.schema.js";



export const CreateQuestion = Type.Object({
    categoryId: Type.String({ format: 'uuid' }),
    questionText: Type.String({ minLength: 1 }),
    points: Type.Integer({ minimum: 1 }),
    choices: Type.Array(CreateChoice, {
        minItems: 2,      // at least 2 options to make a question meaningful
        maxItems: 4,      
    }),
})

export type CreateQuestion = Static<typeof CreateQuestion>

export const QuestionResponse = Type.Object({
    id: Type.String({ format: 'uuid' }),
    categoryId: Type.String({ format: 'uuid' }),
    questionText: Type.String(),
    points: Type.Integer(),
    choices: Type.Array(ChoiceResponse),
    createdAt: Type.String(),
    updatedAt: Type.String(),
})

export type QuestionResponse = Static<typeof QuestionResponse>


// Shape of what the AI model returns — no id yet, isCorrect required (needed for validation)
export const AIRawQuestion = Type.Object({
    topicMatchesCategory: Type.Boolean(),
    mismatchReason: Type.Optional(Type.String()),
    questionText: Type.String(),
    points: Type.Integer(),
    choices: Type.Array(Type.Object({
        choiceText: Type.String(),
        isCorrect: Type.Boolean(),
        explanation: Type.Optional(Type.Union([Type.String(), Type.Null()])),
    }))
})
export type AIRawQuestion = Static<typeof AIRawQuestion>

// Shape of what gets returned to the API caller after DB insert — has id, no isCorrect (hidden from client)
export const AIGeneratedQuestion = Type.Object({
    id: Type.String(),
    categoryId: Type.String(),
    questionText: Type.String(),
    points: Type.Integer(),
    choices: Type.Array(Type.Object({
        id: Type.String(),
        choiceText: Type.String(),
        // isCorrect intentionally omitted — not returned to caller
    }))
})

export type AIGeneratedQuestion = Static<typeof AIGeneratedQuestion>

