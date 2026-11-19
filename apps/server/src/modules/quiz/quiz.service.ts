import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../../errors.js";
import { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { CreateQuizByModeSchema, DIFFICULTY_POINTS, QUESTION_COUNTS, UpdateQuizInput, UpdateQuizSchema, UserResponse, type DifficultyType } from "@quizzy/shared";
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
        return quiz;
    }

    async create(input: unknown, hostId:string){
        const data = CreateQuizByModeSchema.parse(input)
        // resolve questions BEFORE the transaction to keep it short
        let questionLinks: Prisma.QuizQuestionCreateWithoutQuizInput[]

        if (data.mode === 'SOLO') {

            if (!data.categoryId) {
                throw new ValidationError({
                    categoryId: 'A category is required when creating a solo quiz',
                })
            }

            const questions = await this.randomQuestionQuiz(data.categoryId, data.difficulty)
            // compute the permutation ONCE, otherwise every question can reuse the same position
            const positions = randomPositions(questions.length)

            questionLinks = questions.map((q, i) => ({
                position: positions[i],
                question: { connect: { id: q.id } },
            }))
        } else {
            questionLinks = data.questions.map((item, i) => ({
                position: i, // or randomPositions
                question: {
                    create: {
                    categoryId: item.categoryId,
                    questionText: item.questionText,
                    points: item.points,
                    choices: {
                        create: item.choices.map((c) => ({
                        choiceText: c.choiceText,
                        isCorrect: c.isCorrect,
                        explanation: c.explanation,
                        })),
                    },
                    },
                },
                }))
        }

    
        try{
            return await this.prisma.$transaction(async (tx)=>{
                
                const quiz =  await tx.quiz.create({
                    data: {
                        title: data.title,
                        categoryId: data.categoryId,
                        source: data.source,
                        hostId: hostId,
                        questions: {create: questionLinks}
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

                // if the quiz mode is SOLO, 
                // record the host as a participant
                //join and auto START the session
                if (data.mode === 'SOLO') {
                    await this.sessionService.join(session.id, hostId, "", tx) //nickname set to "", will be resetted in client join part
                    await this.sessionService.start(session.id, hostId, tx)
                }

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

        const [data, total] = await Promise.all([
            this.prisma.quiz.findMany({
                where,
                include:{
                    _count:{
                        select:{
                            questions:true,
                            sessions:true
                        }
                    },
                    category:{
                        select:{id:true, name:true}
                    }
                },
                orderBy: args.orderBy as Prisma.QuizOrderByWithRelationInput,
                take: args.take,
                skip: args.skip,
            }),
            this.prisma.quiz.count({ where }),
        ]);

        const results = data.map(({_count, ...quiz}) => ({
            ...quiz,
            questionCount: _count.questions,
            sessionCount: _count.sessions
        }))

        return { results, total };
    }


    private async randomQuestionQuiz(categoryId: string, difficulty: DifficultyType){
        const points = DIFFICULTY_POINTS[difficulty]
        const counts = QUESTION_COUNTS[difficulty]

        // get questions from this category in random and with limit
        //filtered by category and difficulty points
        const randomQuestionsId = await this.prisma.$queryRaw<{id:string}[]>`
        SELECT "id" FROM "questions"
        WHERE "category_id" = ${categoryId}
        AND "points" = ${points}
        ORDER BY RANDOM()
        LIMIT ${counts}
        `

        const ids = randomQuestionsId.map((q) => q.id);

        const randomQuestions = await this.prisma.question.findMany({
            where:{
                id: {
                    in: ids
                },
            },
            include:{
                choices: true
            }
        })

        if (randomQuestions.length < 1){
            throw new ConflictError(
                "NO_QUESTION",
                "No Question was randomized, possible issue on filter"
            )
        }

        return randomQuestions

    }

}