import { BadRequestError, ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../../errors.js";
import { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { CreateSessionInput, CreateSessionSchema, RoomSnapshot } from "@quizzy/shared";
import { randomBytes } from "node:crypto";

const CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export class SessionService {
    constructor(private prisma: PrismaClient) {}

    async findById(id:string){
        const session = await this.prisma.quizSession.findUnique({where:{id}})
        if (!session) throw new NotFoundError("QUIZ_NOT_FOUND", `Quiz with an ID of ${id} not found`)
        return session
    }


    /*
    ! why accept db?
    ! so that we can use the session create inside the quiz transactional creation without triggering quiz_sessions_quiz_id_fkey
    ? because   quiz created with tx or transaction only exist inside that uncommited transaction
    ? and can't see quiz row yet, meaning that quiz.id is undefined hence the error of quiz_sessions_quiz_id_fkey
    */
    async create(input: unknown, db: Prisma.TransactionClient | PrismaClient = this.prisma) {
        const data: CreateSessionInput = CreateSessionSchema.parse(input)
        const generatedJoinCode = await this.generateJoinCode()

        try {
            return await db.quizSession.create({
                data: { ...data, joinCode: generatedJoinCode },
            })
        } catch (error) {
            throw new ConflictError('FAILED_TO_CREATE_SESSION', `${error}`)
        }
    }

    private async generateJoinCode(length = 6){
        const bytes = randomBytes(length);

        return Array.from(bytes)
            .map((byte) => CHARACTERS[byte % CHARACTERS.length])
            .join("");
    }

    async findByJoinCode(joinCode:string){
        const session = await this.prisma.quizSession.findUnique({
            where:{joinCode},
            include:{quiz:{select:{hostId:true}}}
        })

        if (!session) throw new NotFoundError("SESSION_NOT_FOUND", `No session with join code ${joinCode}`)
        return session
    }

    // function to get the state of the room
    // like the currentQuestion, current leaderboards
    // participants
    async getSnapshot(sessionId: string): Promise<RoomSnapshot> {
        const session = await this.prisma.quizSession.findUnique({
            where: { id: sessionId },
            include: {
            quiz: {
                include: {
                questions: {
                    orderBy: { position: 'asc' },
                    include: { question: { include: { choices: true } } },
                },
                },
            },
            participants: { include: { answers: { select: { totalPoints: true } } } },
            },
        });
        if (!session) throw new NotFoundError("SESSION_NOT_FOUND", "Session not found");

        const total = session.quiz.questions.length;
        const index = session.currentQuestionIndex;
        const current = index != null ? session.quiz.questions[index] : undefined;

        const leaderboard = session.participants
            .map((p) => ({
            participantId: p.id,
            nickname: p.nickname,
            totalPoints: p.answers.reduce((sum, a) => sum + a.totalPoints, 0),
            }))
            .sort((a, b) => b.totalPoints - a.totalPoints);

        return {
            sessionId: session.id,
            sessionHostId: session.quiz.hostId,
            quizTitle: session.quiz.title,
            joinCode: session.joinCode ?? '',
            status: session.status,
            mode: session.mode,
            secondsPerQuestion: session.secondsPerQuestion,
            questionStartedAt: session.questionStartedAt?.toISOString() ?? null,
            currentQuestion: current
            ? {
                id: current.question.id,
                questionText: current.question.questionText,
                points: current.question.points,
                index: index!,
                total,
                choices: current.question.choices.map((c) => ({ id: c.id, choiceText: c.choiceText })),
                }
            : null,
            participants: session.participants.map((p) => ({ id: p.id, nickname: p.nickname })),
            leaderboard,
        };
    }

    //function to join
    // upsert means update a record if it exists, and create otherwise
    async join(sessionId: string, userId: string, nickname: string, db: Prisma.TransactionClient | PrismaClient = this.prisma) {
        return await db.quizParticipant.upsert({
            where: { sessionId_userId: { sessionId, userId } },
            update: { nickname },
            create: { sessionId, userId, nickname },
        });
    }

    //private helper to assert host permission
    private async assertHost(sessionId: string, hostId: string, db: Prisma.TransactionClient | PrismaClient = this.prisma) {
        const session = await db.quizSession.findUnique({
            where: { id: sessionId },
            include: { quiz: { select: { hostId: true, _count: { select: { questions: true } } } } },
        });
        if (!session) throw new NotFoundError("SESSION_NOT_FOUND", "Session not found");
        if (session.quiz.hostId !== hostId) throw new ForbiddenError("PERMISSION_INVALID", "Only the host can do this");
    }

    // private helper to assert session status to prevent changes when finished 
    private async assertSessionStatus(sessionId, status='ACTIVE'){
        const session = await this.findById(sessionId)
        if (session.status !== status)
            throw new ValidationError({status:"session is not active"}, 'SESSION_NOT_ACTIVE','Session is not active, invalid operation')
    }

    //private validation, check if session current question is equal to the submitted submit answer
    private async assertIsCurrentQuestion(sessionId, questionId){
        const session = await this.prisma.quizSession.findUniqueOrThrow({
            where:{id:sessionId},
            include:{
                quiz:{
                    include:{
                        questions:{ orderBy: { position: 'asc' } }
                    }
                }
            }
        })
        const index = session.currentQuestionIndex;
        const current = index != null ? session.quiz.questions[index] : undefined;
        
        if(questionId !== current.questionId){
            throw new ValidationError({currentQuestion:'submitted question id is not the currernt question id'})
        }
    }

    //start function, only host can start
    async start(sessionId: string, hostId: string, db: Prisma.TransactionClient | PrismaClient = this.prisma) {
        await this.assertHost(sessionId, hostId, db);
        const session = await db.quizSession.findUnique({
            where: { id: sessionId },
            include: { quiz: { select: { hostId: true } } },
        });
        if (session.status !== 'LOBBY') throw new ConflictError("SESSION_ALREADY_STARTED", "Session is not in the lobby");

        return db.quizSession.update({
            where: { id: sessionId },
            data: {
            status: 'ACTIVE',
            startedAt: new Date(),
            currentQuestionIndex: 0,
            questionStartedAt: new Date(),
            },
        });
    }

    //function that next question
    // run inside the socket loop and not standard request cycle

    async nextQuestion(sessionId: string, hostId) {
        await this.assertSessionStatus(sessionId)
        const session = await this.prisma.quizSession.findUnique({
            where: {id:sessionId},
            include: { quiz: { select: { _count: { select: { questions: true } } } } },
        })
        const next = (session.currentQuestionIndex ?? -1) + 1;

        if (next >= session.quiz._count.questions) return this.finish(sessionId, hostId);

        return this.prisma.quizSession.update({
            where: { id: sessionId },
            data: { currentQuestionIndex: next, questionStartedAt: new Date() },
        });
    }


    async finish(sessionId: string, hostId) {
        await this.assertSessionStatus(sessionId)
        await this.assertHost(sessionId, hostId)
        return this.prisma.quizSession.update({
            where: { id: sessionId },
            data: { status: 'FINISHED', endedAt: new Date() },
        });
    }

    async submitAnswer(sessionId: string, participantId: string, questionId: string, choiceId: string) {
        console.log('SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS')
        await this.assertSessionStatus(sessionId)
        await this.assertIsCurrentQuestion(sessionId, questionId)
        console.log('11111111111111111111111111111111111111111111111111111111111111111111111111')
        console.log('SUBMITTED AN ANSWEEEERS')
        console.log(sessionId)
        console.log(questionId)

        const choice = await this.prisma.choice.findUnique({
            where: { id: choiceId },
            include: { question: { select: { points: true } } },
        });
        if (!choice || choice.questionId !== questionId) {
            throw new BadRequestError("INVALID_CHOICE", "Choice does not belong to this question");
        }

        //prevents speed-race bonus
        //if users simultaneously submit an answer, it will prevent them from reading correctSoFar value the same
        return this.prisma.$transaction(async (tx) => {
                // serialize all answer submissions within this session
                await tx.$queryRaw`SELECT id FROM quiz_sessions WHERE id = ${sessionId}::uuid FOR UPDATE`;

                const correctSoFar = await tx.userAnswer.count({
                    where: { questionId, isCorrect: true, participant: { sessionId } },
                });

                const speedBonus = choice.isCorrect && correctSoFar < 3 ? 3 - correctSoFar : 0;
                const totalPoints = choice.isCorrect ? choice.question.points + speedBonus : 0;
                console.log('TOTAL POOOOOINTS')
                console.log(totalPoints)
                
                try {
                    const createdData = await tx.userAnswer.create({
                        data: { participantId, questionId, choiceId, isCorrect: choice.isCorrect, totalPoints },
                    });
                    console.log('RECORDED ANSWERS', createdData);
                    return createdData
                } catch (e) {
                    console.error('CREATE ANSWER FAILED', e);
                    throw new ConflictError(e);
                }
            });
    }   

    // function to get the answers of the participant and the correct answer for review
    // returns participant answers
    // and the session/quiz questions
    async answerReview(sessionId: string, userId:string){
        const session = await this.prisma.quizSession.findUniqueOrThrow({
            where: { id: sessionId },
            select: { quiz: { select: { hostId: true } } },
        });
        const isHost = session.quiz.hostId === userId;

        const rows = await this.prisma.quizQuestion.findMany({
            where: { quiz: { sessions: { some: { id: sessionId } } } },
            orderBy: { position: 'asc' },
            select: {
                question: {
                    select: {
                        id: true,
                        questionText: true,
                        choices: {
                            select: {
                                id: true,
                                choiceText: true,
                                isCorrect: true,
                                explanation:true, 
                                answers: {
                                    where: { participant: { sessionId, ...(isHost? {}:{userId}) } }, // host: everyone, player: only theirs
                                    select: { 
                                        totalPoints:true,
                                        participant: { select: { id: true, nickname: true, userId:true } }
                                     },
                                },
                            },
                        },
                    },
                },
            },
        });

        const result = rows.map(({ question }) => ({
            id: question.id,
            questionText: question.questionText,
            explanation: question.choices.find((c) => c.explanation).explanation,
            choices: question.choices.map((c) => ({
                id: c.id,
                choiceText: c.choiceText,
                isCorrect: c.isCorrect,
                count: c.answers.length,
                answeredBy: c.answers.map((a) => ({...a.participant, totalPoints:a.totalPoints})),
            })),
        }));

        return result

    }


}