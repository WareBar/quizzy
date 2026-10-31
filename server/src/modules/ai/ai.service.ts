import { GoogleGenAI, Type } from "@google/genai"

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        topicMatchesCategory: { type: Type.BOOLEAN },
        mismatchReason: { type: Type.STRING },
        questionText: { type: Type.STRING },
        points: { type: Type.INTEGER },
        choices: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    choiceText: { type: Type.STRING },
                    isCorrect: { type: Type.BOOLEAN },
                    // Only filled in for the correct choice
                    explanation: { type: Type.STRING, nullable: true },
                },
                required: ["choiceText", "isCorrect"]
            }
        }
    },
    required: ["topicMatchesCategory", "questionText", "points", "choices"]
}

export async function generateQuestionFromAI(apiKey:string, categoryName: string,topic: string) {
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
        model: "gemini-flash-latest",
        contents: `You are generating a quiz question for the category "${categoryName}", on the topic: "${topic}".

                    First, decide whether this topic genuinely belongs under the category "${categoryName}". Set "topicMatchesCategory" to true only if the topic is a reasonable fit for that category. If it does not fit, set it to false and briefly explain why in "mismatchReason", and you may leave questionText/points/choices minimal/empty in that case.

                    If the topic does fit, generate a quiz question about it. Exactly one choice must be correct, provide exactly 4 choices.

                    For the correct choice only, fill in "explanation" with 1-3 sentences explaining why that answer is correct. For the incorrect choices, omit "explanation" (or set it to null).`,
        config: {
            responseMimeType: "application/json",
            responseSchema,
        },
    })
    console.log(response)
    return JSON.parse(response.text)
}