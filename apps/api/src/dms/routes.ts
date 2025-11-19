import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../common/middleware/auth';
import { prisma } from '../config/prisma';
import { emitToUser } from '../realtime/server';

export const dmRouter = Router();

dmRouter.get('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const threads = await prisma.dMThread.findMany({
      where: { participants: { some: { userId: req.user!.id } } },
      include: { participants: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(threads);
  } catch (error) {
    next(error);
  }
});

dmRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { participantIds, message } = req.body;
    if (!Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({ message: 'participantIds must be a non-empty array' });
    }
    const uniqueParticipantIds = [...new Set([req.user!.id, ...participantIds])];
    const thread = await prisma.dMThread.create({
      data: {
        participants: {
          create: uniqueParticipantIds.map((userId: string) => ({ userId }))
        },
        messages: message
          ? {
              create: {
                senderId: req.user!.id,
                content: message
              }
            }
          : undefined
      },
      include: { participants: true }
    });
    res.status(201).json(thread);
  } catch (error) {
    next(error);
  }
});

dmRouter.get('/:threadId/messages', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const messages = await prisma.dMMessage.findMany({ where: { threadId: req.params.threadId }, orderBy: { createdAt: 'asc' } });
    res.json(messages);
  } catch (error) {
    next(error);
  }
});

dmRouter.post('/:threadId/messages', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.body?.content) {
      return res.status(400).json({ message: 'content required' });
    }
    const message = await prisma.dMMessage.create({
      data: {
        threadId: req.params.threadId,
        senderId: req.user!.id,
        content: req.body.content,
        mediaUrl: req.body.mediaUrl
      }
    });
    const participants = await prisma.dMThreadParticipant.findMany({ where: { threadId: req.params.threadId } });
    const io = req.app.get('io');
    if (io) {
      participants.forEach((participant) => emitToUser(io, participant.userId, 'DM_MESSAGE', message));
    }
    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
});
