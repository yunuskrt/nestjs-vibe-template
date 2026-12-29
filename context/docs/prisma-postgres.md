# Prisma + PostgreSQL

A tested way to add a database. Follow it in the phase that needs the first table, then delete this file: the code is the record.

**Why this pair:** PostgreSQL covers relations, JSON, search and queues, and every host offers it. Prisma gives typed queries and plain SQL migrations from one schema file. Prefer Drizzle or TypeORM when you want to write queries close to SQL, or already know them: both have a first-party Nest package. The rules in `context/database.md` hold for all of them.

**Why Prisma 7 and not 8:** `npm install prisma` installs version 8, whose tool has no `schema.prisma`, `generate` or `migrate dev`. Version 8 came out on 2026-12-22. Version 7 is supported until 2028-06-22, so this recipe pins it. Read https://www.prisma.io/docs/orm/release-status before you start. If version 8 has settled by then, follow its NestJS guide and keep only the structure below.

## 1. Install

All three packages have the same version, pinned exactly:

```bash
npm install --save-exact @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1
npm install --save-exact --save-dev prisma@7.10.1
npm install-scripts approve prisma @prisma/engines
npm pkg set scripts.postinstall="prisma generate" scripts.prebuild="prisma generate"
npm pkg set scripts.db:generate="prisma generate" scripts.db:migrate="prisma migrate dev"
npm pkg set scripts.db:deploy="prisma migrate deploy" scripts.db:status="prisma migrate status"
npm pkg set scripts.db:studio="prisma studio"
```

On 2026-12-29 `npm audit` reported 4 high findings, all inside the Prisma 7 command-line tool (`effect` and `mysql2`). The app never imports it. Look again when you install.

## 2. New files

`prisma.config.ts`

```ts
import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// The Prisma CLI doesn't read .env by itself
if (existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // May be unset: `generate` runs on a fresh clone too
  datasource: { url: process.env.DATABASE_URL },
});
```

`prisma/schema.prisma`

```prisma
generator client {
  provider            = "prisma-client"
  output              = "../src/generated/prisma"
  runtime             = "nodejs"
  moduleFormat        = "esm"
  importFileExtension = "js"
}

datasource db {
  provider = "postgresql"
}

// Example: replace it with the first real table of the project
model Note {
  id        String   @id @default(uuid(7)) @db.Uuid
  title     String
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(3)

  @@map("notes")
}
```

`src/prisma/prisma.service.ts`

```ts
import {
  Inject,
  Injectable,
  type OnApplicationShutdown,
  type OnModuleInit,
} from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { ENV } from '@/config/config.module.js';
import type { Env } from '@/config/env.schema.js';
import { PrismaClient } from '@/generated/prisma/client.js';

const CONNECT_TIMEOUT_MS = 10_000;

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnApplicationShutdown
{
  constructor(@Inject(ENV) env: Env) {
    super({
      adapter: new PrismaPg({
        connectionString: env.DATABASE_URL,
        connectionTimeoutMillis: CONNECT_TIMEOUT_MS,
      }),
      // Its own log would print rows and values
      log: [],
      errorFormat: 'minimal',
    });
  }

  // With an adapter, $connect() opens nothing: ask something
  async onModuleInit(): Promise<void> {
    await this.$queryRaw`SELECT 1`;
  }

  // Last hook: requests under way have finished
  async onApplicationShutdown(): Promise<void> {
    await this.$disconnect();
  }
}
```

`src/prisma/prisma.module.ts`

```ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service.js';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

The e2e tests get a database of their own. This file refuses any whose name doesn't end in `_test`, then applies the migrations:

`test/migrate-test-database.ts`

```ts
import { execFileSync } from 'node:child_process';
import type { TestProject } from 'vitest/node';

// Runs once, before all e2e files
export default function setup({ config }: TestProject): void {
  const url = String(config.env.DATABASE_URL);
  // The suites empty every table: never point them at real data
  if (!new URL(url).pathname.endsWith('_test')) {
    throw new Error('The e2e database name must end with _test');
  }
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    // oxlint-disable-next-line node/no-process-env
    env: { ...process.env, DATABASE_URL: url },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
}
```

`test/database.ts`

```ts
import type { INestApplication } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service.js';

