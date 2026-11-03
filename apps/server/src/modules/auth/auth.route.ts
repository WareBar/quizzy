import type { FastifyPluginAsync } from 'fastify';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthLoginSchema, AuthResponseSchema, CreateUserSchema } from '@quizzy/shared';

const authRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new AuthService(fastify.prisma);
  const controller = new AuthController(service, fastify as any);

  fastify.post(
    '/register',
    { schema: { body: CreateUserSchema, response: { 201: AuthResponseSchema } } },
    controller.register
  );

  fastify.post(
    '/login',
    { schema: { body: AuthLoginSchema, response: { 200: AuthResponseSchema } } },
    controller.login
  );
};

export default authRoutes;