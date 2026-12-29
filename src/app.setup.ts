import { Logger } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { requestLog } from '@/common/request-log.js';
import type { Env } from '@/config/env.schema.js';
import { setupDocs } from '@/docs/setup-docs.js';

// All HTTP setup that is not a provider: main.ts and e2e share it
export function configureApp(app: NestExpressApplication, env: Env): void {
  // First, so refused requests get a line too
  app.use(requestLog(new Logger('Http')));
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Over plain http Safari would break the docs page
          upgradeInsecureRequests: env.NODE_ENV === 'production' ? [] : null,
        },
      },
    }),
  );
  if (env.CORS_ORIGINS.length > 0) {
    app.enableCors({ origin: env.CORS_ORIGINS, maxAge: 600 });
  }
  if (env.DOCS_ENABLED) setupDocs(app);
}
