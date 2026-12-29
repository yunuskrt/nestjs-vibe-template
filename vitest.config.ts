import { defineConfig } from 'vitest/config';

// Unit tests: no network, no database, no .env
export default defineConfig({
  // Resolves the @/ and @test/ aliases of tsconfig.json
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    include: ['src/**/*.spec.ts'],
    env: { NODE_ENV: 'test' },
  },
});
