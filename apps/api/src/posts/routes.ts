import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../common/middleware/auth';
import { createPost, getFeed, likePost, recordTip } from './service';

export const postRouter = Router();

postRouter.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const filter = (req.query.filter as 'forYou' | 'following') ?? 'forYou';
    const feed = await getFeed(req.user?.id, filter);
    res.json(feed);
  } catch (error) {
    next(error);
  }
});

postRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.body?.content || req.body.content.length < 1) {
      return res.status(400).json({ message: 'content required' });
    }
    if (req.body.content.length > 1000) {
      return res.status(400).json({ message: 'content exceeds 1000 characters' });
    }
    const post = await createPost(req.user!.id, req.body);
    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
});

postRouter.post('/:postId/like', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    await likePost(req.params.postId, req.user!.id);
    res.json({ message: 'liked' });
  } catch (error) {
    next(error);
  }
});

postRouter.post('/:postId/tip', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { amountTokens, txHash } = req.body;
    await recordTip(req.params.postId, req.user!.id, amountTokens, txHash);
    res.json({ message: 'tip pending confirmation', txHash });
  } catch (error) {
    next(error);
  }
});
