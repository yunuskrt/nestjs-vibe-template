# Spec Action

Turns a phase into one or more ready-to-implement spec files in `context/features/`.
Writes only spec files. Never implements the phase, never edits todo.md.

Usage: `/todo spec` (current phase) or `/todo spec <phase-number>`.

## Selecting the phase

1. If a phase number was given, use that line in todo.md
   - Not found: error and show the valid range
   - Already `- [x]`: say it's complete and ask whether to spec it anyway
2. If no number was given, use the current phase (first `- [ ]` line)
   - If every line is `- [x]`, report "All phases complete" and stop
3. If the line carries a 🟡 marker, follow steps 2 to 4 of [remaining.md](remaining.md) first and spec only what's left

## Before writing

- Read the parts of the code the phase touches, `context/decisions.md`, and `context/database.md` when data changes
- Check that `context/project-overview.md` answers what the phase needs. A gap becomes an Open Question, never a guess

## One spec or several

Break the phase into concrete deliverables (contracts, routes, services, domain rules, migrations, integrations, env vars, tests). Split when any of these hold:

- Deliverables span layers that are built and verified separately (for example a migration with a backfill, then the routes)
- A later deliverable only makes sense once an earlier one exists
- More than roughly 8 deliverables, or more than one focused branch of work
- Separate proof: one part is proven by `npm test`, another only against a real external service

Prefer fewer specs. Two to four is the normal ceiling for a phase; if it looks like more, say so and ask first. Each spec must be implementable in order, and must end with `npm run check` passing.

## File naming

`context/features/phase-<NN>-<kebab-title>.md`, e.g. `phase-02-accounts.md`.
Split specs get a letter in build order: `phase-05a-order-schema.md`, `phase-05b-order-routes.md`.
If a target file already exists, show what would change and ask before overwriting.

## Spec file structure

Always present, because `/feature` reads and writes them:

```markdown
# Phase <NN><letter?> — <Title>

## Status

Not Started

## Goals

- [ ] <deliverable, with real paths or routes: `POST /orders` in `src/orders/orders.controller.ts`>
- [ ] <one checkbox per deliverable, in build order>

## Verification

- <for each goal, what proves it: a test, or a call and the answer it must give>

## Notes

- Scope: <what this covers; for split specs, what it does not>
- Depends on: <spec or phase, or "none">
- Constraints: <only the hard constraints and standards that bite here>
```

Add a section, between Goals and Verification, only when the phase needs it:

| Section | When |
| --- | --- |
| `## Open Questions` | Something must be decided first. Each with a recommended answer and `Status: Open` |
| `## Out of Scope` | The boundary is easy to cross |
| `## Contract` | Routes change: method, path, who may call it, input, output, error codes |
| `## Rules` | Business rules worth a table: condition, result, example |
| `## Data` | Tables or migrations change, including how existing rows are handled |
| `## Plan` | The order matters or a step is hard to undo: numbered steps, each with its check and, where needed, how to go back |
| `## References` | Files or documents that anchor a decision |

## Before reporting

Read each spec once as someone who will build from it alone, and fix what fails:

- Every goal can be checked by a person who didn't write it
- Every goal has a line under Verification
- Every refusal has an error code: signed out, not the owner, not found, invalid, conflict
- Nothing contradicts `project-overview.md`, `decisions.md` or a finished spec
- No goal is there because it might be useful later

## Reporting

Report the files, one line each with its scope, the build order, and the Open Questions to answer before `/feature start`. For a spec with a `## Plan`, or one that touches auth, money or personal data, offer to run the `spec-reviewer` agent on it. The next step is `/feature load <spec>`.
