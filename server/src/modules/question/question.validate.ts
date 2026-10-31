import { Value } from '@sinclair/typebox/value'
import { AIRawQuestion } from './question.schema.js'
import { ConflictError } from '../../errors.js'

function validateAIOutput(raw: unknown) {
    if (!Value.Check(AIRawQuestion, raw)) {
        const errors = [...Value.Errors(AIRawQuestion, raw)]
        throw new Error(`Invalid AI output: ${JSON.stringify(errors)}`)
    }

    if (!raw.topicMatchesCategory) {
        throw new Error(`Topic does not match category: ${raw.mismatchReason ?? 'no reason given'}`)
    }


    const correct = raw.choices.filter(c => c.isCorrect)


    const correctCount = correct.length
    if (correctCount !== 1) {
        throw new ConflictError('EXTRA_CHOICE_DETECTED',`Expected exactly 1 correct choice, got ${correctCount}`)
    }

    const correctAnswer = correct[0]
    if (!correctAnswer.explanation || correctAnswer.explanation === undefined){
        throw new ConflictError("CORRECT_CHOICE_NO_EXPLANATION","Correct choice do not have an explanation")
    }


    return raw
}

export default validateAIOutput