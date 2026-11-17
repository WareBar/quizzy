import type { FastifyRequest, FastifyReply } from 'fastify';
import { UserService } from './user.service.js';
import { idParamsType } from '@quizzy/shared';

export class UserController {
  constructor(private userService: UserService) {}


  findById = (id:string) => {
    return this.userService.findById(id)
  }

  list = async () => {
    return this.userService.list();
  };

  stats = async (
    request: FastifyRequest<{ Params: idParamsType }>,
    reply: FastifyReply,
  ) => {
    const {id} = request.user
    return this.userService.stats(id)
  }

}
