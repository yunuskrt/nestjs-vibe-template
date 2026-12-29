---
name: cleanup
description: Find project housekeeping tasks and stale context files (add "run" to fix the approved ones)
argument-hint: check|run
---

# Cleanup

Review the repo for:

1. History in `context/current-feature.md`: oldest to newest, every line at most 75 characters
2. Comments longer than one line or 75 characters, and comments that only narrate the code
3. Unused exports, files and dependencies
4. Stale TODO comments
5. `@ts-ignore`, `@ts-expect-error` and `oxlint-disable` comments that are no longer needed
6. Context files that no longer match the project:
   - `coding-standards.md` § Stack against `package.json`
   - `architecture.md` § Modules and § External Systems against `src/`
   - Commands in `CLAUDE.md` and `README.md` against the scripts in `package.json`
   - The file list in `context/README.md` against the folder
7. `.env.example` against `src/config/env.schema.ts`: every key in one is in the other. Never read `.env`
8. Specs in `context/features/` and `context/fixes/` marked "In Progress" that aren't in `current-feature.md`
9. Startup context size: the files `CLAUDE.md` imports. Over 40 KB together, say which file grew and what could move out

**Mode: $ARGUMENTS**

With no argument, or "check": report the findings and change nothing.

With "run":

- Report all findings as numbered items first
- Then ask: "Which items would you like me to fix? (enter numbers like 1,3,5 or 'all' or 'none')"
- Wait for the answer, fix only those items, and report what you changed
