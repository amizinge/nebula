import { describe, expect, test, beforeEach, vi } from 'vitest';

const walletStore = new Map<string, { nonce: string; expiresAt: Date }>();
const users = new Map<string, any>();
let idCounter = 0;

vi.mock('../src/config/prisma', () => ({
  prisma: {
    walletNonce: {
      upsert: ({ where, create, update }: any) => {
        const existing = walletStore.get(where.walletAddress);
        walletStore.set(where.walletAddress, existing ? { ...existing, ...update } : { nonce: create.nonce, expiresAt: create.expiresAt });
        return Promise.resolve();
      },
      findUnique: ({ where }: any) => Promise.resolve(walletStore.get(where.walletAddress) ?? null),
      delete: ({ where }: any) => {
        walletStore.delete(where.walletAddress);
        return Promise.resolve();
      }
    },
    user: {
      findUnique: ({ where }: any) => {
        if (where.walletAddress) return Promise.resolve([...users.values()].find((u) => u.walletAddress === where.walletAddress) ?? null);
        if (where.id) return Promise.resolve(users.get(where.id) ?? null);
        return Promise.resolve(null);
      },
      create: ({ data }: any) => {
        const id = `user_${++idCounter}`;
        const user = { ...data, id, role: 'USER' };
        users.set(id, user);
        return Promise.resolve(user);
      }
    }
  }
}));

vi.mock('viem', () => ({ verifyMessage: vi.fn().mockResolvedValue(true) }));
vi.mock('../src/config/redis', () => ({ redis: { incr: async () => 1, expire: async () => undefined } }));
vi.mock('../src/common/utils/jwt', () => ({ signJwt: () => 'jwt-token' }));

import { requestNonce, verifyWalletSignature, buildLoginMessage } from '../src/auth/service';

beforeEach(() => {
  walletStore.clear();
  users.clear();
  idCounter = 0;
});

describe('auth service', () => {
  test('issues nonce message with expiry', async () => {
    const { nonce, expiresAt } = await requestNonce('0xabc');
    expect(nonce).toHaveLength(48);
    expect(buildLoginMessage('0xabc', nonce, expiresAt)).toContain('NebulaStream');
  });

  test('verifies signature and returns jwt', async () => {
    await requestNonce('0xabc');
    const result = await verifyWalletSignature('0xabc', '0xsig');
    expect(result.token).toBe('jwt-token');
    expect(result.user.walletAddress).toBe('0xabc');
  });
});
