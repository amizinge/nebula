# NebulaStream Wallet Authentication

NebulaStream only accepts EVM wallets as identities. The flow mirrors the Sign-In With Ethereum (SIWE) pattern but is scoped to the NebulaStream domain.

## Sequence
1. **Connect wallet** – wagmi exposes MetaMask and WalletConnect connectors. Once connected, the client calls `POST /auth/nonce` with `{ walletAddress }`.
2. **Nonce issuance** – the API generates a cryptographically random nonce, stores it in `WalletNonce` with 5-minute expiry, and returns the canonical message template:  
   `Sign in to NebulaStream with wallet: <address>\nNonce: <nonce>\nExpiry: <timestamp>`
3. **Message signing** – the frontend requests a signature through the wallet provider (no gas cost, purely off-chain). The user sees the message contents before approving.
4. **Verification** – the client submits `{ walletAddress, signature }` to `POST /auth/verify`. The backend:
   - Loads the nonce record and ensures it is unused + unexpired.
   - Uses `viem.verifyMessage` to recover the signer and compare against `walletAddress`.
   - Creates a new `User` with default handle/display name if one does not already exist.
   - Deletes the nonce to prevent replay attacks.
5. **Session issuance** – a signed JWT (7-day TTL) is returned with `{ id, walletAddress, role }`. The frontend stores it in secure storage (httpOnly cookie recommended in production) and reuses it for REST + socket calls.
6. **Middleware** – every protected route pulls the JWT from the `Authorization: Bearer <token>` header. `attachAuth` parses the token, loads the user from Prisma, and injects `req.user`.
7. **WebSockets** – Socket.IO clients must supply the same token in `handshake.auth.token`. Connections without valid tokens are rejected.
8. **Logout** – simply discard the token client-side (stateless JWT). Optionally maintain a denylist in Redis for immediate revocation.

## Security hardening
- Rotate `JWT_SECRET` regularly; use at least 32 bytes of entropy.
- Consider binding the login message to device metadata (IP, user agent) and include a TTL.
- Rate-limit `/auth/nonce` and `/auth/verify` per wallet + IP via Redis tokens.
- In production, deliver the JWT via httpOnly, Secure cookies with SameSite=Lax to avoid XSS token theft.
