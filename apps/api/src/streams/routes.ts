import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../common/middleware/auth';
import { createStream, listLiveStreams, findStreamById } from './service';

export const streamRouter = Router();

streamRouter.get('/', async (_req, res, next) => {
  try {
    const streams = await listLiveStreams();
    res.json(streams);
  } catch (error) {
    next(error);
  }
});

streamRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user?.role || (req.user.role !== 'CREATOR' && req.user.role !== 'ADMIN')) {
      return res.status(403).json({ message: 'Creator permission required' });
    }
    if (!req.body?.title) {
      return res.status(400).json({ message: 'title required' });
    }
    const stream = await createStream(req.user.id, req.body.title);
    res.status(201).json(stream);
  } catch (error) {
    next(error);
  }
});

streamRouter.get('/:streamId', async (req, res, next) => {
  try {
    const stream = await findStreamById(req.params.streamId);
    if (!stream) {
      return res.status(404).json({ message: 'Stream not found' });
    }
    res.json(stream);
  } catch (error) {
    next(error);
  }
});
