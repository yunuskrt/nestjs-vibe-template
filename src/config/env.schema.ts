import { z } from 'zod';

// Kept as an origin: a path or trailing slash is dropped
const originSchema = z
  .url({ protocol: /^https?$/ })
  .transform((url) => new URL(url).origin);

const splitList = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    // An empty PORT coerces to 0 and fails min(1)
    PORT: z.coerce.number().int().min(1).max(65535).default(8080),
    // Comma-separated; empty: no other origin may call from a browser
    CORS_ORIGINS: z
      .string()
      .default('')
      .transform(splitList)
      .pipe(z.array(originSchema)),
    // Unset: on, except in production
    DOCS_ENABLED: z.stringbool().optional(),
  })
  .transform((env) => ({
    ...env,
    DOCS_ENABLED: env.DOCS_ENABLED ?? env.NODE_ENV !== 'production',
  }));

export type Env = z.infer<typeof envSchema>;
