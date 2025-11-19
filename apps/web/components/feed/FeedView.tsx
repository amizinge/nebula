'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import PostComposer from './PostComposer';
import PostCard from './PostCard';
import { motion } from 'framer-motion';

export default function FeedView() {
  const [filter, setFilter] = useState<'forYou' | 'following'>('forYou');
  const { data, isLoading } = useQuery({ queryKey: ['feed', filter], queryFn: () => api.posts.feed(filter) });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-full bg-white/5 p-1 text-sm">
        {(['forYou', 'following'] as const).map((tab) => (
          <button key={tab} onClick={() => setFilter(tab)} className={`flex-1 rounded-full py-2 capitalize transition ${filter === tab ? 'bg-white text-black' : 'text-white/60'}`}>
            {tab.replace(/([A-Z])/, ' $1')}
          </button>
        ))}
      </div>
      <PostComposer />
      <div className="space-y-4">
        {isLoading && <p className="text-white/60">Loading feed...</p>}
        {data?.map((post: any) => (
          <motion.div key={post.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
            <PostCard post={post} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
