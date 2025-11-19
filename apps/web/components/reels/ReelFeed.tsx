'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@nebula/ui';
import { Heart, MessageCircle, Share2, Coins } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ReelFeed() {
  const { data } = useQuery({ queryKey: ['reels'], queryFn: () => api.reels.list() });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {data?.map((reel: any) => (
        <motion.div key={reel.id} className="relative h-[540px] overflow-hidden rounded-[42px] border border-white/10 bg-white/5" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
          <video src={reel.videoUrl} controls autoPlay loop className="h-full w-full object-cover" />
          <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/70 via-black/40 to-transparent p-6">
            <div>
              <p className="text-lg font-semibold">{reel.creator?.displayName}</p>
              <p className="text-sm text-white/70">{reel.caption}</p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-4 text-sm text-white">
                <span className="flex items-center gap-1"><Heart size={18} /> {reel.likeCount}</span>
                <span className="flex items-center gap-1"><MessageCircle size={18} /> {reel.commentCount}</span>
                <span className="flex items-center gap-1"><Share2 size={18} /> {reel.shareCount}</span>
              </div>
              <Button variant="ghost" className="w-full justify-between text-sm">
                <div className="flex items-center gap-2"><Coins size={18} /> Tip Reel</div>
                <span>{reel.tipCount ?? 0} NEB</span>
              </Button>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
