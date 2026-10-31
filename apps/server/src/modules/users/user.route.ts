import type { FastifyPluginAsync } from 'fastify';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { UserResponse } from './user.schema.js';
import { Type } from '@sinclair/typebox';

const userRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new UserService(fastify.prisma);
  const controller = new UserController(service);

  fastify.get(
    '/',
    { 
      onRequest: [fastify.authenticate],
      schema: { response: { 200: Type.Array(UserResponse) } } },
    controller.list
  );
};

export default userRoutes;
