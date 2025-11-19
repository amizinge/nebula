# NebulaStream

Next-generation Web3-native social network that blends an X-style feed, TikTok-inspired reels, and tokenized live streaming with wallet-authenticated identities.

## Architecture
```
                           +-----------------------+
                           |  Next.js App Router   |
                           |  (apps/web)           |
                           +----------+------------+
                                      |
                              https / sockets
                                      |
+------------------+     +------------v-------------+     +------------------+
|  WalletConnect   |<--->|  Express API (apps/api)  |<--->|  Prisma ORM       |
|  wagmi / viem    |     |  REST + Socket.IO       |     |  PostgreSQL       |
+------------------+     +------------+-------------+     +------------------+
                                      |
                         +------------v-------------+
                         | Redis cache/pub-sub      |
                         +------------+-------------+
                                      |
                         +------------v-------------+
                         | Hardhat Contracts        |
                         | ERC-20 + Gifting logic   |
                         +--------------------------+
```

- **Frontend** (Next.js 14 App Router) renders authenticated feed, reels, live directory, DMs, and profile experiences with Tailwind + Framer Motion.
- **Backend** (Express + TypeScript) powers wallet auth, social graph APIs, live stream creation, DM routing, notification fan-out, and sockets.
- **Smart contracts** (Hardhat + Solidity) include the mintable `NebulaToken` ERC-20 and the configurable `NebulaGifting` splitter contract.
- **Infra** uses PostgreSQL + Prisma for persistence, Redis for ephemeral state, Hardhat for contract deployments, and Docker for reproducible dev environments.

## Monorepo layout
```
/apps
  /web        Next.js frontend with wagmi, socket.io-client, and shared UI kit
  /api        Express + Prisma backend, Socket.IO gateway, background indexer
/packages
  /contracts  Hardhat contracts, tests, and deployment scripts
  /ui         Shared design system (Button/Card/Avatar)
  /config     Zod-powered env validation consumed by backend
```

## Getting started
1. **Install pnpm** (recommended) and dependencies.
   ```bash
   pnpm install
   ```
2. **Copy env template** and adjust RPC URLs, contract addresses, storage credentials, etc.
   ```bash
   cp .env.example .env
   ```
3. **Bring up services** (Postgres, Redis, API) via Docker Compose.
   ```bash
   docker compose up --build
   ```
4. **Run Prisma migrations** and seed gift types if desired.
   ```bash
   pnpm --filter api prisma:migrate
   ```
5. **Start dev servers**:
   ```bash
   pnpm --filter api dev        # API + sockets + indexer
   pnpm --filter web dev        # Next.js frontend
   pnpm --filter contracts test # optional contract tests
   ```

## Key scripts
- `pnpm dev` – use Turborepo to start all apps in watch mode.
- `pnpm build` – build every workspace (web, api, ui, contracts).
- `pnpm test` – run Vitest API unit tests + Hardhat tests through turborepo.
- `pnpm deploy:contracts` – Hardhat deployment pipeline (requires RPC + private key in `.env`).
- `pnpm migrate` – run Prisma migrations against configured database.

## Deployment notes
- **Frontend**: Deploy `/apps/web` to Vercel (uses environment values prefixed with `NEXT_PUBLIC_`).
- **Backend**: Containerized Express server (`apps/api/Dockerfile`) deployable to Railway/Fly/Render.
- **Contracts**: Use `hardhat.config.ts` networks to push `NebulaToken` + `NebulaGifting` to Base/Polygon/etc. Update `.env` with resulting addresses.
- **Streaming provider**: `StreamingProviderService` (`apps/api/src/streams/provider.ts`) wraps RTMP/WebRTC vendors. Default mock uses `STREAM_PROVIDER_URL`; swap in Livepeer, Mux, or custom SFUs.

## Testing coverage
- `apps/api/test/auth.service.test.ts` – wallet nonce issuance + signature verification flow.
- `apps/api/test/feed.service.test.ts` – post creation + feed filtering logic.
- `packages/contracts/test/gifting.ts` – revenue split invariants for the gifting contract.

## Additional docs
- [`AUTH.md`](AUTH.md) – end-to-end wallet authentication flow with nonce lifecycle + JWT issuance.
- [`WEB3.md`](WEB3.md) – token, gifting, tipping, and event-indexing details.
