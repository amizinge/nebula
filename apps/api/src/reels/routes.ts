import { Router } from 'express';
import { listReels, createReel, recordReelTip } from './service';
import { requireAuth, type AuthenticatedRequest } from '../common/middleware/auth';

export const reelRouter = Router();

reelRouter.get('/', async (req, res, next) => {
  try {
    const reels = await listReels(req.query.cursor as string | undefined);
    res.json(reels);
  } catch (error) {
    next(error);
  }
});

reelRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.body?.videoUrl || !req.body?.thumbnailUrl || !req.body?.caption) {
      return res.status(400).json({ message: 'videoUrl, thumbnailUrl, and caption required' });
    }
    if (typeof req.body.durationSeconds !== 'number') {
      return res.status(400).json({ message: 'durationSeconds required' });
    }
    const reel = await createReel(req.user!.id, req.body);
    res.status(201).json(reel);
  } catch (error) {
    next(error);
  }
});

reelRouter.post('/:reelId/tip', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { amountTokens, txHash } = req.body;
    await recordReelTip(req.params.reelId, req.user!.id, amountTokens, txHash);
    res.json({ message: 'tip pending confirmation', txHash });
  } catch (error) {
    next(error);
  }
});
