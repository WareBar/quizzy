import type { FastifyPluginAsync } from 'fastify';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import {
  AuthLoginSchema,
  AuthResponseSchema,
  CsrfResponseSchema,
  CreateUserSchema,
  GoogleLoginSchema,
} from '@quizzy/shared';

const authRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new AuthService(fastify.prisma, fastify);
  const controller = new AuthController(service, fastify);

  fastify.get(
    '/csrf',
    { schema: { response: { 200: CsrfResponseSchema } } },
    controller.csrf
  );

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

  fastify.post(
    '/google',
    { 
      config:{
        rateLimit:{
          max:10,
          timeWindow: '1 minute',
          keyGenerator: (req) => req.ip
        }
      },
      schema: { body: GoogleLoginSchema, response: { 200: AuthResponseSchema } } },
      controller.googleLogin
    );


  fastify.post(
    '/refresh',
    {
      config: {
        rateLimit: {
          max: 30,
          timeWindow: '1 minute',
          keyGenerator: (req) => req.ip,
        },
      },
      schema: { response: { 200: AuthResponseSchema } },
    },
    controller.refresh
  );

  fastify.post('/logout', controller.logout);
};

export default authRoutes;
