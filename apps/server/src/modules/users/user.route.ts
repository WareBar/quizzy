import type { FastifyPluginAsync } from 'fastify';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { ChangePasswordSchema, SuccessMessageSchema, UpdateUserSchema, UserResponseSchema } from '@quizzy/shared';

const userRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new UserService(fastify.prisma, fastify.uploadFile, fastify.cache);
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

  fastify.patch(
    "/",
    {
      onRequest:[fastify.authenticate],
      config:{
        rateLimit:{
          hook:"preHandler",
          max: 30, timeWindow: '1 minute',
          keyGenerator: (req) => req.user.id
        }
      },
      schema: {
        body: UpdateUserSchema,
        response: {
          200: UserResponseSchema
        }
      }
    }, controller.update
  )


  fastify.post(
    "/me/changePassword",
    {
      
      onRequest:[fastify.authenticate], //sets request.user
      config:{
        rateLimit:{
          hook:"preHandler",
          max:5,
          timeWindow: '15 minutes',
          keyGenerator: (req)=>req.user.id
        }
      },
      schema:{
        body: ChangePasswordSchema,
        response:{
          201: SuccessMessageSchema
        }
      }
    }, controller.changePassword
  )

  fastify.get<{Params: {id:string}}>(
    '/stats',
    {onRequest:[fastify.authenticate]},
    controller.stats
  )

};

export default userRoutes;
