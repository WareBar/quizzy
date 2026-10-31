import { Type, Static } from "@sinclair/typebox"

export const CreateChoice = Type.Object({
    choiceText: Type.String({ minLength: 1 }),
    isCorrect: Type.Boolean(),
    explanation: Type.Optional(Type.Union([Type.String(), Type.Null()])),
})

export type CreateChoice = Static<typeof CreateChoice>


export const ChoiceResponse = Type.Object({
    id: Type.String({ format: 'uuid' }),
    choiceText: Type.String(),
})

export type ChoiceResponse = Static<typeof ChoiceResponse>

// Revealed — used AFTER the user has submitted an answer
export const ChoiceRevealResponse = Type.Object({
    id: Type.String({ format: 'uuid' }),
    choiceText: Type.String(),
    isCorrect: Type.Boolean(),
    explanation: Type.Optional(Type.Union([Type.String(), Type.Null()])),
})

export type ChoiceRevealResponse = Static<typeof ChoiceRevealResponse>

