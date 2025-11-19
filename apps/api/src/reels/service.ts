import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export async function listReels(cursor?: string) {
  const reels = await prisma.reel.findMany({
    take: 20,
    skip: cursor ? 1 : 0,
    ...(cursor ? { cursor: { id: cursor } } : {}),
    include: { creator: true },
    orderBy: { createdAt: 'desc' }
  });
  return reels;
}

export async function createReel(userId: string, payload: { videoUrl: string; thumbnailUrl: string; caption: string; durationSeconds: number }) {
  return prisma.reel.create({
    data: {
      creatorId: userId,
      videoUrl: payload.videoUrl,
      thumbnailUrl: payload.thumbnailUrl,
      caption: payload.caption,
      durationSeconds: payload.durationSeconds
    }
  });
}

export async function recordReelTip(reelId: string, userId: string, amountTokens: number, txHash: string) {
  const amount = new Prisma.Decimal(amountTokens);
  await prisma.tip.create({ data: { reelId, tipperId: userId, amountTokens: amount, txHash } });
  await prisma.reel.update({ where: { id: reelId }, data: { tipCount: { increment: 1 } } });
}
