import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from '@/app.module.js';
import { configureApp } from '@/app.setup.js';
import { loadEnv } from '@/config/load-env.js';
import { createLogger } from '@/config/logger.js';

async function bootstrap(): Promise<void> {
  // Before the first line, so every line has one format
  const logger = createLogger();
  Logger.overrideLogger(logger);
  const env = loadEnv();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger,
    // Else Nest exits by itself, before our own log line
    abortOnError: false,
  });
  configureApp(app, env);
  // SIGTERM runs the shutdown hooks, then exits with code 0
  app.enableShutdownHooks([], { useProcessExit: true });
  await app.listen(env.PORT);
  new Logger('Bootstrap').log(`Listening on port ${env.PORT}`);
}

try {
  await bootstrap();
} catch (error) {
  // A bad environment, or a dependency that can't be reached
  const reason = error instanceof Error ? error.message : String(error);
  new Logger('Bootstrap').fatal(`Startup failed: ${reason}`);
  process.exit(1);
}
