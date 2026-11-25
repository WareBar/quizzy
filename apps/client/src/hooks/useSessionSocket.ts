import { useEffect, useRef, useState } from 'react';
import {
  getQuestionDeadline,
  getRemainingSeconds,
  type RoomSnapshot,
  type ServerEvent,
} from '@quizzy/shared';
import { SessionSocket } from '../lib/session-socket';
import { useToast } from './useToast';

export function useSessionSocket(joinCode: string | undefined, sessionMode: string | undefined, nickname?: string) {
  const { toast } = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const socketRef = useRef<SessionSocket | null>(null);
  const [snapshot, setSnapshot] = useState<RoomSnapshot | null>(null);
  const [lastEvent, setLastEvent] = useState<ServerEvent | null>(null);
  const [connected, setConnected] = useState(false);
  const [timer, setTimer] = useState<number | null>(null);

  useEffect(() => {
    if (!joinCode) return;
    if (!sessionMode) return;

    const socket = new SessionSocket();
    socketRef.current = socket;

    const unsubscribe = socket.on((event) => {
      setLastEvent(event);

      if (event.type === 'room_state') setSnapshot(event.payload);

      if (event.type === 'participant_joined') {
        setSnapshot((prev) =>
          prev && !prev.participants.some((p) => p.id === event.payload.id)
            ? { ...prev, participants: [...prev.participants, event.payload] }
            : prev,
        );
      }

      if (event.type === 'participant_left') {
        setSnapshot((prev) =>
          prev
            ? { ...prev, participants: prev.participants.filter((p) => p.id !== event.payload.participantId) }
            : prev,
        );
      }

      if (event.type === 'question_started') {
        const { startedAt, ...question } = event.payload;
        setSnapshot((prev) =>
          prev ? { ...prev, status: 'ACTIVE', currentQuestion: question, questionStartedAt: startedAt } : prev,
        );
      }

      if (event.type === 'leaderboard') {
        setSnapshot((prev) => (prev ? { ...prev, leaderboard: event.payload } : prev));
      }

      if (event.type === 'session_finished') {
        setSnapshot((prev) => (prev ? { ...prev, status: 'FINISHED', leaderboard: event.payload } : prev));
      }
    });

    socket
      .connect(joinCode, sessionMode, {
        onOpen: () => {
          setConnected(true);
          if (nickname) socket.send({ type: 'join', nickname });
        },
        onClose: () => setConnected(false),
      })
      .catch((error) => {
        console.error(error);
        toastRef.current.error('Connection failed', 'Could not reach the live session. Retrying automatically.');
      });

    return () => {
      unsubscribe();
      socket.close();
      setConnected(false);
    };
  }, [joinCode, sessionMode, nickname]);

  const status = snapshot?.status;
  const questionStartedAt = snapshot?.questionStartedAt;
  const secondsPerQuestion = snapshot?.secondsPerQuestion;

  useEffect(() => {
    if (status !== 'ACTIVE' || !questionStartedAt || !secondsPerQuestion) {
      setTimer(null);
      return;
    }

    const deadline = getQuestionDeadline(questionStartedAt, secondsPerQuestion);
    if (deadline === null) {
      setTimer(null);
      return;
    }

    let intervalId: number | undefined;

    const tick = () => {
      const remaining = getRemainingSeconds(questionStartedAt, secondsPerQuestion);
      setTimer(remaining);
      if (remaining === 0 && intervalId !== undefined) {
        window.clearInterval(intervalId);
        intervalId = undefined;
      }
    };

    tick();
    if (Date.now() >= deadline) return;

    intervalId = window.setInterval(tick, 250);
    return () => {
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [status, questionStartedAt, secondsPerQuestion]);

  const start = () => {
    socketRef.current?.send({ type: 'start' });
  };

  const end = () => {
    socketRef.current?.send({ type: 'end' });
  };

  const nextQuestion = () => {
    socketRef.current?.send({ type: 'next_question' });
  };

  const answer = (questionId: string, choiceId: string) => {
    socketRef.current?.send({ type: 'answer', questionId, choiceId });
  };

  return {
    snapshot,
    timer,
    lastEvent,
    connected,
    start,
    nextQuestion,
    end,
    answer,
  };
}
