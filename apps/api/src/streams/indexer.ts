import { Server } from 'socket.io';
import { createPublicClient, http } from 'viem';
import { Prisma } from '@prisma/client';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { emitToUser } from '../realtime/server';

const giftingAbi = [
  {
    name: 'StreamGifted',
    type: 'event',
    inputs: [
      { name: 'from', type: 'address', indexed: true },
      { name: 'streamId', type: 'uint256', indexed: true },
      { name: 'giftTypeId', type: 'uint256', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false }
    ]
  },
  {
    name: 'PostTipped',
    type: 'event',
    inputs: [
      { name: 'from', type: 'address', indexed: true },
      { name: 'postId', type: 'uint256', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false }
    ]
  }
] as const;

const chain = {
  id: Number(env.CHAIN_ID),
  name: 'NebulaChain',
  nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
  rpcUrls: { default: { http: [env.RPC_URL] } }
} as const;

export function initializeOnChainIndexer(io: Server) {
  if (process.env.NODE_ENV === 'test') {
    return;
  }
  const client = createPublicClient({ chain, transport: http(env.RPC_URL) });

  client.watchContractEvent({
    address: env.GIFTING_CONTRACT_ADDRESS as `0x${string}`,
    abi: giftingAbi,
    eventName: 'StreamGifted',
    onLogs: async (logs) => {
      await Promise.all(
        logs.map(async (log) => {
          const senderAddress = (log.args.from as string).toLowerCase();
          const sender = await prisma.user.findUnique({ where: { walletAddress: senderAddress } });
          if (!sender) return;
          const streamOnchainId = Number(log.args.streamId!.toString());
          const giftTypeId = Number(log.args.giftTypeId!.toString());
          const amountTokens = new Prisma.Decimal(log.args.amount!.toString());
          const txHash = log.transactionHash!;
          const stream = await prisma.stream.findUnique({ where: { onchainId: streamOnchainId } });
          if (!stream) return;
          const gift = await prisma.streamGift.upsert({
            where: { txHash },
            create: { streamId: stream.id, giftTypeId, senderId: sender.id, amountTokens, txHash },
            update: { amountTokens }
          });
          emitToUser(io, stream.creatorId, 'STREAM_GIFTED', gift);
        })
      );
    }
  });

  client.watchContractEvent({
    address: env.GIFTING_CONTRACT_ADDRESS as `0x${string}`,
    abi: giftingAbi,
    eventName: 'PostTipped',
    onLogs: async (logs) => {
      await Promise.all(
        logs.map(async (log) => {
          const senderAddress = (log.args.from as string).toLowerCase();
          const sender = await prisma.user.findUnique({ where: { walletAddress: senderAddress } });
          if (!sender) return;
          const postOnchainId = Number(log.args.postId!.toString());
          const txHash = log.transactionHash!;
          const amountTokens = new Prisma.Decimal(log.args.amount!.toString());
          const post = await prisma.post.findUnique({ where: { onchainId: postOnchainId } });
          if (!post) return;
          await prisma.tip.upsert({ where: { txHash }, create: { postId: post.id, tipperId: sender.id, amountTokens, txHash }, update: { amountTokens } });
          await prisma.post.update({ where: { id: post.id }, data: { tipCount: { increment: 1 }, onchainTipTotal: { increment: amountTokens } } });
        })
      );
    }
  });
}
