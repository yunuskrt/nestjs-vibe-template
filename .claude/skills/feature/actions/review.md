# Review Action

1. Read `current-feature.md`, then the spec file it names
2. Read every change: `git diff main`, plus new files from `git status`
3. Check:
   - ✅ Each goal met, with the code or test that proves it
   - ❌ Goals missing or incomplete
   - ⚠️ Bugs, and breaks of `context/coding-standards.md`
   - 🧱 Boundaries: `context/architecture.md` still describes the code
   - 🔒 Security: each `@Public()` is intended, ownership is checked in the query, nothing private is logged or returned
   - 🔌 Contract: no field removed, renamed or newly required without a decision
   - 🧪 Tests: new logic and routes have them
   - 🚫 Scope creep: code beyond the goals
   - 📝 Deviations, decisions and new environment variables are written down
4. Run `npm run check` and report the result
5. Verdict: ready to complete, or a numbered list of changes with file and line

Change nothing in this action. When the changes touch auth, money, uploads or personal data, recommend `/security-review` too.
