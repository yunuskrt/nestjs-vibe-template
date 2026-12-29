# Done Action

1. Read todo.md and find the current phase (first `- [ ]` line, with or without a 🟡 marker)
2. If every line is `- [x]`, report "All phases complete" and stop
3. Follow steps 2 to 4 of [remaining.md](remaining.md) to confirm nothing in the phase is unimplemented
   - If gaps remain, list them and ask whether to mark complete anyway; do not check the box without an answer
4. Change that line's `- [ ]` to `- [x]`, leaving its text and phase number untouched
5. Strip the 🟡 marker and any trailing ` — partially done: ...` note
6. Keep completed phases together at the top: if the line has any `- [x]` lines below it, move it to sit directly after the last completed line
7. Report the phase just completed, the new current phase, and updated `X/Y` progress
