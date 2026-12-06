import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, '../../../.env.local');

dotenv.config({ path: rootEnvPath });

const defaultFrontendOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'http://localhost:5173';

const rawEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  FRONTEND_URL: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v.replace(/\/$/, '') : defaultFrontendOrigin))
    .pipe(z.string().url()),
  SUPABASE_URL: z
    .string()
    .trim()
    .url()
    .transform((v) => v.replace(/\/$/, '')),
  SUPABASE_PUBLISHABLE_KEY: z.string().trim().min(10),
  SUPABASE_SECRET_KEY: z.string().trim().min(10),
  SUPABASE_JWKS_URL: z.string().trim().optional(),
});

const parsed = rawEnvSchema.safeParse(process.env);

if (!parsed.success) {
  const fieldErrors = parsed.error.flatten().fieldErrors;
  console.error('[FATAL] Cấu hình biến môi trường không hợp lệ:', fieldErrors);
  if (process.env.VERCEL) {
    throw new Error(
      `Thiếu hoặc sai biến môi trường trên Vercel: ${Object.keys(fieldErrors).join(', ')}`
    );
  }
  process.exit(1);
}

export const env = {
  ...parsed.data,
  SUPABASE_JWKS_URL:
    parsed.data.SUPABASE_JWKS_URL && parsed.data.SUPABASE_JWKS_URL.length > 0
      ? parsed.data.SUPABASE_JWKS_URL
      : `${parsed.data.SUPABASE_URL}/auth/v1/.well-known/jwks.json`,
};
