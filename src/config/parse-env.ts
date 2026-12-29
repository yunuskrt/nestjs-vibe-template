import { type Env, envSchema } from '@/config/env.schema.js';

export type EnvIssue = { key: string; reason: string };

export type ParseEnvResult =
  { success: true; data: Env } | { success: false; error: EnvIssue[] };

// Names every bad key at once, never its value
export function parseEnv(
  raw: Record<string, string | undefined>,
): ParseEnvResult {
  const result = envSchema.safeParse(raw);
  if (result.success) return { success: true, data: result.data };

  return {
    success: false,
    error: result.error.issues.map((issue) => ({
      key: String(issue.path[0] ?? 'environment'),
      reason: issue.message,
    })),
  };
}

export function formatEnvIssues(issues: EnvIssue[]): string {
  const lines = issues.map(({ key, reason }) => `  ${key}: ${reason}`);
  return ['Invalid environment:', ...lines].join('\n');
}
