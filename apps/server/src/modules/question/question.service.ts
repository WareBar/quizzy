import { NotFoundError } from "../../errors.js";
import { Prisma, PrismaClient } from "../../generated/prisma/client.js";
import type { ListArgs } from "../../plugins/query-builder.js";


export class QuestionService {
    constructor(
        private prisma: PrismaClient,
    ){}

    async findById(id:string){
        const question = await this.prisma.question.findUnique({
            where: { id },
            include: { choices: true },
        })
        if (!question) throw new NotFoundError("QUESTION_NOT_FOUND",`Question with an ID of ${id} not found`)
        return question;
    }

    async list(args: ListArgs = {}, quizId?: string){
        const where = args.where as Prisma.QuestionWhereInput | undefined;

        const [data, total] = await Promise.all([
            this.prisma.question.findMany({
                where,
                include: {
                    choices: {
                        include: {
                            answers: {
                                where: quizId
                                    ? { participant: { session: { quizId } } }
                                    : undefined,
                                select: {
                                    participant: {
                                        select: {
                                            user: {
                                                select: {
                                                    id: true,
                                                    avatar: true,
                                                    username: true,
                                                },
                                            },
                                        },
                                    },
                                },
                                orderBy: { answeredAt: 'asc' },
                            },
                        },
                    },
                },
                orderBy: args.orderBy as Prisma.QuestionOrderByWithRelationInput | undefined,
                take: args.take,
                skip: args.skip
            }),
            this.prisma.question.count({ where })
        ]);

        const results = data.map((question) => ({
            ...question,
            choices: question.choices.map(({ answers, ...choice }) => ({
                ...choice,
                answeredBy: answers.map((answer) => answer.participant.user),
            })),
        }));

        return { results, total }
    }

}
