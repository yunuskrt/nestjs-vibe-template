# <Project Name>

<One-line pitch>

## Context Files

Read the following to get the full context of the project:

- @AGENTS.md
- @context/project-overview.md
- @context/architecture.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/current-feature.md

Read on demand, when the task touches them: `context/README.md` lists the rest. `context/todo.md` is for developer-side use and is read by `/todo`. **Do not modify the project context based on it.**

## Commands

- **Dev server**: `npm run start:dev` (http://localhost:8080, API docs at `/docs`)
- **Every check**: `npm run check` (lint, typecheck, format check, unit tests, e2e tests, build)
- **Unit tests**: `npm test`, one file: `npx vitest run <path>`
- **E2e tests**: `npm run test:e2e`, one file: `npx vitest run --config vitest.config.e2e.ts <path>`
- **Format**: `npm run format`

**IMPORTANT:**

- **Do not add 'co-authored by Claude'** to any commit message
- Ask before every commit; never commit while `npm run check` fails
- Never read or print `.env`. Its keys are in `.env.example`
- History entries in `current-feature.md` must not exceed 75 characters
- Do not edit `todo.md` unless told to via prompt or skill
- When a phase completes, ask to tick it in `todo.md` in the same commit
- Run `npm run format` before `npm run check`; never hand-format
<!-- Project-specific hard rules go here, one line each -->
