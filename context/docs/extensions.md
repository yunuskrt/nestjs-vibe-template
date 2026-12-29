# Extensions

Building blocks the template leaves out on purpose. Add one when its "When" is true, through a spec, and record the choice in `context/decisions.md`. Then delete its section here if it only repeats what the code shows.

| Need | Start from |
| --- | --- |
| Database | [prisma-postgres.md](prisma-postgres.md), or `@nestjs/drizzle`, `@nestjs/typeorm`, `@nestjs/mongoose` |
| Sign-in | [Authentication](#authentication) |
| Permissions beyond "is the owner" | `@nestjs/authorization`: https://docs.nestjs.com/security/authorization.md |
| Rate limits | [Rate limiting](#rate-limiting) |
| Breaking an endpoint others use | [Versioning](#versioning) |
| Readiness check | Once a database exists: `GET /health/ready` in `prisma-postgres.md`. Several systems: `@nestjs/terminus` |
| Calls to other APIs | [Integrations](#integrations) |
| Work after the response, or on a schedule | [Background jobs](#background-jobs) |
| Caching | [Caching](#caching) |
| Error tracking, traces, metrics | [Observability](#observability) |
| CI | [Continuous integration](#continuous-integration) |
| Container | [Docker](#docker) |

## Authentication

**When:** the first route that belongs to a user. Until then every route without `@Public()` answers 401.

One class decides who the caller is. Write it, then swap it in `src/auth/auth.module.ts` in place of `DenyAllAuthenticator`:

```ts
@Injectable()
export class SessionAuthenticator extends Authenticator {
  constructor(private readonly sessions: SessionsService) {
    super();
  }

  // null means "not signed in". Throw only when something is broken
  async authenticate(request: Request): Promise<AuthUser | null> {
    const session = await this.sessions.find(request.headers.cookie);
    return session ? { id: session.userId } : null;
  }
}
```

| Provider | Fits when |
| --- | --- |
| `@nestjs/authentication` (first-party) | The API owns its users: https://docs.nestjs.com/security/authentication.md |
| A library with its own tables (Better Auth and others) | You want sign-up, email and social login ready made, inside your database |
| A hosted service (Auth0, Clerk, Cognito, Supabase and others) | You don't want to store passwords. The authenticator checks the token's signature, issuer, audience and expiry |
| API keys | Only programs call the API. Store a hash of each key |

If the browser sends a cookie, also check the `Origin` header on every request that changes data: CORS alone doesn't stop a form post.

## Rate limiting

**When:** before the API is public, and always on routes that check a password, send mail or cost money.

```bash
npm install @nestjs/throttler
```

`src/rate-limit/rate-limit.module.ts`, imported in `src/app.module.ts` **before** `AuthModule`, so refused callers count too:

```ts
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { seconds, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: seconds(60), limit: 100 }])],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class RateLimitModule {}
```

Tighten one route with `@Throttle({ default: { limit: 5, ttl: seconds(60) } })`, and put `@SkipThrottle()` on `HealthController`.

The limit is per IP address, so the app must know the caller's real one. Add the number of proxies in front of it to `src/config/env.schema.ts`:

```ts
    // Proxies in front of the app. Too high, and a client can fake its IP
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
```

and use it at the top of `configureApp` in `src/app.setup.ts`:

```ts
  app.set('trust proxy', env.TRUST_PROXY_HOPS);
```

Counts live in memory: with several instances, use a shared store (https://docs.nestjs.com/security/rate-limiting.md).

## Versioning

**When:** a change would break a client you can't update at the same time. Not before.

In `configureApp`. Existing routes keep their path, and only a route marked `@Version('2')` moves, to `/v2/…`:

```ts
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: VERSION_NEUTRAL,
  });
```

## Integrations

**When:** the app calls a service it doesn't control.

- One module per service, for example `src/mail/`. The rest of the app injects its class and never sees the vendor's types
- Parse the answer with a Zod schema, as with any other input
- Every call has a timeout: `fetch(url, { signal: AbortSignal.timeout(5_000) })`
- Retry only what is safe to repeat, with a limit and growing pauses: `@nestjs/resilience`
- An incoming webhook uses `@Public()`, `@RawResponse()`, a signature check on the raw body, and ignores an event it has already handled: `@nestjs/webhooks`
- Tests replace the class with a fake through `overrideProvider`. No test calls the real service

## Background jobs

**When:** a request would wait for something the caller doesn't need, or work must run on a schedule.

- On a schedule, and harmless to run twice: `@nestjs/schedule`. With several instances every one runs it, so add `@nestjs/locks`
- Must not be lost, needs retries, or takes more than a few seconds: `@nestjs/bullmq` with Redis, or a queue your host offers
- Must happen if and only if a database write happens: `@nestjs/outbox`

Every job can be run twice with the same result, logs its id, and stops cleanly at shutdown.

## Caching

**When:** a measurement shows a slow read that many callers repeat. First check for a missing index or a list without a limit.

- `Cache-Control` headers cost nothing and need no store
- `@nestjs/cache-manager` for values inside the app: https://docs.nestjs.com/data/caching.md
- Write down for each cached value how old it may be, and what removes it. Never cache one user's data under a key another user can hit

## Observability

**When:** real users depend on the app.

The template writes JSON lines in production, one per request plus one per unexpected error. Most hosts can search and alert on those, which is enough for a start.

- Error tracking: call the vendor's SDK in `ApiExceptionFilter`, beside the `logger.error` line. That is the one place every unexpected error passes. Turn off sending of bodies, cookies and headers
- Tracing across services: OpenTelemetry, or `@nestjs/observe` (needs an account). Either must load before the app: use Node's `--import`

## Continuous integration

**When:** more than one person pushes, or you want proof on a clean machine. `.github/workflows/check.yml`:

```yaml
name: Check
on:
  push:
    branches: [main]
  pull_request:
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run check
```

With the Prisma recipe, add a `postgres` service container and set `TEST_DATABASE_URL`.

## Docker

**When:** the host runs containers. `Dockerfile`:

```dockerfile
FROM node:26-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
EXPOSE 8080
CMD ["node", "--enable-source-maps", "dist/main.js"]
```

`.dockerignore`, so no secret or local build enters the image:

```text
.env*
.git
.claude
context
coverage
dist
node_modules
```

With the Prisma recipe, copy `prisma/` and `prisma.config.ts` before `npm ci`, because installing generates the client.
