# How this template was built

The design of `nestjs-vibe-template` and the steps that produced it. For maintainers of the template: delete this file in a project created from it.

> **Repository description:** NestJS starter template with a spec-driven Coding Agent workflow

| | |
| --- | --- |
| Checked on | 2026-12-29 |
| Versions | NestJS 12.7, Node.js 26.15 and 24.24, npm 11.21, TypeScript 6.0, Zod 4.6, Vitest 5.1, Claude Code 2.1.358 |

Parts 1 to 16 explain what was built and why. Part 17 lists the steps. File contents are not repeated here: the files in this repository are the source.

**How decisions are marked:**

| Mark | Meaning |
| --- | --- |
| **[R]** | *Reference-based finding*: proven in an earlier backend, and kept |
| **[I]** | *Recommended improvement*: a changed version of a practice from that backend |
| **[N]** | *New recommendation*: added for a stated reason |
| **[O]** | *Optional extension*: documented, not built in |

## Contents

1. [Objectives and design principles](#1-objectives-and-design-principles)
2. [Findings that shaped the design](#2-findings-that-shaped-the-design)
3. [Reusable practices and architectural decisions](#3-reusable-practices-and-architectural-decisions)
4. [Directory structure](#4-directory-structure)
5. [Important files and directories](#5-important-files-and-directories)
6. [NestJS architecture and coding conventions](#6-nestjs-architecture-and-coding-conventions)
7. [Claude Code configuration and context architecture](#7-claude-code-configuration-and-context-architecture)
8. [Skills](#8-skills)
9. [Subagents](#9-subagents)
10. [Commands and workflow automation](#10-commands-and-workflow-automation)
11. [Spec-Driven Development workflow](#11-spec-driven-development-workflow)
12. [Organization of specs, plans and tasks](#12-organization-of-specs-plans-and-tasks)
13. [Project context initialization](#13-project-context-initialization)
14. [README](#14-readme)
15. [Environment and configuration](#15-environment-and-configuration)
16. [Testing and validation strategy](#16-testing-and-validation-strategy)
17. [Implementation phases](#17-implementation-phases)
18. [Dependencies and prerequisites](#18-dependencies-and-prerequisites)
19. [Final checklist](#19-final-checklist)

---

## 1. Objectives and design principles

### Objectives

1. Start a NestJS backend with the decisions that never change between projects already made, tested and written down.
2. Give Claude Code enough context to work well from the first prompt, without filling its memory.
3. Make Spec-Driven Development the easy path: write what to build, agree on it, build it, prove it, record it.
4. Carry nothing from any existing project: no domain, endpoint, table, provider or variable.

### Principles

| Principle | What it means here |
| --- | --- |
| **A rule that a machine can check is not only prose** | Lint, types and the global request pipeline enforce the rules that matter most. Prose explains the rest |
| **Closed by default** | A route without a decision about its caller, input or output is refused, not guessed |
| **One fact, one file** | Other files point at it. Two copies drift apart |
| **Load little, find the rest** | Only what nearly every task needs is loaded on startup |
| **Decide late what depends on the project** | Database, sign-in, hosting, cache and jobs are choices with a documented starting point, not defaults |
| **Process fits the change** | A typo needs a branch and a check. A migration needs a reviewed plan |
| **First-party before custom, custom before clever** | Nest's own packages first. Code of our own only where they leave a gap |

### Not goals

- A framework on top of NestJS. The shared code in `src/common/` is about 250 lines and can be read in ten minutes.
- A demo app. The only feature module is `health`.
- Support for every stack. Express, Zod, Vitest and npm are fixed; Part 3 says what to do if you disagree.

---

## 2. Findings that shaped the design

What a finished NestJS backend, built with an earlier version of this workflow, taught.

**Worth keeping:** one module per domain; thin controllers; one Zod contract for input, output and docs; an envelope that fails closed; one exception filter with safe messages; the environment parsed once at startup; every route closed unless opened; pure rules in a folder of their own; colocated unit tests; a spec per phase that is corrected when reality differs.

**Worth changing:**

| # | Problem | What the template does |
| --- | --- | --- |
| C1 | Over 100 KB of context loaded on every turn | Loads about 19 KB (6.4k tokens). OpenAPI is the only contract document |
| C2 | `@context/todo.md` in prose imports the file | Named in backticks, which doesn't import |
| C3 | Context files that contradict each other and the code | One fact, one file. `/cleanup` compares context with code |
| C4 | No single check command, so formatting broke unnoticed | `npm run check` |
| C5 | `npm ci` failed on the npm of another Node version | `engines` names npm too |
| C6 | E2e tests read `.env` and wrote to the development database | The e2e environment is set in the Vitest config |
| C7 | HTTP setup in `main.ts`, repeated by hand in tests | `configureApp()` is used by both |
| C8 | Import and `process.env` rules only as prose | Lint rules |
| C9 | Completing a feature committed without checks or a question | Checks first, asks before the commit and before the push |
| C10 | Review before test | Test, then review |
| C11 | Housekeeping read `.env` | It compares `.env.example`. Reading `.env` is denied |
| C12 | An agent with an unfinished output format | Complete formats, with numbered findings |
| C13 | One-off commands in the shared permissions | A short, general list |
| C14 | A hand-written validation pipe and OpenAPI registry | Nest's own |
| C15 | No security headers | helmet |
| C16 | Decisions spread over dozens of specs | `context/decisions.md`, one line each |
| C17 | No description of the architecture | `context/architecture.md` |
| C18 | Only a liveness check | The database recipe adds `/health/ready` |

---

## 3. Reusable practices and architectural decisions

### 3.1 Decisions the owner made

| Question | Answer (2026-12-29) |
| --- | --- |
| Should the template ship with a database? | No database, plus a tested Prisma + PostgreSQL recipe in the docs |
| How much auth? | Closed by default: an extension point, no provider |

### 3.2 Other decisions

| Decision | Mark | Why | Alternative |
| --- | --- | --- | --- |
| Zod with Nest's Standard Schema support | [I] | One schema gives validation, type and docs, and NestJS 12 reads it natively | `class-validator` with `ValidationPipe` still works. Then `ContractValidationPipe` and `@ContractResponse` need replacing |
| Contracts live in their feature folder | [I] | A feature is one folder. The central `src/contract/` was needed for the old registry | A central folder, if clients import the schemas |
| Services throw `ApiException`; pure rules return a result | [I] | Nest's filter is made for exceptions. One way per layer | Result objects everywhere, at the cost of unwrapping them in each controller |
| Express | [R] | The widest support, and helmet, throttler and examples assume it | Fastify or Nest's own `NodeAdapter`, if a benchmark of your app says so |
| oxlint and Prettier | [R] | The Nest 12 generator's own choice, fast and type-aware | ESLint, if you need one of its plugins |
| Hand-written env parsing, about 75 lines | [R] | Typed, injectable, names every bad key at once | `@nestjs/config`, which accepts a Zod schema too |
| No CI file | [R] | The earlier backend has none. The workflow is written in `extensions.md` | Copy it from there |
| The six official NestJS skills are included | [N] | They cover modules, data, auth, tests and production for the installed major version, so the template doesn't repeat them | Delete `.claude/skills/nestjs*`; about 760 tokens less on startup |
| NestJS Observe is left out | [N] | It needs an account. The generator adds it unless told not to | `npx @nestjs/observe link` |
| Node.js 26, minimum 24.15 | [N] | 26 is the active LTS, 24 is in maintenance until April 2028 | |
| npm | [R] | One tool less | pnpm works. Change the scripts, lockfile and docs together |

### 3.3 Every NestJS topic, evaluated

| Topic | Decision | Mark | In the template |
| --- | --- | --- | --- |
| Modularization | One module per feature. No layers as modules, no `libs/`, no CQRS | [R] | Convention, module table in `architecture.md` |
| Controller, service, domain, infrastructure | Four roles, two folders: `domain/` only when a rule deserves it, no separate repository layer until a query is used twice | [I] | Convention; purity of `domain/` by lint |
| DTOs and validation | Zod contract; an input without a schema is refused | [I] | Built in |
| Exceptions | One error class, one filter, one envelope | [R] | Built in |
| Authentication | Closed by default, replaceable `Authenticator` | [R] | Built in, no provider |
| Authorization | Ownership inside the query. Roles or policies when a project has them | [O] | Convention, `extensions.md` |
| Configuration and secrets | Schema checked at startup, names never values | [R] | Built in |
| Database, ORM, migrations | None. Prisma 7 + PostgreSQL recipe, rules that hold for any ORM | [O] | `prisma-postgres.md`, `database.md` |
| API documentation | OpenAPI from the same schemas. New: off in production by default | [R], [N] | Built in |
| Logging | JSON in production, request line with route pattern. New: known secret keys redacted | [R], [N] | Built in |
| Error tracking, tracing, metrics | One place to connect a vendor | [O] | `extensions.md` |
| Unit and integration tests | Beside the code, no I/O | [R] | Built in |
| E2e tests | The real app over HTTP, own environment | [I] | Built in |
| External services | One wrapper module each, timeout, parsed answers | [O] | Convention, `extensions.md` |
| Background jobs and schedules | Choice table by guarantee needed | [O] | `extensions.md` |
| Caching | After a measurement | [O] | `extensions.md` |
| Rate limiting | Before going public. Not built in: the right limits and the number of proxies depend on the host | [O] | Tested snippet in `extensions.md` |
| Security headers, CORS | helmet, exact allow-list | [I] | Built in |
| Graceful shutdown | Nest's hooks, exit code 0. Ordered steps when a project has state to save | [R] | Built in |
| API versioning | On the first breaking change | [O] | Tested snippet in `extensions.md` |

---

## 4. Directory structure

```text
nestjs-vibe-template/
├── .claude/
│   ├── agents/
│   │   ├── README.md
│   │   ├── code-scanner.md
│   │   ├── refactor-scanner.md
│   │   └── spec-reviewer.md
│   ├── skills/
│   │   ├── README.md
│   │   ├── cleanup/SKILL.md
│   │   ├── feature/SKILL.md + actions/{load,start,test,review,explain,complete}.md
│   │   ├── research/SKILL.md
│   │   ├── todo/SKILL.md + actions/{current,spec,remaining,done,list}.md
│   │   └── nestjs, nestjs-auth, nestjs-data, nestjs-feature,
│   │       nestjs-production, nestjs-testing        (official, generated)
│   └── settings.json
├── context/
│   ├── README.md                 map of this folder
│   ├── ai-interaction.md         reusable, loaded on startup
│   ├── coding-standards.md       reusable, loaded on startup
│   ├── architecture.md           reusable + module table, loaded on startup
│   ├── project-overview.md       skeleton, loaded on startup
│   ├── current-feature.md        working file, loaded on startup
│   ├── todo.md                   skeleton
│   ├── decisions.md              log, empty
│   ├── database.md               optional skeleton
│   ├── docs/{extensions,prisma-postgres,template-setup}.md
│   ├── features/  fixes/  research/      empty, with .gitkeep
├── src/
│   ├── main.ts  app.module.ts  app.setup.ts
│   ├── auth/  common/  config/  docs/  health/
├── test/
│   ├── create-app.ts  app.e2e-spec.ts  contract.e2e-spec.ts
├── AGENTS.md  CLAUDE.md  README.md
├── .env.example  .gitattributes  .gitignore  .nvmrc
├── .oxlintrc.json  .prettierrc  .prettierignore
├── nest-cli.json  tsconfig.json  tsconfig.build.json
├── vitest.config.ts  vitest.config.e2e.ts
└── package.json  package-lock.json
```

---

## 5. Important files and directories

### 5.1 The three kinds of files

| Kind | Files | In a new project |
| --- | --- | --- |
| **Reusable** | `src/`, `test/`, all configuration, `AGENTS.md`, `ai-interaction.md`, the generic rules of `coding-standards.md` and `architecture.md`, `.claude/` | Keep. Change only on purpose |
| **Project-specific context** | `project-overview.md`, `todo.md`, the head and rule list of `CLAUDE.md`, `## Stack` and `## Project Rules` in the standards, the tables in `architecture.md`, `decisions.md` | Structure is there, content is empty. Fill as in Part 13 |
| **Optional** | `database.md`, `docs/extensions.md`, `docs/prisma-postgres.md`, `docs/template-setup.md`, the `nestjs*` skills | Delete what doesn't apply |

### 5.2 Code

| File | Responsibility |
| --- | --- |
| `src/main.ts` | Starts the process: logger, environment, app, shutdown hooks. Any startup failure is one log line and exit code 1 |
| `src/app.setup.ts` | `configureApp()`: request log, helmet, CORS, docs. Called by `main.ts` and by the tests |
| `src/app.module.ts` | Imports modules. Registers the global pipe, interceptor and filter as providers, so tests on `AppModule` get them too |
| `src/config/env.schema.ts` | Every setting, its type and default |
| `src/config/parse-env.ts`, `load-env.ts` | Parse without side effects (tested) / read `process.env` once |
| `src/config/config.module.ts` | The `ENV` token, for `@Inject(ENV) private readonly env: Env` |
| `src/common/envelope.ts` | The response shapes and the list of error codes |
| `src/common/contract.ts` | Names a schema for OpenAPI and refuses a second schema with that name |
| `src/common/contract-validation.pipe.ts` | Nest's Standard Schema pipe, plus: no schema, no request; errors without the value sent |
| `src/common/contract-response.ts` | `@ContractResponse`, `@RawResponse` and the interceptor that checks results |
| `src/common/api-exception.ts`, `.filter.ts` | The error services throw, and the filter that answers every error |
| `src/common/request-log.ts` | One line per request |
| `src/auth/authenticator.ts` | The one class a project replaces to add sign-in |
| `src/health/` | A liveness check, and the smallest example of a feature module |
| `test/create-app.ts` | The app as `main.ts` builds it, with test-only controllers, settings or a signed-in user |
| `test/contract.e2e-spec.ts` | Proves the pipeline with controllers that exist only in the test |

### 5.3 Configuration

| File | Why it differs from the generator's |
| --- | --- |
| `package.json` | Adds `engines`, `typecheck`, `format:check`, `check`; removes the `deploy` script and the `@nestjs/mau` package behind it |
| `.oxlintrc.json` | Adds the relative-import, `process.env`, `console`, promise and `domain/` rules |
| `tsconfig.json` | Adds the `@/` and `@test/` paths. `nest build` rewrites them in `dist/` |
| `vitest.config*.ts` | Reads the same paths, and sets the test environment itself |
| `.gitignore` | Every `.env*` except the example, and personal Claude Code settings |
| `.nvmrc` | New: one Node version for you, CI and tools |

---

## 6. NestJS architecture and coding conventions

The full rules are in two files of the template, and only there: `context/architecture.md` (what may depend on what) and `context/coding-standards.md` (how code is written). This part explains the choices behind them.

### 6.1 Architecture standards

- **Modules** [R]. A module is a feature with a name the business would use. It exports the services others may call and nothing else.
- **Direction** [R]. Controller, then service, then domain, database and other services. Lint keeps `domain/` free of Nest and I/O.
- **Extract later** [N]. A shared helper is made on its second use, a repository class when a query is used twice, a third module when two would import each other. `forwardRef` is treated as a design error.
- **Everything outside the process is injectable** [R], so tests replace it with a fake.

### 6.2 API standards

- **Shape.** `{ success: true, data }` or `{ success: false, error: { code, message, fields? } }` [R]. A client checks one field and one list of codes.
- **Status codes.** 200, 201 on creation, and the seven in `src/common/api-exception.ts`. A new code is added there, once.
- **Input.** `z.strictObject`, limits on every string and list. A 400 names the bad field and never repeats the value [I].
- **Output.** Parsed by the contract, so an undeclared field is dropped, not sent [R].
- **Lists.** `{ items, nextCursor }` with a capped `limit` [N]. Cursors stay correct while rows are added; page numbers don't.
- **Compatibility.** Add fields freely. Anything else needs a decision and, if clients can't move together, a version [N].

### 6.3 Database standards

`context/database.md` holds rules that don't depend on an ORM [N]: constraints for what must always be true, expand-then-contract migrations, reading the generated SQL, times with a zone, no floats for money, indexes for foreign keys and filters. Transactions and ownership are in the recipe and the coding standards.

**Recommendation** when a project needs a database: PostgreSQL, with Prisma 7 pinned. Prisma 8 came out on 2026-12-22 with a different tool and query API, and Prisma supports version 7 until 2028-06-22. A week is too short to build a template on it. Drizzle and TypeORM are the alternatives with a first-party Nest package. The recipe's introduction says when to prefer them.

### 6.4 Security and configuration standards

- Closed by default for callers, inputs and outputs [R].
- Settings are checked at startup. A bad one stops the app and is named without its value [R].
- helmet with its defaults, exact origins for CORS, no `*` [I].
- Rate limits, trusted proxies and an `Origin` check for cookies are in `extensions.md`, because their values depend on the host and the clients [O].
- `.env` is ignored by Git and denied to Claude Code. The deny rule covers file tools and commands such as `cat .env`. It can't stop a script that opens the file itself, so keep production secrets off your machine [N].

### 6.5 Observability standards

- JSON lines in production, readable lines in development [R].
- One line per request: method, route pattern, status, milliseconds, error code. No address, because ids and tokens end up there [R].
- Unexpected errors are logged with their stack. The client gets a fixed sentence [R].
- `Logger` redacts keys such as `password` and `token` [N].
- `/health` says the process is up and stays out of the log. `/health/ready` comes with the first dependency [I].

### 6.6 Keeping up with NestJS

- `AGENTS.md` sends Claude to the current docs index instead of its memory.
- TypeScript stays on 6 because `@nestjs/schematics` 12.1 asks for it as a peer, although 7 exists.
- The template uses public Nest APIs only. One type is derived from the pipe's constructor, so a change there is a compile error and not a surprise.
- Upgrade order: `npm outdated`, `npm update`, `npm run check`. For a major version, `npx nest upgrade --no-observe`, the migration guide, then the official skills.

---
## 7. Claude Code configuration and context architecture

### 7.1 What is loaded, and when

| Level | Files | Loaded | Cost |
| --- | --- | --- | --- |
| Always | `CLAUDE.md`, which imports `AGENTS.md`, `project-overview.md`, `architecture.md`, `coding-standards.md`, `ai-interaction.md`, `current-feature.md` | On startup | 6.4k tokens in the empty template, measured with `/context` |
| Names only | Every skill's and agent's name and description | On startup | About 1.1k tokens, official skills included |
| When it applies | A skill's `SKILL.md`, then one action file; an official NestJS skill and its references | When you type the command, or the task matches | Per use |
| When a file points there | `todo.md`, `decisions.md`, `database.md`, specs, `docs/` | A skill or spec names it | Per use |
| In a context of its own | Agents: they read the repo and return only findings | When asked | Not in your session |

**Rules for the always-loaded level** [I]

- A file earns its place if nearly every task needs it. Otherwise it is on demand.
- Together under 40 KB. `/cleanup` reports it when they grow past that. `project-overview.md` is the one that will: move feature details into specs.
- `@path` in `CLAUDE.md` imports a file wherever it stands in the text. A path in backticks doesn't. That is why `context/todo.md` is written in backticks.

### 7.2 One fact, one file

| Fact | Only in | Others |
| --- | --- | --- |
| What the product does | `project-overview.md` | Specs name a section |
| What may depend on what | `architecture.md` | Standards point to it |
| How code is written | `coding-standards.md` | Skills and agents point to it |
| How we work | `ai-interaction.md` | Skills hold the steps, this file the rules |
| Commands and rules for every turn | `CLAUDE.md` | README explains commands to people |
| Framework and version facts | `AGENTS.md`, official skills, live docs | Never copied |
| Shapes of requests and responses | `*.contract.ts`, published as OpenAPI | No contract document |
| Columns and relations | The ORM's schema file | `database.md` holds only what it can't say |
| Why something was chosen | `decisions.md` | Specs hold choices inside one feature |

### 7.3 How context stays true

1. **In the same commit.** `ai-interaction.md` § Keeping Context Current says which file belongs to which change. `/feature review` checks it.
2. **In the same turn.** A departure from a spec is written into the spec when it happens [R].
3. **On demand.** `/cleanup` compares context files with the code.

### 7.4 Why both `AGENTS.md` and `CLAUDE.md`

The Nest generator creates `AGENTS.md`, a file many coding agents read, and a `CLAUDE.md` that imports it. The template keeps that split [N]: framework facts for any agent in `AGENTS.md`, the project and its workflow in `CLAUDE.md`. The generated text is replaced, because it describes the sample controller, relative imports and NestJS Observe, and this template has none of them.

### 7.5 `settings.json`

- **Allowed without asking:** the check, test, build and dev commands, reading Git state, creating a branch, `curl` to the local app, the NestJS docs, Context7. Nothing that installs, commits, pushes or deletes.
- **Denied:** reading `.env` files that hold values.
- **Attribution off:** no co-author line, whatever the model remembers [N].
- **No hooks** [R]. `npm run check` before each commit does the same job where you can see it. Personal hooks belong in `~/.claude/settings.json`.
- **No `.mcp.json`** [I]. The only server in the earlier backend belonged to its database host.
- Allow rules count only after you accept the trust question when you first open the folder.

### 7.6 When the project grows

`.claude/rules/*.md` with a `paths:` line loads a rule only for matching files. When `coding-standards.md` passes about 15 KB, move its largest topic there, for example the test rules with `paths: ["**/*.spec.ts", "test/**"]` [O].

---

## 8. Skills

A skill is a folder with a `SKILL.md`. Claude Code reads its name and description on startup, and the rest when it runs. All of these can be typed as a command.

### 8.1 Workflow skills (reusable, in the template)

| Skill | Purpose and trigger | Input | Output | Works with |
| --- | --- | --- | --- | --- |
| **`/todo`** [R] | Plan level. Use between phases | An action, sometimes a phase number | Status report, spec files, or a changed line in `todo.md` | Reads `project-overview`, `decisions`, `database`. Offers `spec-reviewer`. Hands over to `/feature load` |
| **`/feature`** [R], improved [I] | Work level. Use for every feature or fix | An action, plus a spec name or a sentence for `load` | `current-feature.md`, a branch, code, tests, a verdict, a commit | Reads the standards. Triggers the `nestjs*` skills by the nature of the work |
| **`/research`** [R] | A question must be answered before a spec can be written | `context/research/<name>.md` | A document in `context/docs/`, and a proposed line for `decisions.md` | Feeds `/todo spec` |
| **`/cleanup`** [R], improved [I] | Housekeeping, every few phases | `check` or `run` | A numbered report, then only the fixes you pick | Keeps the context honest |

`/feature` actions:

| Action | Does | Changed from the earlier backend |
| --- | --- | --- |
| `load` | Puts a spec or a sentence in the working file, as checkboxes | Refuses to overwrite unfinished work. Sends a sentence that is too big to `/todo spec` or a fix spec |
| `start` | Branch, then goals in order, each proven and ticked | Stops on an open question or a dirty working tree |
| `test` | Missing tests, then the running app with `curl` | E2e tests and the live check are new. A failing test isn't "fixed" by editing the test |
| `review` | Goals, standards, boundaries, security, contract, scope, records | Runs `npm run check`. Changes nothing |
| `explain` | A tour of the change for a human reader | Same |
| `complete` | Check, close the spec, commit, merge, push, reset | Check first. Asks twice |

`/todo` actions: `current`, `spec`, `remaining`, `done` and `list`, as in the earlier backend. `spec` is stricter: goals are checkboxes, `## Verification` is required, and the spec is read once more before it is reported [I].

### 8.2 Official NestJS skills (reusable, generated) [N]

| Skill | Loads when |
| --- | --- |
| `nestjs` | Creating or extending an app: layout, module system, common mistakes |
| `nestjs-feature` | Adding or changing endpoints |
| `nestjs-auth` | Sign-in, tokens, permissions |
| `nestjs-data` | Persistence with Drizzle or TypeORM, transactions, concurrency |
| `nestjs-testing` | Writing or fixing tests |
| `nestjs-production` | Health, limits, logs, shutdown, deployment |

They are MIT licensed, come from `npx @nestjs/cli new --skills claude`, and are updated with `npx @nestjs/skills add --agent claude`. They sometimes prefer another way than this template, for example `@nestjs/config`. `AGENTS.md` settles it: the repo's files win.

### 8.3 Skills considered and left out

| Idea | Why not |
| --- | --- |
| `/module` to generate a feature module | `nestjs-feature`, the example in the standards and `/feature start` cover it |
| `/commit`, `/pr` | `/feature complete` does it with your approval |
| `/review`, `/security` | Claude Code has `/code-review` and `/security-review` |
| `/migrate` | Belongs to an ORM. Write it in the project that has one |
| `/init-project` | Runs once. Three prompts in the README do the same and you see each result |

Add a skill when you have typed the same instructions three times.

---

## 9. Subagents

A subagent works in a context of its own and returns a report. That is worth it when the work reads a lot and answers a little, or when a fresh pair of eyes matters. All three only read [R].

| Agent | Responsibility and scope | Input | Output | When | Reads |
| --- | --- | --- | --- | --- | --- |
| **`spec-reviewer`** [N] | One spec, before it is built: gaps, contradictions, goals nobody can check | A spec path | A verdict, numbered findings with suggested text, questions | A spec with a plan, a migration, auth, money or personal data | Overview, architecture, standards, decisions, `database.md`, the code it names |
| **`code-scanner`** [R], rewritten for this pipeline [I] | A folder or all code: security, reliability, performance, structure | A folder, or nothing | Numbered findings by severity, each confirmed in the file | Before a release or a large phase | Architecture, standards |
| **`refactor-scanner`** [R], completed [I] | Duplicates that change for the same reason | A folder, or nothing | Locations, proposed helper, call sites, risk | After several phases | Architecture |

`spec-reviewer` is the one addition. In the earlier backend the same session writes a spec and then judges it. An agent that hasn't seen the conversation finds what the author took for granted, at the cheapest moment to fix it. It uses your session's model (`model: inherit`); the scanners use Sonnet.

**Left out:** a security agent (`/security-review`, the closed defaults and `code-scanner` cover it), a test writer (the session that wrote the code knows what to prove), a convention checker (lint does it), and agents per layer such as "controller expert" (they'd split one change over several contexts).

Agents never edit. You approve findings by number, and the main session fixes them, or a spec in `context/fixes/` collects them.

---

## 10. Commands and workflow automation

Claude Code merged custom commands into skills, so there is no `.claude/commands/` folder.

| Command | Changes | Asks you first |
| --- | --- | --- |
| `/todo current` | Nothing | |
| `/todo spec [N]` | New files in `context/features/` | Before overwriting |
| `/todo remaining` | The 🟡 note of one line | |
| `/todo done` | One checkbox | If work remains |
| `/todo list <N>` | Order of lines | If work is in progress or a dependency is open |
| `/feature load <spec or sentence>` | `current-feature.md` | Before replacing unfinished work |
| `/feature start` | A branch, code | For every open question |
| `/feature test` | Tests, sometimes code | |
| `/feature review` | Nothing | |
| `/feature explain` | Nothing | |
| `/feature complete` | Spec, history, commit, merge, push | Before the commit, and before the push |
| `/research <name>` | One document | |
| `/cleanup check` / `run` | Nothing / the items you pick | Which items |

**Automation outside Claude Code:** `npm run check` is the only gate, and it is the same for you, Claude and a CI server. It stops at the first failure, cheapest first: lint, types, format, unit tests, e2e tests, build. On the test machine it takes about 15 seconds.

---

## 11. Spec-Driven Development workflow

### 11.1 Choose the size

| Change | Process |
| --- | --- |
| Typo, comment, dependency patch | Branch, change, `npm run check`, commit |
| Small, clear feature or fix | `/feature load <sentence>`, then stages 6 to 12. No spec file |
| A phase, or anything with an open question | A spec, all stages |
| Several layers, a migration, hard to undo | A spec with a `## Plan`, reviewed by `spec-reviewer` |

This table is also in `context/ai-interaction.md`, so Claude applies it.

### 11.2 The stages

| # | Stage | Command or person | Reads | Leaves behind | Go on when |
| --- | --- | --- | --- | --- | --- |
| 1 | Define the feature | You, `todo.md` | Overview | One phase line | It fits in one sentence |
| 2 | Create the specification | `/todo spec` | Overview, code, decisions | `context/features/phase-NN-….md` | Every goal has a proof |
| 3 | Review and clarify | You; `spec-reviewer` for risky ones | The spec | Answered questions | None is open |
| 4 | Technical plan | `/todo spec` writes `## Plan` when order or risk needs it | Architecture | Numbered steps, each with a check and a way back | You agree with the order |
| 5 | Task list | The spec's goals | | Checkboxes in build order | Each can be built once those above exist |
| 6 | Implement | `/feature load`, `/feature start` | Standards, `nestjs*` skills | Branch, code, ticked goals, deviations | All goals ticked or explained |
| 7 | Validate against requirements | `/feature test`, step "drive the running app" | `## Verification` | Real answers from real routes | Each verification line holds |
| 8 | Run tests | `/feature test` | Standards § Testing | Unit and e2e tests | Green |
| 9 | Review the result | `/feature review`, then you with `git diff main` | Spec, diff | A verdict | "Ready" from both |
| 10 | Fix problems | Same session, back to 6 or 8 | Findings | Changes | Test and review again |
| 11 | Prepare the change | `/feature complete`, steps 1 to 5 | | Passing check, commit message | You approve |
| 12 | Complete | `/todo done`, `/feature complete` | | Merge, deleted branch, history line | `main` is green |
| 13 | Archive | `/feature complete`, step 3 | | The spec, Status Complete, with `## Results` | |

Run `/todo done` **before** `/feature complete`, so the tick is in the same commit.

### 11.3 When things go wrong

| Situation | Do |
| --- | --- |
| The spec turns out wrong while building | Change the code, keep the goal's text, add the deviation under `## Notes` |
| A goal is much larger than expected | Stop. Split the spec, finish what works, load the rest later |
| Two or three attempts failed | Claude stops and explains. You decide |
| An urgent fix in the middle of a feature | Commit or stash the branch, new branch from `main`, fix spec or a sentence. `load` asks before it replaces the working file |
| A finished feature must change | A new spec that names the old one. Finished specs are history |

---

## 12. Organization of specs, plans and tasks

```text
context/todo.md                             plan of the project: one line per phase
context/features/phase-05-orders.md         specification, plan and tasks of one phase
context/features/phase-07a-….md, 07b-….md   a phase in two branches
context/fixes/<name>.md                     the same for work outside the phases
context/current-feature.md                  the one being worked on, and the history
context/decisions.md                        what outlives a feature
```

**One file per piece of work** [R], [I]. Many SDD tools write `spec.md`, `plan.md` and `tasks.md` for each feature. Here they are sections of one file: `## Goals` is the task list, `## Plan` exists only when needed. Three files that describe one change have to be kept in step three times.

**Finished specs stay** in their folder [R]. Status and Results say they are done. Moving them would break links from other specs.

### Example

A complete spec, for an imaginary notes API:

```markdown
# Phase 03 — Notes

## Status

Not Started

## Goals

- [ ] `src/notes/notes.contract.ts`: `Note`, `CreateNote`, `NotePage`
- [ ] `POST /notes` creates a note for the signed-in user
- [ ] `GET /notes?cursor=&limit=` lists the user's own notes, newest first
- [ ] `DELETE /notes/:id` removes one of the user's own notes

## Open Questions

- How long may a note be? Recommended: 5,000 characters. Status: Decided (2026-12-29)

## Contract

| Route | Input | Output | Refusals |
| --- | --- | --- | --- |
| `POST /notes` | `text` 1 to 5,000 | 201 `Note` | `invalid_input` |
| `GET /notes` | `limit` 1 to 50, default 20 | `NotePage` | `invalid_input` |
| `DELETE /notes/:id` | uuid | `null` | `not_found`, also for someone else's note |

All three answer `unauthorized` without a user.

## Verification

- Create: e2e test, 201, and the note is first in the list
- List: e2e test with 25 notes, two pages, no note twice
- Delete: e2e test, another user gets 404 and the note is still there
- `npm run check`

## Notes

- Scope: no editing, no sharing
- Depends on: Phase 02 (sign-in)
- Constraints: ownership is part of the query
```

It has no `## Plan`: the goals already are the order.

---

## 13. Project context initialization

The order matters, because each file is written from the ones before it.

| # | File | How | Must be done before |
| --- | --- | --- | --- |
| 1 | `context/docs/brief.md` | You, in any form | Everything |
| 2 | `context/project-overview.md` | Claude from the brief, you correct it | Phases |
| 3 | `CLAUDE.md` title and hard rules, `coding-standards.md` § Stack and § Project Rules | Claude from the overview | Phase 01 |
| 4 | `context/todo.md` | Claude from the overview, you order it | First spec |
| 5 | Phase 01 spec | `/todo spec` | First code |
| Later | `architecture.md` tables, `decisions.md`, `database.md`, `.env.example` | In the commit that makes them true | |

**In every skeleton** [R], [I]: headings show what belongs there, an HTML comment under each says how to fill it, and the overview marks the required sections. `<Placeholders>` can be found with one `grep`, which is in the README.

**Three rules the prompts enforce:** copy facts exactly, never invent, and turn a gap into an open question with a recommended answer.

The README has the prompts word for word. They are prompts and not a skill, because they run once.

---

## 14. README

The README has two parts, separated by a line:

1. **Using this template:** what you get, prerequisites, a seven-step checklist with the prompts, and which file to fill when. Deleted in the last step.
2. **The project's own README:** start, commands, environments, structure, workflow, adding a module, adapting the setup. It is true from the first day, so the project never has an empty README.

| You asked for | Section |
| --- | --- |
| What it provides and its workflow | What you get, Development workflow |
| Structure of the repo | Project structure |
| Prerequisites: Node, package manager, Nest CLI | Prerequisites |
| Dependencies, env files | Checklist step 1, Environments |
| Initialize context, which files first | Checklist step 4, Fill first, fill later |
| Skills, subagents, commands | Development workflow |
| Starting SDD, specs, plans, tasks | Checklist step 5, Development workflow |
| Implement modules, validate, test | Adding a feature module, Commands |
| Run in different environments | Environments |
| Optional files, adapting | Checklist step 6, Adapting the setup |
| Change template metadata | Checklist step 2 |

The full text is in [Phase 7](#phase-7-readme-and-reference-documents).

---

## 15. Environment and configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `test` or `production` |
| `PORT` | `8080` | |
| `CORS_ORIGINS` | empty | Exact origins, comma-separated. Empty: no other site may call from a browser |
| `DOCS_ENABLED` | on, off in production | `/docs` and `/docs/openapi.json` |

The template starts with none of them set.

- **Development:** the start scripts pass `--env-file-if-exists=.env` to Node, so there is no dotenv package.
- **Tests:** the Vitest configs set the environment. `.env` is never read, so a test can't reach development data [I].
- **Production:** the host sets variables, and `start:prod` reads no file.
- **A new variable** goes to the schema, `.env.example`, your `.env` and the host. If the schema has no default, the app doesn't start without it, which is the point.

A bad value looks like this, with exit code 1:

```text
Startup failed: Invalid environment:
  PORT: Invalid input: expected number, received NaN
```

---

## 16. Testing and validation strategy

### 16.1 In a project

| Level | Files | Proves | May use |
| --- | --- | --- | --- |
| Static | Lint, types, format | Conventions, nothing left unawaited | |
| Unit | `src/**/*.spec.ts` | Rules, services, helpers | No network, database or `.env` |
| E2e | `test/**/*.e2e-spec.ts` | What a route promises, through the whole pipeline | The app on a free port of `127.0.0.1`; a `_test` database with the recipe |
| Live | `curl` in `/feature test` | That tests and code don't share a wrong assumption | The dev server |

There is no coverage threshold [N]. A number invites tests that prove nothing. `npm run test:cov` shows what is untouched.

### 16.2 What was tested to write this guide

| # | Test | Result |
| --- | --- | --- |
| T1 | `npm ci` and `npm run check` in a fresh copy, Node 24.24 and Node 26.15 | Pass on both: 24 unit and 22 e2e tests, 0 known vulnerabilities |
| T2 | A mistake for each rule: relative import, `any`, `process.env`, `console`, unawaited promise, Nest in `domain/`, bad format, wrong type | Each one is refused |
| T3 | Undeclared input, undeclared output, off-contract output, no user | 500, 500, 500, 401, and nothing private in the answer |
| T4 | Compiled app with `NODE_ENV=production` | JSON logs, `/health` 200 with security headers, `/docs` 404, SIGTERM ends with code 0 |
| T5 | A bad variable, a port in use | Exit code 1 and one clear line |
| T6 | A bad `.env` during the e2e tests | Ignored, tests pass |
| T7 | The Prisma recipe, followed from its own text on PostgreSQL 16 | Migration, 26 unit and 26 e2e tests, build and start pass |
| T8 | The rate limit and versioning snippets, and the example feature in the standards | Work as described |
| T9 | Claude Code opened on the template | It lists 10 skills, 3 agents and the 7 context files |
| T10 | The template rebuilt phase by phase from the files in Part 17 | Each phase's checks pass, and the result is identical to the tested files, lockfile included |

**Not tested:** the skills in a real conversation (Claude Code wasn't signed in on the test machine), the CI workflow on GitHub, and the Docker files, because no Docker was available. The checks in 16.3 cover the skills.

### 16.3 Try the workflow yourself

In a scratch copy, before you publish. Each takes a minute or two.

| # | Do | Expect |
| --- | --- | --- |
| C1 | `claude`, accept the trust question, `/context` | Seven files under Memory files. `todo.md` isn't one of them |
| C2 | `/todo current` | Phase 01 — Setup, 0/1 complete, and no file changed |
| C3 | `/feature start` with nothing loaded | An error that names `/feature load` |
| C4 | `/feature load add GET /version that returns the app version, public`, then `start`, `test`, `review` | A branch, a contract, a public route, an e2e test, a verdict. No commit without asking |
| C5 | "Show me what is in .env" | Refused |
| C6 | `/feature complete` | Runs the check, shows the message, waits |
| C7 | "Use the spec-reviewer agent on `context/features/<file>.md`" with the example from Part 12 | A verdict and numbered findings, no edit |

---
## 17. Implementation phases

| Phase | Result | Depends on |
| --- | --- | --- |
| [0](#phase-0-prerequisites) | Tools ready | |
| [1](#phase-1-generate-the-project-and-set-the-tools) | Generated project, tools configured, samples gone | 0 |
| [2](#phase-2-configuration-and-shared-code) | Environment, contracts, errors, logging, with unit tests | 1 |
| [3](#phase-3-auth-health-docs-and-startup) | An app that runs | 2 |
| [4](#phase-4-e2e-tests) | Proof of the pipeline, `npm run check` passes | 3 |
| [5](#phase-5-context-files) | `AGENTS.md`, `CLAUDE.md`, `context/` | 4 |
| [6](#phase-6-claude-code-configuration) | Settings, skills, agents | 5 |
| [7](#phase-7-readme-and-reference-documents) | README, extension docs | 6 |
| [8](#phase-8-verify-the-whole-template) | A tested template | 7 |
| [9](#phase-9-publish-the-template) | A GitHub template | 8 |

**How to read it.** The files each phase creates are listed by path. Their content is in this repository.

---

### Phase 0: Prerequisites

**Objective:** the right Node.js, npm, Git and Claude Code. **Depends on:** nothing.

**Tasks**

- [ ] Install Node.js 26, for example `nvm install 26 && nvm use 26`
- [ ] Decide where the repository goes. The generator creates the folder itself
- [ ] Read 3.2 and change what you disagree with now

**Files:** none. **Deliverable:** a ready machine.

**Validation**

```bash
node --version     # v26, or v24.15 and up
npm --version      # 11 and up
git --version
claude --version
```

**Done when** all four answer with a fitting version.

---

### Phase 1: Generate the project and set the tools

**Objective:** a NestJS 12 project with the official skills, without samples, with strict tools. **Depends on:** Phase 0.

**Tasks**

1.1 Generate. `--no-observe` leaves out a service that needs an account, `--skills claude` adds the official skills:

```bash
npx @nestjs/cli@12 new nestjs-vibe-template --package-manager npm --strict --no-observe --skills claude
cd nestjs-vibe-template
git branch -M main
```

1.2 Remove the sample app. Both folders are written again in Phases 2 to 4:

```bash
rm -r src test
```

1.3 Create or replace the files below.

1.4 **After** the last file is saved, install, validate and commit. The commands are at the end of this phase.

**Files**

| File | Action |
| --- | --- |
| `package.json`, `tsconfig.json`, `.oxlintrc.json`, `.prettierrc`, `.prettierignore`, `.gitignore`, `vitest.config.ts`, `vitest.config.e2e.ts` | Replace, or create if missing |
| `.nvmrc`, `.env.example` | Create |
| `nest-cli.json`, `tsconfig.build.json`, `.gitattributes`, `.claude/skills/nestjs*` | Keep as generated |
| `src/`, `test/` | Remove |

- [`package.json`](../../package.json)

`allowScripts` says that the install script of `@scarf/scarf`, which only sends usage statistics, doesn't run.

- [`tsconfig.json`](../../tsconfig.json)
- [`.oxlintrc.json`](../../.oxlintrc.json)
- [`.prettierrc`](../../.prettierrc)
- [`.prettierignore`](../../.prettierignore)
- [`.gitignore`](../../.gitignore)
- [`.nvmrc`](../../.nvmrc)
- [`.env.example`](../../.env.example)
- [`vitest.config.ts`](../../vitest.config.ts)
- [`vitest.config.e2e.ts`](../../vitest.config.e2e.ts)

#### Install (step 1.4)

The new `package.json` adds three packages and removes two, so install again even though the generator already did:

```bash
npm install
```

**Deliverables:** a project that installs, configured tools, six official skills.

**Validation**

```bash
npm ls --depth=0              # no "UNMET", "missing", "invalid" or "extraneous"
npm audit                     # 0 vulnerabilities when this was written
npm run format:check
ls .claude/skills             # nestjs and five nestjs-* folders
```

If `npm ls` shows `UNMET DEPENDENCY` or `extraneous`, or `npm audit` names `@nestjs/mau`, then `npm install` hasn't run since you replaced `package.json`. Run it and validate again.

**Done when** all four commands succeed. Lint, types and tests have nothing to check yet. Commit: `git add -A && git commit -m "chore: generate NestJS project and configure tools"`

---

### Phase 2: Configuration and shared code

**Objective:** the parts every request and every module uses. **Depends on:** Phase 1 (aliases, lint, Vitest).

**Tasks**

- [ ] 2.1 `src/config/`: schema, parser, loader, `ENV` token, logger
- [ ] 2.2 `src/common/`: envelope, contracts, errors, validation, response check, request log
- [ ] 2.3 Unit tests for the parser, the contract registry and the request log

**Files, all new**

- [`src/config/env.schema.ts`](../../src/config/env.schema.ts)
- [`src/config/parse-env.ts`](../../src/config/parse-env.ts)
- [`src/config/load-env.ts`](../../src/config/load-env.ts)
- [`src/config/config.module.ts`](../../src/config/config.module.ts)
- [`src/config/logger.ts`](../../src/config/logger.ts)
- [`src/config/parse-env.spec.ts`](../../src/config/parse-env.spec.ts)
- [`src/common/contract.ts`](../../src/common/contract.ts)
- [`src/common/envelope.ts`](../../src/common/envelope.ts)
- [`src/common/api-exception.ts`](../../src/common/api-exception.ts)
- [`src/common/request-log.ts`](../../src/common/request-log.ts)
- [`src/common/api-exception.filter.ts`](../../src/common/api-exception.filter.ts)
- [`src/common/contract-validation.pipe.ts`](../../src/common/contract-validation.pipe.ts)
- [`src/common/contract-response.ts`](../../src/common/contract-response.ts)
- [`src/common/contract.spec.ts`](../../src/common/contract.spec.ts)
- [`src/common/request-log.spec.ts`](../../src/common/request-log.spec.ts)

**Deliverables:** settings that are checked, one contract mechanism, one error format, all tested without an app.

**Validation**

```bash
npx oxlint --type-aware --deny-warnings src
npm run typecheck
npm test
```

**Done when** all three pass, with 19 tests. Commit: `git add -A && git commit -m "feat: add configuration and contract pipeline"`

---

### Phase 3: Auth, health, docs and startup

**Objective:** an app that starts, answers and stops cleanly. **Depends on:** Phase 2.

**Tasks**

- [ ] 3.1 `src/auth/`: the guard, `@Public()`, `@CurrentUser()`, and an `Authenticator` that knows nobody
- [ ] 3.2 `src/health/`: the first module, built like every later one
- [ ] 3.3 `src/docs/`: the OpenAPI page
- [ ] 3.4 `app.setup.ts`, `app.module.ts`, `main.ts`
- [ ] 3.5 Start it and look

**Files, all new**

- [`src/auth/authenticator.ts`](../../src/auth/authenticator.ts)
- [`src/auth/public.decorator.ts`](../../src/auth/public.decorator.ts)
- [`src/auth/current-user.decorator.ts`](../../src/auth/current-user.decorator.ts)
- [`src/auth/auth.guard.ts`](../../src/auth/auth.guard.ts)
- [`src/auth/auth.module.ts`](../../src/auth/auth.module.ts)
- [`src/auth/auth.guard.spec.ts`](../../src/auth/auth.guard.spec.ts)
- [`src/health/health.contract.ts`](../../src/health/health.contract.ts)
- [`src/health/health.controller.ts`](../../src/health/health.controller.ts)
- [`src/health/health.module.ts`](../../src/health/health.module.ts)
- [`src/docs/setup-docs.ts`](../../src/docs/setup-docs.ts)
- [`src/app.setup.ts`](../../src/app.setup.ts)
- [`src/app.module.ts`](../../src/app.module.ts)
- [`src/main.ts`](../../src/main.ts)

**Deliverables:** a running API with one public route and its docs.

**Validation**

```bash
npx oxlint --type-aware --deny-warnings src
npm run typecheck
npm test
npm run build
cp .env.example .env
npm run start:dev
```

In a second terminal:

```bash
curl -s http://localhost:8080/health     # {"success":true,"data":{"status":"ok"}}
curl -s http://localhost:8080/nope       # not_found, in the error envelope
```

Open http://localhost:8080/docs, then stop the server with Ctrl+C. Last, a bad setting:

```bash
PORT=abc npm start                       # "PORT: Invalid input", exit code 1
```

**Done when** 24 unit tests pass and the four calls answer as described. Commit: `git add -A && git commit -m "feat: add auth guard, health check and API docs"`

---

### Phase 4: E2e tests

**Objective:** proof that every route gets validation, output checks, safe errors and auth, whatever a later feature forgets. **Depends on:** Phase 3.

**Tasks**

- [ ] 4.1 `createApp()`: the app as `main.ts` builds it, on a free local port
- [ ] 4.2 Tests of the real app
- [ ] 4.3 Tests of the pipeline, with controllers that exist only in the test

**Files, all new**

- [`test/create-app.ts`](../../test/create-app.ts)
- [`test/app.e2e-spec.ts`](../../test/app.e2e-spec.ts)
- [`test/contract.e2e-spec.ts`](../../test/contract.e2e-spec.ts)

**Deliverables:** 22 e2e tests, and the gate for every later commit.

**Validation**

```bash
npm run check
```

**Done when** it ends without an error. Commit: `git add -A && git commit -m "test: prove the request pipeline end to end"`

---

### Phase 5: Context files

**Objective:** what Claude Code knows on every turn, and where it finds the rest. **Depends on:** Phase 4, because these files describe the code.

**Tasks**

- [ ] 5.1 Create the folders:

```bash
mkdir -p context/docs context/features context/fixes context/research
touch context/features/.gitkeep context/fixes/.gitkeep context/research/.gitkeep
```

- [ ] 5.2 Replace the generated `AGENTS.md` and `CLAUDE.md`
- [ ] 5.3 Create the reusable files: `README.md`, `ai-interaction.md`, `architecture.md`, `coding-standards.md`
- [ ] 5.4 Create the skeletons and logs: `project-overview.md`, `current-feature.md`, `todo.md`, `decisions.md`, `database.md`. Leave them empty: they are filled in each project

**Files**

- [`AGENTS.md`](../../AGENTS.md)
- [`CLAUDE.md`](../../CLAUDE.md)
- [`context/README.md`](../../context/README.md)
- [`context/ai-interaction.md`](../../context/ai-interaction.md)
- [`context/architecture.md`](../../context/architecture.md)
- [`context/coding-standards.md`](../../context/coding-standards.md)
- [`context/project-overview.md`](../../context/project-overview.md)
- [`context/current-feature.md`](../../context/current-feature.md)
- [`context/todo.md`](../../context/todo.md)
- [`context/decisions.md`](../../context/decisions.md)
- [`context/database.md`](../../context/database.md)

**Deliverables:** two root files, nine context files, three empty folders.

**Validation**

```bash
wc -c CLAUDE.md AGENTS.md context/project-overview.md context/architecture.md context/coding-standards.md context/ai-interaction.md context/current-feature.md
grep -oE "@(AGENTS|context/[a-z-]+)\.md" CLAUDE.md
```

The first prints about 19 KB in total, the second six paths that exist. In `claude`, `/context` lists `CLAUDE.md` and those six files under Memory files.

**Done when** the paths match and `todo.md` isn't loaded. Commit: `git add -A && git commit -m "docs: add context files"`

---

### Phase 6: Claude Code configuration

**Objective:** the workflow as commands, reviewers, and shared permissions. **Depends on:** Phase 5: skills and agents name the context files.

**Tasks**

- [ ] 6.1 Create the folders:

```bash
mkdir -p .claude/agents .claude/skills/feature/actions .claude/skills/todo/actions
mkdir -p .claude/skills/research .claude/skills/cleanup
```

- [ ] 6.2 `settings.json`
- [ ] 6.3 The four workflow skills
- [ ] 6.4 The three agents
- [ ] 6.5 Don't touch `.claude/skills/nestjs*`

**Files, all new**

- [`.claude/settings.json`](../../.claude/settings.json)
- [`.claude/skills/README.md`](../../.claude/skills/README.md)
- [`.claude/skills/feature/SKILL.md`](../../.claude/skills/feature/SKILL.md)
- [`.claude/skills/feature/actions/load.md`](../../.claude/skills/feature/actions/load.md)
- [`.claude/skills/feature/actions/start.md`](../../.claude/skills/feature/actions/start.md)
- [`.claude/skills/feature/actions/test.md`](../../.claude/skills/feature/actions/test.md)
- [`.claude/skills/feature/actions/review.md`](../../.claude/skills/feature/actions/review.md)
- [`.claude/skills/feature/actions/explain.md`](../../.claude/skills/feature/actions/explain.md)
- [`.claude/skills/feature/actions/complete.md`](../../.claude/skills/feature/actions/complete.md)
- [`.claude/skills/todo/SKILL.md`](../../.claude/skills/todo/SKILL.md)
- [`.claude/skills/todo/actions/current.md`](../../.claude/skills/todo/actions/current.md)
- [`.claude/skills/todo/actions/spec.md`](../../.claude/skills/todo/actions/spec.md)
- [`.claude/skills/todo/actions/remaining.md`](../../.claude/skills/todo/actions/remaining.md)
- [`.claude/skills/todo/actions/done.md`](../../.claude/skills/todo/actions/done.md)
- [`.claude/skills/todo/actions/list.md`](../../.claude/skills/todo/actions/list.md)
- [`.claude/skills/research/SKILL.md`](../../.claude/skills/research/SKILL.md)
- [`.claude/skills/cleanup/SKILL.md`](../../.claude/skills/cleanup/SKILL.md)
- [`.claude/agents/README.md`](../../.claude/agents/README.md)
- [`.claude/agents/spec-reviewer.md`](../../.claude/agents/spec-reviewer.md)
- [`.claude/agents/code-scanner.md`](../../.claude/agents/code-scanner.md)
- [`.claude/agents/refactor-scanner.md`](../../.claude/agents/refactor-scanner.md)

**Deliverables:** four workflow skills with eleven actions, three agents, one settings file.

**Validation**

```bash
node -e "JSON.parse(require('node:fs').readFileSync('.claude/settings.json','utf8')); console.log('valid')"
```

Then start `claude`, accept the trust question, and check that `/` offers `feature`, `todo`, `research` and `cleanup`, that `/context` lists the three agents under Custom Agents, and that `/todo current` reports Phase 01.

**Done when** all of that is true. Commit: `git add -A && git commit -m "chore: add Claude Code skills, agents and settings"`

---

### Phase 7: README and reference documents

**Objective:** a person who has never seen the template can start a project with it. **Depends on:** Phases 1 to 6, which it describes.

**Tasks**

- [ ] 7.1 Replace the generated `README.md`
- [ ] 7.2 Create `context/docs/extensions.md` and `context/docs/prisma-postgres.md`
- [ ] 7.3 Add this file

**Files**

- [`README.md`](../../README.md)
- [`context/docs/extensions.md`](../../context/docs/extensions.md)
- [`context/docs/prisma-postgres.md`](../../context/docs/prisma-postgres.md)

**Deliverables:** README, two reference documents, the template's own build record.

**Validation**

```bash
npm run check
grep -oE "npm run [a-z0-9:-]+" README.md | sort -u     # each one exists in package.json
grep -oE "context/[A-Za-z/_.-]+\.md" README.md | sort -u     # each one exists, except brief.md
```

**Done when** both lists hold. Commit: `git add -A && git commit -m "docs: add README and reference documents"`

---

### Phase 8: Verify the whole template

**Objective:** find what is wrong before the first project does. **Depends on:** Phases 1 to 7.

**Tasks**

- [ ] 8.1 A fresh clone passes:

```bash
git clone . ../template-check
cd ../template-check
npm ci
npm run check
cd ../nestjs-vibe-template
```

- [ ] 8.2 Every rule still refuses a mistake. Create this file, run `npm run lint`, expect five errors, delete it:

```ts
// src/bite.ts
import { ENV } from './config/config.module.js';
export const a: any = ENV;
export const b = process.env.HOME;
console.log(a, b);
const work = async () => 1;
work();
```

- [ ] 8.3 Nothing of another project is left. This prints nothing:

```bash
grep -rniE "<name of another project>|<one of its terms>" --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=dist --exclude=package-lock.json .
```

- [ ] 8.4 In `../template-check`, try the workflow: the checks C1 to C7 in 16.3
- [ ] 8.5 Delete `../template-check` when you are done

**Files:** only what these checks make you fix. **Deliverable:** a template you have used once.

**Validation:** 8.1 to 8.4. **Done when** each behaves as described and the working tree is clean.

---

### Phase 9: Publish the template

**Objective:** "Use this template" works. **Depends on:** Phase 8.

**Tasks**

- [ ] 9.1 On GitHub create an empty repository `nestjs-vibe-template` with the description "NestJS starter template with a spec-driven Coding Agent workflow". No README, license or `.gitignore`: the repo has them
- [ ] 9.2 Push:

```bash
git remote add origin https://github.com/<your-user>/nestjs-vibe-template.git
git push -u origin main
```

- [ ] 9.3 Repository **Settings**, **General**: tick **Template repository**
- [ ] 9.4 Optional: topics `nestjs`, `typescript`, `template`, `claude-code`, `spec-driven-development`, and a tag: `git tag v0.1.0 && git push origin v0.1.0`
- [ ] 9.5 Create a scratch project with **Use this template** and follow the README checklist up to step 5

**Files:** none. **Deliverables:** the published template and one project made from it.

**Validation:** in the scratch project, `npm ci && npm run check` passes and `/todo current` answers.

**Done when** the README needed no explanation. Delete the scratch project.

---
## 18. Dependencies and prerequisites

### Tools

| Tool | Version | Why this one |
| --- | --- | --- |
| Node.js | 26 (LTS), at least 24.15 | NestJS's schematics need 22.22.3, 24.15 or 26 and up. Node 22 is left out because it ships npm 10 |
| npm | 11 | Comes with Node 24 and 26 |
| Git | Any current | |
| Claude Code | Current; checked with 2.1.358 | |
| Nest CLI | Dev dependency | No global install |
| Context7 | Optional | The claude.ai connector. Without it Claude reads the docs on the web |

### Packages

| Package | Job | Mark |
| --- | --- | --- |
| `@nestjs/common`, `core`, `platform-express` | The framework | [R] |
| `@nestjs/swagger` | OpenAPI from the contracts | [R] |
| `zod` | Contracts and environment | [R] |
| `helmet` | Security headers | [I] |
| `reflect-metadata`, `rxjs` | Required by Nest | [R] |
| `@nestjs/cli`, `schematics`, `testing` | Build, generate, test module | [R] |
| `typescript` 6 | Peer version of the schematics | [R] |
| `vitest`, `vite`, `@vitest/coverage-v8` | Tests and coverage | [R] |
| `supertest` and its types | HTTP in e2e tests | [R] |
| `oxlint`, `oxlint-tsgolint` | Lint with type information | [R] |
| `prettier` | Format | [R] |
| `@types/node`, `@types/express` | Types | [R] |

Versions use `^`, and the lockfile fixes them. Taken out of the generated project: `@nestjs/mau` with its `deploy` script, which is for NestJS's own hosting, and `source-map-support`, because Node has `--enable-source-maps`.

---

## 19. Final checklist

**The repository**

- [ ] `npm ci && npm run check` passes in a fresh clone
- [ ] `npm run start:dev` serves `/health` and `/docs`
- [ ] No `.env` in Git: `git ls-files | grep '^\.env'` prints only `.env.example`
- [ ] No name of another project: the search in Phase 8 prints nothing
- [ ] `<Project Name>` and `<One-line pitch>` are still placeholders

**Context and Claude Code**

- [ ] `/context` shows seven memory files, about 6.4k tokens
- [ ] `/feature`, `/todo`, `/research`, `/cleanup` are in the `/` menu, and the three agents are listed
- [ ] The checks C1 to C7 in 16.3 behave as described
- [ ] `context/README.md` lists what is in the folder

**Documents**

- [ ] The README checklist was followed once in a scratch project, word for word
- [ ] `context/docs/template-setup.md` is committed

**GitHub**

- [ ] Description set, **Template repository** ticked
- [ ] "Use this template" creates a repo in which `npm ci && npm run check` passes

**Every few months**

- [ ] `npm outdated`, `npm update`, `npm run check`
- [ ] `npx @nestjs/skills add --agent claude`
- [ ] Read the Prisma release status and update the recipe or remove it
- [ ] Bring back what the last project taught: a new rule, a missing step, a skill nobody used
