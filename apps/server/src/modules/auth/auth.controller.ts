import type { FastifyRequest, FastifyReply } from 'fastify';
import { AuthService } from './auth.service.js';
import {CreateUserInput, AuthLoginInput } from '@quizzy/shared';


export class AuthController {
  constructor(private authService: AuthService, private fastify: FastifyRequest['server']) {}

  register = async (
    request: FastifyRequest<{ Body: CreateUserInput }>,
    reply: FastifyReply
  ) => {
    const user = await this.authService.register(request.body);
    const token = await reply.jwtSign({ id: user.id, email: user.email });
    return reply.code(201).send({ token });
  };


  
  login = async (
    request: FastifyRequest<{ Body: AuthLoginInput }>,
    reply: FastifyReply
  ) => {
    const user = await this.authService.validateCredentials(request.body);

    const token = await reply.jwtSign({ id: user.id, email: user.email });
    return reply.send({ token});
  };
}