import { defineConfig } from 'vitest/config';

// The whole app over HTTP. Its environment is set here, never read
// from .env, so a test run can't reach development data
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    include: ['test/**/*.e2e-spec.ts'],
    env: {
      NODE_ENV: 'test',
      CORS_ORIGINS: 'http://localhost:3000',
    },
  },
});
