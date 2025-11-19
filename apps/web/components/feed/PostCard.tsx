'use client';

import { Card, Avatar, Button } from '@nebula/ui';
import { Heart, MessageCircle, Repeat2, Rocket } from 'lucide-react';

export default function PostCard({ post }: { post: any }) {
  return (
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <Avatar name={post.author?.displayName ?? 'User'} size={44} />
        <div>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold">{post.author?.displayName ?? 'Anon Voyager'}</span>
            <span className="text-white/40">@{post.author?.handle ?? 'user'}</span>
            <span className="text-white/40">• {new Date(post.createdAt ?? Date.now()).toLocaleTimeString()}</span>
          </div>
          <p className="mt-2 text-sm text-white/90">{post.content}</p>
        </div>
      </div>
      {post.mediaUrls?.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-white/10">
          <img src={post.mediaUrls[0]} alt="post media" className="w-full" />
        </div>
      )}
      <div className="flex items-center justify-between text-xs text-white/60">
        <button className="flex items-center gap-1 hover:text-white">
          <MessageCircle size={16} /> {post.replyCount ?? 0}
        </button>
        <button className="flex items-center gap-1 hover:text-white">
          <Repeat2 size={16} /> {post.repostCount ?? 0}
        </button>
        <button className="flex items-center gap-1 hover:text-white">
          <Heart size={16} /> {post.likeCount ?? 0}
        </button>
        <Button size="sm" variant="ghost" className="gap-1 text-xs">
          <Rocket size={16} /> Tip {post.tipCount ?? 0}
        </Button>
      </div>
    </Card>
  );
}
