import http from 'http';
import { Server } from 'socket.io';
import { app } from './app';
import { env } from './config/env';
import { initializeRealtime } from './realtime/server';
import { initializeOnChainIndexer } from './streams/indexer';

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.WEB_ORIGIN?.split(',') ?? '*'
  }
});

app.set('io', io);

initializeRealtime(io);
initializeOnChainIndexer(io);

server.listen(env.PORT, () => {
  console.log(`NebulaStream API listening on port ${env.PORT}`); // eslint-disable-line no-console
});
