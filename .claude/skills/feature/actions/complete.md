# Complete Action

1. Run `npm run check`. If it fails, stop and report. Do not commit
2. If a goal is unticked and has no recorded deviation, stop and ask
3. Close the spec file, when there is one: Status "Complete", goals ticked, and a `## Results` section with what was verified and how. The file stays where it is, as the record
4. Reset `current-feature.md`:
   - Change the H1 back to `# Current Feature`
   - Remove Plan, clear Goals and Notes (keep the placeholder comments), set Status back to "Not Started"
   - Add a summary to the END of History (one line, max 75 characters)
5. Show the files and the commit message, and ask for approval. Then stage them and commit with a conventional message
6. Switch to main and merge the branch (no push yet)
7. Ask before pushing, then push main to origin ONCE
8. Delete the local branch. If it was pushed, delete it from origin too
