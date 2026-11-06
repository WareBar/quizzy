import { ConflictError, ForbiddenError, NotFoundError } from "../../errors.js";
import { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { CreateQuizWithQuestionInput, CreateQuizWithQuestionsSchema, UpdateQuizInput, UpdateQuizSchema } from "@quizzy/shared";
import { SessionService } from "../session/session.service.js";
import type { ListArgs } from '../../plugins/query-builder.js';

const randomPositions = (count: number) => {
    const positions = Array.from({ length: count }, (_, index) => index + 1)

    for (let i = positions.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[positions[i], positions[j]] = [positions[j], positions[i]]
    }

    return positions
}

export class QuizService {
    constructor(
        private prisma: PrismaClient,
        private sessionService: SessionService,
    ) {}


    async findBy(id:string){
        const quiz = await this.prisma.quiz.findUnique({where:{id}})
        if (!quiz) throw new NotFoundError("QUIZ_NOT_FOUND", `Quiz with an ID of ${id} not found`)
    }

    async create(input: unknown, hostId:string){
        // parse the input against createquizwithquestion schema
        const data: CreateQuizWithQuestionInput = CreateQuizWithQuestionsSchema.parse(input)
        const positions = randomPositions(data.questions.length)
    
        try{
            return await this.prisma.$transaction(async (tx)=>{
                
                const quiz =  await tx.quiz.create({
                    data: {
                        title: data.title,
                        categoryId: data.categoryId,
                        source: data.source,
                        hostId: hostId,
        
                        questions: {
                            create: data.questions.map((item, index) => ({
                                position: positions[index],
        
                                question: {
                                create: {
                                    categoryId: item.categoryId,
                                    questionText: item.questionText,
                                    points: item.points,
        
                                    choices: {
                                        create: item.choices.map((choice) => ({
                                            choiceText: choice.choiceText,
                                            isCorrect: choice.isCorrect,
                                            explanation: choice.explanation,
                                        })),
                                    },
                                },
                                },
                            })),
                        },
                    },
                    include: {
                        questions: {
                        orderBy: {
                            position: 'asc',
                        },
                        include: {
                            question: {
                            include: {
                                choices: true,
                            },
                            },
                        },
                        },
                    },
                });



                const session = await this.sessionService.create({
                    ...data,
                    quizId: quiz.id,
                }, tx)

                return {
                    quiz,
                    session
                }

            })
        } catch(error){
            throw new ConflictError('FAILED_TO_CREATE_QUIZ',`${error}`)
        }
    }

    async update(id:string, input: unknown, userId:string){

        const data: UpdateQuizInput = UpdateQuizSchema.parse(input)

        // find if the user is the host
        const quiz = await this.prisma.quiz.findUnique({
            where: { id },
            select: { hostId: true },
        })

        if (!quiz) {
            throw new NotFoundError('QUIZ_NOT_FOUND', 'Quiz not found')
        }
        if (quiz.hostId !== userId) {
            throw new ForbiddenError('PERMISSION_INVALID', 'You do not have enough permission for this')
        }

        // update
        return this.prisma.quiz.update({
            where: { id },
            data,
        })


    }



    async list(args: ListArgs) {
        const where = args.where as Prisma.QuizWhereInput;

        const [results, total] = await Promise.all([
            this.prisma.quiz.findMany({
                where,
                orderBy: args.orderBy as Prisma.QuizOrderByWithRelationInput,
                take: args.take,
                skip: args.skip,
            }),
            this.prisma.quiz.count({ where }),
        ]);

        return { results, total };
    }

}