// Empties every table. Call it in beforeEach
export async function resetDatabase(app: INestApplication): Promise<void> {
  const prisma = app.get(PrismaService);
  const tables = await prisma.$queryRaw<{ name: string }[]>`
    SELECT format('%I.%I', schemaname, tablename) AS name FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (tables.length === 0) return;
  const names = tables.map(({ name }) => name).join(', ');
  await prisma.$executeRawUnsafe(`TRUNCATE ${names} RESTART IDENTITY CASCADE`);
}
```

`test/prisma.e2e-spec.ts`

```ts
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from '@/prisma/prisma.service.js';
import { createApp } from '@test/create-app.js';
import { resetDatabase } from '@test/database.js';

describe('Prisma (e2e)', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(() => resetDatabase(app));

  afterAll(() => app.close());

  it.each(['first', 'second'])('starts the %s test empty', async (title) => {
    await prisma.note.create({ data: { title } });
    expect(await prisma.note.count()).toBe(1);
  });

  it('answers GET /health/ready while the database answers', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/health/ready')
      .expect(200);
    expect(body).toEqual({ success: true, data: { status: 'ok' } });
  });

  it('fails GET /health/ready when the database does not', async () => {
    vi.spyOn(prisma, '$queryRaw').mockRejectedValueOnce(new Error('down'));
    await request(app.getHttpServer()).get('/health/ready').expect(500);
  });
});
```

## 3. Changed files

`src/config/env.schema.ts`

```diff
       .transform(splitList)
       .pipe(z.array(originSchema)),
+    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
     // Unset: on, except in production
     DOCS_ENABLED: z.stringbool().optional(),
```

`src/config/parse-env.spec.ts`

```diff
 import { formatEnvIssues, parseEnv } from '@/config/parse-env.js';
 
+const DATABASE_URL = 'postgresql://localhost:5432/app';
+
 const keysOf = (raw: Record<string, string>) => {
-  const result = parseEnv(raw);
+  const result = parseEnv({ DATABASE_URL, ...raw });
   return result.success ? [] : result.error.map(({ key }) => key);
 };
 
 const dataOf = (raw: Record<string, string>) => {
-  const result = parseEnv(raw);
+  const result = parseEnv({ DATABASE_URL, ...raw });
   if (!result.success) throw new Error(formatEnvIssues(result.error));
   return result.data;
 …
 
 describe('parseEnv', () => {
-  it('needs nothing set', () => {
+  it('needs only DATABASE_URL', () => {
     expect(dataOf({})).toMatchObject({
       NODE_ENV: 'development',
       PORT: 8080,
       CORS_ORIGINS: [],
+      DATABASE_URL,
       DOCS_ENABLED: true,
     });
 …
   });
 
+  it.each(['', 'mysql://localhost/app'])('refuses DATABASE_URL "%s"', (url) => {
+    expect(keysOf({ DATABASE_URL: url })).toEqual(['DATABASE_URL']);
+  });
+
   it('splits CORS_ORIGINS and keeps the origins only', () => {
     const CORS_ORIGINS = 'http://localhost:3000, https://app.example.com/x/';
 …
 
   it('reports every bad key at once, never a value', () => {
-    const result = parseEnv({ NODE_ENV: 'hunter2', PORT: 'hunter3' });
+    const result = parseEnv({
+      DATABASE_URL,
+      NODE_ENV: 'hunter2',
+      PORT: 'hunter3',
+    });
     if (result.success) throw new Error('expected a failure');
     const text = formatEnvIssues(result.error);
```

`src/app.module.ts`

```diff
 import { ConfigModule } from '@/config/config.module.js';
 import { HealthModule } from '@/health/health.module.js';
+import { PrismaModule } from '@/prisma/prisma.module.js';
 
 @Module({
   // Feature modules go last, in alphabetical order
-  imports: [ConfigModule, AuthModule, HealthModule],
+  imports: [ConfigModule, PrismaModule, AuthModule, HealthModule],
   // Providers, not app.useGlobal*(): every test on AppModule gets them
   providers: [
```

`src/health/health.controller.ts`

```diff
 import { ContractResponse } from '@/common/contract-response.js';
 import { type Health, healthSchema } from '@/health/health.contract.js';
+import { PrismaService } from '@/prisma/prisma.service.js';
 
 @ApiTags('health')
 @Controller('health')
 export class HealthController {
+  constructor(private readonly prisma: PrismaService) {}
+
   // The process answers; it says nothing of a database
   @Public()
 …
     return { status: 'ok' };
   }
+
+  // Any failure is a 500, which takes the instance out of rotation
+  @Public()
+  @Get('ready')
+  @Header('Cache-Control', 'no-store')
+  @ContractResponse(healthSchema)
+  async ready(): Promise<Health> {
+    await this.prisma.$queryRaw`SELECT 1`;
+    return { status: 'ok' };
+  }
 }
```

`src/common/request-log.ts`

```diff
 import type { NextFunction, Request, Response } from 'express';
 
-const QUIET_ROUTES = new Set(['/health']);
+const QUIET_ROUTES = new Set(['/health', '/health/ready']);
 
 // The pattern, never the address: that can hold personal data
```

`vitest.config.e2e.ts`

```diff
 import { defineConfig } from 'vitest/config';
 
+const DATABASE_URL =
+  process.env.TEST_DATABASE_URL ??
+  'postgresql://postgres:postgres@127.0.0.1:5432/app_test';
+
 // The whole app over HTTP. Its environment is set here, never read
 // from .env, so a test run can't reach development data
 …
     globals: true,
     include: ['test/**/*.e2e-spec.ts'],
+    globalSetup: ['test/migrate-test-database.ts'],
+    // One database: files would empty each other's tables
+    fileParallelism: false,
     env: {
       NODE_ENV: 'test',
       CORS_ORIGINS: 'http://localhost:3000',
+      DATABASE_URL,
     },
   },
```

`.oxlintrc.json`

```diff
               },
               {
-                "group": ["@nestjs/**", "node:fs*", "node:http*", "node:net"],
+                "group": [
+                  "@/generated/**",
+                  "@/prisma/**",
+                  "@nestjs/**",
+                  "node:fs*",
+                  "node:http*",
+                  "node:net"
+                ],
                 "message": "domain/ is pure: no NestJS, no database, no I/O"
               }
 …
     }
   ],
-  "ignorePatterns": ["dist/**", "coverage/**"]
+  "ignorePatterns": ["dist/**", "coverage/**", "src/generated/**"]
 }
```

`.gitignore`

```diff
 /dist
 /coverage
+/src/generated
 *.tsbuildinfo
 
```

`.prettierignore`

```diff
 dist
 package-lock.json
+src/generated
 
 # Docs and Claude Code files are maintained by hand
```

Add to `.env.example`, and to your own `.env`:

```bash
# PostgreSQL connection string
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app
```

## 4. Create the databases

Any PostgreSQL works. With Docker:

```bash
docker run --name app-postgres -e POSTGRES_PASSWORD=postgres -p 127.0.0.1:5432:5432 -d postgres:18
docker exec app-postgres createdb -U postgres app
docker exec app-postgres createdb -U postgres app_test
```

If the test database lives elsewhere, set `TEST_DATABASE_URL` in your shell.

## 5. First migration, then every check

```bash
npm run db:migrate -- --name create_notes
npm run db:generate
npm run format
npm run check
```

The same two `db:` commands follow every later change of `schema.prisma`: Prisma 7 doesn't generate the client after a migration. `npm run check` now needs the test database to be running.

## 6. Use it

- A service injects `PrismaService` and maps rows to its contract type. No controller touches it, and no row leaves a service unmapped
- Ownership goes in the query: `findFirst({ where: { id, userId } })`, then `not_found` when it is empty
- Writes that belong together go in `$transaction`. Let a unique constraint decide a race, and turn its error (code `P2002`) into a `conflict`
- Unit tests of a service get a small fake instead of `PrismaService`. Queries are proven by e2e tests against the test database, with `beforeEach(() => resetDatabase(app))`

## 7. Deploy

1. `npm ci && npm run build`
2. `npm run db:deploy`, once per release, before the new version starts
3. `npm run start:prod`, with the load balancer's check on `/health/ready`. Keep any "restart when this fails" check on `/health`: restarting the app doesn't repair a database

## 8. Update the context files

- `context/database.md`: fill Setup and Tables
- `context/architecture.md`: `prisma` in Modules, PostgreSQL in External Systems
- `context/coding-standards.md` § Stack, `CLAUDE.md` § Commands, `README.md`
- `context/decisions.md`: one line for the choice
