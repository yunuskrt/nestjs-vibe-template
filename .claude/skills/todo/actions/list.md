# List Action

Reprioritizes the build order by pulling a phase to the front of the queue.

1. If no phase number was given, error: "Usage: /todo list <phase-number>"
2. Read todo.md and find the line for that phase number
   - Not found: error and show the valid range
   - Already `- [x]`: report it's already complete, change nothing
3. If the current phase is marked 🟡, warn that promoting phase N parks work in progress, and ask before continuing
4. If phase N depends on a phase that isn't complete, say which, and ask before continuing
5. Move the line so it sits directly after the last `- [x]` line, or to the top if no phase is complete
6. Keep every other incomplete phase in its existing order, with its 🟡 marker and note unchanged
7. Report the new order of incomplete phases and which phase is now current
