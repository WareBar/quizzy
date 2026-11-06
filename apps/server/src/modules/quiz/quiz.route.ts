import fastify, { type FastifyPluginAsync } from 'fastify';
import { QuizController } from './quiz.controller.js';
import { QuizService } from './quiz.service.js';

import { 
    CreateQuizWithQuestionsSchema,
    QuizListResponseSchema,
    QuizResponseSchema,
    QuizWithSessionResponseSchema,
    UpdateQuizSchema,
    listQuizQuery
} from '@quizzy/shared';
import { SessionService } from '../session/session.service.js';
import { idParams } from '@quizzy/shared';


const quizRoutes: FastifyPluginAsync = async (fastify) => {
    const sessionService = new SessionService(fastify.prisma)
    const service = new QuizService(fastify.prisma, sessionService)
    const controller = new QuizController(service, fastify)

    fastify.get(
        "/",
        {
            onRequest:[fastify.authenticate],
            schema:{
                querystring: listQuizQuery,
                response:{200: QuizListResponseSchema}
            }
        }, controller.list
    )


    fastify.post(
        "/",
        {
            onRequest:[fastify.authenticate],
            schema:{
                body:CreateQuizWithQuestionsSchema,
                response:{201:QuizWithSessionResponseSchema}
            }
        }, controller.create
    )

    fastify.get(
        "/:id",
        {
            schema:{
                params:idParams,
                response:{
                    200: QuizResponseSchema
                }
            }
        }, controller.findById
    )

    fastify.patch(
        "/:id",
        {
            schema:{
                params: idParams,
                body: UpdateQuizSchema,
                response: {
                    200: QuizListResponseSchema
                }
            }
        }, controller.update
    )
}


export default quizRoutes