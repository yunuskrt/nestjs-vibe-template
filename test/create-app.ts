import type { Type } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/app.module.js';
import { configureApp } from '@/app.setup.js';
import { Authenticator, type AuthUser } from '@/auth/authenticator.js';
import { ENV } from '@/config/config.module.js';
import type { Env } from '@/config/env.schema.js';
import { loadEnv } from '@/config/load-env.js';

type Options = {
  // Test-only routes, beside the real ones
  controllers?: Type[];
  env?: Partial<Env>;
  // Whom every request is signed in as
  user?: AuthUser;
};

// The app as main.ts builds it, on a free port
export async function createApp({ controllers, env, user }: Options = {}) {
  const testEnv: Env = { ...loadEnv(), ...env };
  const builder = Test.createTestingModule({
    imports: [AppModule],
    controllers,
  })
    .overrideProvider(ENV)
    .useValue(testEnv);
  if (user) {
    builder
      .overrideProvider(Authenticator)
      .useValue({ authenticate: () => Promise.resolve(user) });
  }

  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({
    logger: false,
  });
  configureApp(app, testEnv);
  // 127.0.0.1 only: on all interfaces the port may belong to another program
  await app.listen(0, '127.0.0.1');
  return app;
}
