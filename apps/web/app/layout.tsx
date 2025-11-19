import type { Metadata } from 'next';
import '../styles/globals.css';
import { Providers } from '../components/providers';

export const metadata: Metadata = {
  title: 'NebulaStream',
  description: 'Web3-native social streaming network'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[#02040d] text-white">
        <Providers>
          <div className="flex min-h-screen">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
