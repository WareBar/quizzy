import { GoogleGenAI, Type } from "@google/genai"
import { AiQuizResponseSchema, type GenerateQuizInput } from "@quizzy/shared"

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        topicMatchesCategory: { type: Type.BOOLEAN },
        mismatchReason: { type: Type.STRING, nullable: true },
        questions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    questionText: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    choices: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                choiceText: { type: Type.STRING },
                                isCorrect: { type: Type.BOOLEAN },
                            },
                            required: ["choiceText", "isCorrect"]
                        }
                    }
                },
                required: ["questionText", "explanation", "choices"]
            }
        }
    },
    required: ["topicMatchesCategory", "mismatchReason", "questions"]
}

type GenerateQuizServiceInput = Omit<GenerateQuizInput, 'categoryId'> & { categoryName: string }

export async function generateQuizFromAI(apiKey: string, input: GenerateQuizServiceInput) {
    const { title, topic, categoryName, difficulty, questionCount } = input
    const ai = new GoogleGenAI({ apiKey })

    const response = await ai.models.generateContent({
        model: "gemini-flash-latest",
        contents: `You are generating a quiz titled "${title}" for the category "${categoryName}", on the topic: "${topic}".
                    The quiz difficulty is "${difficulty}".

                    First, decide whether this topic genuinely belongs under the category "${categoryName}". Set "topicMatchesCategory" to true only if the topic is a reasonable fit for that category. If it does not fit, set it to false and briefly explain why in "mismatchReason", and return an empty "questions" array.

                    If the topic does fit, generate exactly ${questionCount} quiz questions about it, appropriate for the "${difficulty}" difficulty.

                    For every question:
                    - Provide exactly 4 choices.
                    - Exactly one choice must be correct.
                    - Fill in "explanation" with 1-3 sentences explaining why the correct answer is right.

                    Return the questions in the "questions" array.`,
        config: {
            responseMimeType: "application/json",
            responseSchema,
        },
    })

    return AiQuizResponseSchema.parse(JSON.parse(response.text))
}
