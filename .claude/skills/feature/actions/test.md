# Test Action

1. Read `current-feature.md` and `git diff main` to see what was built
2. List the behaviour that needs proof: each goal, each rule, each way a request can be refused
3. Write what is missing, following `context/coding-standards.md` § Testing:
   - `src/**/*.spec.ts` for services, `domain/` and helpers
   - `test/<feature>.e2e-spec.ts` for each new route: happy path, refusals, 401 where a user is needed
   - Do not write tests just to write them. Use your best judgement
4. Run `npm test` and `npm run test:e2e`, and fix failures. If a test shows the code is wrong, fix the code, not the test
5. Drive the running app, because tests can share a wrong assumption with the code: `npm run start:dev`, then call each changed route with `curl -s` and read the answer and the log lines. Stop the server afterwards
6. Report a table: behaviour, the test that proves it, result. Then what is deliberately untested, and why
