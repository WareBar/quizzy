import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { ANSWER_GRACE_MS, getQuestionDeadline, type RoomSnapshot } from '@quizzy/shared';
import type { SessionHub } from './session.hub.js';
import { SessionService } from './session.service.js';

type TimerEntry = {
  timeout: NodeJS.Timeout;
  dueAt: number;
};

export class SessionTimerService {
  private timers = new Map<string, TimerEntry>();
  private advancing = new Map<string, Promise<void>>();

  constructor(
    private service: SessionService,
    private hub: SessionHub,
    private log: Pick<FastifyInstance['log'], 'error'>,
  ) {}

  cancel(sessionId: string) {
    const entry = this.timers.get(sessionId);
    if (entry) clearTimeout(entry.timeout);
    this.timers.delete(sessionId);
  }

  async sync(sessionId: string): Promise<RoomSnapshot> {
    this.cancel(sessionId);

    const snapshot = await this.service.getSnapshot(sessionId);
    if (snapshot.status !== 'ACTIVE' || !snapshot.questionStartedAt || !snapshot.currentQuestion) {
      return snapshot;
    }

    const deadline = getQuestionDeadline(snapshot.questionStartedAt, snapshot.secondsPerQuestion);
    if (deadline === null) return snapshot;

    const dueAt = deadline + ANSWER_GRACE_MS;
    if (Date.now() >= dueAt) {
      await this.advance(sessionId, snapshot);
      return this.service.getSnapshot(sessionId);
    }

    const timeout = setTimeout(() => {
      void this.advance(sessionId).catch((error) => {
        this.log.error({ err: error, sessionId }, 'question timer advance failed');
      });
    }, dueAt - Date.now());

    this.timers.set(sessionId, { timeout, dueAt });
    return snapshot;
  }

  async advance(sessionId: string, snapshot?: RoomSnapshot): Promise<void> {
    const running = this.advancing.get(sessionId);
    if (running) return running;

    const task = this.advanceOnce(sessionId, snapshot).finally(() => {
      this.advancing.delete(sessionId);
    });
    this.advancing.set(sessionId, task);
    return task;
  }

  private async advanceOnce(sessionId: string, providedSnapshot?: RoomSnapshot): Promise<void> {
    this.cancel(sessionId);

    const snapshot = providedSnapshot ?? await this.service.getSnapshot(sessionId);
    if (snapshot.status !== 'ACTIVE' || !snapshot.questionStartedAt || !snapshot.currentQuestion) {
      return;
    }

    const result = await this.service.advanceQuestion(
      sessionId,
      snapshot.currentQuestion.index,
      snapshot.questionStartedAt,
    );
    if (!result) return;

    const fresh = await this.service.getSnapshot(sessionId);
    if (fresh.status === 'FINISHED') {
      this.hub.broadcast(sessionId, { type: 'session_finished', payload: fresh.leaderboard });
      this.cancel(sessionId);
      return;
    }

    if (!fresh.currentQuestion || !fresh.questionStartedAt) {
      this.cancel(sessionId);
      return;
    }

    this.hub.broadcast(sessionId, {
      type: 'question_started',
      payload: { ...fresh.currentQuestion, startedAt: fresh.questionStartedAt },
    });
    await this.sync(sessionId);
  }

  close() {
    for (const entry of this.timers.values()) clearTimeout(entry.timeout);
    this.timers.clear();
  }
}

export const questionTimerPlugin = fp<{ hub: SessionHub }>(async (fastify, { hub }) => {
  const timers = new SessionTimerService(new SessionService(fastify.prisma), hub, fastify.log);
  fastify.decorate('questionTimers', timers);
  fastify.addHook('onClose', () => {
    timers.close();
  });
});

export default questionTimerPlugin;

declare module 'fastify' {
  interface FastifyInstance {
    questionTimers: SessionTimerService;
  }
}
