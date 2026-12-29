# Skills

Claude Code skills. The first four are also typed as commands; the rest load by themselves when a task matches.

This repo's own:

- `feature/` - The workflow for one feature or fix: load, start, test, review, explain, complete
- `todo/` - Build phases in `context/todo.md`: current phase, writing specs, remaining work, marking done, reordering
- `research/` - Turns a prompt in `context/research/` into a document in `context/docs/`
- `cleanup/` - Housekeeping report (`check`) and approved fixes (`run`)

From NestJS, MIT licensed. Don't edit them, update them with `npx @nestjs/skills add --agent claude`:

- `nestjs/`, `nestjs-feature/`, `nestjs-auth/`, `nestjs-data/`, `nestjs-testing/`, `nestjs-production/`

A multi-action skill keeps one file per action in `actions/`, so only the action in use is read.
