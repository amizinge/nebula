import { prisma } from '../config/prisma';
import { Prisma } from '@prisma/client';

export async function createPost(userId: string, payload: { content: string; mediaUrls?: string[]; type?: string; parentPostId?: string }) {
  return prisma.post.create({
    data: {
      authorId: userId,
      content: payload.content,
      mediaUrls: payload.mediaUrls ?? [],
      type: (payload.type ?? 'POST') as Prisma.PostType,
      parentPostId: payload.parentPostId
    }
  });
}

export async function getFeed(userId: string | undefined, filter: 'forYou' | 'following') {
  if (filter === 'following' && userId) {
    const following = await prisma.follow.findMany({ where: { followerId: userId }, select: { followingId: true } });
    return prisma.post.findMany({
      where: { authorId: { in: following.map((f) => f.followingId) } },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { author: true }
    });
  }
  return prisma.post.findMany({ orderBy: { createdAt: 'desc' }, take: 50, include: { author: true } });
}

export async function likePost(postId: string, userId: string) {
  const post = await prisma.post.update({ where: { id: postId }, data: { likeCount: { increment: 1 } }, select: { authorId: true } });
  if (post.authorId !== userId) {
    await prisma.notification.create({
      data: {
        type: 'LIKE',
        userId: post.authorId,
        actorId: userId,
        entityId: postId
      }
    });
  }
}

export async function recordTip(postId: string, userId: string, amountTokens: number, txHash: string) {
  const amount = new Prisma.Decimal(amountTokens);
  await prisma.tip.create({ data: { postId, tipperId: userId, amountTokens: amount, txHash } });
  await prisma.post.update({ where: { id: postId }, data: { tipCount: { increment: 1 }, onchainTipTotal: { increment: amount } } });
}
