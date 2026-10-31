import { PrismaClient } from "../../generated/prisma/client.js";
import type { CreateQuestion } from "./question.schema.js";
import { generateQuestionFromAI } from "../ai/ai.service.js";
import validateAIOutput from "./question.validate.js";


export class QuestionService {
    constructor(private prisma: PrismaClient){}

    /*
    creates question with choices simultaneously
    */
    async create(data: CreateQuestion) {
        const correctCount = data.choices.filter(c => c.isCorrect).length
        if (correctCount !== 1) {
            throw new Error(`Expected exactly 1 correct choice, got ${correctCount}`)
        }

        return this.prisma.question.create({
            data: {
                categoryId: data.categoryId,
                questionText: data.questionText,
                points: data.points,
                choices: {
                    create: data.choices.map(c => ({
                        choiceText: c.choiceText,
                        isCorrect: c.isCorrect,
                    }))
                }
            },
            include: {
                choices: { select: { id: true, choiceText: true } }
            }
        })
    }

    async generateQuestion(categoryId: string, topic: string, apiKey:string = "") {
        const category = await this.prisma.category.findUnique({where:{id:categoryId}})
        if (!category) {
            throw new Error(`Category not found: ${categoryId}`)
        }
        const raw = await generateQuestionFromAI(apiKey, category.name, topic, )
        const validated = validateAIOutput(raw) 

        return this.prisma.question.create({
            data: {
                categoryId,
                questionText: validated.questionText,
                points: validated.points,
                choices: {
                    create: validated.choices.map(c => ({
                        choiceText: c.choiceText,
                        explanation:c.explanation?? null,
                        isCorrect: c.isCorrect,
                    }))
                }
            },
            include: {
                choices: { select: { id: true, choiceText: true } }
            }
        })
    }

    async getChoice(questionId: string, choiceId: string) {
        const choice = await this.prisma.choice.findUnique({
            where: { id: choiceId },
            select: {
                id: true,
                isCorrect: true,
                questionId: true,
                explanation:true
            }
        });

        if (!choice || choice.questionId !== questionId) {
            return null; // choice doesn't exist or doesn't belong to this question
        }

        return choice;
    }


    // get questions by random, accepting category id 
    async getRandomQuestions(categoryId: string, count: number) {
        // cheap and operation efficient
        const randomIds = await this.prisma.$queryRaw<{ id: string }[]>`
            SELECT id FROM questions
            WHERE category_id = ${categoryId}
            ORDER BY RANDOM()
            LIMIT ${count}
        `;

        // get the ids in the object
        const ids = randomIds.map(q => q.id);

        // get all the question that has the randomuds
        const questions = await this.prisma.question.findMany({
            where: { id: { in: ids } },
            include: {
                choices: {
                    select: {
                        id: true,
                        choiceText: true,
                    }
                }
            }
        });

        // preserve the random order from the raw query
        const questionMap = new Map(questions.map(q => [q.id, q]));
        // matches and return
        return ids.map(id => questionMap.get(id)!);
    }

    async list(categoryId?:string){
        const questions = this.prisma.question.findMany({
            where: categoryId ? { categoryId } : undefined,
            include: {
                choices: { select: { id: true, choiceText: true } }
            }
        })
        return questions
    }

    async get(id:string){
        const question = this.prisma.question.findUnique({
            where: {id:id},
            include: {
                choices: {
                    select:{
                        id:true,
                        choiceText:true,
                    }
                }
            }
        })

        return question
    }

}


