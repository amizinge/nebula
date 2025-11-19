import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../common/middleware/auth';
import { prisma } from '../config/prisma';

export const notificationRouter = Router();

notificationRouter.get('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const filter = req.query.filter as string | undefined;
    const allowedFilters = new Set(['FOLLOW', 'LIKE', 'REPOST', 'REPLY', 'MENTION', 'TIP', 'GIFT', 'NEW_FOLLOWER_STREAM', 'SYSTEM']);
    if (filter && !allowedFilters.has(filter)) {
      return res.status(400).json({ message: 'invalid filter' });
    }
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id, ...(filter ? { type: filter as any } : {}) },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.json(notifications);
  } catch (error) {
    next(error);
  }
});

notificationRouter.post('/:id/read', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    await prisma.notification.update({ where: { id: req.params.id }, data: { isRead: true } });
    res.json({ status: 'ok' });
  } catch (error) {
    next(error);
  }
});
