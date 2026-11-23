import { type FastifyPluginAsync } from 'fastify';
import { CategoryController } from './category.controller.js';
import { CategoryService } from './category.service.js';
import {
  CategoryWithCountListResponseSchema,
  listCategoryQuery,
} from '@quizzy/shared';


const categoryRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new CategoryService(fastify.prisma, fastify.cache);
  const controller = new CategoryController(service, fastify);

  fastify.get(
    "/",
    {
        onRequest:[fastify.authenticate],
        schema:{
          querystring: listCategoryQuery,
          response:{200: CategoryWithCountListResponseSchema},
        },
    }, controller.list
  )
}

export default categoryRoutes
