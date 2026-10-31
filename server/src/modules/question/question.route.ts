import { fastify, type FastifyPluginAsync } from "fastify";
import { QuestionService } from "./question.service.js";
import { QuestionController } from "./question.controller.js";
import {
  CreateQuestion,
  QuestionResponse,
  AIGeneratedQuestion,
} from "./question.schema.js";
import { Type } from "@sinclair/typebox";

const questionRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new QuestionService(fastify.prisma);
  const controller = new QuestionController(service, fastify as any);

  fastify.get(
    "/random",
    {
      schema: {
        querystring: Type.Object({
          categoryId: Type.String({ format: "uuid" }),
          count: Type.Number({ minimum: 1, maximum: 100, default: 10 }),
        }),
        response: {
          200: Type.Array(QuestionResponse),
        },
      },
    },
    controller.getRandomQuestions,
  );

  fastify.get(
    "/:id",
    {
      schema: {
        params: Type.Object({ id: Type.String({ format: "uuid" }) }),
        response: {
          200: QuestionResponse,
          404: Type.Object({ message: Type.String() }),
        },
      },
    },
    controller.get,
  );

  //get all questions
  fastify.get(
    "/",{
          schema: {
            querystring: Type.Object({
              categoryId: Type.Optional(Type.String({ format: "uuid" })),
            }),
            response: {
              200: Type.Array(QuestionResponse),
            },
          },
        },
      controller.list
  );

  fastify.post(
    "/generate_questions",
    {
      schema: {
        querystring: Type.Object({
          categoryId: Type.String({ format: "uuid" }),
          topic: Type.String(),
        }),
        response: {
          201: AIGeneratedQuestion,
        },
      },
    },
    controller.generateQuestion
    // async (request, reply) => {
    //   const { categoryId, topic } = request.query;

    //   const question = await controller.generateQuestion(
    //     categoryId,
    //     topic,
    //     fastify.config.GEMINI_API_KEY,
    //   );
    //   return reply.code(201).send(question);
    // },
  );
};

export default questionRoutes;
