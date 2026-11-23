import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
    quizFilters,
    quizSortable,
    type ListQuizQuery,
    UpdateQuizInput,
    CreateQuizByModeInput
} from "@quizzy/shared"
import { QuizService } from './quiz.service.js';
import { CategoryService } from '../category/category.service.js';
import { generateQuizFromAI } from '../ai/ai.service.js';
import { pageLink } from '../../utils/page.js';
import { idParamsType, type GenerateQuizInput } from '@quizzy/shared';

export class QuizController {
    constructor (
        private quizService: QuizService,
        private categoryService: CategoryService,
        private fastify: FastifyInstance
    ){}

    findById = async (
        request: FastifyRequest<{ Params: idParamsType}>,
        reply: FastifyReply
    ) => {
        const {id} = request.params
        return this.quizService.findBy(id)
    }

    create = async (
        request: FastifyRequest<{Body:CreateQuizByModeInput}>,
        reply: FastifyReply
    ) => {
        return this.quizService.create(request.body, request.user.id)
    }

    update = async (
        request: FastifyRequest<{ Params: idParamsType; Body: UpdateQuizInput }>,
        reply: FastifyReply
    ) => {
        return this.quizService.update(request.params.id, request.body, request.user.id)
    }

    generate = async (
        request: FastifyRequest<{ Body: GenerateQuizInput }>,
        reply: FastifyReply
    ) => {
        const { categoryId, ...rest } = request.body
        const category = await this.categoryService.findById(categoryId)
        return generateQuizFromAI(this.fastify.config.GEMINI_API_KEY, {
            ...rest,
            categoryName: category.name,
        })
    }

    list = async (
        request: FastifyRequest<{ Querystring: ListQuizQuery }>,
        reply: FastifyReply,
    ) => {
        const query = request.query;
        const args = this.fastify.buildListArgs(query, {
        filters: quizFilters,
        sortable: quizSortable,
        defaultSort: quizSortable[0],
        });

        const { results, total } = await this.quizService.list(args, query.hostId);

        const page = query.page;
        const pageSize = query.page_size;
        const totalPages = Math.ceil(total / pageSize);

        return reply.send({
        status: 'success',
        total,
        page,
        page_size: pageSize,
        total_pages: totalPages,
        next: page < totalPages ? pageLink(request.url, page + 1, pageSize) : null,
        previous: page > 1 ? pageLink(request.url, page - 1, pageSize) : null,
        results,
        });
    };

    


}

