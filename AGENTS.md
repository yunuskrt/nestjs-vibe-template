# AGENTS.md

Framework facts for any coding agent. The project itself is described in `CLAUDE.md` and `context/`.

## NestJS

- This app runs NestJS 12 or newer, likely newer than what you know. Before using an API you haven't used in this repo, read its page: https://docs.nestjs.com/llms.txt indexes the docs, one markdown page per chapter.
- The official NestJS skills are in `.claude/skills/nestjs*/`. They describe NestJS in general. Where one differs from `context/coding-standards.md` or `context/architecture.md`, this repo's files win.
- Before adding a library or writing your own, check whether Nest has a first-party package: the docs index lists them (config, throttling, health checks, queues, scheduling, caching, mail, storage, resilience, idempotency, webhooks and more).

## Runtime

- ESM only. `__dirname` and `require` don't exist: use `import.meta.dirname` and `import`.
- Internal imports use the `@/` (src) and `@test/` (test) aliases and end in `.js`: `import { ENV } from '@/config/config.module.js'`.
- Tests run on Vitest with globals on. Mocks are `vi.fn()`, never `jest.fn()`.
- TypeScript stays on the major version that `@nestjs/schematics` accepts as a peer. Check that before upgrading it.
