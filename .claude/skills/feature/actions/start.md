# Start Action

1. Read `current-feature.md`. No goals: error - "Run /feature load first"
2. If an Open Question is still unanswered, ask it with `AskUserQuestion` before writing code, and record the answer in the spec
3. Check that the working tree is clean and `main` is up to date. If not, say what you found and ask
4. Set Status to "In Progress"
5. Create the branch, named after the H1: `fix/<name>` when the spec is in `context/fixes/`, otherwise `feature/<name>`
6. Implement the goals in order. After each one, run the narrowest check that proves it, then tick it
7. For a route, work inside out: contract, domain rules, service, controller, module. Then add the module to `src/app.module.ts` and to `context/architecture.md` § Modules
8. Record every departure from the spec as it happens (`context/ai-interaction.md` § Specs Track Reality)
9. Finish with what was built, what departed from the spec, and the next step: `/feature test`
