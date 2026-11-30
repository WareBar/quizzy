// serves similar purpose of route.ts but its ws or socket and not HTTP

import type { FastifyPluginAsync } from 'fastify';
import { randomUUID } from 'node:crypto';
import { ClientEventSchema, type ServerEvent } from '@quizzy/shared';
import { SessionService } from './session.service.js';
import { SessionHub, type SessionClient } from './session.hub.js';
import { isAppError } from '../../errors.js';
import { ACCESS_COOKIE } from '../auth/auth.constants.js';

const sessionGateway: FastifyPluginAsync<{ hub: SessionHub }> = async (fastify, { hub }) => {
  const service = new SessionService(fastify.prisma);
  const timers = fastify.questionTimers;

  fastify.get<{ Params: { joinCode: string, sessionMode:string } }>(
    '/ws/session/:sessionMode/:joinCode',
    {
      websocket: true,
      preValidation: async (request, reply) => {
        const origin = request.headers.origin;
        const allowedOrigins = fastify.config.CORS_ORIGINS.split(',')
          .map((value) => value.trim())
          .filter(Boolean);

        if (
          typeof origin === 'string' &&
          origin.length > 0 &&
          !allowedOrigins.includes(origin)
        ) {
          return reply.code(403).send({ code: 'FORBIDDEN', detail: 'Origin not allowed' });
        }

        const token = request.cookies[ACCESS_COOKIE];
        if (!token) return reply.code(401).send({ code: 'UNAUTHORIZED', detail: 'Missing token' });
        try {
          request.user = fastify.jwt.verify(token);
        } catch {
          return reply.code(401).send({ code: 'UNAUTHORIZED', detail: 'Invalid token' });
        }
      },
    },
    async (socket, request) => {
      const { joinCode, sessionMode } = request.params;
      const userId = request.user.id;

      let sessionId: string | undefined;
      let client: SessionClient | undefined;
      let ready = false;
      let processing = false;
      let closed = false;
      
      const queue: string[] = [];

      const send = (event: ServerEvent) => {
        if (client) hub.send(client, event);
      };



      const handle = async (raw: string) => {
        let event;
        try {
          event = ClientEventSchema.parse(JSON.parse(raw));
        } catch {
          return send({ type: 'error', payload: { code: 'BAD_EVENT', detail: 'Invalid event payload' } });
        }

        const currentClient = client;
        const currentSessionId = sessionId;
        if (!currentClient || !currentSessionId) return;

        try {
          switch (event.type) {
            case 'join': {
              // when mode is LIVE, dont record host participation
              // when mode is SOLO, record the host participation
              
              if (currentClient.role === 'host' && sessionMode === 'LIVE'){
                currentClient.nickname = event.nickname || 'Host';
                break;
              }

              const participant = await service.join(currentSessionId, userId, event.nickname)
              currentClient.participantId = participant.id
              currentClient.nickname = participant.nickname


              // guarantee the joining player sees themselves even if they missed the first snapshot
              send({
                type: 'room_state',
                payload: await service.getSnapshot(currentSessionId),
              });

              // tell everyone else, but not the joiner (they already got room_state)
              hub.broadcast(
                currentSessionId,
                {
                  type: 'participant_joined',
                  payload: { id: participant.id, nickname: participant.nickname },
                },
                currentClient.id,
              );
              break;
            }

            case 'start': {
              if (currentClient.role !== 'host') throw new Error('Only the host can start');
              await service.start(currentSessionId, userId);
              const snapshot = await timers.sync(currentSessionId);
              hub.broadcast(currentSessionId, {
                type: 'question_started',
                payload: { ...snapshot.currentQuestion!, startedAt: snapshot.questionStartedAt! },
              });
              break;
            }

            case 'next_question': {
              if (currentClient.role !== 'host') throw new Error('Only the host can advance');
              const advanced = await service.advanceQuestion(
                currentSessionId,
                event.expectedQuestionIndex,
                event.expectedStartedAt,
              );
              if (!advanced) break;

              const snapshot = await service.getSnapshot(currentSessionId);
              if (snapshot.status === 'FINISHED') {
                hub.broadcast(currentSessionId, { type: 'session_finished', payload: snapshot.leaderboard });
              } else if (snapshot.currentQuestion && snapshot.questionStartedAt) {
                hub.broadcast(currentSessionId, {
                  type: 'question_started',
                  payload: { ...snapshot.currentQuestion, startedAt: snapshot.questionStartedAt },
                });
              }
              await timers.sync(currentSessionId);
              break;
            }

            case 'answer': {
              if (!currentClient.participantId) {
                console.log("JOOOOOOOOOOOOOOOOOOOOOOOIN BEFORE ANSWERIIIIIIIIIIIIIIIIING")
                throw new Error('Join before answering')
              };
              const answer = await service.submitAnswer(
                currentSessionId,
                currentClient.participantId,
                event.questionId,
                event.choiceId,
              );

              send({
                type: 'answer_ack',
                payload: {
                  questionId: event.questionId,
                  isCorrect: answer.isCorrect,
                  totalPoints: answer.totalPoints,
                },
              });

              const snapshot = await service.getSnapshot(currentSessionId);
              hub.broadcast(currentSessionId, { type: 'leaderboard', payload: snapshot.leaderboard });
              break;
            }

            case 'end': {
              if (currentClient.role !== 'host') throw new Error('Only the host can end');
              timers.cancel(currentSessionId)
              await service.finish(currentSessionId, userId);
              const snapshot = await service.getSnapshot(currentSessionId);
              hub.broadcast(currentSessionId, { type: 'session_finished', payload: snapshot.leaderboard });
              break;
            }

            case 'ready':
              break;
          }
        } catch (err) {
          send({
            type: 'error',
            payload: {
              code: isAppError(err) ? err.code : 'SESSION_EVENT_FAILED',
              detail: err instanceof Error ? err.message : 'Unknown error',
            },
          });
        }
      };

      const drain = async () => {
        if (processing || !ready) return;
        processing = true;
        try {
          while (queue.length) {
            await handle(queue.shift()!);
          }
        } 
        catch(e){
          console.log('Session Gateway Error', e)
        }
        finally {
          processing = false;
        } 
      };

      // attach immediately, before any await, so no frames are lost
      socket.on('message', (raw) => {
        queue.push(raw.toString());
        void drain();
      });

      socket.on('close', () => {
        closed = true;
        if (!sessionId || !client) return;

        hub.remove(sessionId, client.id);

        if (client.participantId) {
          hub.broadcast(
            sessionId,
            { type: 'participant_left', payload: { participantId: client.participantId } },
            client.id,
          );
        }
      });

      let session;
      try {
        session = await service.findByJoinCode(joinCode);
      } catch {
        socket.close(4404, 'Session not found');
        return;
      }

      if (closed) return;

      sessionId = session.id;
      client = {
        id: randomUUID(),
        userId,
        nickname: '',
        role: session.quiz.hostId === userId ? 'host' : 'player',
        socket,
      };
      hub.add(sessionId, client);

      if (closed) {
        hub.remove(sessionId, client.id);
        return;
      }

      const snapshot = await timers.sync(sessionId);

      if (closed) return;

      send({ type: 'room_state', payload: snapshot });

      ready = true;
      await drain();
    },
  );
};

export default sessionGateway;
