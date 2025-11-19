'use client';

import { Card, Button } from '@nebula/ui';
import { motion } from 'framer-motion';

const tabs = ['Posts', 'Reels', 'Replies', 'Media', 'Likes'];

export default function ProfileView() {
  return (
    <div className="space-y-4">
      <div className="h-48 rounded-3xl bg-gradient-to-r from-purple-800/60 to-blue-800/30" />
      <Card className="-mt-20 space-y-4 pt-20">
        <div className="flex flex-wrap items-center gap-4">
          <div className="-mt-16 h-32 w-32 rounded-full border-4 border-[#050713] bg-gradient-to-br from-purple-400 to-blue-400" />
          <div>
            <p className="text-2xl font-semibold">Nebula Creator</p>
            <p className="text-sm text-white/60">@nebula</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Button variant="outline" className="border-white/20 text-white">Follow</Button>
            <Button>Tip</Button>
          </div>
        </div>
        <p className="text-sm text-white/70">Exploring tokenized communities, live gifting experiences, and hyper loops.</p>
        <div className="flex gap-6 text-sm text-white/60">
          <span><strong className="text-white">12.3K</strong> Followers</span>
          <span><strong className="text-white">340</strong> Following</span>
          <span><strong className="text-white">Verified Creator</strong></span>
        </div>
      </Card>
      <div className="flex gap-2 rounded-full bg-white/5 p-1">
        {tabs.map((tab) => (
          <button key={tab} className="flex-1 rounded-full py-2 text-sm text-white/70 transition hover:text-white">
            {tab}
          </button>
        ))}
      </div>
      <motion.div className="rounded-3xl border border-white/10 bg-white/5 p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm text-white/70">Posts, reels, and tips will appear here once the backend feed is connected.</p>
      </motion.div>
    </div>
  );
}
