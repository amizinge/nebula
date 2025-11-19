'use client';

import { Card, Avatar, Button } from '@nebula/ui';
import { useEffect, useState } from 'react';
import { useWalletAuth } from '@/hooks/useAuth';
import { useRealtime } from '@/hooks/useRealtime';
import { motion } from 'framer-motion';

interface DMMessage {
  id: string;
  content: string;
  sender: string;
}

export default function DMInbox() {
  const { session } = useWalletAuth();
  const [messages, setMessages] = useState<DMMessage[]>([]);

  useRealtime(session?.token, (socket) => {
    socket.on('DM_MESSAGE', (payload: any) => {
      setMessages((prev) => [...prev, { id: payload.id, content: payload.content, sender: payload.senderId }]);
    });
  });

  useEffect(() => {
    setMessages([
      { id: '1', content: 'Welcome to NebulaStream secure DMs ✨', sender: 'system' }
    ]);
  }, []);

  return (
    <div className="space-y-4">
      <Card className="flex items-center gap-3">
        <Avatar name="Nebula" />
        <div>
          <p className="text-sm font-semibold">Encrypted Inbox</p>
          <p className="text-xs text-white/60">Messages sync in real time via Socket.IO</p>
        </div>
        <Button className="ml-auto" size="sm">
          New Thread
        </Button>
      </Card>
      <div className="space-y-3">
        {messages.map((message) => (
          <motion.div key={message.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-widest text-white/40">{message.sender}</p>
            <p className="text-sm text-white/90">{message.content}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
