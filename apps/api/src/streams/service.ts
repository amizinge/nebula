import { prisma } from '../config/prisma';
import { streamingProvider } from './provider';

export async function createStream(creatorId: string, title: string) {
  const credentials = await streamingProvider.createBroadcast({ creatorId, title });
  return prisma.stream.create({
    data: {
      creatorId,
      title,
      status: 'LIVE',
      streamKey: credentials.streamKey,
      playbackUrl: credentials.playbackUrl,
      ingestUrl: credentials.ingestUrl
    }
  });
}

export function listLiveStreams() {
  return prisma.stream.findMany({ where: { status: 'LIVE' }, include: { creator: true, gifts: true }, orderBy: { createdAt: 'desc' } });
}

export function findStreamById(id: string) {
  return prisma.stream.findUnique({ where: { id }, include: { creator: true, gifts: { include: { giftType: true, sender: true } } } });
}
