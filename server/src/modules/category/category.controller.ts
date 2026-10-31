import type { FastifyRequest, FastifyReply } from 'fastify';
import { CategoryService } from './category.service.js';
import type { CreateCategory } from './category.schema.js';


export class CategoryController {
      constructor(private categoryService: CategoryService) {}
    

      create = async (
        request: FastifyRequest<{ Body: CreateCategory }>,
        reply: FastifyReply
      ) => {
        const category = await this.categoryService.create(request.body)
        return reply.code(201).send(category)
      }

      list = async (
        request: FastifyRequest,
        reply: FastifyReply
      ) => {
        const categories = await this.categoryService.list()
        return reply.code(201).send(categories)
      }

}

