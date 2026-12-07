import { useEffect, useRef } from "react";

import { WS_URL, type Task } from "@/services/api";

export type RealtimeEvent =
  | { type: "task_created"; task: Task }
  | { type: "task_updated"; task: Task }
  | { type: "task_deleted"; id: number };

const INITIAL_DELAY_MS = 1000;
const MAX_DELAY_MS = 30000;

export function useRealtime(onEvent: (event: RealtimeEvent) => void) {
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let delay = INITIAL_DELAY_MS;
    let stopped = false;

    const connect = () => {
      socket = new WebSocket(WS_URL);

      socket.onopen = () => {
        delay = INITIAL_DELAY_MS;
      };

      socket.onmessage = (message) => {
        try {
          onEventRef.current(JSON.parse(message.data));
        } catch {
          console.warn("Message WebSocket invalide");
        }
      };

      socket.onerror = () => socket?.close();

      socket.onclose = () => {
        if (stopped) return;
        timer = setTimeout(connect, delay);
        delay = Math.min(delay * 2, MAX_DELAY_MS);
      };
    };

    connect();

    return () => {
      stopped = true;
      clearTimeout(timer);
      socket?.close();
    };
  }, []);
}
