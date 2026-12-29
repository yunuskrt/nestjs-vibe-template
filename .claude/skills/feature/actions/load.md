# Load Action

1. Check the argument after "load":
   - A single word: look for `context/features/<name>.md`, then `context/fixes/<name>.md`
   - Several words: use them as an inline description and write the goals from it
   - Empty: error - "load requires a spec filename or a feature description"
2. If `current-feature.md` already holds a feature that isn't Complete, say so and ask before replacing it
3. For an inline description, check that it is small: one module, no migration, no open question. Otherwise recommend a spec file first (`context/ai-interaction.md` § Workflow) and ask
4. Update `current-feature.md`:
   - H1: `# Current Feature: <name>`
   - `## Goals`: the goals as checkboxes, in build order
   - `## Plan`: copied when the spec has one
   - `## Notes`: the spec file's path first, then its other sections (Open Questions, Out of Scope, Verification, References, Notes)
   - Status: "Not Started"
5. Show the summary and list every Open Question still unanswered
