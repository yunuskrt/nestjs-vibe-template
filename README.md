# <Project Name>

<One-line pitch>

---

## Using this template

> For a new project. Delete this whole section, down to the next `---`, in step 7.

### What you get

| Area | Included |
| --- | --- |
| App | NestJS 12 on Express, ESM, TypeScript (strict), `@/` imports |
| API contract | Zod schemas that validate input, check output and generate the OpenAPI docs at `/docs`. One response envelope, one error format |
| Safe defaults | Every route needs a user unless it is `@Public()`. Undeclared input or output is refused. Environment checked at startup. Security headers, CORS allow-list, private errors |
| Quality | oxlint (type-aware), Prettier, Vitest unit and e2e tests, one `npm run check` |
| Claude Code | `CLAUDE.md`, `AGENTS.md`, `context/`, 4 workflow skills, the 6 official NestJS skills, 3 read-only subagents, shared permissions |
| Workflow | Spec-Driven Development: phase, spec, build, test, review, complete |

Left out on purpose, because each project decides: database, sign-in provider, rate limits, jobs, cache, CI, container. Tested starting points are in [`context/docs/`](context/docs/).

### Prerequisites

| Need | Check | Notes |
| --- | --- | --- |
| Node.js 26 (LTS), or 24.15 and up | `node --version` | `.nvmrc` pins 26: run `nvm install` in the repo |
| npm 11 or newer | `npm --version` | Comes with Node 24 and 26. The lockfile is written by npm 11 |
| Git and a GitHub account | `git --version` | |
| Claude Code | `claude --version` | |
| Nest CLI | | Nothing to install: it is a dev dependency, `npx nest …` |
| Context7 | | Optional: library docs for Claude Code, from the claude.ai connector |

### Initialization checklist

In this order, right after creating the repo.

**1. Create and check**

- [ ] On the template's GitHub page: **Use this template**, then **Create a new repository**.
- [ ] Clone, install and prove that it works before you change anything:

```bash
git clone https://github.com/<your-user>/<project-name>.git
cd <project-name>
npm install
cp .env.example .env
npm run check
npm run start:dev
```

- [ ] http://localhost:8080/health answers `{"success":true,"data":{"status":"ok"}}` and http://localhost:8080/docs opens.

**2. Set the identity**

- [ ] Package name and description (replace the values):

```bash
npm pkg set name="project-name" description="One-line pitch" version="0.1.0"
npm install --package-lock-only
```

- [ ] `license` and `private` in `package.json`: the template says `UNLICENSED` and private. Add a `LICENSE` file if the project is open source.
- [ ] Replace `<Project Name>` and `<One-line pitch>`. This lists every place left:

```bash
grep -rnE "<Project Name>|<One-line pitch>" --exclude-dir=node_modules --exclude-dir=dist --exclude=template-setup.md .
```

- [ ] On GitHub: description, topics, and branch protection for `main` if others will push.

**3. Bring in the brief**

- [ ] Save what you know about the project as `context/docs/brief.md`: the goal, users, features, rules, limits. Rough notes are fine.

**4. Fill the context, in this order**

Open the repo with `claude` and accept the trust question, or the shared permissions are ignored. Run these as **separate prompts** and read each result before the next one.

1. **Project overview (required, first: everything else builds on it)**

   > Read `context/docs/brief.md` and fill `context/project-overview.md` using the sections already in it. Copy every rule, number and limit exactly; don't invent requirements. Anything the brief leaves undecided goes under Open Questions with a recommended answer and Status: Open. Remove a section only if it clearly doesn't apply, and tell me which. Don't write code.

2. **Hard rules**

   > Add each hard constraint of `context/project-overview.md` as one line to the IMPORTANT list in `CLAUDE.md`, and fill `## Stack` and `## Project Rules` in `context/coding-standards.md` with what is already decided. Leave the rest marked as open. Don't change the generic rules.

3. **Phases**

   > Break the project into ordered phases in `context/todo.md`, keeping its format and Phase 01. Each phase is one or two focused branches and ends with `npm run check` passing. Each builds only on earlier ones: setup, then the data model and sign-in, then features in dependency order, then hardening, then deployment. Don't write specs yet.

- [ ] `context/architecture.md`, `decisions.md` and `database.md` need nothing now. They fill up as phases are built.
- [ ] Commit: `git add -A && git commit -m "docs: add project context"`

**5. Settle Phase 01**

- [ ] `/todo current` reports **Phase 01 — Setup**.
- [ ] `/todo spec`, then answer its Open Questions: database, sign-in, hosting, clients and their origins, expected load.

**6. Remove what the project doesn't need**

- [ ] No database: delete `context/database.md` and `context/docs/prisma-postgres.md`.
- [ ] Delete `context/docs/template-setup.md`, the build guide of the template itself.
- [ ] Update the list in `context/README.md`.

**7. Finish**

- [ ] Delete this "Using this template" section.
- [ ] `npm run check`, then commit `chore: initialize project from template` and push.
- [ ] Build Phase 01 with the workflow below.

### Fill first, fill later

| When | File |
| --- | --- |
| Before the first spec | `context/project-overview.md` (Core Idea, Users, Features, Auth, Hard Constraints, Non-goals), `CLAUDE.md` title and rules, `context/todo.md` |
| In Phase 01 | `context/coding-standards.md` § Stack, `.env.example` |
| While building | `context/architecture.md`, `context/decisions.md`, `context/database.md` |
| Never by hand | `context/current-feature.md`: `/feature` writes it |

