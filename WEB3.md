# Web3 Primitives

NebulaStream revolves around a native ERC-20 (`NebulaToken`) and a gifting router (`NebulaGifting`).

## Tokens
- **NebulaToken** – mintable ERC-20 for dev/test networks. Supply minted to deployer, who can issue additional rewards or drip to new users.
- **On-ramp UX** – the frontend surfaces a "Buy NEB" card with customizable links to fiat providers. Integrate a proper on-ramp SDK in production.

## Gifting & tipping contract
- `NebulaGifting` stores creator mappings per post and per stream.
- `tipPost(postId, amount)` pulls NEB from the sender (requires approval) and splits funds between creator (default 90%) and treasury (10%).
- `giftStream(streamId, giftTypeId, amount)` behaves the same but emits the `StreamGifted` event with gift metadata for live overlays.
- Admins can adjust `creatorShareBps`, treasury address, and register creators for new posts/streams.

## Backend sync loop
1. Background indexer (`apps/api/src/streams/indexer.ts`) instantiates a `viem` public client that watches `PostTipped` and `StreamGifted` events.
2. On every log:
   - Map the sender wallet to an existing Nebula user (creates can run off-chain once wallet-authenticated).
   - Persist a `Tip` or `StreamGift` row tied to the relevant post/stream plus the transaction hash.
   - Update cached aggregates (`tipCount`, `onchainTipTotal`, stream leaderboards) and emit Socket.IO events (`STREAM_GIFTED`).
3. Frontend listeners animate tips instantly (optimistic UI) but reconcile against confirmed events to prevent spoofing.

## Storage abstraction
- Media uploads (images, short-form videos, thumbnails) use signed URL flows against any S3-compatible API. Replace `STORAGE_*` variables with R2, S3, or Supabase credentials.
- Stream ingest/playback is abstracted via `STREAM_PROVIDER_URL`. Replace with Livepeer/Mux/Cloudflare Stream or your own WebRTC SFU while keeping the API contract intact.

## Future extensions
- **Subscriptions**: Extend the contract with a `subscribe` method or integrate Superfluid-style streaming payments.
- **L2 bridging**: Deploy NEB + Gifting on Base and Polygon, then let users bridge balances via an L1 canonical bridge service.
- **Creator vaults**: Mirror on-chain stats in `TokenTransactionSync` for analytics dashboards and rev-share payouts.
