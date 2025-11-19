import { describe, expect, test, beforeEach, vi } from 'vitest';

const posts: any[] = [];
const follows: any[] = [];

vi.mock('../src/config/prisma', () => ({
  prisma: {
    post: {
      create: ({ data }: any) => {
        const post = { id: `post_${posts.length + 1}`, ...data, author: { id: data.authorId } };
        posts.push(post);
        return Promise.resolve(post);
      },
      findMany: ({ where }: any) => {
        const filtered = where?.authorId?.in ? posts.filter((p) => where.authorId.in.includes(p.authorId)) : posts;
        return Promise.resolve(filtered);
      }
    },
    follow: {
      findMany: ({ where }: any) => Promise.resolve(follows.filter((f) => f.followerId === where.followerId))
    }
  }
}));

import { createPost, getFeed } from '../src/posts/service';

beforeEach(() => {
  posts.length = 0;
  follows.length = 0;
});

describe('post service', () => {
  test('creates post with media urls', async () => {
    const post = await createPost('user1', { content: 'gm nebula', mediaUrls: ['ipfs://abc'] });
    expect(post.mediaUrls).toHaveLength(1);
  });

  test('returns following feed subset', async () => {
    follows.push({ followerId: 'user1', followingId: 'user2' });
    await createPost('user2', { content: 'post' });
    await createPost('user3', { content: 'other' });
    const feed = await getFeed('user1', 'following');
    expect(feed).toHaveLength(1);
  });
});
