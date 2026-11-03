import type { FastifyRequest, FastifyReply } from 'fastify';
import { UserService } from './user.service.js';
// import type { CreateUserBody } from './user.schema.js';

export class UserController {
  constructor(private userService: UserService) {}

  // create = async (
  //   request: FastifyRequest<{ Body: CreateUserBody }>,
  //   reply: FastifyReply
  // ) => {
  //   const user = await this.userService.create(request.body);
  //   return reply.code(201).send(user);
  // };


  findById = (id:string) => {
    return this.userService.findById(id)
  }

  list = async () => {
    return this.userService.list();
  };
}