---

## Getting started

```bash
nvm install
npm install
cp .env.example .env
npm run start:dev
```

The API runs on http://localhost:8080, its docs on http://localhost:8080/docs.

## Commands

| Command | What it does |
| --- | --- |
| `npm run start:dev` | Dev server, restarts on changes, reads `.env` |
| `npm run start:debug` | The same, with the Node.js inspector |
| `npm run build` / `start:prod` | Compile to `dist/` / run the compiled app, without `.env` |
| `npm test` / `test:watch` / `test:cov` | Unit tests: once / while you type / with coverage |
| `npm run test:e2e` | The whole app over HTTP |
| `npm run lint` / `typecheck` | oxlint, failing on warnings / `tsc` |
| `npm run format` / `format:check` | Prettier: write / check |
| `npm run check` | Everything above that can fail: **run it before every commit** |

## Environments

| Environment | Settings come from | Differences |
| --- | --- | --- |
| Development | `.env` | Readable logs, docs on |
| Test | `vitest.config.ts` and `vitest.config.e2e.ts`, never `.env` | Free port, logs off |
| Production | The host's own settings, with `NODE_ENV=production` | JSON logs, docs off unless `DOCS_ENABLED=true` |

Every variable is described in `.env.example` and checked by `src/config/env.schema.ts`. A missing or bad one stops the app at startup and names the key, never the value. To add one: the schema, `.env.example`, your `.env`, then the host.

To try the production build locally: `npm run build && node --env-file=.env --enable-source-maps dist/main.js`.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/<feature>/` | One module per feature: contract, controller, service, tests, optional `domain/` |
| `src/common/`, `src/config/`, `src/auth/` | The request pipeline, settings, and the auth guard |
| `test/` | E2e tests |
| `context/` | What Claude Code knows about the project: [`context/README.md`](context/README.md) |
| `.claude/` | Skills, subagents and shared permissions |

How a request travels and what may import what: [`context/architecture.md`](context/architecture.md).

## Development workflow

Every change is a branch with one clear goal. For a phase:

| Step | Who | Command | Result |
| --- | --- | --- | --- |
| 1 | Claude | `/todo current` | The next phase |
| 2 | Claude | `/todo spec` | Spec files in `context/features/` |
| 3 | **You** | | Read the spec, answer its Open Questions, change what is wrong |
| 4 | Claude | `/feature load <spec>` | The spec in `context/current-feature.md` |
| 5 | Claude | `/feature start` | A branch, then the goals one by one |
| 6 | Claude | `/feature test` | Unit and e2e tests, then the running app |
| 7 | Claude | `/feature review` | Goals, standards, scope, `npm run check` |
| 8 | **You** | `git diff main` | Read the code. `/feature explain` helps |
| 9 | Claude | `/todo done`, `/feature complete` | Commit after your OK, merge, branch deleted, spec closed |

Not every change needs all of it. A small, clear one starts at step 4 with a sentence: `/feature load add a limit parameter to GET /orders`. A typo needs only a branch and `npm run check`. [`context/ai-interaction.md`](context/ai-interaction.md) has the full table.

Other tools:

- **A fix:** ask Claude for a short spec in `context/fixes/`, then `/feature load <name>`. The branch is `fix/<name>`
- **A risky spec:** "Use the `spec-reviewer` agent on `context/features/<file>.md`"
- **A hard choice:** describe it in `context/research/<name>.md`, then `/research <name>`
- **Before a release:** the `code-scanner` agent and `/security-review`
- **Now and then:** `/cleanup check`, and the `refactor-scanner` agent
- **Another order:** `/todo list <N>` makes phase N next, `/todo remaining` shows what is left of this one

## Adding a feature module

`/feature start` does this from a spec. By hand:

1. `npx nest generate module orders`. It adds a relative import to `src/app.module.ts`, which lint refuses: change it to `@/orders/orders.module.js`. Then write `orders.contract.ts`, `orders.service.ts` and `orders.controller.ts` as in [`context/coding-standards.md`](context/coding-standards.md)
2. Declare every input with `{ schema }` and every output with `@ContractResponse`, or the route answers 500
3. Add tests: `orders.service.spec.ts` beside the code, `test/orders.e2e-spec.ts` for the routes
4. Add the module to the table in `context/architecture.md`

## Adapting the setup

| To | Do |
| --- | --- |
| Add a project rule | `coding-standards.md` § Project Rules. If it must hold on every turn, `CLAUDE.md` too |
| Add a context file | Create it in `context/`, list it in `context/README.md`. Import it in `CLAUDE.md` only if nearly every task needs it |
| Change the workflow | Edit the action file in `.claude/skills/feature/actions/` or `.claude/skills/todo/actions/` |
| Allow a command without asking | `.claude/settings.json` for everyone, `.claude/settings.local.json` for you |
| Update packages | `npm outdated`, `npm update`, `npm run check`. A new NestJS major: `npx nest upgrade --no-observe` and its migration guide |
| Update the NestJS skills | `npx @nestjs/skills add --agent claude` |
| Add a database, rate limits, CI, a container | [`context/docs/extensions.md`](context/docs/extensions.md) |
