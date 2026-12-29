# Context

What Claude Code knows about this project. Each fact lives in one file; the others point at it.

Loaded on startup (imported by `CLAUDE.md`, so on every turn; keep them short):

- `project-overview.md` - What is being built: purpose, users, features, data, integrations, constraints, open questions
- `architecture.md` - How the code is laid out: request pipeline, modules and their boundaries
- `coding-standards.md` - How code is written here: TypeScript, NestJS, contracts, errors, tests, security
- `ai-interaction.md` - How to work with the AI: workflow, branches, commits, Specs Track Reality, when to stop and ask
- `current-feature.md` - The feature or fix being worked on now, plus the history of completed ones

Read on demand:

- `todo.md` - Ordered build phases, used by `/todo`
- `decisions.md` - Decisions that outlive one feature, one line each, with the reason
- `features/` - Specs written by `/todo spec`, named `phase-<NN>-<kebab-title>.md` (split specs add a letter: `phase-07a-…`). A finished spec stays as the record of what was built
- `fixes/` - Specs for changes outside the `todo.md` phases, shaped like `features/`
- `research/` - Research prompts, run with `/research <name>`
- `docs/` - Reference documents: the project brief, research output, runbooks, `extensions.md` (optional building blocks), `prisma-postgres.md` (database recipe)

Optional (delete what the project doesn't use, and update this list):

- `database.md` - Tables, rules the schema can't show, and migration habits. Keep it once the project has a database

There is no API contract file on purpose. The Zod contracts in `src/` are the contract, and `/docs/openapi.json` publishes them.

Workflow per phase: `/todo current` → `/todo spec` → `/feature load <spec>` → `/feature start` → `/feature test` → `/feature review` → `/todo done` → `/feature complete`.
