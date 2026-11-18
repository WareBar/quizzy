import type { FastifyRequest, FastifyReply } from 'fastify';
import { UserService } from './user.service.js';
import { ChangePasswordInput, idParamsType, UpdateUserInput } from '@quizzy/shared';

export class UserController {
  constructor(private userService: UserService) {}


  findById = (id:string) => {
    return this.userService.findById(id)
  }

  list = async () => {
    return this.userService.list();
  };

  update = async (
    request: FastifyRequest<{Body: UpdateUserInput}>,
    reply: FastifyReply
  ) => {
    const {id} = request.user
    return this.userService.update(id, request.body)
  }

  stats = async (
    request: FastifyRequest<{ Params: idParamsType }>,
    reply: FastifyReply,
  ) => {
    const {id} = request.user
    return this.userService.stats(id)
  }

  changePassword = async (
    request: FastifyRequest<{ Body: ChangePasswordInput }>,
    reply: FastifyReply
  ) => {
    const { id } = request.user
    return this.userService.changePassword(id, request.body)
  }

}
