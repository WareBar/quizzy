// one socket connection

import {
  ClientEventSchema,
  ServerEventSchema,
  type ClientEvent,
  type ServerEvent,
} from '@quizzy/shared';

const BACKEND = import.meta.env.VITE_BACKEND_URL;
const isLocal = BACKEND.startsWith('127.0.0.1') || BACKEND.startsWith('localhost');
const wsProtocol = isLocal ? 'ws' : 'wss';

type Handler = (event: ServerEvent) => void;

export class SessionSocket {
  private ws: WebSocket | null = null;
  private handlers = new Set<Handler>();

  connect(joinCode: string, sessionMode:string) {
    const token = localStorage.getItem('accessToken') ?? '';
    const url = `${wsProtocol}://${BACKEND}/ws/session/${sessionMode}/${joinCode}`;

    this.ws = new WebSocket(url, [`bearer.${token}`]);
    this.ws.onmessage = (message) => {
      const parsed = ServerEventSchema.safeParse(JSON.parse(message.data));
      if (!parsed.success) {
        console.log(parsed.error)
        return
      };
      this.handlers.forEach((handler) => handler(parsed.data));
    };

    return new Promise<void>((resolve, reject) => {
      if (!this.ws) return reject(new Error('Socket not created'));
      this.ws.onopen = () => resolve();
      this.ws.onerror = () => reject(new Error('WebSocket connection failed'));
    });
  }

  send(event: ClientEvent) {
    this.ws?.send(JSON.stringify(ClientEventSchema.parse(event)));
  }

  on(handler: Handler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  close() {
    this.ws?.close();
    this.ws = null;
    this.handlers.clear();
  }
}