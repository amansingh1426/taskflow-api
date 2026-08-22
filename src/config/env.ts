import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1).default('postgresql://taskflow:taskflow@localhost:5432/taskflow?schema=public'),
  REDIS_URL: z.string().min(1).default('redis://localhost:6379'),
  JWT_ACCESS_SECRET: z.string().min(32).default('dev-only-access-secret-change-me-123456789'),
  JWT_REFRESH_SECRET: z.string().min(32).default('dev-only-refresh-secret-change-me-123456789'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(7),
  BCRYPT_ROUNDS: z.coerce.number().int().min(12).max(15).default(12),
  CORS_ORIGIN: z.string().default('http://localhost:3000')
});

export const env = schema.parse(process.env);
if (env.NODE_ENV === 'production' && (env.JWT_ACCESS_SECRET.startsWith('dev-only-') || env.JWT_REFRESH_SECRET.startsWith('dev-only-'))) {
  throw new Error('Production JWT secrets must be configured');
}
