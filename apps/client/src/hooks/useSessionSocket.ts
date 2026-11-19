// !Pushes events into the tanstack query cache

import { useEffect, useRef, useState } from 'react';
import { type RoomSnapshot, type ServerEvent } from '@quizzy/shared';
import { SessionSocket } from '../lib/session-socket';
import { useToast } from './useToast';

export function useSessionSocket(joinCode: string | undefined, sessionMode:string | undefined,nickname?: string) {
  const { toast } = useToast();
  const socketRef = useRef<SessionSocket | null>(null);
  const [snapshot, setSnapshot] = useState<RoomSnapshot | null>(null);
  const [lastEvent, setLastEvent] = useState<ServerEvent | null>(null);
  const [connected, setConnected] = useState(false);
  const [timer, setTimer] = useState<number | null>(null)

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

    socket.connect(joinCode, sessionMode)
      .then(() => {
        setConnected(true);
        if (nickname) socket.send({ type: 'join', nickname });
      })
      .catch((error) => {
        console.error(error);
        toast.error('Connection failed', 'Could not reach the live session. Please try again.');
      });

    return () => {
      unsubscribe();
      socket.close();
      setConnected(false);
    };
  }, [joinCode, nickname]);

  // Drive the countdown locally from the authoritative question start time so it
  // updates smoothly (and survives reconnects / missed socket ticks).
  const status = snapshot?.status;
  const questionStartedAt = snapshot?.questionStartedAt;
  const secondsPerQuestion = snapshot?.secondsPerQuestion;

  useEffect(() => {
    if (status !== 'ACTIVE' || !questionStartedAt || !secondsPerQuestion) {
      setTimer(null);
      return;
    }

    const startedAt = new Date(questionStartedAt).getTime();

    const tick = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setTimer(Math.min(secondsPerQuestion, Math.max(0, secondsPerQuestion - elapsed)));
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [status, questionStartedAt, secondsPerQuestion]);


  const start = () => {
    socketRef.current?.send({ type: 'start' })
  }

  const end = () => {
    socketRef.current?.send({ type: 'end' })
  }

  const nextQuestion = () => {
    socketRef.current?.send({ type: 'next_question' })
  }

  const answer = (questionId: string, choiceId: string) => {
    socketRef.current?.send({ type: 'answer', questionId, choiceId })
  }



  return {
    snapshot,
    timer,
    lastEvent,
    connected,
    start: start,
    nextQuestion:nextQuestion,
    end: end,
    answer: answer,
  };
}