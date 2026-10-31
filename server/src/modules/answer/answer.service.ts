import { ConflictError, NotFoundError } from "../../errors.js";
import { PrismaClient } from "../../generated/prisma/client.js";
import { QuestionService } from "../question/question.service.js";
import { SubmitAnswer, SubmitAnswerResponse } from "./answer.schema.js";



export class AnswerService {
    constructor(
        private prisma: PrismaClient,
        private questionService: QuestionService
    ){}

    async submitAnswer(userId: string, answers: SubmitAnswer["answers"]):Promise<SubmitAnswerResponse["answers"]> {
        if (answers.length === 0){
            throw new ConflictError("ANSWERS_REQUIRED","No answer has been passed")
        }

        const correctness = await Promise.all(
            answers.map(({ questionId, choiceId }) => this.isCorrect(questionId, choiceId))
        );

        const recordResults = await this.recordAnswer(userId, answers);

        return answers.map((answer, i) => ({
            answerIsCorrect: correctness[i]['isCorrect'],
            explanation: correctness[i]["explanation"],
            questionId: answer.questionId,
            choiceId: answer.choiceId,
            message: recordResults[i]
        }));
    }

    //Private function
    private async isCorrect(questionId: string, choiceId: string) {
        const choice = await this.questionService.getChoice(questionId, choiceId);

        if (!choice) {
            throw new NotFoundError('CHOICE_NOT_FOUND',`Choice ${choiceId} not found for question ${questionId}`);
        }
        

        return {
            "isCorrect":choice.isCorrect,
            "explanation": choice.explanation?? null
        };
    }
    
    private async recordAnswer(userId: string, answers: { questionId: string; choiceId: string }[]) {
        if (answers.length === 0){
            throw new ConflictError("ANSWERS_REQUIRED","No answer has been passed")
        }

        // Bulk insert — single round tripx`
        await this.prisma.userAnswer.createMany({
            data: answers.map(({ questionId, choiceId }) => ({
                userId,
                questionId,
                choiceId
            }))
        });

        // Fetch question text for the recorded answers to build messages
        const questionIds = answers.map(a => a.questionId);
        const questions = await this.prisma.question.findMany({
            where: { id: { in: questionIds } },
            select: { id: true, questionText: true }
        });

        const questionMap = new Map(questions.map(q => [q.id, q.questionText]));

        return answers.map(({ questionId }) => 
            `Answer for ${questionMap.get(questionId)} has been recorded`
        );
    }

}