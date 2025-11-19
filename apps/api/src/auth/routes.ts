import { Router } from 'express';
import { requestNonce, verifyWalletSignature, buildLoginMessage } from './service';

export const authRouter = Router();

authRouter.post('/nonce', async (req, res, next) => {
  try {
    const { walletAddress } = req.body;
    if (!walletAddress) {
      return res.status(400).json({ message: 'walletAddress required' });
    }
    const { nonce, expiresAt } = await requestNonce(walletAddress);
    return res.json({ walletAddress, nonce, expiresAt, message: buildLoginMessage(walletAddress, nonce, expiresAt) });
  } catch (error) {
    return next(error);
  }
});

authRouter.post('/verify', async (req, res, next) => {
  try {
    const { walletAddress, signature } = req.body;
    if (!walletAddress || !signature) {
      return res.status(400).json({ message: 'walletAddress and signature required' });
    }
    const { token, user } = await verifyWalletSignature(walletAddress, signature);
    return res.json({ token, user });
  } catch (error) {
    return next(error);
  }
});

authRouter.post('/logout', (_req, res) => {
  return res.json({ message: 'Session invalidated client-side. Clear cookie/token.' });
});
