'use client';

import { useAccount, useSignMessage, useConnect } from 'wagmi';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useState } from 'react';

export function useWalletAuth() {
  const { address } = useAccount();
  const { connectAsync, connectors } = useConnect();
  const { signMessageAsync } = useSignMessage();
  const [session, setSession] = useState<{ token: string; user: any } | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      let activeAddress = address;
      if (!activeAddress) {
        const connector = connectors[0];
        if (!connector) throw new Error('No wallet connector configured');
        const connection = await connectAsync({ connector });
        activeAddress = connection.account;
      }
      const nonceResponse = await api.auth.requestNonce(activeAddress);
      const signature = await signMessageAsync({ message: nonceResponse.message });
      const sessionPayload = await api.auth.verify({ walletAddress: activeAddress, signature });
      setSession(sessionPayload);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('nebulaToken', sessionPayload.token);
      }
      return sessionPayload;
    }
  });

  return {
    address,
    session,
    authenticate: () => mutation.mutateAsync(),
    isPending: mutation.isPending
  };
}
