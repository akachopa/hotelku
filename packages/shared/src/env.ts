import { z } from "zod";

export const envSchema = z.object({
  APP_URL: z.string().default("http://localhost:3000"),
  NODE_ENV: z.enum(["development", "test", "production", "staging"]).default("development"),
  APP_NAME: z.string().default("Neraca"),
  DATABASE_URL: z.string().optional().default(""),
  REDIS_URL: z.string().optional().default(""),
  AUTH_SECRET: z.string().min(16).default("change-me-to-a-long-random-secret"),
  DEMO_SEED: z.string().optional().default("true"),
  S3_ENDPOINT: z.string().optional().default(""),
  S3_REGION: z.string().optional().default("us-east-1"),
  S3_BUCKET: z.string().optional().default("neraca"),
  S3_ACCESS_KEY: z.string().optional().default(""),
  S3_SECRET_KEY: z.string().optional().default(""),
  S3_FORCE_PATH_STYLE: z.string().optional().default("true"),
  OPENAI_API_KEY: z.string().optional().default(""),
  OPENAI_MODEL_FAST: z.string().optional().default("gpt-4.1-mini"),
  OPENAI_MODEL_REASONING: z.string().optional().default("gpt-4.1"),
  OPENAI_MODEL_VISION: z.string().optional().default("gpt-4.1-mini"),
  RESEND_API_KEY: z.string().optional().default(""),
  EMAIL_FROM: z.string().optional().default("Neraca <noreply@localhost>"),
  SENTRY_DSN: z.string().optional().default(""),
  ENCRYPTION_KEY: z.string().optional().default("change-me-32-bytes-encryption-key"),
});

export type AppEnv = z.infer<typeof envSchema>;

let cached: AppEnv | undefined;

export function getEnv(): AppEnv {
  if (cached) return cached;
  cached = envSchema.parse(process.env);
  return cached;
}
