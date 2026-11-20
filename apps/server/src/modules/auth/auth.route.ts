import type { FastifyPluginAsync } from 'fastify';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthLoginSchema, AuthResponseSchema, CreateUserSchema } from '@quizzy/shared';

const authRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new AuthService(fastify.prisma);
  const controller = new AuthController(service, fastify as any);

  fastify.post(
    '/register',
    { 
      config:{
        rateLimit:{
          max:5,
          timeWindow: '10 minutes',
          keyGenerator: (req) => req.ip
        }
      },
      schema: { body: CreateUserSchema, response: { 201: AuthResponseSchema } } },
    controller.register
  );

  fastify.post(
    '/login',
    { 
      config:{
        rateLimit:{
          max:10,
          timeWindow: '1 minute',
          keyGenerator: (req) => req.ip
        }
      },
      schema: { body: AuthLoginSchema, response: { 200: AuthResponseSchema } } },
    controller.login
  );
};

export default authRoutes;