import type { FastifyRequest, FastifyReply } from 'fastify';
import { AuthService } from './auth.service.js';
import { RegisterBody, LoginBody,UserPublic } from './auth.schema.js';



export class AuthController {
  constructor(private authService: AuthService, private fastify: FastifyRequest['server']) {}

  register = async (
    request: FastifyRequest<{ Body: RegisterBody }>,
    reply: FastifyReply
  ) => {
    const user = await this.authService.register(request.body);
    const token = await reply.jwtSign({ id: user.id, email: user.email });
    return reply.code(201).send({ token });
  };


  login = async (
    request: FastifyRequest<{ Body: LoginBody }>,
    reply: FastifyReply
  ) => {
    const user = await this.authService.validateCredentials(request.body);
    if (!user) {
      return reply.code(401).send({ message: 'Invalid credentials' });
    }
    const token = await reply.jwtSign({ id: user.id, email: user.email });
    return reply.send({ user, token});
  };
}