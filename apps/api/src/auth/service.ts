import { randomBytes } from 'crypto';
import { signJwt } from '../common/utils/jwt';
import { prisma } from '../config/prisma';
import { verifyMessage } from 'viem';
import { env } from '../config/env';
import { nanoid } from 'nanoid';
import { redis } from '../config/redis';

const SIGN_MESSAGE_TEMPLATE = (
  walletAddress: string,
  nonce: string,
  expiresAt: Date
) => `Sign in to NebulaStream with wallet: ${walletAddress}\nNonce: ${nonce}\nExpiry: ${expiresAt.toISOString()}`;

export async function requestNonce(walletAddress: string) {
  const nonce = randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
  const rateKey = `nonce:${walletAddress.toLowerCase()}`;
  const attempts = await redis.incr(rateKey);
  if (attempts === 1) {
    await redis.expire(rateKey, 60);
  }
  if (attempts > 5) {
    throw new Error('Nonce request rate-limited. Try again in 1 minute.');
  }
  await prisma.walletNonce.upsert({
    where: { walletAddress: walletAddress.toLowerCase() },
    update: { nonce, expiresAt },
    create: { walletAddress: walletAddress.toLowerCase(), nonce, expiresAt }
  });
  return { walletAddress, nonce, expiresAt };
}

export async function verifyWalletSignature(walletAddress: string, signature: string) {
  const nonceRecord = await prisma.walletNonce.findUnique({ where: { walletAddress: walletAddress.toLowerCase() } });
  if (!nonceRecord || nonceRecord.expiresAt < new Date()) {
    throw new Error('Nonce expired or missing');
  }
  const message = SIGN_MESSAGE_TEMPLATE(walletAddress, nonceRecord.nonce, nonceRecord.expiresAt);
  const isValid = await verifyMessage({
    address: walletAddress as `0x${string}`,
    message,
    signature: signature as `0x${string}`
  });
  if (!isValid) {
    throw new Error('Signature verification failed');
  }

  let user = await prisma.user.findUnique({ where: { walletAddress: walletAddress.toLowerCase() } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        walletAddress: walletAddress.toLowerCase(),
        handle: `user_${nanoid(6)}`,
        displayName: 'Nebula Explorer'
      }
    });
  }

  await prisma.walletNonce.delete({ where: { walletAddress: walletAddress.toLowerCase() } });

  const token = signJwt({ id: user.id, walletAddress: user.walletAddress, role: user.role });

  return { token, user };
}

export function buildLoginMessage(walletAddress: string, nonce: string, expiresAt: Date) {
  return SIGN_MESSAGE_TEMPLATE(walletAddress, nonce, expiresAt);
}
