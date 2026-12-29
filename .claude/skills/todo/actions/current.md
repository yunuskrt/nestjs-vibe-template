# Current Action

1. Read todo.md and find the first `- [ ]` line: that is the current phase
2. If every line is `- [x]`, report "All phases complete" and stop
3. Report:
   - Phase number and title, and its one-line description
   - Whether it's not started or 🟡 partially implemented. If partial, quote its trailing note and point at `/todo remaining`
   - Its spec files in `context/features/`, or that `/todo spec` is the next step
   - Progress: `X/Y phases complete`
4. Do not modify any file
