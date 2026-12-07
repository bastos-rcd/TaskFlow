import { useEffect, useRef } from "react";

import { WS_URL, type Task } from "@/services/api";
import { getToken } from "@/services/authStorage";

export type RealtimeEvent =
  | { type: "task_created"; task: Task }
  | { type: "task_updated"; task: Task }
  | { type: "task_deleted"; id: number };

const INITIAL_DELAY_MS = 1000;
const MAX_DELAY_MS = 30000;
const UNAUTHORIZED_CLOSE_CODE = 4401;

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

    const connect = async () => {
      const token = await getToken();
      if (stopped || !token) return;

      socket = new WebSocket(`${WS_URL}?token=${encodeURIComponent(token)}`);

      socket.onopen = () => {
        delay = INITIAL_DELAY_MS;
      };

      socket.onmessage = (message) => {
        try {
          onEventRef.current(JSON.parse(message.data));
        } catch {}
      };

      socket.onerror = () => socket?.close();

      socket.onclose = (event) => {
        if (stopped || event.code === UNAUTHORIZED_CLOSE_CODE) return;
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
