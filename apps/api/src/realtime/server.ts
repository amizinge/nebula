import type { Server } from 'socket.io';
import type { AuthenticatedRequest } from '../common/middleware/auth';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function initializeRealtime(io: Server) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Auth token required'));
    }
    try {
      const payload = jwt.verify(token, env.JWT_SECRET) as AuthenticatedRequest['user'];
      socket.data.user = payload;
      return next();
    } catch (error) {
      return next(error as Error);
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.data.user.id}`);

    socket.on('typing', (payload) => {
      socket.to(`thread:${payload.threadId}`).emit('typing', {
        userId: socket.data.user.id,
        threadId: payload.threadId
      });
    });
  });
}

export enum RealtimeChannel {
  Notifications = 'notifications',
  Stream = 'stream'
}

export function emitToUser(io: Server, userId: string, event: string, data: unknown) {
  io.to(`user:${userId}`).emit(event, data);
}
