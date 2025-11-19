'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@nebula/ui';
import { useWalletAuth } from '@/hooks/useAuth';
import { Home, MessageCircle, Play, User2, Radio, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';

const navItems = [
  { href: '/', label: 'Feed', icon: Home },
  { href: '/reels', label: 'Reels', icon: Play },
  { href: '/live', label: 'Live', icon: Radio },
  { href: '/dms', label: 'DMs', icon: MessageCircle },
  { href: '/profile', label: 'Profile', icon: User2 }
];

export function MainShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { address, authenticate, isPending } = useWalletAuth();

  return (
    <div className="flex w-full">
      <aside className="hidden w-64 flex-col gap-6 border-r border-white/10 p-6 lg:flex">
        <div className="text-2xl font-display tracking-[0.2em] text-white">NEBULA</div>
        <nav className="flex flex-col gap-3">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-full px-4 py-3 text-sm font-medium transition ${pathname === href ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5'}`}>
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          {address ? (
            <div className="rounded-2xl bg-white/5 p-4 text-xs text-white/80">
              Connected {address.slice(0, 6)}...{address.slice(-4)}
            </div>
          ) : (
            <Button onClick={() => authenticate()} disabled={isPending} className="gap-2">
              <Wallet size={18} /> {isPending ? 'Authenticating…' : 'Connect Wallet'}
            </Button>
          )}
        </div>
      </aside>
      <main className="flex-1 bg-gradient-to-b from-[#050713] via-[#050713] to-[#03040b] p-4 lg:p-8">
        <div className="mx-auto flex max-w-6xl gap-6">
          <section className="flex-1 space-y-6">{children}</section>
          <aside className="hidden w-80 space-y-4 lg:block">
            <div className="glass-panel rounded-3xl p-4">
              <p className="text-sm text-white/70">Buy NEB tokens</p>
              <p className="text-2xl font-semibold text-white">On-Ramp</p>
              <p className="mt-3 text-xs text-white/50">Connect to partners like Coinbase Pay, Wyre, or use fiat ramps.</p>
              <Button variant="outline" className="mt-4 w-full border-white/20 text-white">
                Launch On-Ramp
              </Button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
