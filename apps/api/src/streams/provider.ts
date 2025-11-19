import { nanoid } from 'nanoid';
import { env } from '../config/env';

export interface StreamingProvider {
  createBroadcast(params: { creatorId: string; title: string }): Promise<{ streamKey: string; ingestUrl: string; playbackUrl: string }>;
}

class MockStreamingProvider implements StreamingProvider {
  async createBroadcast(): Promise<{ streamKey: string; ingestUrl: string; playbackUrl: string }> {
    const streamKey = `nebula_${nanoid(12)}`;
    return {
      streamKey,
      ingestUrl: `${env.STREAM_PROVIDER_URL}/ingest`,
      playbackUrl: `${env.STREAM_PROVIDER_URL}/play/${streamKey}`
    };
  }
}

const provider: StreamingProvider = new MockStreamingProvider();

export const streamingProvider = provider;
