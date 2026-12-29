# Architecture

## Request Pipeline

Every HTTP request passes these steps, in this order. All of them are global: a route opts out, never in.

| Step | Where | What it does |
| --- | --- | --- |
| 1. Request log | `src/common/request-log.ts` | One line per request: method, route pattern, status, time |
| 2. Headers and CORS | `src/app.setup.ts` | helmet, and the `CORS_ORIGINS` allow-list |
| 3. Auth guard | `src/auth/auth.guard.ts` | 401 without a user. Opt out: `@Public()` |
| 4. Validation pipe | `src/common/contract-validation.pipe.ts` | Parses each input with its `schema`. An input with no schema is a 500 |
| 5. Handler | `src/<feature>/<feature>.controller.ts` | Calls one service method |
| 6. Response interceptor | `src/common/contract-response.ts` | Checks the result against `@ContractResponse` and wraps it. No declaration is a 500. Opt out: `@RawResponse()` |
| Any error | `src/common/api-exception.filter.ts` | One envelope with a safe message. Unexpected errors are logged and hidden |

Responses: `{ "success": true, "data": … }` or `{ "success": false, "error": { "code", "message", "fields"? } }`.

## Folders

```text
src/
  main.ts          starts the process
  app.module.ts    imports the modules, registers the global pipe, interceptor and filter
  app.setup.ts     HTTP setup shared by main.ts and the e2e tests
  config/          environment schema, ENV token, logger. The only reader of process.env
  common/          envelope, contracts, errors, request log. Knows no feature
  auth/            guard, decorators, and the Authenticator the project replaces
  docs/            OpenAPI document and page
  health/          GET /health
  <feature>/       one folder per feature, see below
test/              e2e suites, and createApp() which they share
```

A feature folder:

```text
<feature>/
  <feature>.contract.ts     Zod schemas of its inputs and outputs, with inferred types
  <feature>.controller.ts   HTTP only: declare schemas, call one service method
  <feature>.service.ts      the use cases: load, decide, save
  <feature>.module.ts       wires them; exports only what others inject
  domain/                   optional: pure rules, no NestJS, no database, no I/O
```

## Boundaries

- Dependencies point one way: controller, then service, then domain, database and other services. `common/` and `config/` import no feature.
- One feature uses another through the service its module exports, never through its files or its tables. If two modules need each other, move the shared part into a third.
- Everything outside the process (database, HTTP API, clock, queue, mail) sits behind an injectable, so a test can replace it.
- Add `domain/` when a rule is worth testing without mocks. Skip it for plain reads and writes.

## Modules

<!-- One row per feature module, added in the commit that creates the module. -->

| Module | Responsibility | Uses | Exports |
| --- | --- | --- | --- |
| `health` | Tells a load balancer the process is up | | |

## External Systems

<!-- One row per database, API or service the app calls.
| System | Used for | Wrapped by | When it is down |
| --- | --- | --- | --- |
-->
