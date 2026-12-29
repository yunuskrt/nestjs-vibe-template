import { ConsoleLogger } from '@nestjs/common';

const REDACTED_KEYS = [
  'authorization',
  'cookie',
  'password',
  'secret',
  'token',
];

// Reads NODE_ENV raw: a bad environment must be logged too
export function createLogger(nodeEnv = process.env.NODE_ENV): ConsoleLogger {
  const isProduction = nodeEnv === 'production';
  return new ConsoleLogger({
    json: isProduction,
    flattenParams: isProduction,
    redact: REDACTED_KEYS,
  });
}
