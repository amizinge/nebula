const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function request(path: string, options?: RequestInit) {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('nebulaToken') : null;
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {})
    },
    credentials: 'include'
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export const api = {
  posts: {
    create: (payload: { content: string; mediaUrls?: string[] }) => request('/posts', { method: 'POST', body: JSON.stringify(payload) }),
    feed: (filter: 'forYou' | 'following') => request(`/posts?filter=${filter}`)
  },
  reels: {
    list: () => request('/reels')
  },
  auth: {
    requestNonce: (walletAddress: string) => request('/auth/nonce', { method: 'POST', body: JSON.stringify({ walletAddress }) }),
    verify: (payload: { walletAddress: string; signature: string }) => request('/auth/verify', { method: 'POST', body: JSON.stringify(payload) })
  },
  streams: {
    list: () => request('/streams')
  }
};
