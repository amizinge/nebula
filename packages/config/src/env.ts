import { z } from 'zod';

export const backendEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  STREAM_PROVIDER_URL: z.string(),
  STORAGE_BUCKET_URL: z.string().url(),
  STORAGE_ACCESS_KEY: z.string(),
  STORAGE_SECRET_KEY: z.string(),
  STORAGE_REGION: z.string(),
  CHAIN_ID: z.string(),
  RPC_URL: z.string().url(),
  GIFTING_CONTRACT_ADDRESS: z.string(),
  NEB_TOKEN_ADDRESS: z.string(),
  WALLET_CONNECT_PROJECT_ID: z.string()
});

export type BackendEnv = z.infer<typeof backendEnvSchema>;

export function loadBackendEnv(source: NodeJS.ProcessEnv = process.env): BackendEnv {
  const parsed = backendEnvSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(`Invalid backend environment variables: ${parsed.error.message}`);
  }
  return parsed.data;
}
