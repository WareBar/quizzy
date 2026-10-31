import type { FastifyRequest, FastifyReply } from 'fastify';
import { QuestionService } from './question.service.js';
import type { CreateQuestion, QuestionResponse, AIGeneratedQuestion } from './question.schema.js';


export class QuestionController {
    constructor(private questionService: QuestionService, private fastify: FastifyRequest['server']){}


    create = async (
        request: FastifyRequest<{ Body: CreateQuestion }>,
        reply: FastifyReply
    ) => {
        const question = await this.questionService.create(request.body)
        return reply.code(201).send(question)
    }



    getRandomQuestions = async (
        request: FastifyRequest<{ Params: {categoryId:string, count:number} }>,
        reply: FastifyReply) => {
        const questions = await this.questionService.getRandomQuestions(request.params.categoryId, request.params.count)
        return reply.code(200).send(questions)
    }
    

    get = async (
        request: FastifyRequest<{ Params: {id:string} }>,
        reply: FastifyReply
    ) => {
        const question = await this.questionService.get(request.params.id)
        return reply.code(200).send(question)
    }

    list = async (
        request: FastifyRequest<{ Body: {categoryId:string} }>,
        reply: FastifyReply
    ) => {
        const categoryId = request.body?.categoryId
        const questions = await this.questionService.list(categoryId?? undefined)
        return reply.code(200).send(questions)
    }


    generateQuestion = async (
        request: FastifyRequest<{Querystring: {
            categoryId:string, topic:string, apiKey:string
        }}>,
        reply: FastifyReply
    ) => {
        const {categoryId, topic, apiKey} = request.query
        const question = await this.questionService.generateQuestion(categoryId, topic, apiKey)
        return reply.code(201).send(question)
    }


    

}


