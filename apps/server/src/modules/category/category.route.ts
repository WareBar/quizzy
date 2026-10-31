import { type FastifyPluginAsync } from 'fastify';
import { CategoryController } from './category.controller.js';
import { CategoryService } from './category.service.js';
import { CreateCategory, CategoryResponse } from './category.schema.js';
import { Type } from '@sinclair/typebox';


const categoryRoutes: FastifyPluginAsync = async (fastify) => {
    const service = new CategoryService(fastify.prisma)
    const controller = new CategoryController(service)

    fastify.post(
        "/",
        { schema: {body:CreateCategory, response: { 201: CategoryResponse}}},
        controller.create
    )

    fastify.get(
        "/",
        { schema: {
            response: {
                200: Type.Array(CategoryResponse)
            }
        } },
        controller.list
    )
}

export default categoryRoutes