import type { FastifyPluginAsync } from 'fastify';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { RegisterBody, LoginBody, AuthResponse } from './auth.schema.js';

const authRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new AuthService(fastify.prisma);
  const controller = new AuthController(service, fastify as any);

  fastify.post(
    '/register',
    { schema: { body: RegisterBody, response: { 201: AuthResponse } } },
    controller.register
  );

  fastify.post(
    '/login',
    { schema: { body: LoginBody, response: { 200: AuthResponse } } },
    controller.login
  );
};

export default authRoutes;