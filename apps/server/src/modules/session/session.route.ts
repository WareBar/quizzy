import { JoinSchema } from '@quizzy/shared';
import { SessionController } from './service.controller.js';
import { SessionService } from './session.service.js';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

const sessionRoutes: FastifyPluginAsyncZod = async (fastify) => {
  const service = new SessionService(fastify.prisma);
  const controller = new SessionController(service, fastify.questionTimers);

  fastify.get(
    '/:joinCode',
    { schema: { params: JoinSchema }, onRequest:[fastify.authenticate] },
    controller.findByJoinCode,
  );

  fastify.post<{ Params: { id: string } }>(
    '/:id/start',
    { onRequest: [fastify.authenticate] },
    controller.start,
  );

  fastify.post<{ Params: { id: string } }>(
    '/:id/end',
    { onRequest: [fastify.authenticate] },
    controller.finish,
  );

  fastify.get<{ Params: {id:string}}> (
    '/:id/answers',
    {onRequest: [fastify.authenticate]},
    controller.reviewAnswer
  )
};

export default sessionRoutes;
