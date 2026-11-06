import { ConflictError, NotFoundError } from "../../errors.js";
import { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { CreateSessionInput, CreateSessionSchema } from "@quizzy/shared";
import { randomBytes } from "node:crypto";

const CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export class SessionService {
    constructor(private prisma: PrismaClient) {}

    async findBy(id:string){
        const session = await this.prisma.quizSession.findUnique({where:{id}})
        if (!session) throw new NotFoundError("QUIZ_NOT_FOUND", `Quiz with an ID of ${id} not found`)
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



}