// serves similar purpose of route.ts but its ws or socket and not HTTP

import type { FastifyPluginAsync } from 'fastify';
import { randomUUID } from 'node:crypto';
import { ClientEventSchema, type ServerEvent } from '@quizzy/shared';
import { SessionService } from './session.service.js';
import { SessionHub, type SessionClient } from './session.hub.js';

const sessionGateway: FastifyPluginAsync<{ hub: SessionHub }> = async (fastify, { hub }) => {
  const service = new SessionService(fastify.prisma);

  // shared across every connection so any host socket can clear the active timer
  const questionTimers = new Map<string, NodeJS.Timeout>();

  // function to clear the question timer of a session socket
  const clearQuestionTimer = (sessionId: string) => {
    const t = questionTimers.get(sessionId);
    if (t) clearInterval(t);
    questionTimers.delete(sessionId);
  };

  fastify.get<{ Params: { joinCode: string, sessionMode:string } }>(
    '/ws/session/:sessionMode/:joinCode',
    {
      websocket: true,
      preValidation: async (request, reply) => {
        const header = request.headers['sec-websocket-protocol'];
        const protocols = (Array.isArray(header) ? header : [header ?? ''])
          .flatMap((value) => value.split(','))
          .map((value) => value.trim())
          .filter(Boolean);

        const bearer = protocols.find((protocol) => protocol.startsWith('bearer.'));
        const token = bearer?.slice('bearer.'.length);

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

      // function to start the question timer
      //!broadcast the timer countdown to the connected sockets/client
      //! auto next question when the timer reaches 0 seconds remaining (oh diba?)
      const startQuestionTimer = (sessionId: string, seconds: number) => {
        clearQuestionTimer(sessionId);
        let remaining = seconds;

        // seed the clients with the full duration immediately
        hub.broadcast(sessionId, { type: 'timer', payload: { remaining } });

        const timer = setInterval(async () => {
          remaining -= 1;

          if (remaining > 0) {
            return;
          }

          clearQuestionTimer(sessionId);

          try {
            await service.nextQuestion(sessionId, userId);
            const snapshot = await service.getSnapshot(sessionId);

            if (snapshot.status === 'FINISHED') {
              hub.broadcast(sessionId, { type: 'session_finished', payload: snapshot.leaderboard });
            } else {
              hub.broadcast(sessionId, {
                type: 'question_started',
                payload: { ...snapshot.currentQuestion!, startedAt: snapshot.questionStartedAt! },
              });
              // keep the countdown going for the next question
              startQuestionTimer(sessionId, snapshot.secondsPerQuestion);
            }
          } catch {
            // session may have been ended/removed mid-tick
          }
        }, 1000);

        questionTimers.set(sessionId, timer);
      };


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
              const snapshot = await service.getSnapshot(currentSessionId);
              hub.broadcast(currentSessionId, {
                type: 'question_started',
                payload: { ...snapshot.currentQuestion!, startedAt: snapshot.questionStartedAt! },
              });
              startQuestionTimer(currentSessionId, snapshot.secondsPerQuestion);
              break;
            }

            case 'next_question': {
              if (currentClient.role !== 'host') throw new Error('Only the host can advance');
              await service.nextQuestion(currentSessionId, userId);
              const snapshot = await service.getSnapshot(currentSessionId);

              if (snapshot.status === 'FINISHED') {
                hub.broadcast(currentSessionId, { type: 'session_finished', payload: snapshot.leaderboard });
              } else {
                hub.broadcast(currentSessionId, {
                  type: 'question_started',
                  payload: { ...snapshot.currentQuestion!, startedAt: snapshot.questionStartedAt! },
                });
                startQuestionTimer(currentSessionId, snapshot.secondsPerQuestion);
              }
              break;
            }

            case 'answer': {
              if (!currentClient.participantId) throw new Error('Join before answering');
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
              clearQuestionTimer(currentSessionId)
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
              code: 'SESSION_EVENT_FAILED',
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

        // stop the countdown only once the last host has left so it doesn't run orphaned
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

      const snapshot = await service.getSnapshot(sessionId);

      if (closed) return;

      send({ type: 'room_state', payload: snapshot });

      ready = true;
      await drain();
    },
  );
};

export default sessionGateway;
