import { type FastifyPluginAsync } from 'fastify';
import { QuizController } from './quiz.controller.js';
import { QuizService } from './quiz.service.js';
import { CategoryService } from '../category/category.service.js';

import { 
    QuizListResponseSchema,
    QuizResponseSchema,
    QuizWithSessionResponseSchema,
    UpdateQuizSchema,
    GenerateQuizSchema,
    AiQuizResponseSchema,
    listQuizQuery,
    CreateQuizByModeSchema,
    QuizListWithMetaDataSchema
} from '@quizzy/shared';
import { SessionService } from '../session/session.service.js';
import { idParams } from '@quizzy/shared';


const quizRoutes: FastifyPluginAsync = async (fastify) => {
    const sessionService = new SessionService(fastify.prisma)
    const service = new QuizService(fastify.prisma, sessionService, fastify.cache)
    const categoryService = new CategoryService(fastify.prisma, fastify.cache)
    const controller = new QuizController(service, categoryService, fastify)

    fastify.post(
        "/generate",
        {
            onRequest:[fastify.authenticate],
            schema:{
                body:GenerateQuizSchema,
                response:{200:AiQuizResponseSchema}
            }
        }, controller.generate
    )

    fastify.get(
        "/",
        {
            onRequest:[fastify.authenticate],
            schema:{
                querystring: listQuizQuery,
                response:{200: QuizListWithMetaDataSchema}
            }
        }, controller.list
    )


    fastify.post(
        "/",
        {
            onRequest:[fastify.authenticate],
            schema:{
                body:CreateQuizByModeSchema,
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
                    200: QuizResponseSchema
                }
            }
        }, controller.update
    )
}


export default quizRoutes