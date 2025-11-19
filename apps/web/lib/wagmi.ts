import { http, createConfig } from 'wagmi';
import { base, polygon, mainnet } from 'wagmi/chains';
import { metaMask, walletConnect } from 'wagmi/connectors';

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? 'demo';
const chains = [base, polygon, mainnet];

export const wagmiConfig = createConfig({
  chains,
  transports: chains.reduce((acc, chain) => ({ ...acc, [chain.id]: http(process.env.NEXT_PUBLIC_RPC_URL) }), {} as any),
  connectors: [walletConnect({ projectId, showQrModal: true }), metaMask()]
});
