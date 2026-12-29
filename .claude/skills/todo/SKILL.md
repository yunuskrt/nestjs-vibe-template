---
name: todo
description: Manage the build-phase todo list in context/todo.md - current, spec, remaining, done or list
argument-hint: current|spec [phase-number]|remaining|done|list <phase-number>
---

# Todo Phase Workflow

Tracks progress through the phased build plan.

## Working Files

- `context/todo.md` - the ordered phase checklist (source of truth for progress)
- `context/features/` - the spec files of each phase

### File Structure

todo.md is a single flat checklist. Every line looks like:

```text
- [ ] **Phase NN — Title**: short description.
- [ ] 🟡 **Phase NN — Title**: short description. — partially done: <what's left>
```

- `- [ ]` = not started, `- [ ] 🟡` = partially implemented, `- [x]` = complete
- **Never put anything but a space or `x` inside the brackets.** Partial state is the 🟡 marker after the box, never `[~]` or `[-]`
- **Line order = build order.** Completed phases sit at the top, in the order they finished
- **Current phase** = the first `- [ ]` line in the file
- Phase numbers are two digits. Split specs add a letter to the spec file name only (`phase-07a-…`), never to the todo line
- Lines under `## Deferred` are not phases and are ignored by every action

## Task

Execute the requested action: $ARGUMENTS

| Action      | Description                                                    | Details                                      |
| ----------- | -------------------------------------------------------------- | -------------------------------------------- |
| `current`   | Report the current phase                                       | [actions/current.md](actions/current.md)     |
| `spec [N]`  | Write phase N (default: current) into one or more spec files   | [actions/spec.md](actions/spec.md)           |
| `remaining` | List what's still unimplemented, refresh the 🟡 marker          | [actions/remaining.md](actions/remaining.md) |
| `done`      | Mark the current phase complete                                | [actions/done.md](actions/done.md)           |
| `list <N>`  | Promote phase N to be the next phase                           | [actions/list.md](actions/list.md)           |

Read the file of the requested action, and only that one, then follow it.

If no action is provided, explain the available options.
