# 03 · Testing

Test reports. Only the `tester` writes here. Each test run of a task produces a new report (an old report is never rewritten).

Entry rule: the task must be `Ready for test` and have an entry in `02-development.md` with changed files and a commit.

## Reports

<!--
Report template:

### KB-000 · Title — Report N — YYYY-MM-DD

- **Commit tested:** short hash
- **Result:** Passed | Failed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ / ✘ |
| Lint | `pnpm lint` | ✔ / ✘ |
| Types | `pnpm typecheck` | ✔ / ✘ |
| Unit and API | `pnpm test` (N tests) | ✔ / ✘ |
| E2E | `pnpm test:e2e` (N tests) | ✔ / ✘ |
| Authorization | requests without access return 403/404 | ✔ / ✘ / n.a. |
| Real time | two clients at once | ✔ / ✘ / n.a. |
| Accessibility | keyboard + aria-live | ✔ / ✘ |

**Acceptance criteria:**
- [x] criterion 1 — how it was verified
- [ ] criterion 2 — FAIL: description

**Tests added by the tester:** files (if any)

**Failures found (if Failed):**
1. What fails, steps to reproduce, expected vs actual, likely file
-->

### KB-001 · Monorepo scaffold and tooling — Report 1 — 2026-10-26

- **Commit tested:** 34bb1ee (in `develop` history; working tree clean apart from the status change)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm install --frozen-lockfile`, `pnpm build` | ✔ |
| Lint | `pnpm lint` (ESLint + Prettier, zero warnings) | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (4 tests: shared 2, api 1, web 1) | ✔ |
| E2E | `pnpm test:e2e` not defined; the task states E2E is n/a (harness in KB-003) | n.a. |
| Authorization | no protected routes yet | n.a. |
| Real time | not touched | n.a. |
| Accessibility | n/a for this task (placeholder page with `main` and `h1`) | n.a. |

**Acceptance criteria:**
- [x] Root `package.json` pins `packageManager` `pnpm@10.34.9` and `engines.node >=22`; `.nvmrc` is `22`; `pnpm-workspace.yaml` lists `apps/*` and `packages/*`; lockfile committed, `pnpm install --frozen-lockfile` succeeds — read the files and ran the install.
- [x] `apps/web` (React + Vite), `apps/api` (Fastify), `packages/shared` (built to `dist` with `.d.ts`; both apps depend on `workspace:*`) — read the package.json files and ran the build.
- [x] Base tsconfig with `strict` and `noUncheckedIndexedAccess`, extended by every package — read all tsconfig files.
- [x] Root scripts `build` (shared first), `lint` (eslint + prettier --check), `format`, `typecheck`, `test`, `dev` exist — read `package.json`; build, lint, typecheck and test run. `pnpm dev` was not run (background processes are not permitted in this sandbox); its parts were checked instead (see next item).
- [x] `GET /health` returns `200 {"status":"ok"}` — `app.inject` test, plus the built server (`dist/server.js`) started on a real port and queried with `fetch`: 200 `{"status":"ok"}`, unknown route 404. The web placeholder renders `APP_NAME` from `@kanban/shared` — Testing Library test; the web production build succeeds.
- [x] `.gitignore` covers `node_modules`, `dist`, `.env`, coverage, Playwright reports — read the file.
- [x] G1 — build, lint, typecheck and test green; no `.only`/`.skip`/`@ts-ignore` found. G9 — dependencies listed in the development entry and pinned in the lockfile; runtime dependencies are within the stack (fastify, react, react-dom).

**Required tests:** one unit test per package (shared `slugify` x2, web `App`), API `/health` via `app.inject`. They exist, assert real behaviour and are not trivial.

**Tests added by the tester:** none

**Observations (not failures):**
- `typescript` is declared as `^6.0.3` (the development note says `~6.0`); the lockfile pins the resolved version, so this is harmless.
- `pnpm dev` (vite and `tsx watch`) was not exercised live.

### KB-002 · Local PostgreSQL, Prisma and validated configuration — Report 1 — 2026-10-26

- **Commit tested:** 23baaa8 (in `develop` history; working tree clean apart from the status change)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm install --frozen-lockfile`, `pnpm build` (runs `prisma generate`) | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (24 tests incl. 2 added by the tester: shared 2, web 1, api 21) | ✔ |
| E2E | `pnpm test:e2e` not defined; the task states E2E is n/a (harness in KB-003) | n.a. |
| Authorization | no protected routes yet | n.a. |
| Real time | not touched | n.a. |
| Accessibility | n/a for this task | n.a. |

**Acceptance criteria:**
- [x] `docker-compose.yml` with `postgres:17`, named volume `kanban_pgdata`, healthcheck, init script creating `kanban_test`; `db:up` (`docker compose up -d --wait`) and `db:down` exist — verified by reading the files only; docker is not available in this run, so the stack was not started.
- [x] Prisma in `apps/api/prisma/schema.prisma`; `db:migrate` = `prisma migrate deploy`, `db:migrate:dev` = `prisma migrate dev`; migration `20261026180933_init` exists — read files; `prisma migrate deploy` ran through the Vitest global setup; `prisma migrate diff` from the database to the schema reports no difference.
- [x] Client generated in `pnpm build` (api `build` = `prisma generate && tsc`) — `pnpm build` ran from the install with no extra database step and typecheck passed afterwards.
- [x] Config module validates `DATABASE_URL`, `SESSION_SECRET` (>= 32), `PORT`, `WEB_ORIGIN`, `NODE_ENV`; invalid configuration exits — read `config.ts`; unit tests; added `config-exit.test.ts` proving `loadConfigOrExit` prints variable names only (no values) and calls `process.exit(1)`.
- [x] `GET /health/ready` returns 200 `{db:"ok"}` / 503 `{db:"unavailable"}` — `health.test.ts` against the real test database and an unreachable URL; response parsed with the shared Zod schema.
- [x] `.env.example` lists every variable with fake values and a comment each — read the file (`PORT`, `HOST`, `NODE_ENV`, `WEB_ORIGIN`, `DATABASE_URL`, `TEST_DATABASE_URL`, `SESSION_SECRET`).
- [x] Global setup applies migrations; `resetDatabase()` truncates all tables (keeps `_prisma_migrations`) and refuses non-`_test` databases, including lookalikes (`kanban_test_backup`), empty names and invalid URLs, without leaking credentials — read the code and tests; they ran green.
- [x] G1 (all checks green, no `.only`/`.skip`), G3, G6, G8 — checked; G9 dependencies listed in the development entry.

**Required tests:** config accepts valid / rejects missing `DATABASE_URL` and short `SESSION_SECRET` with name-only messages; `resetDatabase()` throws for a non-`_test` database; `/health/ready` 200 and 503. All exist, assert real behaviour and are not trivial.

**Tests added by the tester:** `apps/api/src/config-exit.test.ts` (exit code 1 and no value leakage on invalid configuration).

**Observations (not failures):**
- `prisma migrate reset --force` was not run: Prisma blocks it when invoked by an AI agent without explicit user consent. Instead, the single `init` migration was checked by reading it, by the `migrate deploy` in global setup and by `migrate diff` showing no drift. The database was not recreated from empty in this run; worth a manual `prisma migrate reset` by João.
- `pnpm db:up` / `db:down` and the real server start were not run (no docker, no compound commands in this sandbox).
- The `app_meta` table is a technical placeholder so that `init` exists, as the developer noted; the planner may confirm it.

### KB-003 · API conventions and E2E harness — Report 1 — 2026-10-27

- **Commit tested:** f93922c (in `develop` history, HEAD c0a45eb; working tree clean apart from the status change)
- **Result:** Failed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 6, web 1, api 36) | ✔ |
| E2E | `pnpm test:e2e` and `CI=1 pnpm test:e2e` (2 passed each) | ✔ |
| Authorization | no protected routes yet | n.a. |
| Real time | not touched | n.a. |
| Accessibility | n/a for this task | n.a. |

**Acceptance criteria:**
- [x] Zod type provider with shared schemas; `ErrorCode` and `ApiError` in `packages/shared` — read `app.ts`, `errors.ts`; validator/serializer compilers set; strict-schema test passes.
- [x] Global error and not-found handlers return A1; unexpected errors give `500 INTERNAL_ERROR` with a generic message and the full error is logged with the request id — read `app.ts`, `app-error.ts`; `app.test.ts` asserts the body has no SQL/path/stack text and the log line `reqId` equals `x-request-id`.
- [x] pino logging with a request id per request; cookies, authorization, set-cookie and passwords redacted — `app.test.ts` (distinct ids; no `SECRET` string in log output). The redaction test logs a hand-built `req` object, not a real request carrying a body password (see observations).
- [x] `buildApp()` factory used by server and tests; `modules/health/{routes,service,health.test}` as the reference module — read files.
- [x] `test:e2e:setup` = `playwright install --with-deps chromium`; `test:e2e` = `playwright test`; config starts api and web via `webServer`, `reuseExistingServer: !isCI`, Chromium only, `trace: 'retain-on-failure'` — read `playwright.config.ts` and `package.json`; ran E2E with and without `CI=1`. `test:e2e:setup` itself was not run (needs system packages).
- [x] Fixture with independent `userA` and `userB` contexts — `fixtures.spec.ts` checks cookies, localStorage and distinct contexts; passed.
- [ ] Common criteria G1, G2, A1, A2 — G1, A1, A2 verified. **G2 not met**, see failure 1.

**Required tests:** error serializer unit tests, API tests (404 A1, 400 with details, 500 without stack), smoke and fixture E2E all exist and assert real behaviour. Not trivial.

**Tests added by the tester:** none

**Failures:**
1. G2 violated in the reference module. The `GET /health` response schema `healthResponseSchema = z.object({ status: z.literal('ok') })` is defined locally in `apps/api/src/modules/health/routes.ts` instead of in `packages/shared`. G2 requires every response body to have a Zod schema in `packages/shared`, with web and api using the inferred types. Reproduce: `grep -rn "status" packages/shared/src` finds no health schema. Expected: a shared schema (next to `readyResponseSchema`) imported by the route. Actual: local duplicate. Likely files: `apps/api/src/modules/health/routes.ts`, `packages/shared/src`.

**Observations (not failures):**
- The redaction test would be stronger if it sent a real request body containing `password` through a test route and asserted on the real log lines.
- `pnpm test:e2e:setup` was not run; Chromium was already available.
- Sandbox denials: compound commands (`cd ... && ...`, `;` chains, heredoc appends) and `git -C <path>`; plain `git status` and `git log` worked.

### KB-003 · API conventions and E2E harness — Report 2 — 2026-10-27

- **Commit tested:** e514dee (in `develop` history, HEAD a61c79b; working tree clean apart from the status change)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 6, web 1, api 37) | ✔ |
| E2E | `pnpm test:e2e` (2 passed) | ✔ |
| Authorization | no protected routes yet | n.a. |
| Real time | not touched | n.a. |
| Accessibility | n/a for this task | n.a. |

**Acceptance criteria:**
- [x] Zod type provider with shared schemas; `ErrorCode` and `ApiError` in `packages/shared` — unchanged since report 1; tests green.
- [x] Global error and not-found handlers return A1; 500 generic with full error logged with the request id — `app.test.ts` green (unchanged).
- [x] pino logging, request id per request, redaction — new test sends a real `POST /__test/login` with a cookie header and a body password; asserts the log contains the request and email but no `SECRET` text.
- [x] `buildApp()` factory and `modules/health` reference module — unchanged.
- [x] `test:e2e:setup` / `test:e2e` scripts and Playwright config — E2E ran green; `test:e2e:setup` not run (needs system packages).
- [x] Two-context fixture `userA`/`userB` — `fixtures.spec.ts` passed.
- [x] G1, G2, A1, A2 — G2 now met: `healthResponseSchema` and `readyResponseSchema` live in `packages/shared/src/health.ts` and the health routes import both from `@kanban/shared` (grep shows no local schema definition left in `apps/api`).

**Required tests:** all exist, assert real behaviour, not trivial.

**Tests added by the tester:** none

**Failures:** none

**Observations (not failures):**
- `CI=1 pnpm test:e2e` was not re-run (no E2E or web changes since report 1, where it passed).
- Sandbox denials: compound commands (`&&`, `;` chains, `git merge-base` combined with echo) and `sed -i` chains; I used the Edit tool, `pnpm --dir` and heredoc append.

### KB-004 · Web app shell, data layer and minimal local components — Report 1 — 2026-10-27

- **Commit tested:** 488703d (in `develop` history, HEAD f334744; working tree clean apart from the status change)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 6, web 18, api 37) | ✔ |
| E2E | `pnpm test:e2e` (6 passed) | ✔ |
| Authorization | no protected routes touched | n.a. |
| Real time | not touched (proxy config only) | n.a. |
| Accessibility | axe E2E on 404, tab order E2E, Dialog keyboard unit test | ✔ |

**Acceptance criteria:**
- [x] Router, root layout, 404, error boundary with Reload: `router.tsx` and `routes/` read; `App.test.tsx`, `RouteError.test.tsx` and the E2E 404 test pass.
- [x] QueryClient defaults (no retry on 4xx) and typed `apiClient`: `query-client.ts` `shouldRetry` and `api-client.ts` read (`credentials: 'include'`, schema validation, A1 parsed into `ApiError`, NETWORK_ERROR and INVALID_RESPONSE fallbacks); `api-client.test.ts` green.
- [x] ESLint forbids `fetch` outside `lib/api`: confirmed by linting `api-client.ts` content as `apps/web/src/x.ts` through stdin, which raised `no-restricted-globals` for `fetch`.
- [x] Local components (Button, IconButton, TextField, TextArea, Select, Dialog, Spinner, EmptyState, ErrorState, Announcer and `useAnnounce`): all files exist; Dialog trap, Escape and focus return, `aria-describedby` and live regions covered by `components.test.tsx`.
- [x] Vite dev proxy for `/api` and `/ws` (ws enabled): verified by reading `vite.config.ts` only.
- [x] Common criteria G1, U1, U3, U4, U5, U8, U9, U10: axe has zero serious or critical violations, a 360 px no-overflow check passes, tab order is skip link, brand link, back link.

**Required tests:** all exist, assert real behaviour, not trivial.

**Tests added by the tester:** none

**Failures:** none

**Observations (not failures):**
- The Vite proxy was not exercised at runtime (no test; config reviewed only).
- `/health` is not under `/api`, so it is not proxied (developer already flagged it for the planner).
- Sandbox denials: heredoc append with `tee`, and plain `git status --short` (plain `git status` worked).

### KB-010 · Fractional indexing utility and ordering/conflict ADR — Report 1 — 2026-10-28

- **Commit tested:** ee1160d (in `develop` history, HEAD 718ec9c; working tree clean before the tester's test file)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 29 + 3 added, web 18, api 37) | ✔ |
| E2E | `CI=1 pnpm test:e2e` (6 passed) | ✔ |
| Authorization | no routes touched | n.a. |
| Database | no migrations | n.a. |
| Real time / accessibility | not touched | n.a. |

**Acceptance criteria:**
- [x] ADR (G7): `docs/adr/0001-ordering-and-conflict-handling.md` read; covers base-62 keys, (position, id) order, server-computed keys with client keys as hints, rebalancing above 50 characters, field-level LWW PATCH, last move wins, delete wins with 404, per-card `version`, idempotent creates (A6) and the Yjs/PostgreSQL split (section 7, explicitly provisional pending D5).
- [x] `packages/shared/src/ordering`: `keyBetween`, `keysBetween`, `isValidKey`, `compareByPosition` exist, are pure and are exported; implementation read in full.
- [x] Measured lengths in the ADR (4 characters after 10,000 appends; 1,669 after 10,000 same-position inserts, over 50 at insert 289) match the assertions in the unit test, which passes.
- [x] Common criteria G1, G7, G8, G9: all checks green; only dev dependency `fast-check` added, justified by the required property tests; no new runtime dependency.

**Required tests:** fast-check properties for random inserts and `keysBetween(n = 100)`, invalid keys and `a >= b` throwing all exist and assert real behaviour.

**Tests added by the tester:** `packages/shared/src/ordering/fractional-index.edge.test.ts` (10,000 repeated prepends, random insert/delete sequences, `keysBetween` between fractional bounds); all pass.

**Failures:** none

**Observations (not failures):**
- D5 is still pending, so ADR section 7 and the dependent sections 3, 5 and 6 may need revision; the ADR states this openly.
- `COLLATE "C"` for position columns and the stale-neighbour rule are for KB-011, KB-012 and KB-015 to implement and test.

### KB-005 · Authentication core: accounts and cookie sessions — Report 1 — 2026-10-29

- **Commit tested:** 2b198b3 (in `develop` history, HEAD 22bbc86; working tree clean before the tester's test file)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 38, web 18, api 91, plus 9 added by the tester) | ✔ |
| E2E | `CI=1 pnpm test:e2e` (8 passed) | ✔ |
| Authorization | see criteria; protected by default, explicit public list | ✔ |
| Database | `prisma migrate status` up to date; `migrate diff` DB vs schema: no difference; migration SQL read | ✔ (see observations) |
| Real time / accessibility | not touched (n.a. per spec) | n.a. |

**Acceptance criteria:**
- [x] ADR: `docs/adr/0002-authentication-and-sessions.md` read; covers hashing, token, cookie, expiry, CSRF, rate limits, enumeration trade-off and why D3.
- [x] Migration: `users` and `sessions` columns, unique email and token hash, FK with `ON DELETE CASCADE`, lowercase `CHECK`; checked in the SQL and by a no-drift diff against the schema.
- [x] Signup: 201 plus cookie; 400 for invalid email, short (9) and long (129) password, unknown field, malformed JSON, empty body, array body; 10 and 128 characters accepted; 409 `EMAIL_TAKEN` also for a different email case. Verified with the developer tests and `auth.edge.test.ts`.
- [x] Login: 200 plus cookie; unknown email and wrong password give byte-identical 401 bodies; dummy hash verified (code read); email is trimmed and case-insensitive.
- [x] Logout: 204, empty body, session row deleted, cleared cookie (`Max-Age=0`), other sessions of the same user untouched; `me` then 401; `me` 401 with no, empty, junk, oversized and tampered cookies.
- [x] argon2id (`$argon2id$` prefix checked), `passwordHash` not in any response; test logs checked: no password, cookie or `passwordHash` in captured log lines, and a 400 body does not echo the password.
- [x] Token and cookie: 32 random bytes, only SHA-256 stored, `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` only in production, 30-day sliding expiry renewed at most daily, expired sessions rejected and deleted (code read and developer unit/API tests).
- [x] Origin check: missing, `null`, look-alike and trailing-slash origins give 403 `CSRF_REJECTED` in the error format; rate limit 429 with `Retry-After` after 10 attempts per IP and email (limiter keyed on the normalised email).
- [x] `requireAuth` on everything outside the explicit `PUBLIC_ROUTES`; `/health` public; unknown paths 404 without leaking; `getSessionFromCookieHeader()` exported.
- [x] Test helpers `createUserAndLogin()` and Playwright `signUpViaApi`/`logInViaApi` exist and are used by passing tests.
- [x] CLI `admin:reset-password`: unknown email exits 1 with a message, no argument exits 2 with usage, invalid email exits 1 without a stack trace; the function resetting the password and deleting all sessions is covered by the developer tests.
- [x] Common criteria G1 to G4, G6 to G8, A1 to A3, A5, A7: checks green, errors in the project format, no secrets in the repository, new dependency `@node-rs/argon2` justified.

**Required tests:** all listed unit and API tests exist and assert real behaviour (hash round trip, token hashing, cookie options per `NODE_ENV`, Origin check, sliding expiry, signup/login/logout/me matrix, 429, no `passwordHash`, CLI). E2E and accessibility n.a.

**Tests added by the tester:** `apps/api/src/modules/auth/auth.edge.test.ts` (9 tests: hostile Origin values, malformed bodies, password length boundaries, email case, log and body leakage, junk cookies, logout without Origin or session and per-session deletion, byte-identical 401 bodies, public and unknown routes); all pass.

**Failures:** none

**Observations (not failures):**
- `prisma migrate reset --force` was refused by Prisma's AI-safety guard (no user consent in this unattended run) and was not bypassed. Applying the migrations to an empty database was therefore checked indirectly: the test database was built from these two migrations, status is up to date and the schema diff is empty. CI runs the migrations on an empty service database.
- The dummy hash is computed lazily, so the first unknown-email login after a process start is slower (about 67 ms against 14 ms measured, including connection warm-up). It is slower, not faster, and affects one request; the developer may warm it at start-up.
- Rate-limit buckets are per IP and email, so one IP can try many different emails (as specified); `trustProxy` is for KB-031.

### KB-006 · Sign-up, log-in and log-out UI with protected routes — Report 1 — 2026-10-29

- **Commit tested:** f26ab7e (in `develop` history, HEAD aeb4224; working tree clean before the tester's test file)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 38, web 54, api 100; plus 9 web tests added by the tester) | ✔ |
| E2E | `CI=1 pnpm test:e2e` (20 passed) | ✔ |
| Authorization | protected routes: private routes sit under `RequireAuth`; 401 handling code and tests read | ✔ |
| Database | no migrations in this task | n.a. |
| Real time | not touched | n.a. |
| Accessibility | E2E: keyboard-only sign-up and log-in, focus on first invalid field, axe on both pages (with and without errors), 360 px; code read for `aria-pressed`, assertive announcer, `:focus-visible` style | ✔ |

**Acceptance criteria:**
- [x] `/signup` and `/login` with field-level errors from `details` and API messages for 401/409/429: `form-errors.ts` read; unit tests (`auth-flow.test.tsx`) and E2E (wrong password, duplicate email) pass.
- [x] `useCurrentUser()` on `/api/auth/me`; `RequireAuth` redirects to `/login?next=<path>` and login returns there; `next` sanitized (E2E: login returns to the page; external `next` ignored). Code read of `safe-next.ts`.
- [x] Any 401 `UNAUTHENTICATED` clears the cache and redirects keeping the path (`unauthorized.test.tsx`, E2E expired session). A wrong password (`INVALID_CREDENTIALS`) does not trigger it.
- [x] "Log out" in the header clears the cache and goes to `/login` (unit and E2E; protected URL then redirects).
- [x] Password show/hide toggle with `aria-pressed` (unit test; code read; reachable by Tab).
- [x] Common criteria G1, U1 to U5, U8 to U10: checks green, loading (spinner), error (retry) and submit-disabled states present, errors announced assertively, 360 px layout, axe clean.

**Required tests:** sanitizer unit tests (absolute, protocol-relative, backslash, `javascript:`, control chars) exist and assert real behaviour; E2E covers every listed flow, axe on both pages and keyboard-only completion; API n/a.

**Tests added by the tester:** `apps/web/src/features/auth/safe-next.edge.test.ts` (9 tests: NUL, CRLF, DEL, triple slash, `/\/`, `https:/`, `mailto:`, `vbscript:`, encoded slashes, `loginPathFor` with unsafe input); all pass.

**Failures:** none

**Observations (not failures):**
- On logout, `RequireAuth` and the logout handler both navigate; the last navigation (`/login`, no `next`) wins and E2E confirms the result.
- No Retry-After countdown for 429, as the developer noted and the spec allows.
- The Planning index rows for KB-007 and KB-008 are joined on one line (pre-existing; for the planner).

### KB-007 · Workspaces, memberships and the authorization policy — Report 1 — 2026-10-30

- **Commit tested:** 3175dc4 (in `develop` history; working tree clean before the tester's test file)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 69, web 73, api 119; plus 5 api tests added by the tester) | ✔ |
| E2E | `CI=1 pnpm test:e2e` (24 passed) | ✔ |
| Authorization | `authorize.ts`, `service.ts`, `routes.ts` read; API tests and tester edge tests | ✔ |
| Database | migration SQL read (enum, unique index, cascades); test database is up to date with 3 migrations | ✔ (see observations) |
| Real time | not touched | n.a. |
| Accessibility | E2E: axe on home, settings and not-found, keyboard dialog (Enter/Escape, focus return), keyboard switcher | ✔ |

**Acceptance criteria:**
- [x] ADR 0003 exists with Context, Decision, Alternatives considered, Consequences (headings checked); the role matrix is covered by the table-driven `authz.test.ts`.
- [x] Migration: `Workspace` and `Membership` with role enum, unique `(workspace_id, user_id)`, cascade on workspace delete (SQL read; cascade verified by API test and tester test).
- [x] Policy module `authz`: `authorize()` resolves the workspace, loads the membership, 404 for missing or non-member (identical body, tested with a real versus random id), 403 for a weak role. The project resolver is not present because the `Project` table arrives in KB-008, which lists the resolver as its own criterion (see observations).
- [x] Endpoints: create 201 (owner membership in one nested write), list only mine with role, get, patch (owner), delete (owner, `confirmName`) 204 with cascade; 400/401/403/404 verified by developer tests and tester edge tests.
- [x] UI: home list with empty state, create dialog, header switcher, settings with rename and typed-name delete, read-only for non-owners; covered by web flow tests and E2E.
- [x] Common criteria G1 to G4, G7, G8, A1 to A5, A7, U1 to U10: checks green, schemas strict and in `packages/shared`, errors in the project format, 360 px and axe covered by E2E. A6 and A8 do not apply.

**Required tests:** role x action matrix unit test, API matrix (201/400/401, isolation, identical 404, 403 for member and viewer, 204 with cascade, wrong name 400), E2E (create, list, switcher, rename, delete, axe) and keyboard tests all exist and assert real behaviour.

**Tests added by the tester:** `apps/api/src/modules/workspaces/workspaces.edge.test.ts` (5 tests: non-member delete with a wrong name gives the same 404 as a random id; exact, case-sensitive confirmation; whitespace-only rename rejected; foreign Origin 403 and malformed id 400 with no change; empty list and delete isolation between workspaces); all pass.

**Failures:** none

**Observations (not failures):**
- `prisma migrate reset --force` was not run (Prisma's AI-safety guard refused it in earlier unattended runs); the test database is built from the three migrations with none pending. CI applies them to an empty database.
- The planning criterion mentions a project resolver; it is deferred to KB-008 (its criterion list includes it) because no `Project` table exists yet.
- A non-member sending a malformed or empty body to a real workspace ID gets 400 before authorization, identical to a random ID, so nothing leaks.

### KB-008 · Projects within a workspace — Report 1 — 2026-10-30

- **Commit tested:** 1ce8f22 (in `develop` history; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 89, web 85, api 154) | ✔ |
| E2E | `CI=1 pnpm test:e2e` (27 passed) | ✔ |
| Authorization | `service.ts`, `routes.ts`, `authorize.ts` read; every route calls `authorize()` with the right action; API tests for 401, identical 404 (non-member vs unknown), 403 viewer and member | ✔ |
| Database | migration SQL read (table, unique `(workspace_id, key)`, `next_card_number` default 1, cascade FK); applied in the test database; cascade tested | ✔ (see observations) |
| Real time | not touched | n.a. |
| Accessibility | E2E: axe on workspace page, settings and not-found; keyboard-only create dialog with Escape focus return; project list is a `ul` (aria-label Projects) of links | ✔ |

**Acceptance criteria:**
- [x] Migration `Project` (id, workspaceId FK cascade, name, key, nextCardNumber default 1, createdAt): SQL read; name 1-80 and key `^[A-Z]{2,5}$` enforced by the shared Zod schemas (shared and API tests).
- [x] Endpoints POST (owner, member) 201, GET list and GET one (any role), PATCH (owner, member), DELETE (owner) 204 with cascade; duplicate key gives `409 PROJECT_KEY_TAKEN`: routes read and API tests (create, 400 matrix, 409, concurrent creates, roles, cascade from workspace delete).
- [x] Authz project resolver added (project to workspace): `authorize.ts` read; exercised by the project routes and a direct `authorize()` test.
- [x] UI: workspace page lists projects with loading, empty and error (Retry) states; create dialog suggests the key from the name; settings with rename and owner-only delete with typed-name confirmation: web flow tests and E2E.
- [x] Common criteria G1-G4, A1-A5, A7, U1-U10: checks green, contracts in `packages/shared`, errors in the project format, axe in E2E.

**Required tests:** key suggestion unit ("Kanban Board" to "KB"); API (201, 400 invalid key, 409, 401, 404 non-member, 403 viewer, list isolation, delete 403 member and 204 owner); E2E (create, open, rename, delete, axe); keyboard dialog test. All exist and assert real behaviour.

**Tests added by the tester:** none (existing coverage judged sufficient).

**Failures:** none

**Observations (not failures):**
- `prisma migrate reset --force` was not run (Prisma's AI-safety guard refuses it in unattended runs); the test database is built from the migrations. CI applies them to an empty database.
- PATCH accepts only `name` (key immutable, since card IDs will use it) and the API delete has no typed-name confirmation (UI only); both match the task text, which does not require otherwise.

### KB-009 · Invite links, members and roles — Report 1 — 2026-11-02

- **Commit tested:** dbdd2e9 (with b5df221; both in `develop` history; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 104, web 94, api 185) | ✔ |
| E2E | `CI=1 pnpm test:e2e` (29 passed) | ✔ |
| Authorization | invites and members `service.ts`/`routes.ts` read; every route calls `authorize()` (`members:manage` for create, list, revoke, role change, remove others; `workspace:read` for list and leave); API tests for 401, identical 404 (non-member vs unknown), 403 member and viewer | ✔ |
| Database | migration SQL read (unique `token_hash`, role enum, cascade FKs, `uses` default 0, workspace index); applied in the test database | ✔ (see observations) |
| Real time | not touched (socket closing is KB-016) | n.a. |
| Accessibility | E2E: axe on invite and members pages, keyboard-only invite creation and copy; "Link copied" announced via `announce`; role select `aria-label` "Role for <name>"; Revoke buttons labelled; loading, empty and error (Retry) states present; `role="alert"` on errors | ✔ |

**Acceptance criteria:**
- [x] Migration `Invite`: SQL read, matches the field list.
- [x] Create 201 with link once (`no-store`, only the SHA-256 stored), list active (owner), revoke 204 (idempotent): routes read and API tests (400 matrix, 401, 403, 404).
- [x] Public preview 200; unknown, expired, revoked and exhausted give the same `404 INVITE_INVALID`: API test compares them.
- [x] Accept: conditional `updateMany` plus membership insert in one transaction; parallel accepts on `maxUses=1` give exactly one membership (test); existing member 200, no role change, no use consumed.
- [x] Members list (any role), PATCH role (owner), DELETE (owner or self); `409 LAST_OWNER` on demote, remove and leave; workspace row locked `FOR UPDATE` against concurrent demotion (test).
- [x] Removed member keeps their created data, session stays valid, workspace access gives 404 at once (API and E2E).
- [x] UI: invite page with `next` round trip, members page (role select, confirm removal, invite dialog with Copy link, active list with Revoke): web flow tests and E2E.
- [x] Common criteria G1-G4, G8, A1-A8, U1-U10: checks green, contracts in `packages/shared`, project error format, axe in E2E.

**Required tests:** unit validity (valid, expired boundary, revoked, exhausted); API matrix as listed; E2E two contexts (viewer invite, read-only, promote, create project after reload, axe); accessibility (keyboard copy announcement, labelled role select). All exist and assert real behaviour.

**Tests added by the tester:** none (existing coverage judged sufficient).

**Failures:** none

**Observations (not failures):**
- `prisma migrate reset --force` was not run (Prisma's AI-safety guard refuses it in unattended runs); the test database is built from the migrations. CI applies them to an empty database.
- The loser of a concurrent mutual demotion gets 403 rather than 409 (documented by the developer); the invariant of one owner holds.
- Members can read each other's email on the members list, as the criteria require.

### KB-011 · Board and configurable columns — Report 1 — 2026-11-05

- **Commit tested:** 60565ef (in the history of `develop`; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` (zero warnings, Prettier clean) | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 112, web 111, api 230 = 453 tests) | ✔ |
| E2E | `pnpm test:e2e` (31 tests, including `e2e/board.spec.ts`) | ✔ |
| Authorization | 401 without session, 404 for non-members (same body as a missing id), 403 for viewers on writes, 404 for another board's neighbour id; checked in code and `boards.test.ts` | ✔ |
| Real time | live updates are out of scope (KB-018) | n.a. |
| Accessibility | keyboard menu, Enter/Escape in inline forms, aria-live announcements, axe in E2E | ✔ |

**Acceptance criteria:**
- [x] Migration `20261105173341_add_boards_and_columns`: read the SQL; `Board` 1:1 with `Project` (unique project_id, cascade), `Column.position` is `TEXT COLLATE "C"`, index `(board_id, position, id)`, `CHECK` on name length 1 to 50, partial unique index for one Done column per board, and a data migration that creates boards and the three default columns for existing projects. Migrations apply on the test database (`prisma migrate status`: up to date, 6 migrations).
- [x] ADR 0001 amended: diff read; Status and the section 7 heading no longer say provisional, the decision, date and D5 are stated, the original text is kept.
- [x] New projects get "To do", "In progress", "Done" (Done flagged) in the same transaction (nested create in the project service; covered by `boards.test.ts` default-board test).
- [x] Exactly one Done column: service swaps the flag in one transaction under a board row lock, clearing the old one first; clearing directly and deleting the Done column return `409 DONE_COLUMN_REQUIRED`; the partial unique index backs it. Covered by the API tests, including a race test.
- [x] Endpoints: `GET /api/projects/:pid/board`, `POST /api/boards/:bid/columns` (201 / repeated id 200 with no duplicate / other board's id 409), `PATCH /api/columns/:id` (name, move via neighbours, isDone), `DELETE /api/columns/:id` 204. Owner and member manage, viewer reads. Routes and tests read; strict Zod schemas give `400 VALIDATION_ERROR`.
- [x] UI: add column inline form, inline rename (Enter saves, Escape cancels), column menu (Move left/right, Mark as Done, Delete with confirmation), optimistic updates with rollback; verified through `board-flow.test.tsx` and the passing E2E (add, rename, keyboard reorder, mark Done, delete, reload persistence).
- [x] Common criteria: G1 (all checks green, no `.only`/`.skip` found in the new tests), G2 (schemas in `packages/shared/src/board.ts`), G3, G4 (transactions, FK, CHECK, partial unique index), A1 to A7 (error format, validation, CSRF/401 tests, no-leak 404, idempotent create, test matrix), U1 to U10 (axe in E2E, scroll container, announcements, role-aware UI).

**Required tests:**
- [x] Unit: neighbour selection for move left/right at the edges (`board.test.ts`, `ordering.test.ts`); non-trivial, assert both edges.
- [x] API: get board 200/401/404; create 201 and same id again 200 with no duplicate; invalid name 400; viewer 403; Done exclusivity; deleting Done 409; another board's column id 404/409; `a0` vs `Z0` returned in code-unit order (binary collation).
- [x] E2E: add, rename, reorder by keyboard, delete, reload persistence, axe on the board.
- [x] Accessibility: menu reachable by Tab and opened with Enter; move announcement "Column In progress moved to position 2 of 3".

**Failures:** none.

**Observations (not failures):**
- `prisma migrate reset --force` and creating a fresh database were not run (the sandbox did not allow them); the test database is built from the migrations and CI applies them to an empty database.
- No tests were added by the tester.
- The delete dialog says there are no cards yet; KB-012 must revise the deletion rules and wording.

### KB-012 · Cards: create, view, edit and delete — Report 1 — 2026-11-05

- **Commit tested:** 512a5e9 (in the history of `develop`; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` (ESLint and Prettier clean) | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 127, web 145, api 266 = 538 tests) | ✔ |
| E2E | `pnpm test:e2e` (34 tests, including `e2e/cards.spec.ts`; no retries needed this run) | ✔ |
| Authorization | 401 without session, 404 for non-members (same body as unknown id), 403 for viewers on writes, soft-deleted card resolves to 404 for every role, column or neighbour from another board 404; read in `authorize.ts`, `cards/service.ts` and `cards.test.ts` | ✔ |
| Real time | live updates are out of scope (KB-018); concurrency covered by the board row lock and the 20-parallel-create test | n.a. |
| Accessibility | tiles are links (Tab and Enter), dialog Escape returns focus to the tile, creation and deletion announced in aria-live, axe on board, dialog and confirmation in E2E | ✔ |

**Acceptance criteria:**
- [x] Migration `20261105174849_add_cards_and_activity_events`: read the SQL. `cards.position` is `TEXT COLLATE "C"`, index `(column_id, position, id)`, unique `(board_id, number)` (board is 1:1 with project), CHECKs on title 1 to 200, description at most 20,000, number and version positive, `deleted_at`; `activity_events` with JSONB `data` and index `(card_id, created_at)`. Migrations apply on the test database (7 found, none pending).
- [x] Card number from `Project.nextCardNumber` with an atomic `increment` inside the creation transaction under the board lock; the "20 parallel creates give 20 distinct numbers" API test passes.
- [x] Routes: `POST /api/columns/:cid/cards` returns 201 (200 on repeated id without duplicate), appended at the end unless `afterCardId`/`beforeCardId` are given; `GET`, `PATCH` (increments `version`) and `DELETE` (204, soft delete); GET, PATCH and DELETE afterwards give 404. Read the service and routes, and the passing tests.
- [x] Board includes non-deleted cards ordered by (position, id) with `COLLATE "C"` (`Z0` before `a0` test). The response carries a flat `cards` list with `columnId` rather than nesting per column; the criterion's content and ordering are met (see observations).
- [x] `DELETE /api/columns/:id`: `409 COLUMN_NOT_EMPTY` without `moveCardsTo`; with it cards are appended to the destination in one transaction; foreign destination 404, self 400; covered by API tests and the E2E column-delete test.
- [x] Activity (G5): `created`, `title_changed`, `description_changed` (lengths only), `deleted`, `column_deleted_moved`, written in the same transaction; the injected-failure test (database trigger) leaves neither change nor event.
- [x] Markdown: `react-markdown` without `rehype-raw`; unit tests strip `<script>`, inline handlers and `javascript:` links; the E2E XSS test stays inert.
- [x] UI: Add card at the bottom of each column (Enter creates and keeps the field open), tiles show `KEY-number` and title, deep link `/projects/:pid/cards/:number`, inline title edit, description Edit/Preview with explicit Save, delete with confirmation, read-only for viewers; verified in `cards-flow.test.tsx` and `e2e/cards.spec.ts`.
- [x] Authority per D5: description written only through REST `PATCH`; the web has no description logic beyond the textarea (read in `CardDialog.tsx`).
- [x] Common criteria: G1 (all checks green), G2 (Zod schemas in `packages/shared/src/cards.ts`), G3, G4 (transactions, FK, CHECKs, unique index), G5, G8, A1 to A7 (error format, strict validation, CSRF/401 tests, no-leak 404, idempotent create), U1 to U10.

**Required tests:**
- [x] Unit: Markdown renderer strips script, handlers and `javascript:` links (`Markdown.test.tsx`).
- [x] API: create 201 / 400 (empty and 201-char title) / 401 / 404 non-member / 403 viewer; repeated id 200 without duplicate; 20 parallel creates; PATCH version and `title_changed` with injected failure; delete 204 then GET/PATCH 404; column delete 409 and 204 with `moveCardsTo`; column from another workspace 404.
- [x] E2E: keyboard-only creation, deep link, edit title and description, delete, axe on board and dialog.
- [x] Accessibility: tiles focusable, Enter opens, Escape closes with focus return, creation and deletion announced.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- The board response uses a flat `cards` list, not cards nested per column (documented by the developer; ordering and content satisfy the criterion).
- `prisma migrate reset --force` was not run (sandbox restrictions); the test database is built from the migrations and CI applies them to an empty database.
- The pre-existing `members.spec.ts` locator flake noted by the developer did not occur in this run; worth scoping the locator in a future task.
- Deleting a column cascades to its earlier soft-deleted cards and their events (history lost); flagged for KB-024.
- Web bundle is about 620 kB; code splitting is a candidate for KB-028.

### KB-015 · Drag and drop and keyboard moving of cards — Report 1 — 2026-11-06

- **Commit tested:** 4cf8b44 (with 9c36e41 on top; both in the history of `develop`; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` (ESLint and Prettier clean) | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (web 155, api 278, shared all passing) | ✔ |
| E2E | `pnpm test:e2e` (40 passed, including `e2e/move-cards.spec.ts`) | ✔ |
| Authorization | `moveCard` authorizes the card and the destination column with `card:edit` (viewer 403, non-member 404 identical to unknown, other board or workspace 404, foreign neighbour 404, deleted card 404); read in `service.ts` and `move.test.ts` | ✔ |
| Database | no migration in this task (activity `type` is plain text); existing 7 migrations apply on the test database | ✔ |
| Real time | live propagation is out of scope (KB-018); concurrency is covered by the board row lock and the parallel-move API tests | n.a. |
| Accessibility | keyboard pick-up, arrows, drop, Escape asserted in E2E with live-region text; axe on the board; focus returns to the handle | ✔ |

**Acceptance criteria:**
- [x] `POST /api/cards/:id/move`: validated by `moveCardRequestSchema`; key computed from current siblings under the board lock in one transaction; `version` incremented; the final card with position returned; `moved` {fromColumnId, toColumnId} recorded only when the column changes (tests: reorder without event, between columns with one event).
- [x] Rebalance: `placeWithRebalance` respaces in the same transaction; the 320-repeated-inserts test keeps the order and key length at most 50.
- [x] Pointer and keyboard sensors: Space or Enter picks up on the handle (Space on the card link), arrows move, Space drops, Escape cancels and returns the card; verified in E2E.
- [x] Announcements for pick-up, move, drop and cancel with card, column and position, asserted in E2E (e.g. "Card MV-1 'Fix login' moved to In progress, position 1 of 1").
- [x] Non-drag alternative: "Move to..." (column select and Top or Bottom), unit-tested and in E2E. It lives in the card dialog, not a per-card menu (see observations).
- [x] Optimistic move with rollback and assertive announcement on error (unit test and E2E with a failed move); viewers get a disabled handle and the API returns 403.
- [x] Common criteria G1 to G5, G8, A1 to A5, A7, U1 to U10: checks green, Zod schemas in shared, transaction and activity, error format and no-leak 404 verified.

**Required tests:**
- [x] Unit: `ordering.test.ts` (`placeCard`, `neighboursAt`, `layoutOf`), stale-neighbour and rebalance cases in `move.test.ts`.
- [x] API: within and between columns 200; other board 404; viewer 403; non-member 404; deleted card 404; two parallel moves into one gap; two parallel moves of one card; rebalance keeps the order; 400 matrix and 401.
- [x] E2E: mouse drag persists after reload; keyboard move persists; Escape cancels; Move to...; axe on the board.
- [x] Accessibility: key sequence and live-region text for pick-up, move, drop and cancel.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- "Move to..." is in the card dialog because the board has no card menu; Enter on the card link still opens the card (KB-012), so keyboard pick-up uses Space on the link or the move handle. The planner may want to confirm both choices.
- Rapid arrow presses overwrite each other in the live region (last wins).
- Touch behaviour was not tested on real devices.
- `prisma migrate reset --force` was not run (sandbox restrictions); no migration changed.

### KB-016 · WebSocket server with the y-websocket protocol and room authorization — Report 1 — 2026-11-06

- **Commit tested:** cc55adb (with a964cdc on top; both in the history of `develop`; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` (ESLint and Prettier clean) | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` run after the last developer change (shared 144, web 155, api 303 passing); `realtime.test.ts` (25 tests) also run 3 more times alone, all green (flakiness check) | ✔ |
| E2E | `pnpm test:e2e` (39 passed, 1 flaky passed on retry: `move-cards.spec.ts:105` KB-015, a web test; this task changes no web code) | ✔ |
| Authorization | read `routes.ts`: cookie via `getSessionFromCookieHeader` (4401), room parsed (4400), `authorize(..., 'workspace:read')` on board or card resolver; 404 and 403 both close 4403 so existence does not leak; nothing is sent before authorization (messages queued); tests assert zero bytes to non-members | ✔ |
| Database | no migration in this task; existing 7 migrations apply on the test database | ✔ |
| Real time | two members converge (concurrent edits, state vectors), late joiner gets state, viewer updates discarded and not seen by others, removal closes socket in under 1 s, demotion and promotion take effect; verified in the API tests with real `ws` clients | ✔ |
| Accessibility | n.a. (no UI) | n.a. |

**Acceptance criteria:**
- [x] ADR: `docs/adr/0004-real-time-architecture.md` exists with rooms, protocol, authority split, persistence seam, single instance and Redis path, reconnection (read).
- [x] `/ws/:room` on the API port: Origin checked before upgrade (403), session cookie after (4401), room authorized via authz resolvers (tests: no cookie, bad token, wrong and missing Origin, non-member).
- [x] y-protocols server with one `Y.Doc` per room, loaded on first connection and unloaded after the last leaves through the `RoomPersistence` hook (tests: late joiner, unload, load/store order, failing load gives 1011).
- [x] Viewer: updates discarded, awareness allowed (tests).
- [x] Heartbeat: silent client terminated, responsive client kept (tests with a shortened interval; default is `WS_HEARTBEAT_MS` 30 s); over 1 MiB closes with 1009, message at the limit accepted.
- [x] Member removal closes sockets with 4403 in under 1 s, role change re-authorizes; events published after commit in `members/service.ts`; refused removal keeps the socket.
- [x] Room-name and message schemas in `packages/shared/src/realtime.ts` with unit tests.
- [x] Common criteria G1, G2, G7, G8, R1 to R4: checks green, shared Zod schemas, ADR written, convergence verified.

**Required tests:**
- [x] Unit: room-name parser valid and invalid matrix.
- [x] API with a real WebSocket client: all listed cases exist and assert the requested behaviour (4401, wrong Origin, 4403 with no bytes, convergence, viewer, removal, 1009).
- [x] E2E and accessibility: n/a per the specification.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- The E2E test `move-cards.spec.ts:105` (KB-015) was flaky once and passed on retry; unrelated to this task, worth a look by the planner.
- Known gaps already listed by the developer and the ADR: sockets are not closed on session expiry, logout or deletion of a workspace, project, board or card; a removal between authorization and room join is missed. Both are outside this task's criteria; a follow-up task is suggested.
- `GET /ws/:room` is in `PUBLIC_ROUTES` by design; it authenticates itself after the handshake.
- `prisma migrate reset --force` not run (no migration changed).

### KB-013 · Card fields: assignee, priority and estimate — Report 1 — 2026-11-09

- **Commit tested:** 13fd332 (in `develop` history; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 146, web 166, api 316) | ✔ |
| E2E | `pnpm test:e2e` (41 tests) | ✔ |
| Authorization | viewer PATCH 403, non-member 404 identical to unknown card, unauthenticated 401 (api `cards/fields.test.ts`) | ✔ |
| Real time | n.a. (no collaboration change; live updates are KB-018) | n.a. |
| Accessibility | selects labelled, priority icon + text, `aria-describedby` on estimate errors, announcements via `useAnnounce`, axe in E2E | ✔ |

**Acceptance criteria:**
- [x] Migration: read `20261109195755_add_card_assignee_priority_estimate/migration.sql` (nullable FK to users, enum `card_priority` default `none`, `estimate` with `CHECK` 0-100 or NULL); `pnpm db:migrate` reports no pending migrations; the DB CHECK is exercised by an API test.
- [x] PATCH accepts the three fields; non-member, viewer or unknown assignee gives 400 `INVALID_ASSIGNEE`; one activity event per changed field with `from`/`to`. Reviewed `service.ts`; `fields.test.ts` passes (boundaries 0 and 100; -1, 101, 1.5 give 400; no-op writes nothing).
- [x] Member removal and leaving unassign that workspace's cards in the same transaction with events; other workspaces untouched; refused last-owner removal keeps the assignment (API tests).
- [x] Tiles: initials with full name as accessible name, priority icon + text, estimate (web `cards-flow.test.tsx` and E2E).
- [x] Card dialog: assignee select (assignable members), priority select, validated estimate input (web tests and E2E: set, reload, persist).
- [x] Common criteria G1-G5, A1-A7, U1-U10: automated checks green; rollback and error announcements covered by tests.

**Required tests:** unit priority mapping, API cases, E2E with axe and the accessibility cases exist and assert the specified behaviour (not trivial).

**Observations (not failures):**
- `prisma migrate reset --force` was blocked by the environment safety guard (explicit user consent needed, unavailable in autonomous mode). Instead `pnpm db:migrate` confirmed the migration is applied with no drift, and CI applies migrations to an empty database.
- The developer's suggestion stands: decide whether demoting a member to viewer should unassign their cards.

### KB-017 · Yjs document persistence in PostgreSQL — Report 1 — 2026-11-09

- **Commit tested:** ff62944 (in `develop` history; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 146, web 166, api 336, 9 migrations applied) | ✔ |
| E2E | `pnpm test:e2e` (41 tests) | ✔ |
| Authorization | n.a. (no new route; room authorization from KB-016 unchanged) | n.a. |
| Real time | integration tests: edits survive app close and rebuild on the same database; 120 concurrent appends with interleaved compactions lose nothing | ✔ |
| Accessibility | n.a. (back end only) | n.a. |

**Acceptance criteria:**
- [x] Migration: read `20261109201533_add_yjs_document_persistence/migration.sql`: `y_documents` (name PK, snapshot bytea, updated_at) and `y_document_updates` (bigserial id, doc_name FK with cascade, update bytea, created_at, index); applied by `pnpm test` without pending drift.
- [x] Batching and compaction: reviewed `persistence.ts`. Updates are merged into one row at most 500 ms after the first of a window; load merges snapshot and updates in a repeatable-read transaction; compaction on unload and when a row count reaches 100, in a transaction with `FOR NO KEY UPDATE` that deletes only the ids it read. Unit (fake timers) and integration tests cover it, including state vector equality and idempotence.
- [x] Graceful shutdown: `gracefulShutdown` flushes, closes sockets with 1012, closes the app and returns 0; SIGTERM and SIGINT handlers run once and exit 0 (integration tests with captured handlers; a 60 s batch is flushed on shutdown).
- [x] Warning above 5 MB logged (unit test).
- [x] ADR 0004 section 9 documents the design and the backup implication.
- [x] Common criteria G1, G3, G4, G7, R7: automated checks green.

**Required tests:** unit batching and compaction trigger, API integration (restart, compaction identity, concurrent updates, shutdown flush) exist and assert the specified behaviour; not trivial.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- `prisma migrate reset --force` was not run (blocked by the environment safety guard in autonomous mode); the test run applies all 9 migrations to the test database without drift, and CI starts from an empty database.
- Real SIGTERM delivery to a spawned `node dist/server.js` could not be run in this environment; it is covered only by handler-level tests.
- Edge case worth a follow-up: in `persistence.ts` `store()`, if the final flush fails the awaited chain throws and the document is destroyed with the retry timer cleared, so edits of that last window would be lost. Requires a database failure at unload; not covered by the criteria.
- "Stop accepting connections" is implemented as refusing WebSocket joins and document writes first, then closing the HTTP listener after the flush (documented by the developer).

### KB-018 · Live board updates — Report 1 — 2026-11-10

- **Commit tested:** acab99f (in `develop` history; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 149, web 196, api 343; 9 migrations, none pending) | ✔ |
| E2E | `pnpm test:e2e` (44 passed, 1 flaky that passed on retry, see observations); `live-board` and `members` specs repeated 3 times: 18 passed | ✔ |
| Authorization | tests: non-member socket gets 4403 and no events; removed member stops receiving; other boards receive nothing; refused and forbidden requests publish nothing; code review: only room members receive broadcasts | ✔ |
| Real time | e2e with two browsers (member and viewer B see A's create, edit, move, delete within 2 s; column events); API tests with sockets; web tests for refetch on connect and reconnect | ✔ |
| Accessibility | web test asserts the live-region announcement and kept focus for a remote move of the focused card (tile and handle), none for unfocused cards; axe checks in e2e | ✔ |

**Acceptance criteria:**
- [x] Events after commit: read the services. Events are built in the transaction and published after `$transaction` resolves in cards (create, update, move, delete), columns (create, update, delete) and member removal (unassignment); respaced siblings and Done side effects are published first. API tests show no event on rollback, refusal or no-op. `boardEventSchema` is a Zod discriminated union in `packages/shared` with the required fields.
- [x] `useBoardEvents`: read the hook and reducer. Events with `version` <= cached are ignored (same object returned), own echoes are skipped by `X-Client-Mutation-Id`; unit tests cover every event type, stale, duplicate and out-of-order.
- [x] Connect and reconnect refetch the board and cards (`onConnected` invalidates); tested with a fake WebSocket.
- [x] Dialog: remote changes update in place, a typed estimate is not overwritten, remote deletion shows "This card was deleted by <name>" with OK to close; tested in `board-live.test.tsx` and e2e.
- [x] Remote move of the focused card keeps focus and announces "Card KB-7 was moved to Done by Ana"; nothing for unfocused cards.
- [x] Viewers receive events (API and e2e tests).
- [x] Common criteria G1, G2, G8, U5, U6, R1, R2, R6: automated checks green, room authorization verified.

**Required tests:** unit reducer and echo, API (event received, rollback no event, non-member socket), e2e two browsers including a viewer with axe, and the accessibility announcement test all exist and assert the specified behaviour; not trivial.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- `prisma migrate reset --force` was not run (blocked by the environment safety guard in autonomous mode); the test run reports no pending migrations and CI starts from an empty database.
- One e2e test (`members.spec.ts:98`, revoked invite link) was flaky in the full run and passed on retry; further repeated runs of the members and live-board specs passed. It is unrelated to this task.
- Known limitations documented by the developer, confirmed by reading the code: until KB-034 is done, respaced siblings on card creation and column deletion keep their `version`, so clients drop those `card_moved` events and may show a different order until the next refetch; there is no tombstone, so a `card_updated` arriving after `card_deleted` would re-add the card until a refetch (needs a reconnect race).
- The decision about unassigning cards when a member is demoted to viewer is still open.

### KB-019 · Collaborative card description with Yjs — Report 1 — 2026-11-10

- **Commit tested:** 4edff2c (in `develop` history; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 149, web 209, api 355; 9 migrations, none pending) | ✔ |
| E2E | `pnpm test:e2e` (47 passed) | ✔ |
| Authorization | code review and tests: viewers' document updates are discarded by the card room (KB-016 rules); e2e viewer sees live text but cannot type; PATCH with `description` is 400 | ✔ |
| Real time | e2e with two browsers typing at once in different places: identical text, equals `GET /api/cards/:id` after reload; API integration: two simultaneous connections seed once | ✔ |
| Accessibility | web tests: Tab leaves the editor, accessible name "Description", `aria-readonly` for viewers, assertive announcement only for lost connection or refused access, none while typing; axe in e2e | ✔ |

**Acceptance criteria:**
- [x] Editor bound to `Y.Text` in `card:<id>:description`, autosave, "Saved"/"Syncing…", Edit/Preview kept: read `DescriptionSection.tsx`; web flow tests and e2e. A textarea binding instead of CodeMirror is recorded in ADR 0004 section 12 as the allowed equivalent.
- [x] Single seeding: `meta.seeded` marker inside the room load; integration test with two simultaneous connections and no re-seeding after unload.
- [x] Projection within 2 s (1 s debounce), on unload and shutdown; coalescing by the pure `planDescriptionActivity` (unit tested) per actor per 10 minutes; version untouched.
- [x] PATCH `description` returns 400 `VALIDATION_ERROR` (shared schema test, API test, e2e).
- [x] 20,000 limit (`maxLength`, input guard, server cut); viewers `aria-readonly` and live.
- [x] Tab does not trap focus; accessible name "Description".
- [x] Common criteria G1, G2, G5, G7, U3-U5, U9, R1-R4, R7: automated checks green.

**Required tests:** coalescing unit, single-seeding, projection and PATCH 400 API tests, two-browser e2e with viewer and axe, and the accessibility tests exist and assert the specified behaviour; not trivial.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- `prisma migrate reset --force` was not run (blocked by the environment safety guard in autonomous mode); the test run reports no pending migrations and CI starts from an empty database.
- Developer-reported limits confirmed by reading the code: if the final flush fails at unload the last window could be lost (needs a database failure); concurrent merges can exceed 20,000 characters in the live document (projection is cut); real SIGTERM delivery is only covered by handler-level tests.
- The e2e run logged vite ws proxy ECONNRESET noise on teardown; no test failed.

### KB-034 · Bump card versions when positions are respaced — Report 1 — 2026-11-13

- **Commit tested:** cb54a72 (in `develop` history; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 149, web 210, api 360; 9 migrations, none pending) | ✔ |
| E2E | `pnpm test:e2e` (47 passed) | ✔ |
| Authorization | no route or permission change; the diff touches only the `data` of two existing updates inside the existing transactions | ✔ |
| Database | no migration; versions incremented in the same transaction as the position writes | ✔ |
| Real time | `board-events.test.ts` (real socket, create and column delete) asserts sibling `card_moved` events carry bumped versions; `board-live.test.tsx` applies the burst and the order equals the server order | ✔ |
| Accessibility | no UI change | n/a |

**Acceptance criteria:**
- [x] Create rebalance bumps siblings' `version` in the same transaction: read `cards/service.ts` (`createCard` callback, `version: { increment: 1 }`); API test with 51-character keys leaves both siblings at version 2 with the same order.
- [x] Column delete with `moveCardsTo` bumps rewritten destination cards: read `boards/service.ts` `moveCardsToEnd`; API test with a maximal last key and 120 moved cards, all versions 2.
- [x] No other card position write skips the bump: my own grep of `card.update`/`create` in `apps/api/src` (non-test) shows the create insert (new row, version 1), move respace and move (bump), `moveCardsToEnd` (both bump); the rest do not write `position` (title/assignee/priority, delete, unassign, description). No raw SQL. The developer's list matches.
- [x] Responses unchanged: diff adds no response fields; existing tests green.
- [x] Sibling `card_moved` events carry bumped versions and clients apply them: events are built after the writes; `board-events.test.ts` and `board-live.test.tsx` cover it.
- [x] ADR 0004 ordering note updated (gap closed); `docs/api.md` does not mention the risk (grep).
- [x] Common criteria G1, G4, G8, A7, R6: automated checks green.

**Required tests:** rebalance create, column-delete respace, no-rebalance create (versions stay 1), ws events, and the web burst test all exist and assert the specified behaviour; not trivial. The forced respace via direct key writes is a reasonable way to trigger the rebalance.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- `prisma migrate reset --force` was not run (blocked by the environment safety guard in autonomous mode); the test run reports no pending migrations and CI starts from an empty database.
- The e2e run logged vite ws proxy ECONNRESET noise on teardown; no test failed.

### KB-020 · Presence: who is on the board and who is editing a card — Report 1 — 2026-11-13

- **Commit tested:** 1846f99 (in `develop` history; working tree clean before testing)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 152, web 231, api 363) | ✔ |
| E2E | `pnpm test:e2e` (48 passed) | ✔ |
| Authorization | awareness goes through the existing authenticated sockets; `sanitizeAwarenessUpdate` overwrites `userId`, `name`, `color` and ignores updates/removals of other clients' IDs; states per connection are capped | ✔ |
| Database | no migration | n/a |
| Real time | `presence.spec.ts` two browsers: avatar and list, "is editing" on tile, "Also here", moving remote caret, removal when A closes | ✔ |
| Accessibility | `ul` with aria-label list, caret overlay `aria-hidden` with visible name, no live announcements (tested), axe in E2E | ✔ |

**Acceptance criteria:**
- [x] Awareness schema and server overwrite: read `presence.ts` (api) and `realtime.test.ts` "replaces a spoofed userId, name and color".
- [x] Up to 5 avatars plus "+N" and accessible list: `PresenceList.tsx` (`MAX_AVATARS = 5`, aria-label), `presence-flow.test.tsx`, E2E.
- [x] Tile "is editing", dialog "Also here", labelled remote carets: flow test and E2E.
- [x] Carets as relative positions in an `aria-hidden` overlay with mirror element and visible name: `caret.ts`, `RemoteCarets.tsx`, `caret.test.ts` (insert before, delete around).
- [x] Awareness added to the existing clients, no second socket: `awareness-sync.ts` used by `board-socket.ts` and `card-description.ts`; flow test checks one socket.
- [x] Presence removed on clean close at once (API test and E2E); 30 s for lost connections relies on heartbeat and library timeout (not simulated, see observations).
- [x] Common criteria G1, G2, U3, U4, U9, R1, R2: automated checks green.

**Required tests:** unit (view model dedupe, caret positions), API spoofing, E2E two browsers and accessibility all exist and assert the specified behaviour; not trivial.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- `prisma migrate reset --force` was not run (blocked by the environment safety guard in autonomous mode); CI starts from an empty database.
- The 30 s lost-connection removal is not exercised by a test (developer-noted); only the clean close is.
- The e2e run logged vite ws proxy ECONNRESET noise on teardown; no test failed.

### KB-021 · Reconnection, offline edits and connection status — Report 1 — 2026-11-16

- **Commit tested:** 4752b5a (in `develop` history; the only uncommitted change before testing was the tester's own status line in Planning)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 152, web 261, api 364) | ✔ |
| E2E | `pnpm test:e2e` (50 passed) | ✔ |
| API / authorization | no API change; 4401/4403/4400 close codes stop retries (`FATAL_CLOSE_CODES`), 401 on replay goes to the session-expired path | ✔ |
| Database | no migration | n/a |
| Real time | `offline.spec.ts` two browsers with `setOffline`; API integration test of a client reconnecting after an app restart on the same database | ✔ |
| Accessibility | status text visible, polite announcements, no assertive duplicate, pending count as visible text (`pending-changes`) | ✔ |

**Acceptance criteria:**
- [x] Header status Connected / Reconnecting… / Offline, polite announcement, backoff 1 s to 30 s with jitter, `online` retry, 1012 as reconnect: read `connection.ts` (`backoffDelay`, clamped to 30 s), `connection.test.ts`, `board-live.test.tsx`.
- [x] One connection-state module for both clients, one announcement, no third reconnect implementation: `board-socket.ts` and `card-description.ts` use `createManagedSocket`; the description's own offline announcement is removed (flow test checks no assertive message).
- [x] Offline description edits sync on reconnect: `card-description.test.ts` and E2E (`A offline. Shared text B meanwhile.` on both).
- [x] Offline mutations paused, replayed in order (shared scope), create retried safely, deleted target gives the named message, "N changes pending": `messages.test.ts`, `board-live.test.tsx`, E2E ("3 changes pending", exactly one new card).
- [x] Refetch after reconnect and Yjs resync, final state equals server: E2E checks the server state; flow test checks the refetch.
- [x] `beforeunload` warning while unsynced or paused, none when idle: `board-live.test.tsx`.
- [x] Session expired (4401): message "Your session expired; N pending changes were not saved" and redirect to log in: flow test and second E2E test.
- [x] Common criteria G1, G8, U5, U6, R4, R5, R7: automated checks green.

**Required tests:** backoff schedule and replay/conflict mapping (unit), API restart reconnect, two-browser offline E2E, and accessibility checks all exist and assert the specified behaviour; not trivial.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- `prisma migrate reset --force` was not run (blocked by the environment safety guard in autonomous mode; for Decisions for João); no migration in this task, and CI starts from an empty database.
- The e2e run logged vite ws proxy ECONNRESET noise on teardown; no test failed.
- Developer-noted limits: card dialog opened while already offline is read-only until first sync; non-move/delete/create offline edits use generic failure messages.

### KB-022 · Backlog and sprint planning — Report 1 — 2026-11-16

- **Commit tested:** 1e2a12e (in `develop` history; working tree clean before testing apart from the tester's own Planning status change)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 167, web 285, api 399; 404 with the tester's new file) | ✔ |
| E2E | `pnpm test:e2e` (52 passed) | ✔ |
| API / authorization | `sprints.test.ts`: 400 reversed/impossible dates, 401, 403 viewer, 404 non-member identical to a missing id, CSRF, 409 `SPRINT_ALREADY_ACTIVE` (two parallel starts: exactly one 200), 409 `SPRINT_CLOSED`, other project and unknown sprint the same 400, other workspace's sprint never linked, events published after commit | ✔ |
| Database | `prisma migrate status` on the test database: 10 migrations, schema up to date (`add_sprints` applied). `migrate reset --force` not run (blocked in autonomous mode) and creating a scratch database was refused, so no empty-database replay here. Hand-written constraints verified in the catalog and by behaviour with the new `sprints-db.test.ts` | ✔ (see observations) |
| Real time | `sprints.spec.ts` two browsers: B sees the card join and leave the active sprint within 2 s; API test for `sprint_updated` and `card_updated` events | ✔ |
| Accessibility | axe on backlog and board in E2E; labelled `<section>` with `<h2>` per sprint and for the backlog; labelled date fields; labelled add/remove buttons; keyboard add with announcement and focus moved to the heading; `role="alert"` for errors | ✔ |

**Acceptance criteria:**
- [x] Migration: read `20261116200437_add_sprints/migration.sql`; `sprints_dates_check`, `sprints_closed_check`, partial unique index `sprints_one_active_per_project_idx` (`WHERE status = 'active'`) and the `SET NULL` FK on nullable `cards.sprint_id` confirmed in `pg_constraint`/`pg_indexes` by `sprints-db.test.ts`; end equal to start accepted; end before start refused by name; one active per project enforced, many closed allowed.
- [x] Sprint endpoints, start 200 with `committedPoints` and `sprint_started` snapshot, 409 for a second active sprint also in parallel: `sprints.test.ts`.
- [x] `PUT /api/cards/:id/sprint`: closed 409 `SPRINT_CLOSED`, other project 400, `sprint_added`/`sprint_removed` activity, board events: `sprints.test.ts`.
- [x] UI: Backlog page, sections with totals, add/remove, dialog with dates, start confirmation: `sprints-flow.test.tsx`, E2E, read `BacklogView.tsx`.
- [x] Board filter "Active sprint only" default on with an active sprint, banner with name, dates, days left: board flow tests and E2E (board shows only the three cards).
- [x] Common criteria G1-G5, G8, A1-A8, U1-U10, R1, R6: automated checks green; list pagination without gaps or duplicates tested.

**Required tests:** unit (date validation, days remaining on start/middle/last day/after end, totals ignoring unestimated), API (all listed cases), E2E (keyboard add of three cards, start, filter, two browsers, axe) and accessibility checks exist and assert the specified behaviour; not trivial.

**Tests added by the tester:** `apps/api/src/modules/sprints/sprints-db.test.ts` (5 tests: catalog check of both CHECKs and the partial unique index; end equal to start accepted and end before start refused by constraint name; closed/closedAt consistency CHECK, previously untested; many closed vs one active; FK `ON DELETE SET NULL`).

**Failures:** none.

**Observations (not failures):**
- `prisma migrate reset --force` was not run (blocked in autonomous mode) and a scratch database could not be created. For Decisions for João: the empty-database replay relies on CI. The migration SQL was read in full and matches `schema.prisma`; `migrate status` reports up to date.
- Existing database-level tests used a bare `rejects.toThrow()`; the new file asserts constraint names.
- The e2e run logged vite ws proxy ECONNRESET noise on teardown; no test failed.
- A card finished in a closed sprint keeps its `sprintId` and appears in neither the backlog nor a section until KB-023 (developer-noted).

### KB-023 · Close a sprint — Report 1 — 2026-11-17

- **Commit tested:** 941e7a4
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 170, web 290, api 413) | ✔ |
| E2E | `pnpm test:e2e` (53 passed) | ✔ |
| Authorization | `sprints-close.test.ts`: 403 viewer, 404 non-member identical to a missing id, 401, 400 bad id, nothing changed; route uses `board:manage` | ✔ |
| Database | no migration in this task; `migrate status` up to date (10 migrations) | ✔ |
| Real time | board events published after commit (`card_updated` per returned card, then `sprint_updated`), tested in API; read `closeSprint` in `service.ts` | ✔ |
| Accessibility | dialog focus, `role="status"` summary and polite announcement in `sprints-close-flow.test.tsx`; axe on both dialogs in E2E | ✔ |

**Acceptance criteria:**
- [x] `POST /api/sprints/:id/close` returns `{completedCards, completedPoints, returnedCards}`; one transaction under the board lock; non-Done cards get `sprintId = null` with `sprint_removed {reason: "sprint_closed"}`; Done cards keep the sprint; `closed`, `closedAt`, `completedPoints` set; board events: read `service.ts` and `sprints-close.test.ts`.
- [x] 409 `SPRINT_NOT_ACTIVE` for planned and closed sprints; two parallel closes give `[200, 409]`: API test.
- [x] UI: confirmation with preview, summary, backlog and board update, optimistic with rollback: `sprints-close-flow.test.tsx`, E2E.
- [x] Common criteria G1-G5, A1-A5, A7, U1-U10, R6: automated checks green; `docs/api.md` and CHANGELOG updated.

**Required tests:** unit `summarizeClose`, API (200, 409, 403, 404, parallel, injected failure via DB trigger leaves everything untouched), E2E (2 done + 1 unfinished, no board filter, axe on dialogs) and accessibility tests exist, assert the specified behaviour and are not trivial.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- `prisma migrate reset --force` not applicable (no migration) and not run.
- E2E logs vite ws proxy ECONNRESET noise on teardown; no test failed.

### KB-024 · Card activity history — Report 1 — 2026-11-17

- **Commit tested:** b637114 (HEAD 6c65941 only adds the development record; no uncommitted changes besides the status update)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test`, full run after the last test files (shared 170, web 314, api 419) | ✔ |
| E2E | `pnpm test:e2e` (54 passed) | ✔ |
| Authorization | `activity.test.ts`: 401 without session, 404 non-member and unknown id, 404 soft-deleted card; route calls `authorize(... 'workspace:read')` then checks `deletedAt` | ✔ |
| Input validation | `limit=0`, `limit=101`, bad cursor give 400 (strict query schema, cursor decoded and validated) | ✔ |
| Database | no migration; existing `(card_id, created_at)` index used; `created_at` is timestamp(3), so the ISO cursor loses no precision | ✔ |
| Real time | read `useBoardEvents.ts`: `card_created/updated/moved` invalidate `activityKey(card)`; `description_changed` not live by spec | ✔ |
| Accessibility | `<ul>` list, `<time dateTime>`, Load more moves focus to first new item (unit test), axe on dialog in E2E | ✔ |

**Acceptance criteria:**
- [x] Endpoint: newest first, cursor on (createdAt, id), limit <= 100, actor {id, name}: `activity.test.ts` (tied timestamps, no duplicates or gaps) and code read.
- [x] Activity section with readable lines, `<time>` and Load more: `ActivitySection.test.tsx`, `e2e/card-activity.spec.ts`.
- [x] Exhaustive switch with `never` check; test compares cases with `ACTIVITY_TYPES`.
- [x] Live updates via board events; `description_changed` exception respected.
- [x] `description_changed` shows lengths only (renderer unit test, API docs).
- [x] `docs/api.md` states the D11 behaviour in both the column-delete and card-activity sections, and the 404 for soft-deleted cards.
- [x] Common criteria: automated checks green.

**Required tests:** unit renderer for every type and relative time, API pagination/401/404/deleted, E2E three entries in order plus axe, accessibility focus test: all exist and assert the specified behaviour.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- `migrate reset` not applicable (no migration).
- The developer's "test ok" predated the last two test files; the full run now passes.

### KB-023 · Close a sprint — Report 2 — 2026-11-17

- **Commit tested:** 02b0ff0 (HEAD; includes KB-023 code 941e7a4 and KB-024 b637114; no uncommitted changes besides the status update)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 170, web 314, api 419) | ✔ |
| E2E | `pnpm test:e2e` (54 passed, includes the KB-023 close-sprint spec with axe) | ✔ |
| Authorization | `sprints-close.test.ts` still green (403 viewer, 404 non-member, 401, 400); sprint module unchanged since 941e7a4 | ✔ |
| Database | no migration in either task | n.a. |
| Real time | `git diff 941e7a4 HEAD` of `useBoardEvents.ts`: only adds an `activityKey` invalidation for `card_created/updated/moved`; sprint and card cache handling untouched. `packages/shared/src/index.ts`: only adds activity exports | ✔ |
| Accessibility | dialog focus, polite summary and axe on both dialogs still green | ✔ |

**Regression review of KB-024 changes:** no file of `apps/api/src/modules/sprints`, `apps/web/src/features/sprints` or `e2e/sprints.spec.ts` changed after 941e7a4. The extra invalidation for the `card_updated` events that close publishes only refetches mounted activity lists, so it does not alter the board or backlog data.

**Acceptance criteria (re-verified by the automated suites on HEAD and the diff review):**
- [x] `POST /api/sprints/:id/close` response, single transaction, non-Done cards returned with `sprint_removed {reason: "sprint_closed"}`, Done cards kept, `closed`/`closedAt`/`completedPoints`, board events: `sprints-close.test.ts`.
- [x] `409 SPRINT_NOT_ACTIVE`; parallel closes give exactly one 200: API test.
- [x] UI confirmation with preview, summary, backlog and board update: `sprints-close-flow.test.tsx`, E2E.
- [x] Common criteria G1-G5, A1-A5, A7, U1-U10, R6: all checks green.

**Required tests:** unchanged from report 1; all exist, pass and assert the specified behaviour.

**Tests added by the tester:** none.

**Failures:** none.

### KB-025 · Sprint burndown — Report 1 — 2026-11-18

- **Commit tested:** 3128e34 (HEAD; includes KB-025 code 0288fa4; no uncommitted changes besides the status update)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared, web 317, api 424) | ✔ |
| E2E | `pnpm test:e2e` (55 passed, includes `e2e/burndown.spec.ts` with axe on chart and table views) | ✔ |
| Authorization | `getBurndown` calls `authorize(... 'workspace:read')` before reading; API test: 200 owner/member/viewer, 404 non-member identical to unknown id, 401, 400 | ✔ |
| Database | no migration in this task; no schema change | n.a. |
| Real time | burndown query invalidated on board cache updates (page joins the board room); E2E confirms today's remaining drops live after a move to Done | ✔ |
| Accessibility | toggle is a button with `aria-pressed`, keyboard test in `burndown-flow.test.tsx`; table has caption, column and row headers; chart wrapper has `role="img"` plus text label and summary; axe in E2E | ✔ |

**Acceptance criteria:**
- [x] `computeBurndown` pure, UTC days, `unestimatedCount`: code review of `packages/shared/src/burndown.ts` and 15 unit tests.
- [x] `GET /api/sprints/:id/burndown` returns {days, ideal, unestimatedCount}, any role: API tests.
- [x] Reports page with Recharts chart, text summary, "Show as table" toggle with real table: web flow test and E2E.
- [x] Empty states (no active sprint, no estimated cards): web flow test.
- [x] Known limitation (D11 option A) documented in `docs/api.md` burndown section: read.
- [x] Common criteria: all checks green.

**Required tests:** unit fixtures (scope added mid-sprint, move out of Done, deleted card, estimate change on done card, empty sprint), API (200 per role, 404, 401), E2E (move to Done drops remaining, axe) and keyboard toggle test all exist, assert the specified behaviour and pass.

**Tests added by the tester:** none.

**Failures:** none.

### KB-033 · Close real-time sockets on logout, session expiry and resource deletion — Report 1 — 2026-11-18

- **Commit tested:** e639421 (in branch history via 25b2f9b; no uncommitted changes besides the status update)
- **Result:** Passed

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared, web 317, api 437) | ✔ |
| E2E | `pnpm test:e2e` (54 passed, 1 flaky that passed on retry: `members.spec.ts` "last owner cannot step down", REST/invite flow with no real-time code; 8 of 8 passed on a 4x repeat) | ✔ |
| Authorization | Deletes still call `authorize` first; events are published only after the awaited delete, so refused deletes publish nothing; wrong-confirmation test closes nothing | ✔ |
| Database | no migration in this task | n.a. |
| Real time | integration tests with real `ws` clients: logout 4401 with second session open, expiry tick, direct row deletion tick, workspace/project/card deletion 4403, join race 4403 | ✔ |
| Accessibility | n.a. (no UI) | n.a. |

**Acceptance criteria:**
- [x] Logout publishes session-ended after the row is deleted; only that session's sockets close with 4401: code review of `auth/routes.ts` and `realtime/routes.ts`; API test with two sessions.
- [x] Heartbeat revalidation, one query for all distinct session ids (`findEndedSessions`), no overlapping runs; expiry and direct-deletion tests; batching unit test.
- [x] Workspace, project and card deletion publish after commit and close the right rooms with 4403, other rooms untouched (card keeps board room): `roomsClosedBy` unit tests and three API tests. Rooms unload through the normal leave path.
- [x] Refused deletion publishes nothing: wrong-confirmation test; publish follows the awaited delete.
- [x] Join race closed by re-checking membership after join; ADR records it; `beforeJoin` seam test gives 4403.
- [x] Bus event types typed in `apps/api/src/lib/access-events.ts`.
- [x] ADR 0004 section 7 amended (coverage, 30 s worst case, single-instance, remaining project-deleted-before-join gap): read the diff.
- [x] Common criteria G1, G4, G7, G8, R2: all checks green.

**Required tests:** unit (room selection, batching) and the API tests listed in the specification exist, assert the specified behaviour and pass. The "injected failure" rollback has no dedicated test; the 400 path covers it and the code order (publish after awaited delete) is consistent.

**Tests added by the tester:** none.

**Failures:** none.

**Observation (not a failure):** one flaky E2E in `members.spec.ts` on the first full run; not reproducible and unrelated to this change.

### KB-028 · Performance with 500+ cards

**Report 1 — 2026-11-19 — Passed**

- **Commit tested:** `7981063` (in `develop` history; working tree clean apart from the status update)

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared ok, web 320, api 438) | ✔ |
| E2E | `pnpm test:e2e` (56 passed, no flakes) | ✔ |
| Authorization | Board route still calls `authorize` first; the `validateSessionToken` change only adds `relationLoadStrategy: 'join'` (same where, same selected user fields, same expiry and renewal logic); existing auth tests for 401 on an expired session (deleted), no renewal within a day, renewal after a day with cookie re-send all pass | ✔ |
| Database | No migration; `relationJoins` is a generator preview feature only; `prisma generate` runs in build | n.a. |
| Real time | Board event handling covered by the render-counter unit test; the WebSocket upgrade uses the same session lookup and its integration tests pass | ✔ |
| Accessibility | E2E: arrows reach card 300, keyboard move across columns, announcement "position 60 of 120"; unit: End/ArrowUp/Home reach last and first card, `aria-setsize`/`aria-posinset` | ✔ |

**Acceptance criteria:**
- [x] `pnpm db:seed:large` creates 600 cards over 5 columns (API test asserts 5 columns and 600 cards; E2E runs the real command). With `NODE_ENV=production` it prints "Refusing to seed demo data" and exits non-zero: run manually.
- [x] Virtualized columns, at most 150 tiles with 600 cards: `board-virtualized.test.tsx` and `e2e/large-board.spec.ts`.
- [x] Keyboard navigation and drag outside the viewport, full-count announcements: E2E keyboard move of card 300 persists after reload; announcement uses the full count; code review of the reveal function in `BoardView.tsx` and `CardList.tsx`.
- [x] Board request uses at most 5 queries (measured 5 queries, 32 ms, for the whole request including session and authorization); timings in `docs/performance.md`.
- [x] One board event re-renders only the affected tile body: render-counter unit test.
- [x] Common criteria G1, G9 (only `@tanstack/react-virtual`, named by the task), U3, U5: all checks green.

**Required tests:** unit (bounded tiles, render counter), API (query counter on 600 cards, whole request), E2E (seeded board, keyboard move of the 300th card, reload) and accessibility (arrows/Home/End reach the last card) exist, assert the specified behaviour and pass.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):**
- `validateSessionToken` has no direct unit test; its behaviour is covered through route tests in `auth.test.ts`.
- The 5-query budget holds for a fresh session; a request that renews a session older than a day adds one `UPDATE` (at most daily, independent of card count).

### KB-035 · Stabilise the flaky members and move-cards E2E tests

**Report 1 — 2026-11-19 — Passed**

- **Commit tested:** `a42520e` (in `develop` history; working tree clean apart from the status update)

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (web 323, api 438) | ✔ |
| E2E | `pnpm test:e2e` (56 passed) | ✔ |
| Repeat run | `npx playwright test e2e/members.spec.ts e2e/move-cards.spec.ts --repeat-each=20 --retries=0`: 160 passed, 0 failed | ✔ |
| Stress run | same files, `--repeat-each=10 --workers=4 --retries=0`: 80 passed | ✔ |
| Authorization / API / Database | No API or migration change | n.a. |
| Real time | Touched specs use two browser contexts (members); they now wait on server write responses and pass repeatedly | ✔ |
| Accessibility | Role error and assertive announcement both still asserted (region "People" > alert, and `live-assertive`); keyboard move tests unchanged in behaviour | ✔ |

**Acceptance criteria:**
- [x] Members "last owner" locator scoped to region "People" > alert, announcement asserted separately via `live-assertive`: code review plus 20 repeats.
- [x] Move-cards "Space on the card itself": root cause (reload before the move response) written in the development entry; fix waits on `waitForResponse` through `afterWrite`, no fixed sleeps (grep of the diff).
- [x] Revoked-invite test: root cause (optimistic revoke, second context opens link early) documented; waits on the DELETE response.
- [x] Other specs audited; places fixed and listed (`board`, `cards`, `large-board`, `members`); no unscoped `getByText` matching a live region found.
- [x] Application bug (`onDragOver` announcing a move right after pick-up) fixed in `BoardView.tsx` with `isOwnSpot` and a unit test. Regression review: `isOwnSpot` is only consulted before the card has left its own spot (`leftOwnSpot` false); once left, moves back to the original position still announce; cross-column path unchanged apart from setting the flag. Full unit and E2E suites (keyboard move, mouse drag, failed-move rollback, announcements) pass.
- [x] Repeat run with zero failures (160/160 and 80/80); full `pnpm test:e2e` passes.
- [x] G1: all checks green.

**Required tests:** E2E for the three tests repeated 20 times with retries disabled: done; the unit test for `isOwnSpot` exists and covers alone, last, not last, own card and neighbour.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):** `pnpm test:e2e -- <files> --repeat-each` does not forward the arguments (as the developer noted); `npx playwright test` was used.

### KB-037 · Keep unsaved collaborative edits when the final flush fails

**Report 1 — 2026-11-20 — Passed**

- **Commit tested:** `2e6fe52` (in `develop` history; working tree clean apart from the status update)

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared, web 323, api 453) | ✔ |
| E2E | `pnpm test:e2e` (56 passed) | ✔ |
| Targeted run | `vitest run` on `retention*`, `persistence*`, `description*` (49 passed) | ✔ |
| Authorization / API validation | No route, schema or contract change | n.a. |
| Database | No migration; no schema change | n.a. |
| Real time | Integration tests with real `ws` clients over the real PostgreSQL store wrapped to fail on demand: second client joins a retained room and sees the edit, the edit survives an app rebuild, retry after the last client left | ✔ |
| Accessibility | n.a. (no UI) | n.a. |

**Acceptance criteria:**
- [x] Failed final append keeps the room and retries with 1 s, 2 s, 4 s ... cap 30 s, then compacts and drops: code review of `rooms.ts` (`retain`, `scheduleRetry`, `retryStore`, `leave`) and unit tests "retains the room ... third attempt", "caps the retry delay".
- [x] Joining a retained room serves the in-memory doc and calls `resume`; the room unloads again on the last leave: code review of `join`, unit test and the integration test with a second client.
- [x] Projection follows the same rule (`description.ts` `store` rethrows, retry with backoff, deleted card ends the retry): unit tests "retries a projection ..." and "stops retrying ... card was deleted".
- [x] Compaction-only failure does not keep the room (`compactSafely`): unit test.
- [x] Error log per failed attempt with `doc` and `attempt` and no content; one warning after 5 minutes: code review and unit test "logs the retention warning once".
- [x] Shutdown deadline (option, not environment variable): exit 1 with each document named when never recovered, exit 0 with the edit in the database when recovered: two integration tests; `gracefulShutdown` reviewed.
- [x] Timers `unref()`ed (retry, warning, persistence timers), `retainedRooms()` accessor exists and is used by tests. At the deadline unsaved rooms are dropped so no timer survives.
- [x] ADR 0004 section 9 amended (failure semantics, backoff, memory implication, exit code 1) and CHANGELOG entry: read the diff.
- [x] Common criteria G1, G4, G7, G8, R7: all checks green.

**Required tests:** all listed unit and API tests exist in `retention.test.ts` and `retention.integration.test.ts`, assert the specified behaviour (timings with fake timers, real `ws` clients, rebuild on the same database) and are not trivial. E2E and accessibility n/a as specified.

**Tests added by the tester:** none.

**Failures:** none.

**Observations (not failures):** the "no timer keeps the process alive" unit test only inspects timers created after its spy, as the developer noted; the other timers were verified by reading the code.

### KB-038 · Unassign a member's cards when they are demoted to viewer (D10)

**Report 1 — 2026-11-20 — Passed**

- **Commit tested:** `00e7f7e` (in `develop` history; working tree clean apart from the status update). Tester test commit: `0845ec6`.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (web 324, api 459, shared) | ✔ |
| E2E | `pnpm test:e2e` (57 passed) | ✔ |
| Authorization / API validation | 403 for a member, 409 last owner, 404 unknown member, 400 invalid role: all leave assignments and `version` untouched and publish nothing | ✔ |
| Database | No migration or schema change. `prisma migrate reset --force` was blocked by the Prisma AI-safety guard (needs explicit user consent, unavailable in autonomous mode), so it was not run; the test database reports 10 migrations, none pending | n.a. |
| Real time | Board events observed on the in-process bus: one `card_updated` per unassigned card after commit, none on 403/409/404/400 or rollback. Bus-to-socket path is covered by `board-events.test.ts` | ✔ |
| Accessibility | E2E with axe on the Members page with the dialog open; Escape returns focus to the select; polite announcement (code review and unit test) | ✔ |

**Acceptance criteria:**
- [x] Demotion unassigns live cards in the same transaction, boards locked in id order, `version` + 1, `assignee_changed` with the owner as actor: code review of `unassignCards` / `changeMemberRoleTx` and API test "unassigns only live cards" (deleted card untouched).
- [x] One shared helper for removal/leave and demotion; events published after commit only: code review; rollback test with an injected trigger failure shows role, assignments and events unchanged.
- [x] Other role changes and viewer to viewer write nothing: API test.
- [x] Refused changes (409, 403, 404) leave everything untouched; other workspaces untouched: API tests (404 and 400 added by the tester).
- [x] UI confirmation text, Cancel/Escape keep the role and return focus, queries invalidated, polite announcement: code review, web unit tests, E2E.
- [x] `docs/api.md` and `CHANGELOG.md` updated: read the diff.
- [x] Common criteria: all checks green.

**Required tests:** all exist and assert the specified behaviour. Deviation noted: events are checked on the in-process bus rather than a `ws` client (acceptable, the bus-to-socket path has its own test).

**Tests added by the tester:** `fields.test.ts`: 404 for an unknown member and 400 for an invalid role (commit `0845ec6`).

**Failures:** none.

**Observations (not failures):** invalidation uses the `['projects']` and `['cards']` prefixes, broader than the workspace (query keys carry no workspace id).

### KB-030 · Accessibility audit and fixes

**Report 1 — 2026-11-23 — Failed**

- **Commit tested:** `69d4d5c` (in `develop` history; working tree clean apart from the status update). Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 185, web 326, api 460) | ✔ |
| E2E | `pnpm test:e2e` (59 passed, includes `accessibility.spec.ts`) | ✔ |
| Database | No migration or schema change; not applicable | n.a. |
| API / real time | Not touched (web, docs and E2E only) | n.a. |
| Accessibility | Axe sweep (WCAG A/AA tags, serious/critical fail) over all routes, 360 px reflow, keyboard-only critical path; read the audit file | see below |

**Acceptance criteria:**
- [ ] `docs/accessibility-audit.md` with per-screen checklists, keyboard walkthrough, contrast, and an NVDA + Chrome spot check: **NOT MET.** Checklists, walkthrough and contrast are present, but the screen-reader spot check was not performed (audit line 13 and open item O1). The criterion requires it, so it is unmet.
- [x] D9 card pattern covered explicitly in the board section (audit "Card pattern (D9)", SC 2.5.7): read the file; backed by `move-cards.spec.ts`.
- [x] Axe sweep spec visits every route with zero serious/critical violations: spec reviewed and passing.
- [x] A/AA failures fixed (F1 to F3), other items listed with severity (O1 to O3): read the audit. The "Decisions for João" entry in the daily log was not verified as part of this task (daily log is not tester-owned).
- [ ] Common criteria G1, U3-U5, U9, U10: checks green, but the task as a whole is not complete.

**Required tests:** E2E axe sweep and keyboard-only critical path exist and assert the specified behaviour; not trivial.

**Failures:**
1. Criterion 1: the NVDA + Chrome spot check of drag-and-drop and live announcements is absent. Steps: open `docs/accessibility-audit.md`, line 13 says "Not performed". Expected: a recorded spot check result. Actual: only a script for João (O1). Likely file: `docs/accessibility-audit.md`. A criterion cannot be passed on a documented intention; either João performs the session and records it, or the planner revises the criterion (for example, to make the session a João-owned follow-up) and the task is retested.

**Observations (not failures):** SC 2.5.8 target sizes reviewed in CSS only (O2); the `[vite] ws proxy ECONNRESET` log noise is pre-existing.

**Report 2 — 2026-12-15 — Passed**

Retest on the automated criteria only (revised specification, João's Change of 2026-11-26; the NVDA criterion moved to KB-044).

- **Commit tested:** `b8cdf63` (in `develop` history; working tree clean before the status update; HEAD `3cd582c`). Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 215, web 366, api 536) | ✔ |
| E2E | `pnpm test:e2e` (64 passed, includes `accessibility.spec.ts`: axe sweep, 360 px reflow, keyboard-only critical path) | ✔ |
| Database | No migration or schema change (Markdown-only change since report 1); not applicable | n.a. |
| API / real time | Not touched | n.a. |
| Accessibility | Axe sweep and keyboard-only path re-run green; audit file read | ✔ |

**Acceptance criteria:**
- [x] `docs/accessibility-audit.md` with per-screen checklists, keyboard walkthrough and contrast, without the NVDA check: read the file; line 13 states the screen-reader check is not part of the audit (KB-044).
- [x] NVDA script kept (line 143, "handled by KB-044"); open-items table maps O1 to KB-044, O2 to KB-047, O3 to KB-048, O4 to KB-027 (lines 138 to 141); no screen-reader result is claimed (lines 3 and 13).
- [x] D9 card pattern and SC 2.5.7 covered in the board section: unchanged from report 1, re-read.
- [x] Axe sweep of every route with zero serious/critical violations: spec passes in this run.
- [x] A/AA failures fixed (F1 to F3), other items listed with severity (O1 to O4). The "Decisions for João" entry is in the daily log, which is not tester-owned and not verified; the items are planned as KB-044, KB-047, KB-048 and KB-027.
- [x] Common criteria G1, U3-U5, U9, U10: checks green.

**Required tests:** E2E axe sweep and keyboard-only critical path exist, assert the specified behaviour and pass; not trivial.

**Failures:** none.

**Observations (not failures):** none new.

### KB-031 · Deploy preparation for Railway

**Report 1 — 2026-11-23 — Failed**

- **Commit tested:** `7894e44` (in `develop` history; working tree clean apart from the status update). Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 185, web 326, api 490, includes `deploy.test.ts` and the child-process `process-shutdown.integration.test.ts`) | ✔ |
| E2E | `pnpm test:e2e` (60 passed, includes `@smoke`) | ✔ |
| Database | No migration or schema change. `prisma migrate reset --force` was blocked by Prisma's consent guard in this unattended run; not worked around. Migrations are applied by the test setup, which passed. | n.a. |
| Docker | `docker build` denied by the permission system; not worked around | not run |
| Real time / accessibility | Real-time shutdown covered by the process-level test; no UI change | ✔ / n.a. |

**Acceptance criteria:**
- [ ] Multi-stage Dockerfile, non-root, `PORT`, `.dockerignore`, **image size recorded:** Dockerfile and `.dockerignore` read and consistent with the spec (corepack, Node 22, prod deps via `pnpm deploy --prod`, user `node`, `PORT=8080`). The image was never built, so it is unverified, and the size is not recorded (`docs/deployment.md` line 73 says "not recorded yet"). **NOT MET.**
- [x] Exec-form `node` CMD, no shell wrapper: Dockerfile line 50.
- [x] Process-level SIGTERM test: exists, starts `dist/server.js`, real signal, asserts exit 0, 1012 closes, edit stored and projected (via snapshot plus rows, deviation explained and acceptable); passes.
- [x] `railway.json`: Dockerfile builder, `/health/ready`, pre-deploy `prisma migrate deploy`, restart on failure, 1 replica.
- [x] Hardening (helmet and CSP, `trustProxy`, body limit, https-only production origin): `deploy.test.ts` and `config.test.ts` pass.
- [x] `TRUST_PROXY` validated, in `.env.example` and docs; rate-limit buckets tested on and off.
- [x] Dummy hash warmed in `onReady`: test passes.
- [ ] `docs/deployment.md` with a **tested** `pg_dump`/`pg_restore` runbook: variables, setup, backups and rollback are written, but the dump/restore drill was not run, so the runbook is untested. **NOT MET.**
- [x] `docs/deploy/railway-deploy.yml`: present, no secrets. The "Decisions for João" request in the daily log is not present yet (the daily log is not tester-owned; noted, not counted on its own).
- [x] Local verification documented; running it is handed to João (the criterion allows this when agents lack permission). The `@smoke` spec exists and passes against the dev server.
- [ ] Common criteria G1, G6, G7: checks green, but the task is not complete.

**Required tests:** all exist and assert the specified behaviour; not trivial.

**Failures:**
1. Image size not recorded and the image never built or run. Expected: a recorded size and a verified build. Actual: `docs/deployment.md` line 73 placeholder. Likely files: `Dockerfile`, `docs/deployment.md`.
2. The `pg_dump`/`pg_restore` runbook is untested. Expected: a tested runbook. Actual: documented only (`docs/deployment.md` backups section).

Neither has an exception in the criteria (only the local `docker run` step does). Either an environment with Docker and a scratch database runs the build and the drill and records the results, or the planner revises the criteria (for example, moving the size record and the drill to a João-owned follow-up) and the task is retested.

**Observations (not failures):** a body over the limit answers `400 VALIDATION_ERROR` rather than 413 (existing error mapping). `/ws/<anything>` with a plain GET answers 403.

### KB-039 · Card and column tombstones in the live board cache

**Report 1 — 2026-11-24 — Passed**

- **Commit tested:** `8655423` (in `develop` history; working tree clean). Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 185, web 337, api 490) | ✔ |
| E2E | `pnpm test:e2e` (60 passed) | ✔ |
| Database | No migration or schema change (client-only task) | n.a. |
| Real time | Covered by fake-WebSocket integration tests (late events, reconnect refetch); two-browser E2E is n/a per spec | ✔ |
| Accessibility | No announcement for ignored events (asserted); deleted-card dialog state kept (asserted) | ✔ |

**Acceptance criteria:**
- [x] Tombstone sets for cards and columns, filled by `card_deleted` and `column_deleted` events (own echo too) and by own successful DELETE (204); bounded to 1,000 most recent: read `tombstones.ts`, `useBoardEvents.ts`, `board.ts`, `cards.ts`; bound tested in `tombstones.test.ts`.
- [x] Create, update and move events for tombstoned ids are ignored and the same object is returned; version filter and own-echo suppression unchanged: `isTombstoned` in `board-events.ts`, unit and web tests.
- [x] Refetched board data is filtered (`useBoard`, rollbacks in `useBoardMutation` and `useUpdateCard`); the open card dialog keeps "This card was deleted by <name>": `board-live.test.tsx` reconnect-refetch and dialog tests.
- [x] A 404 from card read or mutation tombstones the card and removes its tile; the existing U6 message is announced once (the text was asserted exactly): `cards-flow.test.tsx`.
- [x] Reducers pure, tombstones passed as a parameter (no module state; registry is a WeakMap used only by hooks).
- [x] Common criteria G1, G8, U5, U6, R6: checks green, no new dependencies, no new announcements.

**Required tests:** all exist and assert the specified behaviour (unit: late update, move, create, column update, filtering, bound, unrelated ids; web: late events, stale refetch, 404 move announced once). Not trivial.

**Failures:** none.

**Observations (not failures):**
1. After a 404 move the message still ends with "It is back in To do." although the tile is removed. The criterion says to keep the existing message; the developer already suggested a planner follow-up.
2. Tombstones are per `QueryClient` (session), not per page; equivalent because ids are never reused.

### KB-040 · Enforce the description length limit in the shared document

**Report 1 — 2026-11-24 — Passed**

- **Commit tested:** `5647afd` (in `develop` history; working tree clean before testing). Tester test commit: `test(api): KB-040 trimDescription unit tests` (adds `apps/api/src/modules/realtime/trim.test.ts`).

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 187, web 343, api 494, before the added tests) | ✔ |
| E2E | `pnpm test:e2e` (60 passed) | ✔ |
| Database | No migration or schema change | n.a. |
| Real time | Real `ws` integration tests: concurrent 15,000 + 15,000 converge on 20,000 identical characters; one 50,000 raw update trimmed for all clients and after app rebuild | ✔ |
| Accessibility | Counter is visible text linked by `aria-describedby`, not a live region; one polite announcement per own-text trim (asserted) | ✔ |

**Acceptance criteria:**
- [x] Server trims the excess from the end in one server-origin transaction after a member's update, broadcast by the room `update` listener and persisted like any update: read `trimDescription` and its call after every sync step 2 or update; integration tests for convergence in both documents, `Card.description` and a rebuilt app.
- [x] Deterministic and idempotent, nothing at or below 20,000, viewer updates return earlier (integration test: viewer's 30,000 update discarded), no activity event written (the projection listener only marks dirty): my unit test checks a single server-origin update and no second trim; a surrogate pair is not split.
- [x] Projection cut stays and logs a warning with document name and length only (`description.ts`); the concurrent test asserts no warning.
- [x] Editor counter from 19,000 ("N characters left"), limit text at 20,000, `aria-describedby`, not live; trim announcement text exact: `cards-flow.test.tsx`, `trim.test.ts`, shared counter tests at 18,999, 19,000, 20,000.
- [x] One shared constant `CARD_DESCRIPTION_MAX_LENGTH` used by trim, backstop, `maxLength` and counter.
- [x] ADR 0004 section 12 amended with a new bullet (reason, trade-off, backstop), not rewritten.
- [x] Common criteria G1, G7, G8, R1, R3, R4, R7, U4, U5: checks green, no new dependencies.

**Required tests:** all exist and assert the specified behaviour (unit, API with real `ws` clients, web). E2E n/a per spec. Not trivial. Added gap tests in `trim.test.ts` (exact length, idempotency and origin, surrogate boundary, non-description rooms).

**Failures:** none.

**Observations (not failures):**
1. The own-text announcement is a heuristic (documented in `trim.ts`): an ordinary tail deletion by someone else that leaves 20,000 characters can be announced too.
2. A large update reaches every client in full before the trim update follows (documented).

### KB-041 · Forward arguments through `pnpm test:e2e`

**Report 1 — 2026-11-25 — Passed**

- **Commit tested:** `140c29a` (in `develop` history; working tree clean before testing, apart from the status change in Planning). PostgreSQL was available in this run (migrations applied by the api tests), so database-dependent checks were really executed. No tester test commit.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (web 343, api 497, root `scripts` 4) | ✔ |
| E2E | `pnpm test:e2e` with no arguments (61 passed) | ✔ |
| Database | No migration or schema change | n.a. |
| Real time | Not touched | n.a. |
| Accessibility | Not touched (script change) | n.a. |

**Acceptance criteria:**
- [x] Root cause written in the development entry: pnpm 10 passes a literal `--` to the script, Playwright treats what follows as filters. Confirmed: running the script showed `node scripts/e2e.mjs -- e2e/members.spec.ts ...`, so `argv` does begin with `--`.
- [x] Both forms forward arguments: `pnpm test:e2e -- e2e/members.spec.ts --list` and `pnpm test:e2e e2e/members.spec.ts --list` each gave `Total: 3 tests in 1 file`; with `--list --repeat-each=2` gave `Total: 6 tests in 1 file`. Real run `pnpm test:e2e -- e2e/members.spec.ts --repeat-each=2 --retries=0`: 6 passed, only that file. A nonexistent file filter with `--retries=0` fails with "No tests found" and exit code 1 (exit code is propagated).
- [x] No arguments behaves as before: full suite, same config and web servers, 61 passed.
- [x] Fix is in root `package.json` scripts plus a small script under `scripts/` with no new dependency; `playwright.config.ts` not changed (`git show --stat`).
- [x] Docs: grep of README and `docs/` (outside the workflow records) finds no `npx playwright` workaround or `-- <args>` form.
- [x] Common criteria G1, G9: checks green, no new dependencies.

**Required tests:** unit test `scripts/e2e-args.test.ts` exists and covers no arguments, no leading `--`, leading `--`, and only the first `--` dropped (4 passed); not trivial. E2E commands repeated and the full run passes.

**Failures:** none.

**Observations (not failures):**
1. Only a leading `--` is dropped; a `--` typed later is passed to Playwright unchanged (intended, tested).

### KB-029 · End-to-end collaboration suite (two browsers)

**Report 1 — 2026-11-26 — Failed**

- **Commit tested:** `da6fb1f` (in `develop` history; no uncommitted changes apart from the status change in Planning). PostgreSQL was available, so database-dependent checks really ran. No tester test commit.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 187, web 343, api 497, root 4) | ✔ |
| E2E full | `pnpm test:e2e` (61 passed, 1.6 min) | ✔ |
| E2E flakiness | `pnpm test:e2e -- e2e/journeys --repeat-each=10 --retries=0`, first run | ✘ 1 failed, 9 passed (1.2 min) |
| E2E flakiness (reruns) | same command: 10 passed; `--repeat-each=30`: 30 passed; `--repeat-each=20 --workers=2`: 20 passed | ✔ |
| Database | No migration or schema change | n.a. |
| Real time | Covered by the journey (see criteria) | see below |
| Accessibility | Card move with the keyboard (Space, ArrowRight, Space) present in the journey, lines 115-120 | ✔ |

**Acceptance criteria:**
- [x] Journey in `e2e/journeys/collaboration.spec.ts` with two browser contexts: sign-up, workspace, project, invite, B joins through the link, keyboard move while B edits, concurrent description edit, B offline then reconnect, sprint start and close, demotion through the KB-038 dialog with read-only UI (`aria-readonly`) and API 403, assignee cleared in both browsers. Verified by reading the spec and by green runs.
- [x] No fixed sleeps: grep for `waitForTimeout`, `setTimeout`, `sleep` finds nothing. One journey takes about 7-15 s, far below 5 minutes.
- [ ] `pnpm test:e2e -- --repeat-each=10` with zero failures: NOT met. The first 10-repeat run (with `--retries=0`, right after the full suite) had 1 failure of 10; three further runs (10, 30, 20 repeats) were green. About 1 failure in 90 runs overall, so the journey is still flaky. I did not capture the failure message (output was truncated by the filter); the failing test is the single journey, `collaboration.spec.ts:36`.
- [x] Common criteria G1, R4, R5, R6: checks green; convergence asserted by the journey.

**Required tests:** E2E journey exists, tests the requested behaviour and is not trivial. Unit and API n/a. Accessibility: keyboard move present.

**Failures:**
1. Flakiness: `pnpm test:e2e -- e2e/journeys --repeat-each=10 --retries=0` produced 1 failed / 9 passed on the first run. Steps: run the full `pnpm test:e2e`, then immediately the command above. Expected: 10 passed. Actual: 1 failed (`collaboration.spec.ts:36`, cause not captured). Likely file: `e2e/journeys/collaboration.spec.ts` (timing around the sprint dialog, offline reconnect or demotion steps; the developer already found one similar race). Suggest the developer reruns with `--repeat-each=30 --retries=0 --reporter=line` and keeps traces on failure.

**Observations (not failures):**
1. The 02-development entry, iteration 2, still contains a stale "Blocker" line (no PostgreSQL) that is no longer true.
2. The sprint dialog holds focus while closing (developer's note); possible small UI issue.

**Report 2 — 2026-11-26 — Passed**

- **Commit tested:** `27a1fb0` (in `develop` history; the only uncommitted change was the status change in Planning). PostgreSQL available. No tester test commit.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 187, web 345, api 497, root 4) | ✔ |
| E2E full | `pnpm test:e2e` (61 passed, 1.6 min) | ✔ |
| E2E flakiness | `pnpm test:e2e -- e2e/journeys --repeat-each=50 --retries=0 --workers=4` | ✔ 50 passed (6.0 min) |
| E2E flakiness (spec command) | `pnpm test:e2e -- e2e/journeys --repeat-each=10 --retries=0` | ✔ 10 passed (1.3 min) |
| Database | No migration or schema change | n.a. |
| Real time | Journey asserts convergence (move vs edit, shared description, offline reconnect); the fix guards stale refetches | ✔ |
| Accessibility | Keyboard card move in the journey | ✔ |

**Acceptance criteria:**
- [x] Journey with two browsers covering all listed steps (unchanged since report 1, verified by reading and green runs); the fix `mergeFetchedBoard` is a genuine application fix for the race (a stale refetch undoing a newer `card_moved`), with two unit tests that test it non-trivially.
- [x] No fixed sleeps (grep finds none); one journey about 8-15 s, far below 5 minutes.
- [x] `--repeat-each=10` zero failures: 10/10, plus 50/50 under 4 workers with `--retries=0`. Together with the developer's 110 passes, report 1's flake is resolved (statistical evidence).
- [x] Common criteria G1, R4, R5, R6.

**Required tests:** E2E journey present and non-trivial; keyboard move present; unit and API n/a.

**Failures:** none.

**Observations (not failures):** the sprint dialog holding focus while closing is still unchanged (out of scope).

## KB-043 · Re-check that the room's resource still exists after a WebSocket join

**Report 1 — 2026-11-26 — Passed**

- **Commit tested:** `f7ca027` (in `develop` history; the only uncommitted change was the status change in Planning). PostgreSQL available. No tester test commit.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (api 501, root 4, all green) | ✔ |
| E2E | `pnpm test:e2e` (61 passed, 1.7 min) | ✔ |
| Database | No migration or schema change | n.a. |
| Real time | `beforeJoin` seam tests with real `ws` clients; code review of `routes.ts` and `rooms.join` | ✔ |
| Accessibility | No UI change | n.a. |

**Acceptance criteria:**
- [x] Re-check after registration: `check()` calls `authorize(..., 'workspace:read')` before the join and again after `rooms.join`; 404/403 give `4403`; the role is refreshed from the result. Verified in the diff.
- [x] Closed socket leaves through the normal path; the project-deleted test waits for `rooms.size === 0`, the card test for the card room to be unloaded. Pending messages are queued until the re-check passes (`open` is set only afterwards).
- [x] Unchanged joins behave as before (test "nothing changed" stays open and syncs); one extra policy call per join, none per message (replaces the membership query). The KB-033 membership-removed race test passes.
- [x] Workspace deletion covered by a test (closes with `4403`).
- [x] ADR 0004 section 7 amended, not rewritten (join race bullet, new "Resource re-check" bullet, "Still limited" bullet).
- [x] Common criteria G1, G7, G8, R2 (404 and 403 both give `4403`).

**Required tests:** all four listed API cases present (project deleted: board and card sockets; card soft-deleted: only its socket closes, board socket stays open; workspace deleted; nothing changed) and non-trivial. E2E, unit and accessibility n/a.

**Failures:** none.

**Observations (not failures):**
1. `rooms.join` sends sync step 1 and the current awareness states before the re-check, so a socket that is about to be closed can receive them. This is the pre-existing KB-033 order and the criterion only requires no data after the close; no test asserts that nothing was received after the close.
2. The Playwright web server log shows a stack trace during the run, but all 61 tests pass.

## KB-014 · Labels

**Report 1 — 2026-11-27 — Passed**

- **Commit tested:** `b214fc6` (with record commit `9b84693`; both in `develop` history; the only uncommitted change was the status change in Planning). PostgreSQL available. No tester test commit.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 210, web 364, api 520, root 4, all green) | ✔ |
| E2E | `pnpm test:e2e` (63 passed, 2.1 min) | ✔ |
| Database | `prisma migrate status` on the test database: 11 migrations, up to date; migration SQL reviewed (composite PK, cascades, unique index on `lower(name)`, CHECKs); constraints exercised by the API tests | ✔ (see observation 1) |
| Real time | E2E two contexts (`e2e/labels.spec.ts`): B sees create, assign, remove and delete without reload | ✔ |
| Accessibility | E2E axe on settings, picker and viewer dialog; Space toggling and announcements covered by web tests | ✔ |

**Acceptance criteria:**
- [x] Migration: `Label` and `CardLabel` with the constraints required; verified in the SQL.
- [x] Endpoints: all five routes present in `labels/routes.ts` with Zod schemas; create 201/400/409/403/404, cross-project 400, limit 10 and idempotent set covered by the 19 API tests.
- [x] Activity `labels_changed` and board events `label_*`/`card_updated`, published after commit; activity renderer handles the new type.
- [x] UI: chips on tiles, picker in the card dialog, management in project settings (web tests plus E2E).
- [x] Common criteria G1 to G5, A1 to A7, U1 to U10, R1, R6: build, lint, tests, authorization through the policy, error format, optimistic updates with rollback, events verified.

**Required tests:** unit (palette), API, E2E (two contexts, 2 s) and accessibility (Space, announcements) all present and non-trivial.

**Failures:** none.

**Observations (not failures):**
1. `prisma migrate reset --force` was not run: Prisma's AI-safety guard demands explicit user consent for it and none was given in this session, so I did not bypass it. The test database was built from the migrations and reports up to date, and all tests pass on it. João can run the reset if he wants it confirmed.
2. `PATCH`/`DELETE` live at `/api/labels/:id` (the spec's `/api/projects/:pid/labels…` is ambiguous); consistent with the other resources.
3. The settings page does not use the board socket, so changes by others show after refetch (stated by the developer).
4. No manual contrast check of the 8 tints (axe is clean).

## KB-026 · Velocity of recent sprints

**Report 1 — 2026-11-27 — Passed**

- **Commit tested:** `947e9b7` (with record commit `3bba776`; both in `develop` history; the only uncommitted change was the status change in Planning). PostgreSQL available. No tester test commit.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 215, web 366, api 523, root 4, all green) | ✔ |
| E2E | `pnpm test:e2e` (64 passed, 2.1 min) | ✔ |
| Database | No migration in this task; reads stored `committedPoints`/`completedPoints` | ✔ (n/a) |
| Real time | Not touched (page refetches on mount, stated by the developer) | n/a |
| Accessibility | E2E axe (serious/critical) in empty and filled states; keyboard toggle by Enter; web flow test for table toggle | ✔ |

**Acceptance criteria:**
- [x] `GET /api/projects/:pid/velocity`: `sprints/velocity.ts` takes the last 6 closed sprints by `closedAt` desc, returns them oldest first with name, committed, completed and the average (API test with 8 closed sprints).
- [x] Reports page: bar chart, text summary, table alternative with keyboard toggle, empty state "Close a sprint to see velocity" (web flow test and E2E).
- [x] Common criteria: build, lint, tests, policy authorization (`workspace:read`), error format, axe clean.

**Required tests:** unit average for 0, 1 and 6 sprints; API order, limit, 404 non-member, 401; E2E closing a sprint then table shows 8 and 5, plus axe; keyboard toggle. All present and non-trivial.

**Failures:** none.

**Observations (not failures):**
1. `prisma migrate reset --force` was not run (Prisma AI-safety guard needs explicit user consent); no migration in this task.
2. The response also carries a sprint `id` (extra to the spec); harmless.
3. Velocity is not live; it updates on the next visit.

## KB-042 · Direct unit tests for `validateSessionToken`

**Report 1 — 2026-11-30 — Passed**

- **Commit tested:** `c4c2132` (with record commit `6db75df`; both in `develop` history; the only uncommitted change was the status change in Planning). PostgreSQL available. No tester test commit.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 215, web 366, api 536, root 4, all green) | ✔ |
| E2E | `pnpm test:e2e` (64 passed, 2.2 min) | ✔ |
| Database | No migration; the tests run against the real test PostgreSQL | ✔ (n/a) |
| Real time | Not touched | n/a |
| Accessibility | Not touched (tests only) | n/a |

**Acceptance criteria:**
- [x] `apps/api/src/modules/auth/session.test.ts` calls `validateSessionToken` directly with `now` injected, on the real PostgreSQL; `resetDatabase` runs in `beforeEach` (read the file).
- [x] Cases: unknown token (null, one SELECT, other row untouched); not due for renewal (`renewed: false`, `expiresAt` and `lastUsedAt` unchanged in the DB); renewal at and 1 ms past the threshold (`renewed: true`, `expiresAt = sessionExpiry(now)`, `lastUsedAt = now` in the DB); 1 ms before `expiresAt` accepted; exactly at `expiresAt` and long expired return null, row deleted, other session of the same user kept; user keys exactly `id`, `email`, `name`, `createdAt`. Compared with `session.ts` and `isExpired` semantics; assertions are real.
- [x] Query budget: Prisma query events count 1 statement without renewal, 2 (SELECT then UPDATE) with renewal.
- [x] `getSessionFromCookieHeader`: no or empty header, header without the session cookie (no query), valid cookie among others.
- [x] No production code changed (commit touches only the test file).
- [x] Common criteria G1, G8: all checks green; no secrets (fake hash string).

**Required tests:** unit cases all present and non-trivial; API, E2E, accessibility n/a per the task.

**Failures:** none.

**Observations (not failures):**
1. `prisma migrate reset --force` was not run (Prisma AI-safety guard needs explicit user consent); no migration in this task.
2. The test file creates its own Prisma client; it is disconnected in `afterAll`.

## KB-031 · Deploy preparation for Render

**Report 2 — 2026-12-15 — Passed** (retest on the revised Render specification; report 1 above is for the Railway version)

- **Commit tested:** `e5e7b40` (with record commit `ee3563f`; both in `develop` history; the only uncommitted change was the status update in Planning). PostgreSQL available. Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 215, web 366, api 544, root 10, all green; includes `migrate.test.ts`, `render-blueprint.test.ts`, the start-entry cases of `process-shutdown.integration.test.ts`) | ✔ |
| E2E | `pnpm test:e2e` (64 passed, 2.3 min, includes `@smoke`) | ✔ |
| Database | No schema change. The start-entry test applies all 11 migrations to an empty scratch database (`kanban_start_entry_test`) before `/health/ready` answers 200. `prisma migrate reset --force` was not run (Prisma's consent guard in unattended runs); not worked around. | ✔ |
| Docker | Out of scope (KB-045); not run | n/a |
| Real time | Process-level SIGTERM test on the built `dist/start.js` passes (exit 0, close `1012`, edit in the document tables and `Card.description`) | ✔ |
| Accessibility | No UI change | n/a |

**Acceptance criteria:**
- [x] Dockerfile and `.dockerignore`: read. Multi-stage on `node:22-slim`, corepack pnpm from `packageManager`, `pnpm deploy --prod --legacy`, user `node`, `PORT` default 8080 (Render injects its own), api serves web build on the same origin. Static files, SPA fallback and A1 404 for `/api` are covered by `deploy.test.ts` and were seen live (see the no-Docker run). Image build and size: KB-045.
- [x] Migrations at start, `node` keeps the signal: `apps/api/src/start.ts` runs `prisma migrate deploy` through `lib/migrate.ts` as a child, imports `server.js` in the same process only on exit 0, exits 1 otherwise. `CMD ["node", "dist/start.js"]` is exec form. `migrate.test.ts` covers exit 0, non-zero, missing command, SIGTERM during the migration (child stopped, `terminated`) and listener cleanup. Observed live: against an up-to-date database Prisma printed "No pending migrations to apply" and the server started.
- [x] Process-level test: real SIGTERM through the start entry (exit 0, `1012`, edit stored and projected), pending migration applied before `/health/ready` 200 (scratch database), unreachable database exits non-zero without listening, invalid configuration exits 1. All non-trivial and passing. (The SIGTERM-during-migration case is covered at unit level with an injected signal source, not by a real signal; the criterion only requires the three process-level cases listed.)
- [x] `render.yaml`: service `kanban` (docker, `./Dockerfile`, free, `develop`, `numInstances: 1`, `/health/ready`, `autoDeployTrigger: checksPass`), database `kanban-db` (free, PostgreSQL 17), `DATABASE_URL` from `kanban-db` `connectionString`, `SESSION_SECRET` `generateValue`, `WEB_ORIGIN` `sync: false`, `TRUST_PROXY` `'1'`, no secrets. `railway.json` deleted. `docs/deployment.md` explains linking the Blueprint to existing services. The field names match Render's Blueprint reference as far as I know it; there was no network access to confirm (same limit as the developer), so the first apply by João is the real validation.
- [x] No deploy workflow: no `docs/deploy/` directory, nothing in `.github/` touched.
- [x] Hardening: helmet and CSP (seen live: same-origin plus `ws://` origin, `object-src 'none'`, `frame-ancestors 'none'`; no HSTS over an http origin), 1 MiB body limit, https-only production `WEB_ORIGIN`, `Secure` cookies; tests in `deploy.test.ts` and `config.test.ts` pass.
- [x] `TRUST_PROXY`: validated hop count, default off, in `.env.example` and `docs/deployment.md` with the Render recommendation (`1`), the reason and how João confirms it in KB-045; rate-limit buckets on, spoofed header, off and 0 tested.
- [x] Dummy argon2 hash warmed in `onReady`: test passes.
- [x] `docs/deployment.md`: variables table, Blueprint and manual setup, migrations (automatic and by hand), free-plan limits (sleep, cold start, database expiry, no managed backups, one instance), operator password reset against the external URL, rollback; "Verify the image locally" and the backup drill kept for KB-045.
- [x] ADR 0005 updated: Render free plan with the service names, Railway under "Alternatives considered" with the reason, Consequences for free-plan limits, start-up migrations and auto-deploy after CI, reference to D4 revised.
- [~] No Railway leftovers: `grep -rilI railway` (excluding `node_modules`, `.git`, build output) finds `CHANGELOG.md`, `docs/workflow/*` and ADR 0005 line 30 (inside "Alternatives considered"), all allowed, plus **`.claude/settings.json` line 34 `"Bash(railway *)"`**. Read strictly, the criterion lists no exception for that file, so it is not literally met. It is João's file (agents cannot change it) and the task owner instructed that it be treated as a known exception when the rest is clean. Accepted on that basis, **flagged for João**: remove the line (or accept the exception) so the grep is clean. Everything else is clean (`README.md`, `.env.example`, `config.ts`, ADR 0002 and the Dockerfile no longer name Railway). Minor wording left over: the Dockerfile comment on line 29 still says "pre-deploy `prisma migrate deploy`" (cosmetic).
- [x] Verification without Docker, repeated by me: `pnpm --filter @kanban/api deploy --prod --legacy <dir>`, `src` removed, then `node dist/start.js` with `NODE_ENV=production`, `WEB_DIST_DIR`, `WEB_ORIGIN=http://127.0.0.1:8099`, `PORT=8099`, `TRUST_PROXY=1` and the test database. Result: "11 migrations found... No pending migrations to apply", `/health/ready` 200, `/workspaces/x` 200 `text/html`, `/api/nope` and `/assets/missing.js` A1 404 JSON, `/health` 200, CSP present, `BASE_URL=http://127.0.0.1:8099 pnpm test:e2e --grep @smoke` 1 passed, SIGTERM logged "shutting down" and exit code 0. The temporary folder was deleted afterwards.
- [x] Common criteria G1, G6, G7, G9: all checks green; `.env.example` and `docs/deployment.md` document the variables; the only new dependency is `yaml` 2.9.1 (dev, ISC, for the Blueprint test), justified in the development entry.

**Required tests:** unit (config https and `TRUST_PROXY`, dummy hash, Blueprint parse), API (static, SPA fallback, A1 404, headers, rate-limit buckets on and off), process-level (start entry cases), E2E `@smoke` runnable against `BASE_URL`: all present, assert the requested behaviour, not trivial. Accessibility n/a.

**Failures:** none.

**Observations (not failures):**
1. `.claude/settings.json` `Bash(railway *)`: see the criterion above; needs João.
2. Render-specific facts cannot be checked offline: the Blueprint field names (notably `autoDeployTrigger: checksPass`), the free-plan sleep time (about 15 minutes), the database expiry (30 days) and `TRUST_PROXY=1` for Render's proxy. They are marked "check the current plan page" in `docs/deployment.md`, and KB-045 and the first Blueprint apply will confirm them.
3. A real SIGTERM while `prisma migrate deploy` runs is tested only with an injected signal source; the behaviour is simple (child killed, exit 1) and the process-level cases required by the specification all pass.

**Report 3 — 2026-12-29 — Passed** (retest requested by the finisher: production code under `apps/web/src` changed after `e5e7b40`, and the Railway entry left `.claude/settings.json`)

- **Commit tested:** `HEAD` (`f8a6b62`) of `develop`, which contains `e5e7b40` and record commit `ee3563f`. No file of KB-031 changed since `e5e7b40`: `git diff e5e7b40 HEAD --stat -- Dockerfile render.yaml .env.example docs/deployment.md apps/api packages/shared` is empty. The only uncommitted change was the Planning status update (including the planner's earlier edits of the same day). PostgreSQL available. Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 215, web 379, api 544, root 18, all green; includes `migrate.test.ts`, `render-blueprint.test.ts`, `deploy.test.ts`, the start-entry cases of `process-shutdown.integration.test.ts`) | ✔ |
| E2E | `pnpm test:e2e` (69 passed, 2.8 min, includes `@smoke`; Vite `ECONNRESET` proxy messages in the log are socket closes during reconnect tests, no failures) | ✔ |
| Database | No schema change since report 2. `prisma migrate reset --force` not run (Prisma's consent guard in unattended runs, as in report 2; not worked around); the start-entry test applies all migrations to an empty scratch database. | ✔ |
| Docker | Out of scope (KB-045); not run | n/a |
| Accessibility | No UI change in this task | n/a |

**Acceptance criteria:** all criteria were verified in report 2 against `e5e7b40`; none of the files they cover changed, and the same tests were re-run green. Re-checked now:
- [x] Dockerfile, `.dockerignore`, migrations at start with `node` keeping the signal, process-level tests, `render.yaml`, no deploy workflow, hardening, `TRUST_PROXY`, dummy hash, `docs/deployment.md`, ADR 0005: unchanged files, covered by the green `pnpm test` (start entry, Blueprint, static serving, SPA fallback, A1 404, headers, rate-limit buckets).
- [x] **No Railway leftovers (previously partial):** `grep -rilI railway .` (excluding `node_modules`, `.git`, build output, Playwright output; dot-directories included) finds only `CHANGELOG.md` (line 15, history of the first release), `docs/adr/0005-deployment-topology.md` (line 30, inside "Alternatives considered"), and `docs/workflow/*` (planning, development, testing, approvals, daily log). All are allowed exceptions of the criterion. `.claude/settings.json` has no match any more (`grep -c railway` gives 0), `.github/` has none. Criterion fully met.
- [x] Verification without Docker: the production layout and `@smoke` run from report 2 were not repeated by hand, because the API, Dockerfile and static serving are byte-identical; the web build changed, and `pnpm build` plus the `@smoke` spec inside the green `pnpm test:e2e` and `deploy.test.ts` (serves the built web layout) cover it.
- [x] Common criteria G1, G6, G7, G9: all checks green; documentation unchanged and consistent.

**Required tests:** all present, assert the requested behaviour and are not trivial (see report 2). Accessibility n/a.

**Failures:** none.

**Observations (not failures):**
1. The Dockerfile comment on line 29 still says "pre-deploy `prisma migrate deploy`" (cosmetic, noted in report 2).
2. Render-specific facts (Blueprint field names, free-plan sleep and database expiry, `TRUST_PROXY=1`) remain unverifiable offline; KB-045 and João's Blueprint apply confirm them.
3. João's live Docker Command override (Planning, 2026-12-16) is not a defect of this task; it is tracked there.

## KB-046 · Say that the card no longer exists after a 404 on a move

**Report 1 — 2026-12-16 — Failed**

- **Commit tested:** `e2a5d4b` (with record commit `466cbc9`; both in `develop` history; the only uncommitted change was the status update in Planning). PostgreSQL available. Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (web 367, api 544, root 10, all green) | ✔ |
| E2E | `pnpm test:e2e` (64 passed, 1 failed after its retry: `e2e/move-deleted-card.spec.ts`) | ✘ |
| Database | No schema change | n/a |

**Acceptance criteria:**
- [~] 404 with tombstoned card announces `Could not move Card KB-n 'Title': it no longer exists.`, no "It is back in", focus not on body: read in `BoardView.tsx` (`sendMove`, lines ~700-715) and covered by the updated unit test in `cards-flow.test.tsx` (passes). The new E2E that proves it in a real browser failed in the full suite (see Failures).
- [~] Every path (pointer, keyboard, dialog, offline replay) goes through `sendMove`, so the rule is shared; only the dialog path has a unit test and the offline replay path is only covered by the failing E2E. Not verified end to end.
- [x] Non-404 failures keep the old message and rollback: unit test with a 500 passes.
- [~] Said once: unit test asserts it; the E2E assertion that would confirm it in a browser did not pass in the suite.
- [~] Common criteria G1, U5, U6: G1 not met (E2E is not green).

**Required tests:** unit present and passing; E2E present but not reliable (see below); accessibility check is the same E2E.

**Failures:**
1. **E2E `e2e/move-deleted-card.spec.ts:10` fails in the full `pnpm test:e2e` run, including its retry.** Steps: run `pnpm test:e2e`. Expected: after B goes back online, B's `live-assertive` region reads `Could not move Card GN-2 'Doomed': it no longer exists.` Actual: the region stays empty for the full 20 s (`Received: ""`, line 60). Run alone (`pnpm test:e2e e2e/move-deleted-card.spec.ts --retries=0`) it passes in 7 s, so the result depends on timing or load: a flaky test or a real race in the offline replay path (the developer's note already flagged the replay timing as the risky part). Likely files: `/home/runner/work/Kanban/Kanban/e2e/move-deleted-card.spec.ts` (the offline/online sequence), `/home/runner/work/Kanban/Kanban/apps/web/src/features/board/BoardView.tsx` (`sendMove` `onError`; the announcement may be lost if the mutation is dropped, or replayed after the tile and tombstone state changed, when the connection returns). The task allows a Playwright route answering with the real A1 404 body if the offline path cannot be made deterministic; that has not been done.

**Observations (not failures):**
1. The development entry says the keyboard-drop path has no separate unit test; it shares `sendMove` with the dialog path.
2. The first full-suite run also stated the developer could not run E2E; the E2E is therefore verified for the first time here and is not stable.

**Report 2 — 2026-12-16 — Passed**

- **Commit tested:** `85a5b71` (with record commit `22721e3`; both in `develop` history, working tree clean before testing). PostgreSQL available. Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 215, web 367, api 544, root 10, all green) | ✔ |
| E2E | `pnpm test:e2e` (65 passed, no failures); `move-deleted-card.spec.ts --repeat-each=5 --retries=0` passed 5 of 5 | ✔ |
| Database | No schema change | n/a |

**Acceptance criteria:**
- [x] 404 with a tombstoned card announces `Could not move Card KB-n 'Title': it no longer exists.`, no "It is back in", focus on a neighbouring tile or the column heading: read in `BoardView.tsx` `sendMove` `onError` (tombstone check, assertive announce, dialog close, `focusAfterRender`); unit test in `cards-flow.test.tsx` and the E2E assert it.
- [x] Every path shares `sendMove` (pointer, keyboard, dialog, offline replay): dialog covered by unit test, keyboard plus offline replay by the E2E (two contexts, B offline, A deletes, B moves by keyboard, B back online).
- [x] Non-404 failures keep the old message and rollback: unit test with a 500 passes; the new branch only handles 404 plus tombstone.
- [x] Said once: the unit test asserts it and the E2E uses an exact-text match (`toHaveText`) on the assertive region.
- [x] Common criteria G1 (all checks green), U5, U6 (rollback kept for other errors).

**Required tests:** unit present and meaningful; E2E present, waits for each dnd-kit announcement, stable in the full suite and 5 of 5 repeated; keyboard accessibility covered by the same E2E. API n/a.

**Failures:** none. Failure 1 of report 1 is fixed (the spec had sent keys before dnd-kit registered the pick-up).

**Observations (not failures):**
1. The keyboard-drop 404 path has no separate unit test; it is covered by the E2E.

## KB-047 · Automated target-size check (WCAG 2.2 SC 2.5.8)

**Report 1 — 2026-12-16 — Passed**

- **Commit tested:** `133108c` (with record commit `4d7f871`; both in `develop` history, working tree clean before testing). PostgreSQL available. Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 215, web 367, api 544, root 18, all green) | ✔ |
| E2E | `pnpm test:e2e` (66 passed, no failures) | ✔ |
| Database | No schema change | n/a |

**Acceptance criteria:**
- [x] The spec measures with `boundingBox()` every visible interactive element (links, buttons, inputs, selects, textareas, roles button/link/menuitem/tab/option) on log-in, workspace list, members, board, open card dialog, backlog and reports, at the default viewport and 360 px: read in `e2e/target-size.spec.ts`; the board step asserts tile link, move handle and add-card are visible, and the generic sweep covers the column menu trigger and "Add column" button.
- [x] Minimum 24 by 24, spacing exception or inline link: `isBigEnough` and `meetsSpacingException` in `e2e/target-size-rules.ts`; exceptions are coded with reasons, no blanket skip; disabled controls are excluded as inactive.
- [x] Failures fixed with CSS only: `button, select { min-width/min-height: 1.5rem }` in `apps/web/src/styles.css`; listed in the development entry.
- [x] Audit file: board row "Target size (SC 2.5.8)" and row O2 updated with the result and KB-047, O2 marked closed.
- [x] Common criteria G1 (all checks green), U8 (CSS only, no new components), U9, U10.

**Required tests:** unit helper tests present (7 cases: overlapping, touching, separate, large neighbour), meaningful, run by root `pnpm test`; E2E spec is part of `pnpm test:e2e` and existing specs still pass (66 passed).

**Failures:** none.

**Observations (not failures):**
1. The spec does not assert that the column menu trigger and "Add column" are present (only the generic sweep covers them), and it does not open the column menu, so menu items are covered only by the global CSS minimum. Worth tightening when the spec is re-run after KB-027.

## KB-048 · Jump between columns with the keyboard

**Report 1 — 2026-12-17 — Passed**

- **Commits tested:** `e43d268` (with record commit `6eb405c`; both in `develop` history, working tree clean before testing). PostgreSQL available. Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 215, web 374, api 544, root 18, all green) | ✔ |
| E2E | `pnpm test:e2e` (67 passed, no failures) | ✔ |
| Database | No schema change | n/a |

**Acceptance criteria:**
- [x] "Jump to column" `nav` with accessible name, one link per column named "Name, N cards", first in the board section, off-screen until a link has focus (`.jump-nav:focus-within`); activation focuses the first tile or the heading (`tabIndex=-1`) and calls `scrollIntoView` on the column: read in `BoardView.tsx`, component test, and E2E (last link then Enter focuses the first tile of the last column).
- [x] ArrowLeft/ArrowRight on a tile go to the same index in the neighbouring column, clamped, heading when empty, nothing at the edges, with the `heldRef` guard while a card is held: read in `CardList.tsx` and `column-jump.ts`; the E2E on the 600-card board goes from the 60th tile (BIG-300) to BIG-420 and back; the picked-up step shows ArrowRight moves the card ("moved to Review, position N of 121") and Escape cancels.
- [x] ArrowUp/ArrowDown/Home/End unchanged: the original code is only moved into the same branch; existing E2E (arrow navigation from KB-028) still passes.
- [x] Keys explained: visually hidden text linked with `aria-describedby` on every tile link; `docs/accessibility-audit.md` D9 note updated and the O3 row marked closed with KB-048.
- [x] 600-card board with no extra tile re-renders: callbacks are stable through refs; the KB-028 render-counter test passes in `pnpm test`.
- [x] Common criteria G1 (all checks green), U3, U4, U9, U10 (axe serious/critical on the board is empty; the KB-047 target-size spec passes with the new links).

**Required tests:** unit present (pure rule: same index, clamped, empty, edges, negative; label pluralisation); component tests (links, sideways focus); E2E present with the keyboard path, the picked-up card case and axe. API n/a.

**Failures:** none.

**Observations (not failures):**
1. The E2E focuses the last jump link with `.focus()` rather than Tab from the page start, so the "right after the board heading" order is verified by reading the code only.
2. The "empty column goes to the heading" rule is covered by the unit and component tests, not by the E2E.

## KB-049 · Move a picked-up card to the top or bottom of its column

**Report 1 — 2026-12-17 — Passed**

- **Commits tested:** `eefdf14` (with record commit `9695cde`; both in `develop` history, working tree clean before testing). PostgreSQL available. Tester test commit: `09d92b0` (`e2e/move-to-edge-other-column.spec.ts`).

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (shared 215, web 379, api 544, root 18, all green) | ✔ |
| E2E | `pnpm test:e2e` (69 passed, including the developer spec and the tester spec) | ✔ |
| Database | No schema change | n/a |

**Acceptance criteria:**
- [x] Home/End while held move the card to the first/last position of the column it is over, announced politely ("position 1 of 120"), Space drops, Escape cancels: read in `BoardView.tsx` (custom coordinate getter, other keys delegated to `sortableKeyboardCoordinates`, first and last tiles kept rendered in `CardList.tsx`); developer E2E on the 600-card board (BIG-300 Home, drop, reload, End, Escape after Home).
- [x] Drop uses the normal move API with neighbours before the first or after the last card: the E2E waits for `POST /api/cards/:id/move`, reload shows the persisted order; a second browser sees BIG-300 first. No new ordering logic in the diff.
- [x] Already first/last: E2E presses Home twice and sees "is already first: In progress, position 1 of 120"; unit tests cover the edge case.
- [x] Pick-up announcement, drag instructions and board help text mention Home and End: read in diff; E2E asserts the pick-up text matches /Home or End/.
- [x] Home/End on a non-held tile keep moving focus: E2E (End focuses last tile, BIG-300) and the existing KB-028 test in `board-virtualized.test.tsx`.
- [x] Common criteria G1 (all checks green), U3 (keyboard only), U5 (announcements), R6 (second browser sees the move).
- [x] Gap requested by the task (Home/End after ArrowRight to another column): added tester E2E. BIG-300 picked up, ArrowRight to Review (position N of 121), Home gives position 1 of 121, End gives 121 of 121, Home again, drop, reload: first in Review. Passes, so the getter uses the card's current column.

**Required tests:** unit (`edgeTarget`: first, last, at the edge, empty column, 5 cases) present and meaningful; E2E present with keyboard only; API n/a.

**Failures:** none.

**Observations (not failures):**
1. The "empty target column" Home/End case (no card to go over: nothing happens) is covered only by the unit test, not by an E2E.

## KB-032 · README with demo

**Report 1 — 2026-12-29 — Failed**

- **Commits tested:** `2f3d8e5` (with record commit `dc68b9d`; both in `develop` history, working tree clean). PostgreSQL available. Tester test commits: none.

| Check | Command or method | Result |
| --- | --- | --- |
| Build | `pnpm build` | ✔ |
| Lint | `pnpm lint` | ✔ |
| Types | `pnpm typecheck` | ✔ |
| Unit and API | `pnpm test` (web 379, api 548, root 18, all green) | ✔ |
| E2E | `pnpm test:e2e` (69 passed) | ✔ |
| Database | No migration in this task; the seed is covered by `demo.test.ts` | n/a |

**Acceptance criteria:**
- [x] `pnpm db:seed:demo` refuses `NODE_ENV=production`, creates two users, a project, a closed and an active sprint with history: read `apps/api/src/cli/seed-demo.ts` (exit 2 before loading the config) and `apps/api/src/seed/demo.ts`; `demo.test.ts` checks the content, that the burndown and velocity endpoints return data, and that the production refusal creates nothing.
- [ ] README content: **not met.** Present: what it is, features, screenshots with alt text, architecture diagram, local setup, test strategy, links to the five ADRs, `docs/deployment.md` and `docs/workflow/`, a "Live demo" line. **Missing: the GIF of two browsers collaborating** (the README says it is not in the repository; only a text description exists). In addition, the alt text of `docs/media/board.png` (README line 11) says "Two browsers on the same board", but the image is a single-browser screenshot.
- [ ] Every command in the README is verified on a clean clone: **not met.** The developer did not use a clean clone and did not verify `pnpm db:up`, `pnpm db:down`, `docker compose`, `pnpm test:e2e:setup` or `cp .env.example .env`. This environment has no Docker and no network, so the tester cannot verify it either.
- [x] Common criteria G1: all checks green.

**Required tests:** API (seed twice without errors, refuses production): present and meaningful. Unit and E2E n/a. Accessibility: images have alt text (but see failure 3); the text description of the GIF exists but the GIF does not.

**Failures:**
1. The two-browser collaboration GIF is missing (criterion 2). Files: `/home/runner/work/Kanban/Kanban/README.md` (lines 11-13), `/home/runner/work/Kanban/Kanban/docs/media/`.
2. README commands are not verified on a clean clone (criterion 3). Needs an environment with Docker and network.
3. The alt text of `board.png` in `README.md` line 11 describes two browsers, which the image does not show. Fix the alt text or use the real GIF.

**Observations (not failures):**
1. The developer reported both open items honestly. The seed, README text and tests are sound; only the unmet criteria block the pass. The planner may split the GIF and the clean-clone check into a follow-up task for an environment with ffmpeg, Docker and network, or João may relax the criteria.
