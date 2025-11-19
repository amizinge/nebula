import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { authRouter } from './auth/routes';
import { postRouter } from './posts/routes';
import { reelRouter } from './reels/routes';
import { streamRouter } from './streams/routes';
import { dmRouter } from './dms/routes';
import { notificationRouter } from './notifications/routes';
import { attachAuth } from './common/middleware/auth';

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.WEB_ORIGIN?.split(',') ?? 'http://localhost:3000',
    credentials: true
  })
);
app.use(morgan('tiny'));
app.use(express.json({ limit: '2mb' }));
app.use(attachAuth);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/auth', authRouter);
app.use('/posts', postRouter);
app.use('/reels', reelRouter);
app.use('/streams', streamRouter);
app.use('/dms', dmRouter);
app.use('/notifications', notificationRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ message: err.message });
});
