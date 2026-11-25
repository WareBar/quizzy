import Groq from "groq-sdk"
import { AiQuizResponseSchema, type GenerateQuizInput } from "@quizzy/shared"
import { ConflictError } from "../../errors.js"

const responseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        topicMatchesCategory: { type: "boolean" },
        mismatchReason: { type: ["string", "null"] },
        questions: {
            type: "array",
            items: {
                type: "object",
                additionalProperties: false,
                properties: {
                    questionText: { type: "string" },
                    explanation: { type: "string" },
                    choices: {
                        type: "array",
                        items: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                                choiceText: { type: "string" },
                                isCorrect: { type: "boolean" },
                            },
                            required: ["choiceText", "isCorrect"],
                        },
                    },
                },
                required: ["questionText", "explanation", "choices"],
            },
        },
    },
    required: ["topicMatchesCategory", "mismatchReason", "questions"],
}

type GenerateQuizServiceInput = Omit<GenerateQuizInput, "categoryId"> & { categoryName: string }

export async function generateQuizFromAI(apiKey: string, input: GenerateQuizServiceInput) {
    const { title, topic, categoryName, difficulty, questionCount } = input
    const groq = new Groq({ apiKey, maxRetries: 2 }) // auto-retries 429/5xx

    try {
        const res = await groq.chat.completions.create({
            model: "openai/gpt-oss-120b",
            temperature: 0.7,
            messages: [{
                role: "user",
                content:  `You are generating a quiz titled "${title}" for the category "${categoryName}", on the topic: "${topic}".
                        The quiz difficulty is "${difficulty}".

                        First, decide whether this topic genuinely belongs under the category "${categoryName}". Set "topicMatchesCategory" to true only if the topic is a reasonable fit for that category. If it does not fit, set it to false and briefly explain why in "mismatchReason", and return an empty "questions" array.

                        If the topic does fit, generate exactly ${questionCount} quiz questions about it, appropriate for the "${difficulty}" difficulty.

                        For every question:
                        - Provide exactly 4 choices.
                        - Exactly one choice must be correct.
                        - Fill in "explanation" with 1-3 sentences explaining why the correct answer is right.

                        Return the questions in the "questions" array.`,
            }],
            response_format: {
                type: "json_schema",
                json_schema: { name: "quiz", strict: true, schema: responseSchema },
            },
        })
        return AiQuizResponseSchema.parse(JSON.parse(res.choices[0].message.content!))
    } catch {
        throw new ConflictError("AI_GENERATE_FAILED", "AI quiz generation failed")
    }
}