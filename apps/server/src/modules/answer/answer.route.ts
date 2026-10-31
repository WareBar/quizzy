// answer.route.ts
import type { FastifyPluginAsync } from 'fastify';
import { AnswerService } from './answer.service.js';
import { QuestionService } from '../question/question.service.js';
import { AnswerController } from './answer.controller.js';
import { SubmitAnswer, SubmitAnswerResponse } from './answer.schema.js';

const answerRoutes: FastifyPluginAsync = async (fastify) => {
    const questionService = new QuestionService(fastify.prisma)
    const service = new AnswerService(fastify.prisma, questionService)
    const controller = new AnswerController(service)

    fastify.post<{ Body: SubmitAnswer }>(
        '/submitAnswer',
        {
            onRequest: [fastify.authenticate],
            schema: { body: SubmitAnswer, response: { 200: SubmitAnswerResponse } }
        },
        controller.submitAnswer
    );
}

export default answerRoutes;