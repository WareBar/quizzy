import type { FastifyReply, FastifyRequest } from 'fastify';
import { type JoinType, type idParamsType } from '@quizzy/shared';
import { SessionService } from './session.service.js';

export class SessionController {
  constructor(
    private sessionService: SessionService,
  ) {}

  findByJoinCode = async (
    request: FastifyRequest<{ Params: JoinType }>,
    reply: FastifyReply,
  ) => {
    const { joinCode } = request.params;
    const session = await this.sessionService.findByJoinCode(joinCode);
    return this.sessionService.getSnapshot(session.id);
  };

  start = async (
    request: FastifyRequest<{ Params: idParamsType }>,
    reply: FastifyReply,
  ) => {
    const { id } = request.params;
    await this.sessionService.start(id, request.user.id);
    return this.sessionService.getSnapshot(id);
  };

  finish = async (
    request: FastifyRequest<{ Params: idParamsType }>,
    reply: FastifyReply,
  ) => {
    const { id } = request.params;
    const userId = request.user.id
    await this.sessionService.finish(id, userId);
    return this.sessionService.getSnapshot(id);
  };

  reviewAnswer = async (
    request: FastifyRequest<{ Params: idParamsType }>,
    reply: FastifyReply,
  ) => {
    const { id } = request.params
    const userId = request.user.id
    return this.sessionService.answerReview(id, userId)
  }

}
