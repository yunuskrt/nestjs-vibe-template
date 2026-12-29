---
name: feature
description: Manage the current feature workflow - load, start, test, review, explain or complete
argument-hint: load|start|test|review|explain|complete
---

# Feature Workflow

Manages the full lifecycle of a feature or fix, from spec to merge.

## Working File

`context/current-feature.md` has these sections:

- `# Current Feature` - H1 heading, with the feature name when one is loaded
- `## Status` - Not Started | In Progress | Complete
- `## Goals` - Checkboxes in build order, ticked as each one works
- `## Plan` - Only when the spec has one: ordered steps with a check per step
- `## Notes` - The spec file's path, context, constraints, Open Questions and recorded deviations
- `## History` - Completed features (append only)

## Task

Execute the requested action: $ARGUMENTS

| Action     | Description                                                     | Details                                  |
| ---------- | --------------------------------------------------------------- | ---------------------------------------- |
| `load`     | Load a spec or an inline description                            | [actions/load.md](actions/load.md)         |
| `start`    | Create the branch and implement the goals                       | [actions/start.md](actions/start.md)       |
| `test`     | Write the tests, run them, drive the running app                | [actions/test.md](actions/test.md)         |
| `review`   | Check goals, standards, scope and deviations; run every check   | [actions/review.md](actions/review.md)     |
| `explain`  | Document what changed and why                                   | [actions/explain.md](actions/explain.md)   |
| `complete` | Verify, commit, merge, push, reset                              | [actions/complete.md](actions/complete.md) |

Read the file of the requested action, and only that one, then follow it.

If no action is provided, explain the available options.
