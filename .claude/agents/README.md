# Subagents

Read-only reviewers that work in a context of their own, so a long scan doesn't fill the main session. They report and never edit. Approve findings by number; the fixes are made in the main session, or through a spec in `context/fixes/`.

- `spec-reviewer.md` - Reads a spec before it is built and finds gaps, contradictions and goals nobody can check
- `code-scanner.md` - Scans a folder or the whole codebase for security, reliability, performance and quality issues
- `refactor-scanner.md` - Finds duplicated logic worth extracting

For the changes on one branch, use `/feature review`, or Claude Code's own `/code-review` and `/security-review`.
