import type { FastifyPluginAsync } from 'fastify';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { UserResponseSchema } from '@quizzy/shared';

const userRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new UserService(fastify.prisma);
  const controller = new UserController(service);

  fastify.get(
    '/me',
    { 
      onRequest: [fastify.authenticate],
      schema: { response: { 200: UserResponseSchema} } },
      async (request, reply)=>{
        const user = request.user
        return controller.findById(user.id)
      }
    
  );
  
  fastify.get<{Params: {id:string}}>(
    '/stats',
    {onRequest:[fastify.authenticate]},
    controller.stats
  )
};

export default userRoutes;
