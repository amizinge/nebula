'use client';

import { useEffect } from 'react';
import { io, type Socket } from 'socket.io-client';

export function useRealtime(token?: string, handler?: (socket: Socket) => void) {
  useEffect(() => {
    if (!token) return;
    const socket = io(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000', {
      auth: { token }
    });
    handler?.(socket);
    return () => {
      socket.disconnect();
    };
  }, [token]);
}
