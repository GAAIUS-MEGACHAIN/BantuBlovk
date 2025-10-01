import { useEffect, useRef } from 'react';

export function useWebSocket(url: string) {
  const ws = useRef<WebSocket | null>(null);
  const listeners = useRef<{ [event: string]: Function[] }>({});

  useEffect(() => {
    ws.current = new WebSocket(url);
    ws.current.onmessage = (event) => {
      const { type, data } = JSON.parse(event.data);
      (listeners.current[type] || []).forEach(fn => fn(data));
    };
    ws.current.onerror = (event) => {
      (listeners.current['error'] || []).forEach(fn => fn(event));
    };
    return () => {
      ws.current?.close();
    };
  }, [url]);

  return {
    on: (event: string, fn: Function) => {
      listeners.current[event] = listeners.current[event] || [];
      listeners.current[event].push(fn);
    },
    off: (event: string) => {
      listeners.current[event] = [];
    },
    send: (type: string, data: any) => {
      ws.current?.send(JSON.stringify({ type, data }));
    }
  };
}
