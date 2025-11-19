import jwt from 'jsonwebtoken';
import { env } from '../../config/env';

interface Payload {
  id: string;
  walletAddress: string;
  role: 'USER' | 'CREATOR' | 'ADMIN';
}

export function signJwt(payload: Payload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' });
}
