'use client';

import { useState } from 'react';
import { Button, Card } from '@nebula/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export default function PostComposer() {
  const [content, setContent] = useState('');
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => api.posts.create({ content }),
    onSuccess: () => {
      setContent('');
      qc.invalidateQueries({ queryKey: ['feed'] });
    }
  });

  return (
    <Card className="space-y-3">
      <textarea
        className="w-full resize-none bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
        placeholder="Share what your constellation is thinking..."
        value={content}
        onChange={(event) => setContent(event.target.value)}
        rows={3}
      />
      <div className="flex items-center justify-between">
        <p className="text-xs text-white/50">Wallet-authenticated posts auto-mint provenance.</p>
        <Button size="sm" disabled={!content || mutation.isPending} onClick={() => mutation.mutate()}>
          {mutation.isPending ? 'Transmitting…' : 'Publish'}
        </Button>
      </div>
    </Card>
  );
}
