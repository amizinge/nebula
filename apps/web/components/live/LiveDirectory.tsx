'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { motion } from 'framer-motion';
import { Sparkles, Eye, Gift } from 'lucide-react';
import { Button } from '@nebula/ui';

export default function LiveDirectory() {
  const { data } = useQuery({ queryKey: ['streams'], queryFn: () => api.streams.list() });

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-r from-purple-900/60 to-blue-900/30 p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-white/50">Live Creators</p>
        <h1 className="mt-2 text-3xl font-semibold">Launch a Nebula Broadcast</h1>
        <p className="text-white/70">Creators can go live directly from OBS, Streamyard, or webRTC.</p>
        <Button className="mt-6 inline-flex items-center gap-2">Go Live <Sparkles size={16} /></Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {data?.map((stream: any) => (
          <motion.div key={stream.id} className="glass-panel rounded-3xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/60">{stream.creator.displayName}</p>
                <p className="text-lg font-semibold">{stream.title}</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-3 py-1 text-xs text-red-300">
                <Eye size={14} /> {stream.concurrentViewersPeak}
              </span>
            </div>
            <p className="mt-4 text-sm text-white/70">{stream.description ?? 'Interactive Q&A with live gifting animations.'}</p>
            <div className="mt-5 flex items-center justify-between text-sm text-white/60">
              <span className="flex items-center gap-2"><Gift size={16} /> {stream.gifts?.length ?? 0} gifts</span>
              <Button variant="ghost" className="text-xs">Join Room</Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
