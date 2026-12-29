# Coding Standards

Lint, types and the global pipeline already enforce part of this file. Those rules are marked **(enforced)**.

## Stack

<!-- Filled in by Phase 01. Exact versions come from package.json. -->

- NestJS 12 on Express, ESM, TypeScript 6 (strict), Zod 4
- Database: <none | see database.md>
- Auth: <none yet | provider, how a request carries it>
- Tests: Vitest and Supertest. Lint: oxlint. Format: Prettier
- Hosting: <platform>

## TypeScript

- Strict mode. No `any` **(enforced)**: use a proper type or `unknown`.
- Infer where obvious; annotate the return type of exported functions and public methods where it helps.
- `type` for composition, `interface` for something a class implements.
- Types of anything that crosses a boundary come from `z.infer`, never written by hand beside a schema.
- Always await or return a promise **(enforced)**.

## Imports

- Internal imports use `@/` or `@test/` and end in `.js` **(enforced)**. No relative imports.
- No barrel files (`index.ts` that re-exports): they hide cycles between modules.

## Contracts

- Every input declares a schema: `@Body({ schema })`, `@Param('id', { schema })`, `@Query({ schema })` **(enforced)**.
- Every route declares its output with `@ContractResponse(schema)`, or `@RawResponse()` for files, streams, redirects and webhooks **(enforced)**.
- Schemas live in `<feature>.contract.ts`. Wrap the ones clients should see by name in `contract('Name', schema)`. Names are unique **(enforced)**.
- Body schemas are `z.strictObject`, so a misspelled field is an error and not silently dropped. Give strings and arrays a maximum.
- Return `z.iso.datetime()` strings for times, in UTC. Lists return `{ items, nextCursor }` with a capped `limit`.
- Removing or renaming a field, or adding a required input, breaks clients. Add beside it instead, or version the route (`docs/extensions.md`).

```ts
// items.contract.ts
export const itemSchema = contract(
  'Item',
  z.object({ id: z.uuid(), name: z.string() }),
);
export type Item = z.infer<typeof itemSchema>;

export const createItemSchema = contract(
  'CreateItem',
  z.strictObject({ name: z.string().trim().min(1).max(80) }),
);
export type CreateItem = z.infer<typeof createItemSchema>;

// items.controller.ts
@ApiTags('items')
@Controller('items')
export class ItemsController {
  constructor(private readonly items: ItemsService) {}

  @Post()
  @ContractResponse(itemSchema, { status: HttpStatus.CREATED })
  create(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createItemSchema }) body: CreateItem,
  ): Promise<Item> {
    return this.items.create(user.id, body);
  }
}
```

## NestJS

- One module per feature, named after the domain, not the layer. Boundaries are in `architecture.md`.
- Controllers hold no logic: declare the schemas, call one service method, return its result.
- Services hold the use cases and know nothing of requests, responses or status codes.
- Inject dependencies through the constructor. No `ModuleRef` lookups, and no `forwardRef`: a cycle means a boundary is wrong.
- Providers are singletons. No request scope: pass the user as an argument.
- Inject anything that varies between runs (time, random values, ids) where a rule depends on it, so a test can fix it.
- Read settings with `@Inject(ENV) private readonly env: Env`. Only `src/config/` reads `process.env` **(enforced)**.
- `domain/` imports no NestJS and does no I/O **(enforced)**.

## Errors

- Services throw `ApiException(code, message)` for every failure a client can act on. The message is shown to users: no ids, SQL, or provider text.
- Pure functions in `domain/` return `{ success: true, data }` or `{ success: false, error }` when failure is an expected answer.
- Don't catch an error only to log it: the filter does. Catch it to recover, to add a fallback, or to turn it into an `ApiException`.
- Someone else's resource is `not_found`, not `forbidden`, so ids can't be probed.
- Calls to other systems have a timeout and a decided answer for when they fail.

## Logging

- `new Logger(ClassName.name)`; never `console` **(enforced)**. Production lines are JSON.
- Log ids, counts and codes. Never bodies, tokens, emails or full URLs.
- `error`: someone must look. `warn`: handled, but unusual. `log`: a business event. `debug`: development only.

## Testing

- Unit tests: `*.spec.ts` beside the code, for services, `domain/` and helpers. No network, no database, no `.env`.
- E2e tests: `test/<feature>.e2e-spec.ts` through `createApp()`, for what a route promises: the happy path, one refusal per rule, and 401 where a user is needed.
- `domain/` rules need tests for every branch and boundary value.
- Mock what the unit calls outside itself, never the unit. Prefer a small fake over a chain of `vi.fn()`.
- Test behaviour, not wiring. No test that only repeats the code.
- A bug fix starts with a test that fails.

## Security

- Never trust a value from the client that the server can look up or compute: user id, role, price, totals, time.
- Check ownership in the service, in the same query that loads the row.
- `@Public()` is a decision: say why in the spec.
- Secrets live in environment variables, checked at startup, never in the repo or a log line.
- Before exposing a route that costs money, sends mail or checks a password, add a rate limit (`docs/extensions.md`).

## Naming

- Files: kebab-case with the Nest suffix (`order-items.service.ts`). One class per file.
- Classes and types: PascalCase, no `I` prefix. Functions and variables: camelCase. Constants: SCREAMING_SNAKE_CASE.
- Routes: plural nouns in kebab-case (`/order-items/:id`).
- Booleans read as assertions: `isActive`, `hasAccess`, `canEdit`.

## Comments

- Comment only a rule, workaround or edge case the code can't show.
- One single-line `//` comment, at most 75 characters. No block comments that narrate the code.

## Code Quality

- No commented-out code, unused exports or dead code.
- Functions focused, preferably under 50 lines. No magic numbers.
- No abstraction before the second use.
- Never hand-format: run `npm run format` **(enforced)**.

## Project Rules

<!-- Conventions of this project, added when a phase settles one.
     A rule that must hold on every single turn also goes in CLAUDE.md. -->
