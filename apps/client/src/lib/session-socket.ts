import {
  ClientEventSchema,
  ServerEventSchema,
  type ClientEvent,
  type ServerEvent,
} from '@quizzy/shared';

const BACKEND = import.meta.env?.VITE_BACKEND_URL ?? '127.0.0.1:3000';
const isLocal = BACKEND.startsWith('127.0.0.1') || BACKEND.startsWith('localhost');
const wsProtocol = isLocal ? 'ws' : 'wss';

type Handler = (event: ServerEvent) => void;

type SocketCallbacks = {
  onOpen?: () => void;
  onClose?: () => void;
  onError?: (error: Error) => void;
};

export class SessionSocket {
  private ws: WebSocket | null = null;
  private handlers = new Set<Handler>();
  private joinCode: string | null = null;
  private sessionMode: string | null = null;
  private callbacks: SocketCallbacks = {};
  private reconnectTimer: number | undefined;
  private closedByClient = false;
  private pending: ClientEvent[] = [];

  connect(joinCode: string, sessionMode: string, callbacks: SocketCallbacks = {}) {
    this.joinCode = joinCode;
    this.sessionMode = sessionMode;
    this.callbacks = callbacks;
    this.closedByClient = false;
    this.pending = [];
    return this.open();
  }

  private open(): Promise<void> {
    const token = localStorage.getItem('accessToken') ?? '';
    const url = `${wsProtocol}://${BACKEND}/ws/session/${this.sessionMode}/${this.joinCode}`;
    const ws = new WebSocket(url, [`bearer.${token}`]);
    this.ws = ws;

    return new Promise<void>((resolve, reject) => {
      let settled = false;

      ws.onmessage = (message) => {
        const parsed = ServerEventSchema.safeParse(JSON.parse(message.data));
        if (!parsed.success) {
          console.log(parsed.error);
          return;
        }
        this.handlers.forEach((handler) => handler(parsed.data));
      };

      ws.onopen = () => {
        settled = true;
        this.callbacks.onOpen?.();
        // upon opening, send the pending event to server
        for (const event of this.pending.splice(0)){
          ws.send(JSON.stringify(ClientEventSchema.parse(event)))
        }
        resolve();
      };

      ws.onerror = () => {
        const error = new Error('WebSocket connection failed');
        if (!settled) {
          settled = true;
          reject(error);
        }
        this.callbacks.onError?.(error);
      };

      ws.onclose = () => {
        if (this.ws === ws) this.ws = null;
        this.callbacks.onClose?.();
        if (!this.closedByClient) this.scheduleReconnect();
      };
    });
  }

  private scheduleReconnect() {
    if (this.reconnectTimer !== undefined || this.closedByClient) return;
    if (!this.joinCode || !this.sessionMode) return;

    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = undefined;
      void this.open().catch(() => undefined);
    }, 1000);
  }

  send(event: ClientEvent) {
    const parsed = ClientEventSchema.parse(event)
    const raw = JSON.stringify(parsed)
    if (this.ws?.readyState === WebSocket.OPEN){
      this.ws.send(raw)
      return;
    }
    // if the socket is not open, add the event to pending event to sent later
    if (this.pending.length >= 20) this.pending.shift()
    this.pending.push(parsed)
  }

  on(handler: Handler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  close() {
    this.closedByClient = true;
    this.pending = [];
    if (this.reconnectTimer !== undefined) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = undefined;
    }
    this.ws?.close();
    this.ws = null;
    this.handlers.clear();
  }
}
