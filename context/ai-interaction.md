# AI Interaction Guidelines

## Communication

- Be concise and direct
- Explain non-obvious decisions briefly
- Ask before large refactors or architectural changes
- Don't add features not in the project spec
- Never delete files without clarification
- When a decision is unclear, ask with `AskUserQuestion`, recommended option first

## Workflow

Match the process to the size of the change:

| Change | Process |
| --- | --- |
| Typo, comment, dependency patch | Branch, change, `npm run check`, commit |
| Small, clear feature or fix | `/feature load <description>`, then the steps below. No spec file |
| A `todo.md` phase, or anything with an open question | A spec file first (`/todo spec`, or one in `context/fixes/`) |
| Several layers, a migration, or hard to undo | A spec with a `## Plan`, reviewed by `spec-reviewer` before `/feature start` |

The steps for every feature and fix:

1. **Load** - Put the spec or description in `context/current-feature.md` (`/feature load`)
2. **Start** - Branch, then implement the goals in order, ticking each one (`/feature start`)
3. **Test** - Tests for the new logic and routes, then drive the running app (`/feature test`)
4. **Review** - Goals, standards, scope and deviations, with `npm run check` passing (`/feature review`)
5. **Fix** - Go back to the step that failed; repeat test and review
6. **Complete** - Commit with approval, merge, delete the branch, add to History (`/feature complete`)

Do NOT commit without permission or while `npm run check` fails. If it fails, fix the issues first.

### Specs Track Reality

A spec is a record of what was built, not only a plan for it. **Whenever implementation, review or testing departs from the spec, update the spec file in `context/features/` or `context/fixes/`, and `current-feature.md` while it holds that spec, in the same turn the deviation is made.** Never leave the spec describing something that was not built.

This covers:

- A goal implemented differently than written, or solved by a different mechanism
- A goal dropped, deferred to a later phase, or added because the phase was unbuildable without it
- A dependency, version or tool swapped for another, and why
- A tuned value the spec asked to have recorded: thresholds, timings, limits
- A constraint that turned out to conflict with another, and which one won

Record it as a short bullet under `## Notes`, headed **Deviations recorded during implementation**, naming what changed and the reason in one line. A deviation is not a failure. An unrecorded one is, because the next phase reads the spec and not the diff.

Do not rewrite the original goals to match what happened. The goal stays as written and the deviation sits beside it.

### Open Questions

The developer answers a spec's `## Open Questions` before `/feature start`. If one is still open at start, stop and ask; don't pick an answer silently.

### Keeping Context Current

In the same commit as the change that makes a file out of date:

- New module or changed boundary: `architecture.md`
- New rule that every later feature must follow: `coding-standards.md`
- A choice between real alternatives: one line in `decisions.md`
- New environment variable: `src/config/env.schema.ts` and `.env.example`

## Branching

Create a new branch for every feature or fix: **feature/[name]** for specs in `context/features/` and inline features, **fix/[name]** for specs in `context/fixes/`. Ask to delete the branch once merged.

## Commits

- Ask before committing (don't auto-commit)
- Use conventional commit messages (feat:, fix:, chore:, test:, docs:, refactor:)
- Keep commits focused (one feature or fix per commit)
- Never put "Generated with Claude" or a "Co-authored-by: Claude" line in a commit message

## When Stuck

- If something isn't working after 2-3 attempts, stop and explain the issue
- Don't keep trying random fixes
- Ask for clarification if requirements are unclear

## Code Changes

- Make minimal changes to accomplish the task
- Don't refactor unrelated code unless asked
- Don't add "nice to have" features
- Preserve existing patterns in the codebase
- Look up a library's current API before using it: `AGENTS.md` for NestJS, Context7 or the package's own docs for the rest
