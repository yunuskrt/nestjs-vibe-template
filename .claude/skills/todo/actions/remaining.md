# Remaining Action

1. Read todo.md and find the current phase (first `- [ ]` line)
2. Break that phase (and its specs in `context/features/`, if written) into concrete deliverables (contracts, routes, services, rules, migrations, env vars, tests)
3. Inspect the codebase to see which deliverables already exist and work
4. Report each deliverable as:
   - ✅ Done
   - 🟡 Partial, saying what's missing
   - ❌ Not started
5. Update that line's partial marker to match what you found, the only write this action makes:
   - Some done, some not: the line reads `- [ ] 🟡 **Phase NN — ...` and ends with ` — partially done: <one line on what's left>`
   - Nothing started: strip any 🟡 and trailing partial note
   - Everything done: leave the line as it is and say it's ready for `/todo done`; do not check the box here
6. Finish with the shortest path to close out the phase, as ordered steps
7. Do not implement anything: this is a status check, not a build step
