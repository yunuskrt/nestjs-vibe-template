import type { Env } from '@/config/env.schema.js';
import { formatEnvIssues, parseEnv } from '@/config/parse-env.js';

let cached: Env | undefined;

// Parsed once; throws with the names of the bad keys
export function loadEnv(): Env {
  if (cached) return cached;
  const result = parseEnv(process.env);
  if (!result.success) throw new Error(formatEnvIssues(result.error));
  cached = result.data;
  return cached;
}
