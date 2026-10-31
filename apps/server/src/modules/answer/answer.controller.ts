import type { FastifyRequest, FastifyReply } from 'fastify';
import { AnswerService } from './answer.service.js';
import type { SubmitAnswer } from './answer.schema.js';

export class AnswerController {
    constructor(private answerService: AnswerService){}

    submitAnswer = async (
        request: FastifyRequest<{ Body: SubmitAnswer }>,
        reply: FastifyReply
    ) => {
        const userId = request.user.id
        const { answers } = request.body;
        const answer = await this.answerService.submitAnswer(userId, answers)
        return reply.code(201).send(answer)
    }
}

