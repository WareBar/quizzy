import { Type, Static } from "@sinclair/typebox";

export const Answer = Type.Object({
    questionId: Type.String({format:"uuid"}),
    choiceId: Type.String({format:"uuid"}),
})
    
export const SubmitAnswer = Type.Object({
    answers: Type.Array(Answer)
})


export type SubmitAnswer = Static<typeof SubmitAnswer>

export const AnswerResponse = Type.Object({
    answerIsCorrect:Type.Boolean(),
    explanation: Type.Optional(Type.Union([Type.String(), Type.Null()])),
    questionId: Type.String({format:"uuid"}),
    choiceId: Type.String({format:"uuid"}),
    message: Type.String(),
})

export const SubmitAnswerResponse = Type.Object({
    answers: Type.Array(AnswerResponse)
})


export type SubmitAnswerResponse = Static<typeof SubmitAnswerResponse>



