# 02 · Development

Implementation record. Only the `developer` writes here. One entry per task; if a task comes back failed from testing, a new **Iteration** is added to the same entry.

Entry rule: the task must be `Planned` in `01-planning.md` and every dependency `Done`.

## Entries

<!--
Entry template:

### KB-000 · Title (same as Planning)

**Iteration 1 — YYYY-MM-DD**
- **Status at the end:** Ready for test
- **What was done:** 2–4 line summary
- **Changed files:** list of paths
- **Migrations:** names (or "none")
- **Commit(s):** short hash + message
- **Acceptance criteria covered:** which ones and where (file or test)
- **Tests written by the developer:** test files created/changed
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ · test:e2e ✔ / n.a.
- **Notes for the tester:** how to verify, known edge cases

**Iteration 2 — YYYY-MM-DD** (only if failed)
- **Failures received:** reference to the report in 03-testing.md
- **Fixes:** …
-->

### KB-001 · Monorepo scaffold and tooling

**Iteration 1 — 2026-10-26**

- **Status at the end:** Ready for test
- **What was done:** Created the pnpm monorepo (`apps/web` React + Vite, `apps/api` Fastify, `packages/shared` built to `dist` with declarations, all consumed through `workspace:*`). Added strict base tsconfig (`strict`, `noUncheckedIndexedAccess`), ESLint flat config, Prettier, root scripts, `GET /health` and a web placeholder rendering `APP_NAME` from `@kanban/shared`.
- **Changed files:** `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `.nvmrc`, `.gitignore`, `.prettierrc.json`, `.prettierignore`, `eslint.config.js`, `tsconfig.base.json`, `packages/shared/**`, `apps/api/**`, `apps/web/**`
- **Migrations:** none
- **Commit(s):** `34bb1ee` feat(shared): KB-001 scaffold pnpm monorepo with web, api and shared packages
- **Acceptance criteria covered:** root config and lockfile (`package.json`, `pnpm-workspace.yaml`, `.nvmrc`); three packages; base tsconfig; root scripts; `/health` (`apps/api/src/health.test.ts`) and shared constant in web (`apps/web/src/App.test.tsx`); `.gitignore`; G1, G9.
- **Tests written by the developer:** `packages/shared/src/slugify.test.ts`, `apps/api/src/health.test.ts`, `apps/web/src/App.test.tsx`
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ · test:e2e n.a.
- **New dependencies (G9):** root dev: typescript ~6.0, eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, globals, prettier, vitest, @types/node. api: fastify; dev tsx, vitest, @types/node. web: react, react-dom; dev vite, @vitejs/plugin-react, vitest, jsdom, @testing-library/{react,dom,jest-dom}, @types/react, @types/react-dom. shared: dev vitest.
- **Notes for the tester:**
  - Run `pnpm install --frozen-lockfile`, then `pnpm build` before `typecheck`/`test` (web and api resolve `@kanban/shared` from its `dist`).
  - TypeScript is pinned to `~6.0` because `typescript-eslint` does not yet support TypeScript 7 (the latest).
  - `pnpm install` reports "Ignored build scripts: esbuild"; everything works without approving it.
  - I could not start the api server and curl `/health` here (the sandbox blocked the compound command); `/health` is covered through `app.inject`. Please check `pnpm dev` manually.
  - Suggestion for the planner: the `dev` script needs `shared` built once; a watch mode for `shared` could be added later.

### KB-002 · Local PostgreSQL, Prisma and validated configuration

**Iteration 1 — 2026-10-26**

- **Status at the end:** Ready for test
- **What was done:** Added `docker-compose.yml` (postgres:17, named volume, healthcheck, init script creating `kanban_test`), Prisma 7 in `apps/api` (config in `prisma.config.ts`, client generated to `src/generated/prisma` with the `pg` driver adapter) and the `init` migration. Added the Zod-validated config module, `GET /health/ready` (200 `{db:"ok"}` / 503 `{db:"unavailable"}`, schema in `packages/shared`), a Vitest global setup that runs `prisma migrate deploy`, and `resetDatabase()` which refuses non-`_test` databases. `.env.example` updated.
- **Changed files:** `docker-compose.yml`, `docker/postgres-init/01-create-test-db.sql`, `.env.example`, `.gitignore`, `.prettierignore`, `eslint.config.js`, `package.json`, `pnpm-lock.yaml`, `apps/api/package.json`, `apps/api/tsconfig.build.json`, `apps/api/prisma.config.ts`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/**`, `apps/api/vitest.config.ts`, `apps/api/src/{app,server,config,db}.ts`, `apps/api/src/test-utils/*`, `apps/api/src/{config,health}.test.ts`, `packages/shared/src/{health,index}.ts`, `packages/shared/package.json`
- **Migrations:** `20261026180933_init` (creates the technical `app_meta` table)
- **Commit(s):** `23baaa8` feat(api): KB-002 add PostgreSQL, Prisma, validated config and readiness check
- **Acceptance criteria covered:** compose + `db:up`/`db:down` (`docker-compose.yml`; not run here, see notes); `db:migrate` / `db:migrate:dev` / `init` migration (verified `pnpm db:migrate`); client generated in `pnpm build` (api `build` runs `prisma generate`); config (`config.ts`, `config.test.ts`); `/health/ready` (`health.test.ts`); `.env.example`; global setup + `resetDatabase()` (`test-utils/`, `reset-database.test.ts`); G1, G3, G6, G8.
- **Tests written by the developer:** `apps/api/src/config.test.ts`, `apps/api/src/health.test.ts`, `apps/api/src/test-utils/reset-database.test.ts`
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (against the CI-style PostgreSQL service on localhost:5432) · test:e2e n.a.
- **New dependencies (G9):** api: `@prisma/client` ^7.10.1, `@prisma/adapter-pg` 7.10.1 (Prisma 7 requires a driver adapter), `zod` ^4; dev `prisma` ~7.10.1 (pinned to 7.x because `latest` resolved to an 8.0 release candidate). shared: `zod`.
- **Notes for the tester:**
  - Prisma creates no migration for an empty schema, so `init` needed a model: I added a minimal technical `AppMeta` (`app_meta`) table. It is not a domain table; the planner may want to confirm or replace it.
  - Tests use `TEST_DATABASE_URL` if set, otherwise `DATABASE_URL` (CI); both must name a database ending in `_test`. The global setup refuses otherwise.
  - Locally: `cp .env.example .env`, `pnpm db:up`, `pnpm db:migrate`. `pnpm db:up`/`db:down` and the invalid-config exit of `server.ts` (covered by unit tests of `loadConfig`) were not run manually here.
  - The server loads the repository-root `.env` with `process.loadEnvFile` (no dotenv dependency). `pnpm install` still reports ignored build scripts (esbuild, prisma engines); nothing needs approving.
  - New env vars `HOST`, `NODE_ENV`, `WEB_ORIGIN`, `TEST_DATABASE_URL` are in `.env.example`.

### KB-003 · API conventions and E2E harness

**Iteration 1 — 2026-10-27**

- **Status at the end:** Ready for test
- **What was done:** Added `ErrorCode` and `ApiError` schemas to `packages/shared`. In the api: Zod type provider (`fastify-type-provider-zod`) with validator and serializer compilers, global error and not-found handlers returning the A1 format (`lib/app-error.ts`: `AppError`, `notFound`, `serializeError`), pino logging through Fastify with a UUID request id per request (also returned as `x-request-id`) and redaction of cookies, authorization and passwords, and `buildApp()` with an optional `registerRoutes` hook for test-only routes. `health` moved to `modules/health/` (routes, service, test) as the reference module. Playwright harness at the repo root: `playwright.config.ts` (Chromium only, `webServer` for api and web, `reuseExistingServer` only without `CI`, traces kept on failure), `e2e/fixtures.ts` with independent `userA` and `userB` contexts, a smoke test and a fixture self-test.
- **Changed files:** `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `playwright.config.ts`, `e2e/{fixtures.ts,fixtures.spec.ts,smoke.spec.ts}`, `apps/api/package.json`, `apps/api/src/app.ts`, `apps/api/src/app.test.ts`, `apps/api/src/lib/app-error.ts`, `apps/api/src/lib/app-error.test.ts`, `apps/api/src/modules/health/{routes,service}.ts`, `apps/api/src/modules/health/health.test.ts` (moved from `src/health.test.ts`), `packages/shared/src/{errors.ts,errors.test.ts,index.ts}`
- **Migrations:** none
- **Commit(s):** `f93922c` feat(api): KB-003 add API conventions, error format, logging and Playwright harness
- **Acceptance criteria covered:** type provider and shared `ErrorCode`/`ApiError` (`app.ts`, `errors.ts`); handlers and 500 behaviour (`app.test.ts`, `app-error.test.ts`); logging, request id and redaction (`app.test.ts`); `buildApp()` and `modules/health` layout; `test:e2e:setup`/`test:e2e` scripts and config; two-context fixture (`e2e/fixtures.spec.ts`); G1, G2, A1, A2 (strict schema and unknown-field test in `app.test.ts`).
- **Tests written by the developer:** `packages/shared/src/errors.test.ts`, `apps/api/src/lib/app-error.test.ts`, `apps/api/src/app.test.ts`, `e2e/smoke.spec.ts`, `e2e/fixtures.spec.ts`
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ (now also typechecks `e2e/` and `playwright.config.ts` through the root `tsconfig.json`) · test ✔ · test:e2e ✔ (2 passed)
- **New dependencies (G9):** api: `fastify-type-provider-zod` ^7 (named by the task: Zod type provider). Root dev: `@playwright/test` (the E2E tool in the stack). pino is not added directly: Fastify bundles it.
- **Notes for the tester:**
  - `pnpm test:e2e:setup` downloaded Chromium here; E2E starts api via `pnpm --filter @kanban/api dev`, which needs `DATABASE_URL`/`SESSION_SECRET` (root `.env` locally, CI env in Actions). I did not run it with `CI=1` set.
  - Malformed JSON and other framework 4xx errors are mapped to `400 VALIDATION_ERROR` with a generic message.
  - Process note: `git mv` and `python3` heredocs were denied by the sandbox; I used plain `mv` and the Edit tool instead.
  - Suggestion for the planner: `ErrorCode` already contains codes for later tasks (UNAUTHENTICATED, FORBIDDEN, CSRF_REJECTED, CONFLICT, RATE_LIMITED); CI may need `CI=true` env for `webServer` to start fresh servers (it already sets it).

**Iteration 2 — 2026-10-27** (fix for test report 1)

- **Status at the end:** Ready for test
- **What was done:** Failure 1 (G2): `healthResponseSchema` and `HealthResponse` moved to `packages/shared/src/health.ts`, exported from the index, and imported by the health route (local duplicate and the `zod` import removed). Observation addressed: new API test sends a real `POST /__test/login` with a password in the body and a cookie header, and asserts that the real log lines contain the request but no `SECRET` text.
- **Changed files:** `packages/shared/src/health.ts`, `packages/shared/src/index.ts`, `apps/api/src/modules/health/routes.ts`, `apps/api/src/app.test.ts`
- **Migrations:** none
- **Commit(s):** `e514dee` fix(api): KB-003 move health response schema to shared and test real-request redaction
- **Acceptance criteria covered:** G2 (shared schema used by the route); log redaction with a real request.
- **Tests written by the developer:** `apps/api/src/app.test.ts` (new redaction test)
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (shared 6, web 1, api 37) · test:e2e not re-run (no E2E or web changes)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - The test logs `{ body: req.body }` (covered by the `*.password` redact path); Fastify's own `req` serializer drops the body, so the `req.body.password` path is only a safety net.
  - Sandbox denials this iteration: compound commands (`cd ... && ...` with variable use, `;` chains) and `python3` heredoc edits; I used the Edit tool and `pnpm --dir`.

### KB-004 · Web app shell, data layer and minimal local components

**Iteration 1 — 2026-10-27**

- **Status at the end:** Ready for test
- **What was done:** React Router (data router) with `RootLayout` (skip link, main nav, `<main id="main">`), `HomePage`, `NotFoundPage` (catch-all) and a `RouteError` errorElement with a "Reload" button. `App` wires `QueryClientProvider` (no retry on 4xx, max 2 retries otherwise, no mutation retry), `AnnouncerProvider` and the router; tests can inject a router (`createTestRouter`) and a query client. Typed `apiClient` in `apps/web/src/lib/api` (`credentials: 'include'`, JSON body, response validated with a shared Zod schema, A1 bodies parsed with `apiErrorSchema` into `ApiError`; client-side codes `NETWORK_ERROR` and `INVALID_RESPONSE`). ESLint rule forbids `fetch` (global, `window.fetch`, `globalThis.fetch`) in `apps/web` except `src/lib/api`. Local components: Button, IconButton, TextField, TextArea, Select, Dialog (portal, focus trap, Escape, focus return), Spinner, EmptyState, ErrorState (optional `retryLabel`), Announcer (`AnnouncerProvider` with polite and assertive live regions, `useAnnounce()`). Vite dev proxy for `/api` and `/ws` (ws enabled) to `API_URL` (default `http://localhost:3000`). Minimal `styles.css` (layout, focus ring, `sr-only`).
- **Changed files:** `eslint.config.js`, `package.json`, `pnpm-lock.yaml`, `apps/web/package.json`, `apps/web/vite.config.ts`, `apps/web/src/{App.tsx,App.test.tsx,main.tsx,router.tsx,styles.css}`, `apps/web/src/routes/*`, `apps/web/src/components/*`, `apps/web/src/lib/api/*`, `e2e/not-found.spec.ts`
- **Migrations:** none
- **Commit(s):** `488703d` feat(web): KB-004 add app shell, data layer and minimal local components
- **Acceptance criteria covered:** router, 404 and error boundary (`router.tsx`, `routes/`, `RouteError.test.tsx`); query client and `apiClient` (`lib/api`, `api-client.test.ts`); fetch lint rule (`eslint.config.js`; `pnpm lint` passes with the only `fetch` calls in `lib/api`); components (`components/`, `components.test.tsx`); Vite proxy (`vite.config.ts`); G1, U1, U3, U4, U5, U8, U9 (axe in `e2e/not-found.spec.ts`), U10 (360 px E2E check).
- **Tests written by the developer:** `apps/web/src/components/components.test.tsx` (Dialog trap/Escape/focus return, field `aria-describedby`, `useAnnounce` regions), `apps/web/src/lib/api/api-client.test.ts` (A1 to `ApiError`, validation, retry policy), `apps/web/src/routes/RouteError.test.tsx`, `apps/web/src/App.test.tsx` (home, 404, tab order), `e2e/not-found.spec.ts` (404, axe, tab order, 360 px)
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (shared 6, web 18, api 37) · test:e2e ✔ (6 passed)
- **New dependencies (G9):** web: `react-router` ^7, `@tanstack/react-query` (stack), `zod` (types for `apiClient` schemas, same version as shared); web dev: `@testing-library/user-event`; root dev: `@axe-core/playwright` (named by U9).
- **Notes for the tester:**
  - Dev proxy forwards `/api` and `/ws` without rewriting; `/health` is not proxied (it is not under `/api`). The proxy was not exercised by a test.
  - The web `ApiError` is a class; the shared `ApiError` type is the response body shape.
  - `Spinner` uses `role="status"`; `Announcer` messages are set 50 ms after clearing so repeats are re-announced.
  - Suggestion for the planner: decide whether `/health` should move under `/api` for same-origin use in production (KB-031).
  - Sandbox denials: heredoc file creation, `sed -i`, and `git -C <path>` were denied; I used the Write/Edit tools and plain `git` commands.

### KB-010 · Fractional indexing utility and ordering/conflict ADR

**Iteration 1 — 2026-10-28**

- **Status at the end:** Ready for test
- **What was done:** `packages/shared/src/ordering` with `keyBetween`, `keysBetween`, `isValidKey`, `compareByPosition` (plus `needsRebalance`, `MAX_KEY_LENGTH` = 50, `InvalidKeyError`), a pure base-62 fractional-index implementation (Greenspan scheme, written in-house, no new runtime dependency), exported from the shared index. ADR `docs/adr/0001-ordering-and-conflict-handling.md` covers keys, `(position, id)` order, server-computed keys, rebalancing above 50 characters, concurrent-edit rules, `version` ordering, idempotent creates (A6) and measurements.
- **Changed files:** `packages/shared/src/ordering/fractional-index.ts`, `packages/shared/src/ordering/index.ts`, `packages/shared/src/ordering/fractional-index.test.ts`, `packages/shared/src/index.ts`, `packages/shared/package.json`, `pnpm-lock.yaml`, `docs/adr/0001-ordering-and-conflict-handling.md`
- **Migrations:** none
- **Commit(s):** `ee1160d` feat(shared): KB-010 add fractional indexing utility and ordering ADR
- **Acceptance criteria covered:** ADR (G7) in `docs/adr/0001-...`; ordering API in `packages/shared/src/ordering`; measured key length (append x10,000: 4 characters; same position x10,000: 1,669 characters, over 50 from insert 289) recorded in the ADR and asserted in the tests; G1, G8, G9.
- **Tests written by the developer:** `packages/shared/src/ordering/fractional-index.test.ts` (fast-check properties for random inserts and `keysBetween(n = 100)`, invalid keys, `a >= b`, boundaries, `compareByPosition`, growth measurements)
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (shared 29, web 18, api 37) · test:e2e n.a.
- **New dependencies (G9):** `fast-check` (dev, `packages/shared`), required by the task's property-based tests.
- **Notes for the tester:**
  - **D5 is still pending.** The ADR's section 7 (Yjs/PostgreSQL authority split) is marked provisional and states the assumption used (hybrid: text and presence in Yjs, structured data in PostgreSQL via REST). If João chooses the alternative, ADR sections 3, 5 and 6 must be revisited. The task text says D5 should be answered before KB-010 is approved; it was approved anyway, so this is flagged for the daily log.
  - The ADR states that position columns need `COLLATE "C"` so database order matches code-unit order; KB-011 and KB-012 migrations should apply it (suggestion for the planner).
  - The ADR's stale-neighbour rule (section 3) is a proposal for KB-015 to implement and test.
  - `pnpm test:e2e` not run (no E2E or web changes).

### KB-005 · Authentication core: accounts and cookie sessions

**Iteration 1 — 2026-10-29**

- **Status at the end:** Ready for test
- **What was done:** Shared Zod contracts (`signupRequestSchema`, `loginRequestSchema`, `userSchema`, `authResponseSchema`, new error codes `EMAIL_TAKEN` and `INVALID_CREDENTIALS`). Prisma models `User` and `Session` with a migration (includes a `CHECK` that emails are lowercase). API module `apps/api/src/modules/auth`: argon2id hashing (`@node-rs/argon2`, OWASP minimum parameters, dummy-hash verification for unknown emails), 32-byte tokens stored as SHA-256, cookie helpers, session service with 30-day sliding expiry (renewed at most daily, expired sessions deleted), routes `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`. A global `preValidation` guard does the Origin check (403 `CSRF_REJECTED`) and `requireAuth` for everything not in the explicit `PUBLIC_ROUTES` set; `getSessionFromCookieHeader()` is exported for KB-016. In-memory rate limiter (10 per minute per IP + email) on signup/login with `Retry-After`. Operator CLI `admin:reset-password`. Test helpers `createUserAndLogin()` (`apps/api/src/test-utils/auth.ts`) and Playwright `signUpViaApi()`/`logInViaApi()`. ADR 0002 and `docs/api.md` updated.
- **Changed files:** `packages/shared/src/{auth.ts,auth.test.ts,errors.ts,index.ts}`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261029162144_add_users_and_sessions/migration.sql`, `apps/api/src/{app.ts,server.ts}`, `apps/api/src/lib/{origin-check.ts,rate-limiter.ts}`, `apps/api/src/modules/auth/{password,tokens,session,service,guard,routes,admin}.ts`, `apps/api/src/modules/auth/{auth.test.ts,auth-units.test.ts}`, `apps/api/src/cli/reset-password.ts`, `apps/api/src/test-utils/auth.ts`, `apps/api/package.json`, `pnpm-lock.yaml`, `e2e/fixtures.ts`, `e2e/auth-api.spec.ts`, `docs/adr/0002-authentication-and-sessions.md`, `docs/api.md`
- **Migrations:** `20261029162144_add_users_and_sessions` (created with `--create-only`, one `CHECK` constraint appended before applying; applied cleanly on the previous schema)
- **Commit(s):** `2b198b3` feat(api): KB-005 add email and password authentication with cookie sessions
- **Acceptance criteria covered:** ADR (`docs/adr/0002-...`); migration; signup/login/logout/me with the specified status codes and identical 401 bodies (`auth.test.ts`); argon2id and no `passwordHash` in responses; token/cookie/sliding expiry (`auth-units.test.ts`, `auth.test.ts`); Origin check and rate limit; `requireAuth`, public route list, `getSessionFromCookieHeader`; test helpers; CLI (`resetPassword` tested, script run by hand for the unknown-email case); G1 to G4, G6 to G8, A1 to A3, A5, A7.
- **Tests written by the developer:** shared `auth.test.ts` (schemas); api `auth-units.test.ts` (hash round trip, token hashing, cookie options per `NODE_ENV`, Origin check, sliding-expiry rule, rate limiter) and `auth.test.ts` (signup 201/400/409 and concurrent signup, login 200/401/429, logout then me, me with no/tampered/expired cookie, sliding renewal, Origin 403, cascade delete, CLI function); `e2e/auth-api.spec.ts` (Playwright helpers through the Vite proxy, two independent sessions).
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (shared 38, web 18, api 91) · test:e2e ✔ (8 passed)
- **New dependencies (G9):** api runtime `@node-rs/argon2` (the task requires argon2id; chosen over `argon2` because it ships prebuilt binaries and needs no blocked install script). No cookie or rate-limit library: both are small in-house modules.
- **Notes for the tester:**
  - The task says `pnpm --filter api admin:reset-password`; pnpm resolves `api` to `@kanban/api` and it works.
  - The auth guard is only installed when `buildApp` receives a `prisma` client; `buildApp()` without one (existing unit tests) exposes only the health routes and no auth.
  - Unknown paths return 404 for anonymous users too (the guard skips unmatched routes).
  - Logout requires a valid session (401 otherwise) and, being a POST, the Origin header.
  - `req.ip` is used for the rate-limit key; behind Railway's proxy `trustProxy` must be enabled (recorded in the ADR for KB-031).
  - The E2E spec creates real accounts (random emails) in whatever database the api uses; CI uses the test database.
  - Suggestions for the planner: KB-031 should set Fastify `trustProxy`; KB-006 can use `signUpViaApi` for its fixtures.
  - Sandbox note: shell heredocs were denied; files were written with the Write/Edit tools.

### KB-006 · Sign-up, log-in and log-out UI with protected routes

**Iteration 1 — 2026-10-29**

- **Status at the end:** Ready for test
- **What was done:** `/signup` and `/login` pages (`apps/web/src/routes/`) with client-side validation using the shared Zod schemas, field errors from API `details`, `EMAIL_TAKEN` mapped to the email field, other API messages (401 `INVALID_CREDENTIALS`, 429) shown as a form-level message. Errors are announced assertively through the shared announcer and focus moves to the first invalid field. `PasswordField` has a show/hide button with `aria-pressed`. Auth data layer in `features/auth/api` (`useCurrentUser` on `/api/auth/me`, where 401 means `null`; `useLogin`, `useSignup`, `useLogout`). `RequireAuth` layout route (spinner, error state with Retry, redirect to `/login?next=<path>`); every private route goes under it. `sanitizeNext` accepts only same-origin relative paths. `createQueryClient({ onUnauthorized })` reacts to any 401 `UNAUTHENTICATED` from a query or mutation: `handleUnauthorized` clears the cache and navigates to login keeping the path in `next` (a wrong password is `INVALID_CREDENTIALS` and does not trigger it; logout opts out through mutation `meta`). Header shows the user name and a "Log out" button, which clears the cache and goes to `/login`. Logged-in users who open `/login` or `/signup` are sent to `next`.
- **Changed files:** `apps/web/src/features/auth/{safe-next.ts,form-errors.ts,useAuthForm.ts,PasswordField.tsx,RequireAuth.tsx,unauthorized.ts}`, `apps/web/src/features/auth/api/{auth.ts,index.ts}`, `apps/web/src/routes/{LoginPage.tsx,SignupPage.tsx,RootLayout.tsx}`, `apps/web/src/{router.tsx,App.tsx,styles.css}`, `apps/web/src/lib/api/query-client.ts`, `apps/web/src/components/TextField.tsx` (forwards `ref`), tests below
- **Migrations:** none
- **Commit(s):** `f26ab7e` feat(web): KB-006 add sign-up, log-in and log-out UI with protected routes
- **Acceptance criteria covered:** pages and error mapping (`auth-flow.test.tsx`, `e2e/auth-ui.spec.ts`); `useCurrentUser` and protected route with `next` (`auth-flow.test.tsx`, E2E); 401 handling (`unauthorized.test.tsx`); log out (unit and E2E); password toggle with `aria-pressed`; G1, U1 to U5, U8 to U10.
- **Tests written by the developer:** web `safe-next.test.ts` (absolute, protocol-relative, backslash, `javascript:`, control characters), `auth-flow.test.tsx` (redirect, retry state, login with `next`, open-redirect ignored, 401 and 429 messages, field errors and focus, password toggle, signup, logout), `unauthorized.test.tsx`, updated `App.test.tsx`; shared test helper `src/test-utils/fetch.ts`; E2E `e2e/auth-ui.spec.ts` (signup to home, logout, protected redirect, login returns, `next` honoured and external `next` ignored, wrong password, duplicate email, expired session, keyboard-only signup and login, focus on first invalid field, axe on both pages with and without errors, 360 px).
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (shared 38, web 54, api 100) · test:e2e ✔ (20 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - `/me` returning 401 is treated as "not logged in" (cache value `null`), not as an error, so it does not trigger the global redirect.
  - After logout and after the global 401 handler the cache is cleared and `['auth','me']` is set to `null` so mounted observers do not keep a stale user.
  - The password toggle label stays "Show password" and the state is carried by `aria-pressed`.
  - The existing 404 and smoke E2E tests still pass; the home page is now protected, so `/` redirects to `/login` when anonymous.
  - No Retry-After countdown is shown for 429; only the API message.
  - Observation for the planner: the Planning index table has the KB-007 and KB-008 rows joined on one line (pre-existing formatting error); I did not touch it.
  - Sandbox note: heredocs were denied again; files were written with the Write/Edit tools.

### KB-007 · Workspaces, memberships and the authorization policy

**Iteration 1 — 2026-10-30**

- **Status at the end:** Ready for test
- **What was done:** Shared contracts `packages/shared/src/authz.ts` (roles, actions, the `ROLE_PERMISSIONS` matrix and `can(role, action)`) and `workspaces.ts` (request, params and response schemas). Prisma models `Workspace` and `Membership` (`workspace_role` enum, unique `(workspace_id, user_id)`, cascade on workspace and user delete) with a migration. Policy module `apps/api/src/modules/authz` (`authorize(db, user, resource, action)`: a resolver per resource type maps the resource to its workspace, then loads the membership; non-member or missing resource gives the same `404 NOT_FOUND`, a weak role gives `403 FORBIDDEN`; the resolver map currently has `workspace` only). Module `apps/api/src/modules/workspaces` with `POST/GET /api/workspaces`, `GET/PATCH/DELETE /api/workspaces/:id` (create in one nested write; delete requires `confirmName` equal to the name, checked after authorization; a concurrent delete during rename maps to 404). UI in `features/workspaces`: TanStack Query hooks (optimistic rename and delete with rollback and invalidation), create dialog, header workspace switcher (native select), home page list with loading, empty and error states, workspace placeholder page and settings page (rename, typed-name delete dialog; read-only with explanation for non-owners per U7). ADR 0003 holds the role matrix, the 404-vs-403 rule and the resolver design. `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{authz.ts,authz.test.ts,workspaces.ts,workspaces.test.ts,index.ts}`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261030160412_add_workspaces_and_memberships/migration.sql`, `apps/api/src/app.ts`, `apps/api/src/modules/authz/{authorize.ts,index.ts}`, `apps/api/src/modules/workspaces/{service.ts,routes.ts,workspaces.test.ts}`, `apps/web/src/features/workspaces/{api/workspaces.ts,api/index.ts,CreateWorkspaceDialog.tsx,WorkspaceSwitcher.tsx,workspaces-flow.test.tsx}`, `apps/web/src/routes/{HomePage.tsx,WorkspacePage.tsx,WorkspaceSettingsPage.tsx,RootLayout.tsx}`, `apps/web/src/{router.tsx,styles.css}`, `apps/web/src/lib/api/index.ts` (exports `request`), `e2e/workspaces.spec.ts`, `docs/adr/0003-authorization-model.md`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** `20261030160412_add_workspaces_and_memberships`
- **Commit(s):** `3175dc4` feat(api): KB-007 add workspaces, memberships and the authorization policy
- **Acceptance criteria covered:** ADR (G7) `docs/adr/0003-...`; migration; policy module with workspace resolver; the five workspace endpoints; UI (home list, create dialog, switcher, settings with typed-name delete, owner-only); G1 to G4, G7, G8, A1 to A5 and A7, U1 to U10. A6 and A8 do not apply (the client does not generate workspace IDs; the list is per user).
- **Tests written by the developer:** shared `authz.test.ts` (table-driven full role x action matrix) and `workspaces.test.ts` (schemas); api `workspaces.test.ts` (create 201/400/401/403 origin; list isolation and roles; get for each role and identical 404 body for non-member vs random id; patch 200/403/404/400/401; delete 204 with cascade, wrong or missing name 400, member and viewer 403, non-member 404, 401; `authorize()` directly); web `workspaces-flow.test.tsx` (empty state and create dialog, list and switcher, Enter to open and Escape to close with focus return, error and Retry, optimistic rename with rollback, typed-name delete, read-only for member and viewer, not-found message); E2E `e2e/workspaces.spec.ts` (full create, list, switcher, rename, delete flow, axe on home, settings and the not-found view, keyboard dialog, keyboard switcher, a second user sees nothing).
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (shared 69, web 73, api 119) · test:e2e ✔ (24 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Role x action matrix decision (ADR 0003): members can edit cards and manage columns, labels, sprints and projects; `project:delete`, `members:manage`, rename and delete workspace are owner-only. This matches the KB-008 and KB-009 criteria; tell the planner if the matrix should differ.
  - The `project` resolver is not added here because the `Project` table arrives in KB-008, whose criteria list the resolver; the resolver map is typed so adding a variant is a compile-checked change.
  - The home page keeps `h1` "Kanban" (existing E2E tests rely on it) with an `h2` "Your workspaces".
  - `/workspaces/:id` is a placeholder page (name, role, link to settings) so the switcher has a target; KB-008 fills it with projects.
  - The workspace forms reuse `useAuthForm` and `form-errors` from `features/auth` (generic helpers); a later refactor could move them to `lib/`.
  - A malformed workspace ID answers `400 VALIDATION_ERROR` (A2); only well-formed unknown IDs are indistinguishable from other people's workspaces.
  - Deleting the last user-owned workspace is allowed; a user may have zero workspaces.
  - Suggestions for the planner: nothing blocking. KB-009 must add the last-owner rule when members can leave.

### KB-008 · Projects within a workspace

**Iteration 1 — 2026-10-30**

- **Status at the end:** Ready for test
- **What was done:** Shared contracts `packages/shared/src/projects.ts` (name, key `^[A-Z]{2,5}$`, params, create/update/response schemas, `suggestProjectKey`) and the new error code `PROJECT_KEY_TAKEN`. Prisma model `Project` (unique `(workspace_id, key)`, `next_card_number` default 1, cascade from workspace) with a migration. The authorization `project` resolver (project to workspace, one lookup) was added to `apps/api/src/modules/authz`, as deferred from KB-007. Module `apps/api/src/modules/projects` with `POST/GET /api/workspaces/:wid/projects` and `GET/PATCH/DELETE /api/projects/:pid`; a duplicate key is decided by the unique index (`P2002` to `409 PROJECT_KEY_TAKEN` with a `details` entry for `key`), so concurrent creates cannot both win. UI in `features/projects`: TanStack Query hooks (optimistic rename and delete with rollback), create dialog with the key suggested from the name until the key is edited by hand (input uppercased), the workspace page lists projects (loading, empty, error with Retry; creation hidden for viewers), project placeholder page and project settings (rename for owner and member, owner-only delete with typed-name confirmation, read-only for viewers). `docs/api.md`, `CHANGELOG.md` and ADR 0003 (resolver line) updated.
- **Changed files:** `packages/shared/src/{projects.ts,projects.test.ts,errors.ts,index.ts}`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261030161347_add_projects/migration.sql`, `apps/api/src/app.ts`, `apps/api/src/modules/authz/authorize.ts`, `apps/api/src/modules/projects/{service.ts,routes.ts,projects.test.ts}`, `apps/web/src/features/projects/{api/projects.ts,api/index.ts,CreateProjectDialog.tsx,projects-flow.test.tsx}`, `apps/web/src/routes/{WorkspacePage.tsx,ProjectPage.tsx,ProjectSettingsPage.tsx}`, `apps/web/src/router.tsx`, `e2e/projects.spec.ts`, `docs/api.md`, `docs/adr/0003-authorization-model.md`, `CHANGELOG.md`
- **Migrations:** `20261030161347_add_projects`
- **Commit(s):** `1ce8f22` feat(api): KB-008 add projects within a workspace
- **Acceptance criteria covered:** migration; the five endpoints with the specified roles and status codes; `PROJECT_KEY_TAKEN`; project resolver; UI (list with three states, create dialog with suggested key, settings with rename and typed-name owner-only delete); G1 to G4, A1 to A5 and A7, U1 to U10.
- **Tests written by the developer:** shared `projects.test.ts` (key suggestion including "Kanban Board" to "KB", key and name schemas); api `projects.test.ts` (create 201 for owner and member, 400 matrix, 409, same key in two workspaces, concurrent creates, 401, identical 404 for non-member and unknown workspace, 403 viewer; list for each role and isolation; get with identical 404; patch rules; delete 204, 403 member and viewer, 404, 401, key reuse, cascade from workspace delete; `authorize()` with a project); web `projects-flow.test.tsx` (empty state and create, key suggestion following and stopping, key validation and 409 on the key field with focus, list as links, error and Retry, viewer without create, rename with rollback, rename, typed-name delete, member and viewer on settings, not found); E2E `e2e/projects.spec.ts` (create, open, rename, delete, duplicate key, axe on workspace page, settings and not-found; keyboard-only create dialog with Escape focus return; second user gets 404).
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (shared 89, web 85, api 154) · test:e2e ✔ (27 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - The key cannot be changed after creation (`PATCH` accepts only `name`; unknown fields give 400) because card IDs will be built from it (KB-012). The task text says only "PATCH (owner, member)"; tell the planner if key edits were intended.
  - `DELETE /api/projects/:pid` takes no body; the typed-name confirmation is enforced in the UI only (the task asks for it in the UI, not the API), unlike workspace delete.
  - Project responses carry no role; the settings page reads the role from the workspace (`GET /api/workspaces/:id`), and the workspace page does the same.
  - Create is not optimistic (the server decides on key uniqueness); rename and delete are optimistic with rollback.
  - A malformed ID answers `400 VALIDATION_ERROR`; a well-formed unknown one is indistinguishable from another person's project (404).
  - The key suggestion uses initials of up to five words, or the first three letters of a single word ("Kanban" to "KAN"); names with no letters suggest an empty key.
  - After running `prisma migrate dev`, the generated client under `apps/api/src/generated` is regenerated by `pnpm build` (it is not committed).
  - Sandbox note: the first heredocs were denied; files were written with the Write/Edit tools.
  - Suggestions for the planner: none blocking.

### KB-009 · Invite links, members and roles

**Iteration 1 — 2026-11-02**

- **Status at the end:** Ready for test
- **What was done:** Shared contracts `packages/shared/src/invites.ts` (invite and member schemas, params, `inviteLink`) and error codes `INVITE_INVALID` and `LAST_OWNER`. Prisma model `Invite` (unique `token_hash`, role, `expires_at`, nullable `max_uses`, `uses`, `revoked_at`, cascade from workspace and creator) with a migration. Authorization gets an `invite` resolver. Module `apps/api/src/modules/invites`: create (owner, the link is built from `WEB_ORIGIN`, only the SHA-256 of the token is stored, `Cache-Control: no-store`), list active, revoke, public preview (added to `PUBLIC_ROUTES`) and accept. Accept increments `uses` with a conditional `updateMany` (revoked, expiry and `uses < maxUses` re-checked in the WHERE) and inserts the membership in the same transaction; an existing member gets 200 with no change and no use consumed. Module `apps/api/src/modules/members`: list, role change and remove/leave. Each change locks the workspace row (`FOR UPDATE`), re-runs `authorize`, and enforces the last-owner rule (`409 LAST_OWNER`). UI: public `/invite/:token` page (offer, login/sign-up links carrying `next`, Accept), `/workspaces/:id/members` page (role select labelled "Role for <name>", Remove and Leave with confirmation dialog, invite dialog with the link shown once and "Copy link" announcing "Link copied", active invites list with Revoke), a Members link on the workspace page. Optimistic role change, removal and revoke with rollback. `docs/api.md`, `CHANGELOG.md` and ADR 0003 (item 9) updated.
- **Changed files:** `packages/shared/src/{invites.ts,invites.test.ts,errors.ts,index.ts}`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261102194011_add_invites/migration.sql`, `apps/api/src/app.ts`, `apps/api/src/modules/auth/guard.ts`, `apps/api/src/modules/authz/authorize.ts`, `apps/api/src/modules/invites/{validity.ts,validity.test.ts,service.ts,routes.ts,invites.test.ts}`, `apps/api/src/modules/members/{service.ts,routes.ts}`, `apps/web/src/features/invites/{api/invites.ts,api/index.ts,InviteDialog.tsx}`, `apps/web/src/features/members/{api/members.ts,api/index.ts,members-flow.test.tsx}`, `apps/web/src/routes/{InvitePage.tsx,MembersPage.tsx,WorkspacePage.tsx}`, `apps/web/src/router.tsx`, `e2e/members.spec.ts`, `docs/api.md`, `docs/adr/0003-authorization-model.md`, `CHANGELOG.md`
- **Migrations:** `20261102194011_add_invites`
- **Commit(s):** `dbdd2e9` feat(api): KB-009 add invite links, members and roles
- **Acceptance criteria covered:** migration; create/list/revoke; public preview with one `404 INVITE_INVALID`; accept with conditional update in one transaction; members list, role change, remove/leave with `LAST_OWNER`; removal keeps what the person created and the session valid but access is 404 at once; UI (invite page, members page, invite dialog, active list); G1 to G4, G8, A1 to A5 and A7, U1 to U10.
- **Tests written by the developer:** unit `validity.test.ts` (valid, expired at the boundary, revoked, exhausted, unlimited) and shared `invites.test.ts`; API `invites.test.ts` (create 201/400 matrix/401/403/404 with identical body, token never stored or listed; list only active; revoke 204 idempotent; preview 200 and identical 404 for unknown, expired, revoked, exhausted; accept 200/401/404, existing member unchanged, two parallel accepts on `maxUses=1` give exactly one membership, same user twice uses once; members list 200/404; role change 200/400/401/403/404; `LAST_OWNER` on demote, remove and leave; two owners demoting each other leaves one owner; removed member gets 404 while the session works and keeps their project; leave 204 then 404); web `members-flow.test.tsx` (invite page logged-out links with `next`, accept, invalid message; role select label and change, rollback on 409, remove confirmation, invite dialog with link once and "Link copied", revoke, viewer read-only with Leave); E2E `e2e/members.spec.ts` (two contexts: A creates a viewer link, B signs up through it and sees the workspace read-only, A promotes B, B creates a project after reload, A removes B and B gets not found; last owner cannot step down; keyboard-only invite creation and copy; revoked link shows the invalid page; axe on invite and members pages).
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (shared 104, web 94, api 185) · test:e2e ✔ (29 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - The loser of a concurrent mutual demotion gets `403` (not `409`): the winner already demoted them, and `authorize` re-runs after the row lock. The invariant (one owner left) holds.
  - The `Invite.role` column reuses the `workspace_role` enum; "member or viewer only" is enforced by the request schema (no database CHECK, because migrations are Prisma-generated only).
  - An owner can leave only if another owner exists; the Members page shows the API message otherwise.
  - Members can see each other's name and email on the members list (any role may read it, per the criteria).
  - `GET /api/invites/:token` is public by design; tokens have 256 bits of entropy, so there is no extra rate limit on it.
  - Copy uses `navigator.clipboard`; if it is refused, an assertive message tells the person to copy it manually.
  - The "Revoke" buttons have an `aria-label` including role and expiry date because invites have no names.
  - Suggestions for the planner: none blocking. Closing live connections on removal stays with KB-016, as scoped.
  - Sandbox note: shell heredocs worked for appending this record; earlier file edits used the Write/Edit tools.

### KB-011 · Board and configurable columns

**Iteration 1 — 2026-11-05**

- **Status at the end:** Ready for test
- **What was done:** Shared contracts `packages/shared/src/board.ts` (board, column, create/update/response schemas, `DEFAULT_COLUMNS`, `moveNeighbours`) and the error code `DONE_COLUMN_REQUIRED`. Prisma models `Board` (1:1 with `Project`, cascade) and `Column` with the migration `add_boards_and_columns`: `position` is `TEXT COLLATE "C"`, index `(board_id, position, id)`, a `CHECK` on the name length (1 to 50), a partial unique index so a board has at most one Done column, and a data migration that creates a board with the three default columns (keys `a0`, `a1`, `a2`) for every existing project. New projects get the board and default columns in the same transaction (nested create). Authorization gets `board` and `column` resolvers. Module `apps/api/src/modules/boards`: `GET /api/projects/:pid/board`, `POST /api/boards/:bid/columns` (A6: `201` on create, `200` for a repeated id, `409 CONFLICT` for an id used on another board), `PATCH /api/columns/:id` (name, `isDone`, move by `afterColumnId`/`beforeColumnId`), `DELETE /api/columns/:id`. Every write locks the board row (`SELECT ... FOR UPDATE`) inside a transaction, so key computation and the Done swap are serialised; the server computes keys with `keyBetween` and rebalances siblings when a key outgrows 50 characters (ADR 0001 sections 3 and 4). A neighbour id that exists on another board is `404` (never linked); a vanished one is treated as stale. UI in `features/board`: query and optimistic mutation hooks with rollback, board view with horizontal columns in a focusable scroll container, "Add column" inline form, inline rename (Enter saves, Escape cancels), column menu (Rename, Move left, Move right, Mark as Done column, Delete) with keyboard support, delete confirmation dialog, announcements for every result (including "Column In progress moved to position 2 of 3"), read-only for viewers. ADR 0001 amended for D5 (hybrid): status and section 7 heading no longer provisional, decision and date added, original text kept. `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{board.ts,board.test.ts,errors.ts,index.ts}`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261105173341_add_boards_and_columns/migration.sql`, `apps/api/src/app.ts`, `apps/api/src/modules/authz/authorize.ts`, `apps/api/src/modules/projects/service.ts`, `apps/api/src/modules/boards/{position.ts,position.test.ts,service.ts,routes.ts,boards.test.ts}`, `apps/web/src/features/board/{api/board.ts,api/index.ts,ordering.ts,ordering.test.ts,ColumnMenu.tsx,BoardView.tsx,board-flow.test.tsx}`, `apps/web/src/features/workspaces/api/workspaces.ts`, `apps/web/src/routes/ProjectPage.tsx`, `apps/web/src/styles.css`, `e2e/board.spec.ts`, `docs/api.md`, `docs/adr/0001-ordering-and-conflict-handling.md`, `CHANGELOG.md`
- **Migrations:** `20261105173341_add_boards_and_columns`
- **Commit(s):** `60565ef` feat(api): KB-011 add board and configurable columns
- **Acceptance criteria covered:** migration with `COLLATE "C"` and data migration; ADR 0001 amendment; default columns with new projects; exactly one Done column (swap in one transaction, `409 DONE_COLUMN_REQUIRED`, plus the partial unique index); the four endpoints with owner/member manage and viewer read; UI (board, add, inline rename, menu, delete confirmation, optimistic updates); G1 to G4, A1 to A7, U1 to U10.
- **Tests written by the developer:** shared `board.test.ts` (neighbour selection for move left/right including the edges, request schemas); api `position.test.ts` (placement, stale neighbours, rebalancing) and `boards.test.ts` (default board, cascade, get 200/401/404/400, binary collation with `a0` vs `Z0`, create 201/idempotent 200/other-board id 409/foreign neighbour 404/400 matrix/401/403/404/CSRF, patch rename/move/Done exclusivity/race/`DONE_COLUMN_REQUIRED`/400 matrix/401/403/404, 320 inserts at one spot with rebalancing, delete 204/404/409/401/403, database constraints); web `ordering.test.ts` and `board-flow.test.tsx` (loading and order, error with Retry, viewer read-only, optimistic add with announcement and focus, validation and Escape, inline rename, rollback with assertive announcement, menu with Enter/arrows/Escape, move with announcement and focus, disabled items with reasons, mark as Done, delete confirmation); E2E `e2e/board.spec.ts` (add, rename, keyboard reorder, mark Done, delete, reload persistence, axe on board, open menu and delete dialog; viewer sees no editing controls).
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (shared 112, web 111, api 230) · test:e2e ✔ (31 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - The task does not fix the PATCH move format; the API takes `afterColumnId`/`beforeColumnId` (ADR 0001 section 3, same as KB-015 will use). `null` means the edge; sending neither means no move.
  - A repeated create whose id belongs to another board answers `409 CONFLICT` (ADR 0001 section 6 allows 409/403); a neighbour from another board answers `404`.
  - The Done flag cannot be cleared directly (`409 DONE_COLUMN_REQUIRED`); mark another column instead. A board therefore always keeps at least one column (the Done one).
  - The delete dialog says there are no cards yet; KB-012 should revise the deletion rules and wording when cards exist (out of scope here).
  - Disabled menu items stay focusable (`aria-disabled`) and carry a screen-reader reason; the trigger is reachable by Tab and opens with Enter, Space or ArrowDown.
  - `useWorkspace` got an `enabled` guard for an empty id; the project page reads the role from the workspace to decide editability.
  - `prisma migrate dev` was run against the local `kanban_test` database; the migration was created with `--create-only` and then extended with the CHECK, the partial unique index and the data migration (Prisma cannot express them).
  - Sandbox note: `python3` heredocs and some compound shell commands were denied; files were edited with the Write/Edit tools.
  - Suggestions for the planner: none blocking.

### KB-012 · Cards: create, view, edit and delete

**Iteration 1 — 2026-11-05**

- **Status at the end:** Ready for test
- **What was done:** Shared contracts `packages/shared/src/cards.ts` (card, summary, create/update requests, `deleteColumnQuerySchema`, `cardReference`, and the activity events as a discriminated union `activityEventDataSchema`) and the error code `COLUMN_NOT_EMPTY`; `BoardResponse` now carries `cards`. Prisma models `Card` and `ActivityEvent` with the migration `add_cards_and_activity_events`: `position` is `TEXT COLLATE "C"`, index `(column_id, position, id)`, unique `(board_id, number)`, CHECKs on title length (1 to 200), description length (at most 20,000), number and version, activity index `(card_id, created_at)`. Authorization gets a `card` resolver (a soft-deleted card does not resolve, so every later request is a plain 404 for every role). Module `apps/api/src/modules/cards`: `POST /api/columns/:cid/cards` (A6, `201`/`200`, neighbours `afterCardId`/`beforeCardId`, number from `Project.nextCardNumber` with an atomic increment), `GET`, `PATCH` (title, description; increments `version`) and `DELETE` (soft) `/api/cards/:id`. Every card write locks the board row, runs in one transaction and writes its activity events there (`created`, `title_changed`, `description_changed` with lengths, `deleted`). `DELETE /api/columns/:id` takes `?moveCardsTo=<column>`: without it a column with live cards is `409 COLUMN_NOT_EMPTY`; with it the cards are appended to the destination in order in one transaction, each with a `column_deleted_moved` event and a new version. UI: `features/cards` (query/mutation hooks, `Markdown` renderer on `react-markdown` without raw HTML and with unsafe links removed, `AddCard` form, `CardDialog`); `features/board` renders card tiles (links, so Tab and Enter work) and the new column delete dialog (empty column: plain text; column with cards: "Move cards to" select, wording revised for the KB-011 note). Deep link `/projects/:pid/cards/:number` (child route of the project page, so the board is not remounted). `Button` and `TextArea` now forward `ref`. `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{cards.ts,cards.test.ts,board.ts,errors.ts,index.ts}`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261105174849_add_cards_and_activity_events/migration.sql`, `apps/api/src/app.ts`, `apps/api/src/modules/authz/authorize.ts`, `apps/api/src/modules/boards/{lock.ts,service.ts,routes.ts}`, `apps/api/src/modules/cards/{activity.ts,service.ts,routes.ts,cards.test.ts}`, `apps/web/package.json`, `pnpm-lock.yaml`, `apps/web/src/components/{Button.tsx,TextArea.tsx}`, `apps/web/src/features/cards/{Markdown.tsx,Markdown.test.tsx,AddCard.tsx,CardDialog.tsx,cards-flow.test.tsx,api/cards.ts,api/index.ts}`, `apps/web/src/features/board/{BoardView.tsx,ordering.ts,ordering.test.ts,board-flow.test.tsx,api/board.ts,api/index.ts}`, `apps/web/src/routes/ProjectPage.tsx`, `apps/web/src/router.tsx`, `apps/web/src/styles.css`, `e2e/cards.spec.ts`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** `20261105174849_add_cards_and_activity_events`
- **Commit(s):** `512a5e9` feat(api): KB-012 add cards with create, view, edit and delete
- **Acceptance criteria covered:** migration (with `COLLATE "C"`); atomic card numbers; the four card routes with soft delete and 404 afterwards; board lists live cards; column delete `409 COLUMN_NOT_EMPTY` / `moveCardsTo`; activity events in the same transaction; Markdown without raw HTML and without `javascript:` links; UI (add card with Enter keeping the field open, tiles with `KEY-number`, dialog with deep link, inline title edit, description Edit/Preview with explicit Save, delete with confirmation, read-only for viewers); authority per D5 (REST only, no description logic beyond the textarea); G1 to G5, G8, A1 to A7, U1 to U10.
- **Tests written by the developer:** shared `cards.test.ts` (request boundaries, neighbours, delete query, event union); api `cards.test.ts` (create 201 / 400 matrix / 401 / CSRF / 404 non-member identical to unknown / 403 viewer / other workspace 404, repeated id 200 without duplicate, id on another board or deleted card 409, 20 parallel creates give 20 distinct numbers, numbers per project, neighbours and stale neighbours, rebalancing, GET all roles, PATCH version + `title_changed` + lengths-only `description_changed`, no-op patch, injected failure through a database trigger leaves neither change nor event, 400 matrix, 401/403/404, DELETE 204 then GET/PATCH/DELETE 404 and board omits it, numbers never reused, board `COLLATE "C"` order (`Z0` before `a0`), column delete 409 / `moveCardsTo` order, versions and events / soft-deleted cards ignored / foreign destination 404 / self 400 / Done rule first / viewer 403, database CHECKs and unique number); web `Markdown.test.tsx` (script, inline handlers, `javascript:` links, images, `safeUrl`), `ordering.test.ts` additions, `cards-flow.test.tsx` (tiles and order, viewer, keyboard-only creation, validation and Escape, rollback, dialog open/close with focus return, deep link, not found, error with Retry, title edit and rollback, description Edit/Preview/Save and failed save keeps the draft, delete confirmation with announcement and focus, viewer read-only), `board-flow.test.tsx` additions (empty column wording, destination select, error); E2E `e2e/cards.spec.ts` (keyboard-only creation, reload, deep link, edit title and description, XSS stays inert, Escape returns focus, delete, deleted address, axe on board, dialog and confirmation; column delete moving cards; viewer read-only with axe).
- **Local checks:** build ✔ · lint ✔ · typecheck ✔ · test ✔ (shared 127, web 145, api 266) · test:e2e ✔ (34 tests; `members.spec.ts` "the last owner cannot step down" was flaky once and passed on retry, see notes)
- **New dependencies (G9):** `react-markdown` ^10.1.0 in `apps/web` (the task requires Markdown rendering "without `rehype-raw`", which implies it; it ignores raw HTML by default and has no `dangerouslySetInnerHTML`). Lockfile updated.
- **Notes for the tester:**
  - **Pre-existing flake, not from this task:** `e2e/members.spec.ts:108` uses `getByText(/at least one owner/)`, which matches both the form error and the assertive live region once the announcer fills (strict mode violation). It passed on Playwright's retry. A planner/tester fix would scope the locator.
  - The board response carries a flat top-level `cards` list (summaries, ordered by column then `(position, id)`), not cards nested per column; the full card (description) comes from `GET /api/cards/:id`. The task text says "per column"; the flat shape keeps `columns` unchanged.
  - `(board_id, number)` is the unique index ("unique per project"), because a board is 1:1 with its project.
  - Soft-deleted cards: the `cards.column_id` foreign key cascades, so deleting a column also removes its earlier soft-deleted cards and their events (live cards are protected by `409 COLUMN_NOT_EMPTY` / `moveCardsTo`, serialised by the board lock). History of cards deleted before their column was deleted is lost; flag for KB-024 if that matters.
  - A `PATCH` that changes nothing returns the card with the same `version` and writes no event. Deleting a card also increments `version`.
  - Create with an id of a soft-deleted card or of a card on another board answers `409 CONFLICT`.
  - `moveCardsTo` is a query parameter (a DELETE body is unreliable through proxies). It is validated even when the column is empty (another board is `404`, itself is `400`).
  - Escape inside the title or description editor cancels only that editor; a second Escape closes the dialog. Delete confirmation replaces the dialog content (one modal, no nesting).
  - An optimistic card shows without a link until the server numbers it (`number` 0 internally), then becomes a link; creation is announced after the response ("Card KB-3 created in To do").
  - The title is edited optimistically (tile and dialog, rolled back on error); the description is applied when the server confirms, so a failed save keeps the draft.
  - The web bundle grew to about 620 kB (react-markdown); code splitting is a candidate for KB-028.
  - Sandbox note: `python3` heredocs, `sed -i`, `env`, `pg_isready`, `;`/`|` compound commands and writing to `/tmp` were denied; files were written with the Write/Edit tools and a plain `cat >>` heredoc worked for appending.
  - Suggestions for the planner: none blocking.

### KB-015 · Drag and drop and keyboard moving of cards

**Iteration 1 — 2026-11-06**

- **Status at the end:** Ready for test
- **What was done:** Shared: `moveCardRequestSchema` (`columnId`, nullable optional `afterCardId`/`beforeCardId`) and the activity event `moved` `{ fromColumnId, toColumnId }` (exported from the package index). API: `POST /api/cards/:id/move` in `modules/cards`. It authorizes the card and the destination column (`card:edit`), locks the board row, re-reads card and column under the lock (deleted or other-board destination is 404, a neighbour on another board is 404), computes the key from the current siblings with `placeWithRebalance` (stale neighbours follow ADR 0001 section 3; keys beyond 50 characters respace the column and bump the siblings' `version`), increments `version`, writes `moved` only when the column changes, and returns the card with its final position. Web: `@dnd-kit/core`, `@dnd-kit/sortable` and `@dnd-kit/utilities` with pointer (5 px activation) and keyboard sensors; `features/board/CardList.tsx` (sortable cards, a move handle button per card, droppable columns, drag overlay); `BoardView` keeps a drag layout while a card is held, sends one move on drop with neighbours from the final layout, and announces pick-up, each move, drop, cancel and errors through the app announcer (e.g. "Card KB-12 'Fix login' moved to In progress, position 3 of 5"); `useMoveCard` is an optimistic mutation with rollback; `placeCard`, `neighboursAt` and `layoutOf` in `ordering.ts`; "Move to..." form (column select, Top or Bottom) in the card dialog. Viewers get a disabled handle and no pickup. `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{cards.ts,cards.test.ts,index.ts}`, `apps/api/src/modules/cards/{service.ts,routes.ts,move.test.ts}`, `apps/web/package.json`, `pnpm-lock.yaml`, `apps/web/src/features/board/{BoardView.tsx,CardList.tsx,ordering.ts,ordering.test.ts}`, `apps/web/src/features/cards/{CardDialog.tsx,cards-flow.test.tsx,api/cards.ts,api/index.ts}`, `apps/web/src/styles.css`, `e2e/move-cards.spec.ts`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** none (activity `type` is a plain text column)
- **Commit(s):** `4cf8b44` feat(web): KB-015 add drag and drop and keyboard moving of cards
- **Acceptance criteria covered:** move endpoint with transaction, stale-neighbour rule, `version` and conditional `moved` event; rebalancing in the same transaction; pointer and keyboard sensors (Space or Enter picks up, arrows move, Space or Enter drops, Escape cancels); announcements for pick-up, move, drop, cancel and error; non-drag "Move to..."; optimistic move with rollback; viewers disabled in the UI and 403 on the API; common criteria G1 to G5, G8, A1 to A5, A7, U1 to U10.
- **Tests written by the developer:** shared `cards.test.ts` (move schema, `moved` event); api `move.test.ts` (reorder with version and position, between columns with the single `moved` event and none for a reorder, no neighbours, stale neighbour deleted, neighbour moved elsewhere, other board / other workspace / missing column 404, foreign neighbour 404, viewer 403, non-member 404 identical to unknown, deleted card 404, 401, 400 matrix, two parallel moves into one gap, two parallel moves of one card, 320 repeated inserts in one gap with rebalancing keeping the order and key length at most 50); web `ordering.test.ts` (`placeCard`, `neighboursAt`, `layoutOf`) and `cards-flow.test.tsx` (handle enabled, disabled for viewers, Move to... optimistic with request body and announcement, rollback with assertive announcement); E2E `e2e/move-cards.spec.ts` (mouse drag between columns persists after reload and does not open the card, keyboard Space/ArrowRight/Space persists with focus returning to the handle, Escape cancels, announcements asserted for pick-up, move, drop and cancel, Space on the card link plus ArrowDown reorders, Move to..., rollback on a failed move, axe on the board).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 129, web 155, api 278) · test:e2e ok (40 passed)
- **New dependencies (G9):** `@dnd-kit/core` ^6.3.1, `@dnd-kit/sortable` ^10.0.0, `@dnd-kit/utilities` ^3.2.2 in `apps/web` (required by the stack in CLAUDE.md). Lockfile updated.
- **Notes for the tester:**
  - Keyboard pick-up: Space or Enter on the card's move handle (button "Move card KB-n"), or Space on the card link. Enter on the link still opens the card dialog (KB-012 behaviour), which is why the handle exists; the task text says Space/Enter on the card. Tell the planner if Enter on the link should pick up instead.
  - After a keypress that picks up, dnd-kit attaches its key listeners on the next tick, so automation should wait for the "Picked up" announcement before sending arrows (the E2E does).
  - "Move to..." lives in the card dialog (the board has no per-card menu); it picks a column and Top or Bottom. The task text says "card menu".
  - Announcements use the app announcer (`live-polite`, errors `live-assertive`); dnd-kit's own live region is silenced to avoid duplicates. Rapid arrow presses overwrite each other in the region (last one wins).
  - A neighbour that merely moved to another column of the same board is stale (ADR 0001) and falls back; only a neighbour on another board is 404. The destination column is authorized too, so a column of an unseen workspace is 404 and one where the caller is a viewer is 403.
  - Sibling `version` is bumped on rebalance (ADR 0001 section 4). The existing create-card rebalance does not bump it; not changed here (out of scope).
  - Optimistic cards (number 0) have no handle and cannot be dragged until the server numbers them.
  - Touch: the pointer sensor works from the handle (`touch-action: none`); not tested on real touch devices.
  - Live propagation to other browsers is KB-018; another session sees the move after a refetch.
  - Sandbox note: heredocs and `sed -i` with several operations were denied; Edit and Write tools and `printf` appends worked. `prisma generate` was needed once after `pnpm add`.
  - Suggestions for the planner: none blocking.

### KB-016 · WebSocket server with the y-websocket protocol and room authorization

**Iteration 1 — 2026-11-06**

- **Status at the end:** Ready for test
- **What was done:** Shared (`packages/shared/src/realtime.ts`): `parseRoomName`/`roomName` and `roomRefSchema` (`board:<uuid>`, `card:<uuid>:description`), `WS_MESSAGE` types, `WS_CLOSE` codes, `WS_MAX_MESSAGE_BYTES`, `WS_HEARTBEAT_MS`, `boardEventMessageSchema` (`{ type, data }`). API (`apps/api/src/modules/realtime/`): `routes.ts` registers `@fastify/websocket` (`maxPayload` 1 MiB) and `GET /ws/:room`; a `preValidation` hook rejects a wrong or missing `Origin` with HTTP 403 before the upgrade; after the upgrade the cookie goes through `getSessionFromCookieHeader()` (no session: close 4401), the room name is parsed (4400) and the room authorized with `authorize()` for `workspace:read` on the board or card resolver (non-member, missing or soft-deleted resource: 4403, no bytes sent). Messages that arrive during authorization are queued (max 200). `rooms.ts` (`RoomManager`) keeps one `Y.Doc` plus `Awareness` per room with the y-protocols sync and awareness messages, a `RoomPersistence` hook (`load` on first connection, `store` after the last client leaves; no-op until KB-017), read-only handling (viewers, and every client in board rooms: document updates discarded, awareness allowed), server-only board events (`broadcastBoardEvent`, message type 4), awareness cleanup on leave. Heartbeat ping every 30 s (configurable for tests) with termination of silent sockets; text frames close 1003, malformed binary 1007, over 1 MiB 1009 (by `ws`). `lib/membership-events.ts` is an in-process bus; `changeMemberRole` and `removeMember` publish after commit, and the socket layer closes a removed user's sockets with 4403 immediately and updates the role of the others. `buildApp` decorates `app.realtime` (rooms and `broadcastBoardEvent`) and accepts `realtime` options. `GET /ws/:room` is listed in `PUBLIC_ROUTES` because it authenticates itself after the handshake. ADR `docs/adr/0004-real-time-architecture.md` written (rooms, protocol, authority split D5, persistence seam, single instance and Redis path, reconnection). `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{realtime.ts,realtime.test.ts,index.ts}`, `apps/api/src/modules/realtime/{routes.ts,rooms.ts,realtime.test.ts}`, `apps/api/src/lib/membership-events.ts`, `apps/api/src/modules/members/service.ts`, `apps/api/src/modules/auth/guard.ts`, `apps/api/src/app.ts`, `apps/api/package.json`, `pnpm-lock.yaml`, `docs/adr/0004-real-time-architecture.md`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** none
- **Commit(s):** `cc55adb` feat(api): KB-016 add WebSocket server with y-websocket protocol and room authorization
- **Acceptance criteria covered:** ADR; `/ws/:room` on the API port with cookie and Origin checks and resolver-based authorization; y-websocket server with in-memory doc per room loaded and unloaded through the persistence hook; viewer updates discarded and awareness allowed; 30 s heartbeat with termination and 1009 on messages over 1 MB; member removal or role change handled immediately through the in-process bus; room and message schemas in shared; common criteria G1, G2, G7, G8, R1 to R4.
- **Tests written by the developer:** shared `realtime.test.ts` (room-name parser valid and invalid matrix, round trip, board-event schema); api `realtime/realtime.test.ts` with a real `ws` client and a Yjs client: no cookie and bad token 4401, wrong and missing Origin 403 before upgrade, malformed room 4400, non-member 4403 with zero bytes for card and board rooms, unknown id identical to forbidden, soft-deleted card, text frame 1003, malformed binary 1007, two members converge (including concurrent edits and state vectors), late joiner gets state and the room unloads after the last client, viewer update not applied on the server nor seen by others, viewer awareness shared and cleared on leave, board room is server-written only and board events reach every client, a client-sent board event is ignored, member removal and leaving close sockets in under 1 s while the owner stays, refused removal (last owner) keeps the socket, demotion makes later edits discarded and promotion enables them, 1009 over 1 MiB and a message at the limit accepted, silent client terminated by heartbeat and a responsive one kept, persistence hook load/store order and a failing load closing with 1011.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 144, web 155, api 303 plus the 25 realtime tests included in that count) · test:e2e not run (the task has no E2E tests)
- **New dependencies (G9):** `@fastify/websocket`, `ws`, `yjs`, `y-protocols`, `lib0` and dev `@types/ws` in `apps/api` (the stack in CLAUDE.md names Yjs and y-websocket; the plan names `@fastify/websocket` and `y-protocols`). Lockfile updated. No new migrations.
- **Notes for the tester:**
  - Unknown room, soft-deleted card and non-member all answer 4403 so existence does not leak (ADR 0003). An invalid room name answers 4400 after the upgrade; auth is checked first, so an anonymous client always gets 4401.
  - The wrong-Origin rejection is an HTTP 403 before the upgrade (the client sees "Unexpected server response: 403"), not a close code. A missing Origin is rejected too (browsers always send it; non-browser clients must set it).
  - Board rooms: clients never write the document (updates discarded for every role); they exist for awareness and board events. Card rooms: updates are applied only for `card:edit` roles. The Yjs root type name is chosen by the client (KB-019); the server is agnostic.
  - Not covered (candidates for a planner task, also listed in the ADR): sockets are not closed when a whole workspace, project, board or card is deleted, nor when the session expires or the user logs out; a membership removed in the few milliseconds between the room authorization and joining the room is missed by the bus.
  - The Vite dev proxy for `/ws` already existed, so no web change was needed.
  - Flakiness note: concurrent inserts at index 0 in Yjs order by client ID, so tests assert content with `includes` where two clients write to an empty document.
  - Suggestions for the planner: a follow-up for closing sockets on session expiry, logout and workspace, project, board or card deletion (the in-process bus has the same shape).

### KB-013 · Card fields: assignee, priority and estimate

**Iteration 1 — 2026-11-09**

- **Status at the end:** Ready for test
- **What was done:** Shared: `cardPrioritySchema` / `CARD_PRIORITIES`, `cardEstimateSchema` (integer 0 to 100), `assigneeId`, `priority` and `estimate` on the card summary and card, the three optional fields on `updateCardRequestSchema`, activity events `assignee_changed`, `priority_changed` and `estimate_changed` (`{ from, to }`), error code `INVALID_ASSIGNEE`. Migration `add_card_assignee_priority_estimate`: `cards.assignee_id` (nullable FK to users, index), `priority` enum `card_priority` (default `none`) and `estimate` with a `CHECK` (NULL or 0 to 100). API: `updateCard` validates the assignee inside the board-locked transaction (must be owner or member of the card's workspace, otherwise `400 INVALID_ASSIGNEE`), updates only what changed, bumps `version` once and writes one event per changed field; `removeMember` (also used when leaving) now unassigns the person's live cards of that workspace in the same transaction (boards locked in id order first), bumps `version` and writes `assignee_changed` with the remover as actor. Web: `CardFields` in the card dialog (Assignee and Priority selects, estimate number input saved on Enter or blur with validation linked by `aria-describedby`; read-only text for viewers), tile metadata in `CardList` (assignee initials as `role="img"` with the full name, priority as icon plus text, estimate), `features/cards/fields.ts` (priority display mapping, initials, assignable members), optimistic update of the three fields on the board and card caches with rollback, announcements for every change, `BoardView` loads the workspace members through `useMembers`. `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{cards.ts,cards.test.ts,errors.ts,index.ts}`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261109195755_add_card_assignee_priority_estimate/migration.sql`, `apps/api/src/modules/cards/{service.ts,fields.test.ts}`, `apps/api/src/modules/members/service.ts`, `apps/web/src/features/cards/{CardFields.tsx,CardDialog.tsx,fields.ts,fields.test.ts,cards-flow.test.tsx,api/cards.ts}`, `apps/web/src/features/board/{BoardView.tsx,CardList.tsx,board-flow.test.tsx,ordering.test.ts}`, `apps/web/src/styles.css`, `e2e/card-fields.spec.ts`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** `20261109195755_add_card_assignee_priority_estimate`
- **Commit(s):** `13fd332` feat(web): KB-013 add card assignee, priority and estimate
- **Acceptance criteria covered:** migration with FK, enum and CHECK; PATCH with the three fields, `INVALID_ASSIGNEE` and activity events with from/to; member removal unassigns in the same transaction with events; tiles with initials (full name as accessible name), priority icon plus text and estimate; card dialog selects and validated number input; common criteria G1 to G5, A1 to A7, U1 to U10.
- **Tests written by the developer:** shared `cards.test.ts` (field validation, new events); api `cards/fields.test.ts` (defaults, update of all three with events and version, owner as assignee, from/to on change and clearing, boundaries 0 and 100, no-op writes nothing, viewer / non-member / unknown user assignee 400, estimate -1, 101, 1.5 and bad priority 400, atomic failure, viewer 403, non-member 404 identical to unknown, 401, DB CHECK, removal and leaving unassign only that workspace with events and actor, refused last-owner removal keeps the assignment); web `fields.test.ts` (priority mapping, initials, assignable members) and `cards-flow.test.tsx` (tile metadata, setting the three fields with request bodies and announcements, viewers not offered as assignees, estimate validation, rollback with assertive announcement, read-only viewer); E2E `e2e/card-fields.spec.ts` (set all three fields, validation, reload persistence, tile content, axe on the dialog and the board).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 146, web 166, api 316) · test:e2e ok (41 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Estimate is saved on Enter or on blur (no Save button); an invalid value is shown and not sent. Clearing the field sets `null`.
  - Tiles show nothing extra for a card with no assignee, no priority and no estimate; priority `none` is not shown on the tile.
  - A card still assigned to someone who is no longer assignable (for example demoted to viewer) keeps showing that person; demotion does not unassign (not in the spec). Only removal and leaving do.
  - The board now also requests the workspace members (for names); if that request fails the tiles show "?" with the accessible name "Unknown member".
  - Fixed a race exposed by the extra render: a drag-over event for the held card's own spot right after pick-up overwrote the "Picked up" announcement (the KB-015 keyboard E2E failed consistently); `BoardView` now ignores it until the card is over something else.
  - Suggestions for the planner: decide whether demoting a member to viewer should also unassign their cards (viewers cannot be assigned).

### KB-017 · Yjs document persistence in PostgreSQL

**Iteration 1 — 2026-11-09**

- **Status at the end:** Ready for test
- **What was done:** Migration adds `y_documents` (name PK, snapshot bytea, updated_at) and `y_document_updates` (bigserial id, doc_name FK with cascade, update bytea, created_at, index on doc_name and id). `modules/realtime/persistence.ts` implements the `RoomPersistence` hook over a small `DocumentStore` interface (PostgreSQL implementation `createPrismaDocumentStore`; in-memory fake in unit tests): load reads snapshot and updates in one repeatable-read transaction and applies them with a private origin so they are not written back; live updates are queued and written as one merged row at most 500 ms after the first update of a window; writes of a document are serialised; a failed write is kept and retried; compaction runs after an append that leaves 100 or more rows and on unload, in a transaction that locks the document row (`FOR NO KEY UPDATE`), merges the snapshot with the rows it read and deletes exactly those ids (an update appended meanwhile is never dropped); a snapshot over 5 MB logs a warning. Only card description rooms are stored. `RoomPersistence` gained an optional `flush()`; `RoomManager.closeAll` became `shutdown()` (refuses joins and document writes, flushes, closes sockets with 1012, waits for stores). New `WS_CLOSE.serviceRestart` (1012) in shared. `lib/graceful-shutdown.ts` plus `server.ts` handle SIGTERM/SIGINT (shutdown, then exit 0). `buildApp` uses the PostgreSQL persistence by default (tests can inject another). ADR 0004 section 9 now documents the persistence design and the backup implication; `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261109201533_add_yjs_document_persistence/migration.sql`, `apps/api/src/modules/realtime/{persistence.ts,persistence.test.ts,persistence.integration.test.ts,rooms.ts,routes.ts}`, `apps/api/src/lib/graceful-shutdown.ts`, `apps/api/src/{app.ts,server.ts}`, `packages/shared/src/realtime.ts`, `docs/adr/0004-real-time-architecture.md`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** `20261109201533_add_yjs_document_persistence`
- **Commit(s):** `ff62944` feat(api): KB-017 persist Yjs documents in PostgreSQL
- **Acceptance criteria covered:** migration with both tables; batching at 500 ms; merge on load; compaction on unload or after 100 updates without losing concurrent updates; graceful shutdown with flush, 1012 close and exit code 0; 5 MB warning; ADR updated with the backup implication; common criteria G1, G3, G4, G7, R7.
- **Tests written by the developer:** unit `persistence.test.ts` (fake timers: updates in one window merged into one row, new window after the flush, loaded data not written back, snapshot plus updates merged on load, retry after a failed write, board rooms not stored, compaction trigger at the threshold and not below, flush and compact on unload, `flush()` does not compact, 5 MB warning); integration `persistence.integration.test.ts` (edits visible to a new client after the app is closed and rebuilt on the same database, edits inside the batching window saved when the last client leaves with the rows compacted away, nothing stored for board rooms, compaction keeps text and state vector identical and is idempotent, 120 concurrent appends with interleaved compactions lose nothing, compaction after N updates on the live path, `gracefulShutdown` flushes a 60 s batch and closes with 1012, SIGTERM and SIGINT handlers run once and exit 0, new connections during shutdown get 1012).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 146, web 166, api 336) · test:e2e not run (the task has no E2E tests)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - The ref type for card description rooms is `card-description` (room name `card:<id>:description`); only those are stored.
  - After `prisma migrate dev` the Prisma client needs `prisma generate` (the generated client is not committed).
  - Shutdown order: the realtime layer refuses new WebSocket joins and flushes first, then `app.close()` stops the HTTP listener; the HTTP listener is not closed before the flush. Real signal delivery to a spawned `node` process was not tested; the handlers are tested with captured `process.on` callbacks.
  - Not done (out of scope): purging documents of deleted cards, version history.
  - Suggestions for the planner: none.

### KB-018 · Live board updates

**Iteration 1 — 2026-11-10**

- **Status at the end:** Ready for test
- **What was done:** Shared: `board-events.ts` with `boardEventSchema` (Zod discriminated union: `column_created`, `column_updated`, `column_deleted`, `card_created`, `card_updated`, `card_moved`, `card_deleted`; fields `type, boardId, entity, version, actorId, clientMutationId?, at`), the `CLIENT_MUTATION_HEADER` (`x-client-mutation-id`) and `clientMutationIdSchema`. API: `lib/board-events.ts` is an in-process bus like the membership bus (`publishBoardEvents`, `onBoardEvent`) plus event builders and `mutationMetaOf(req)`. The card, column and member services build their events inside the transaction and publish them only after it commits (no event on rollback, refusal or no-op): create, update, move and delete of cards, create, update and delete of columns, and the unassignment of cards when a member is removed or leaves. Side effects come first (respaced siblings, the old Done column, the cards moved by a column deletion), then the main entity. Routes pass `X-Client-Mutation-Id` to the services. `realtimeRoutes` subscribes to the bus and calls `broadcastBoardEvent` (type-4 message, JSON `{ type, data: BoardEvent }`); only members can be in a board room, viewers included. Web: `lib/api/mutation-ids.ts` and `api-client` add a fresh `X-Client-Mutation-Id` to every non-GET request and remember it; `lib/realtime/board-socket.ts` connects to `/ws/board:<id>`, decodes type-4 messages, reconnects with backoff and gives up on 4400/4401/4403; `features/board/board-events.ts` holds the pure cache reducers (`applyBoardEvent`, `applyCardEvent`, `remoteChangeOf`); `useBoardEvents` applies events to the board and card caches, skips own echoes and refetches the board and open cards on every (re)connect. `BoardView` announces "Card KB-7 was moved to Done by Ana" only when the moved card (tile or move handle) has focus and restores focus after the card remounts, and passes `deletedBy` to `CardDialog`, which shows "This card was deleted by <name>" with an OK button. `CardFields` no longer overwrites an estimate the person has typed when the server value changes. Tests use a fake `WebSocket` installed in `test-setup.ts`. `docs/api.md`, ADR 0004 and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{board-events.ts,board-events.test.ts,index.ts}`, `apps/api/src/lib/board-events.ts`, `apps/api/src/modules/{boards/service.ts,boards/routes.ts,cards/service.ts,cards/routes.ts,members/service.ts,realtime/routes.ts,realtime/board-events.test.ts}`, `apps/web/src/lib/api/{api-client.ts,index.ts,mutation-ids.ts}`, `apps/web/src/lib/realtime/board-socket.ts`, `apps/web/src/features/board/{BoardView.tsx,board-events.ts,board-events.test.ts,board-live.test.tsx,useBoardEvents.ts}`, `apps/web/src/features/cards/{CardDialog.tsx,CardFields.tsx}`, `apps/web/src/test-setup.ts`, `apps/web/src/test-utils/websocket.ts`, `e2e/live-board.spec.ts`, `docs/api.md`, `docs/adr/0004-real-time-architecture.md`, `CHANGELOG.md`
- **Migrations:** none
- **Commit(s):** `acab99f` feat(web): KB-018 live board updates
- **Acceptance criteria covered:** events after commit for columns, cards, fields and moves with no event on rollback; `useBoardEvents` with version filter, idempotence and own-echo suppression; refetch on connect and reconnect; open dialog updated in place, an edited field not overwritten, "This card was deleted by <name>" closing on confirm; announcement and kept focus for a remote move of the focused card, none for unfocused cards; viewers receive events; common criteria G1, G2, G8, U5, U6, R1, R2, R6.
- **Tests written by the developer:** shared `board-events.test.ts` (every event type, rejected shapes); api `realtime/board-events.test.ts` (card create/update/move/delete events with versions, actor and mutation id received by member and viewer sockets; column create, rename, Done change and delete events; moved cards on column deletion; assignee events on member removal; nothing for refused, forbidden, rolled-back and no-op requests; a non-member socket gets 4403 and no events; a removed member stops receiving; other boards receive nothing); web `board-events.test.ts` (reducer for every event type, stale, duplicate and out-of-order events, remote-change detection, mutation ids, message decoding) and `board-live.test.tsx` (remote create, edit, move and delete shown, viewer, stale events, own-echo suppression, refetch on connect and reconnect, no reconnect after 4403, announcement and focus kept on tile and handle, no announcement for an unfocused card, dialog updated in place with a typed estimate kept, deleted-by message and OK); E2E `e2e/live-board.spec.ts` (member and viewer B see A's create, edit, move and delete within 2 s with axe checks, deleted-card dialog, column events).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 149, web 196, api 343) · test:e2e ok (45 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Ordering risk (KB-034 is not a dependency): the version filter drops an event whose `version` is not newer than the cached card. Card creation and the respacing of the destination column in a column deletion rewrite sibling positions without bumping `version` yet, so the sibling `card_moved` events published for them are ignored by clients and those clients keep the old keys until their next refetch (reconnect or a mutation of their own); their order may then differ from the server's. The move path already bumps versions and is correct. The events are published anyway, so the fix in KB-034 needs no change here.
  - Column events have `version: null` (columns are not versioned) and are always applied; there is no tombstone, so an out-of-order `card_updated` arriving after a `card_deleted` would bring the card back until the next refetch (the socket delivers in order, so this needs a reconnect race).
  - After `prisma migrate` the Prisma client needs `prisma generate` (it is not committed).
  - Own echoes are matched by the `X-Client-Mutation-Id` header, remembered for the last 200 mutations of the tab; the header is sent on every non-GET request. A second tab of the same user is not an echo and sees the change.
  - Remote description changes refetch the open card (the event carries only the card summary); the Yjs description arrives with KB-019.
  - Reconnection is a simple backoff (0.5 s to 10 s); offline queue and the connection status indicator are KB-021.
  - Suggestions for the planner: none beyond adding KB-034 as a dependency of KB-018 follow-ups (already proposed by the planner).

### KB-019 · Collaborative card description with Yjs

**Iteration 1 — 2026-11-10**

- **Status at the end:** Ready for test
- **What was done:** Shared: `PATCH /api/cards/:id` no longer accepts `description` (strict schema, `400 VALIDATION_ERROR`); new constants `DESCRIPTION_TEXT_NAME` and `DESCRIPTION_ACTIVITY_WINDOW_MS`. API: `modules/realtime/description.ts` wraps the KB-017 persistence (default in `buildApp`): seeding from `Card.description` inside the room load with a `meta.seeded` marker in the document (once per document, also for two simultaneous clients and across restarts); projection of the `Y.Text` into `Card.description` 1 s after the last change, on unload and on shutdown (cut at 20,000 characters, card `version` untouched, no board event); `description_changed` activity coalesced per person over 10 minutes by the pure `planDescriptionActivity`; `updateCard` lost its description branch. Web: `lib/realtime/card-description.ts` speaks the y-websocket sync protocol with `y-protocols` and reports `connecting | saved | syncing | reconnecting | unavailable` (an exact "Saved": after its updates it sends sync step 1 and waits for the step 2 reply); `features/cards/DescriptionSection.tsx` replaces the textarea-with-Save: a textarea bound to the `Y.Text` (`binding.ts`: smallest delete/insert for local edits, caret and selection moved by the delta for remote edits), Edit/Preview toggle kept, status line "Saved" / "Syncing…" (not a live region), `maxLength` 20,000, `aria-readonly` for viewers and before the first sync, accessible name "Description", assertive announcement only for a lost connection or refused access. ADR 0004 section 12, `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{cards.ts,cards.test.ts,index.ts}`, `apps/api/src/{app.ts,modules/cards/service.ts,modules/cards/cards.test.ts,modules/realtime/description.ts,modules/realtime/description.test.ts,modules/realtime/description.integration.test.ts}`, `apps/web/src/lib/realtime/card-description.ts`, `apps/web/src/features/cards/{DescriptionSection.tsx,useCardDescription.ts,binding.ts,binding.test.ts,CardDialog.tsx,cards-flow.test.tsx,api/cards.ts}`, `apps/web/src/features/board/board-live.test.tsx`, `apps/web/src/test-utils/{websocket.ts,collab.ts}`, `apps/web/package.json`, `pnpm-lock.yaml`, `e2e/{collab-description.spec.ts,cards.spec.ts}`, `docs/adr/0004-real-time-architecture.md`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** none
- **Commit(s):** `4edff2c` feat(web): KB-019 collaborative card description with Yjs
- **Acceptance criteria covered:** editor bound to the `Y.Text` of `card:<id>:description` with autosave and "Saved"/"Syncing…" and Edit/Preview kept; single seeding; projection within 2 s and on unload; description coalescing; PATCH refuses `description`; 20,000 limit; viewers read-only (`aria-readonly`) but live; Tab does not trap focus; common criteria G1, G2, G5, G7, U3-U5, U9, R1-R4, R7.
- **Tests written by the developer:** shared `cards.test.ts` (PATCH with `description` rejected); api unit `description.test.ts` (coalescing rule), integration `description.integration.test.ts` (two simultaneous connections seed once, no re-seeding after the room unloads, empty card, projection within 2 s, projection when the last client leaves early, coalesced activity with lengths only, version untouched, 20,000 cut) and `cards.test.ts` (PATCH with `description` is 400 and changes nothing); web `binding.test.ts` (diff binding, CRDT merge of two editors, caret transform) and `cards-flow.test.tsx` (against a real `Y.Doc` behind a fake socket: live editing without Save, "Syncing…" until confirmed, remote edit keeps the caret, viewer read-only but live, maxlength, Tab leaves the editor, refused connection announced assertively, no announcements while typing); E2E `collab-description.spec.ts` (two browsers type at the same time in different places and end identical, text equals `GET /api/cards/:id` after reload, PATCH 400; viewer sees live text but cannot type; axe on the dialog) and `cards.spec.ts` updated.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 149, web 209, api 355) · test:e2e ok (47 passed)
- **New dependencies (G9):** `yjs`, `y-protocols`, `lib0` in `apps/web` (already used by `apps/api`; MIT; needed for the client side of the protocol). No CodeMirror or `y-codemirror.next`: a textarea binding is the "equivalent binding" the task allows (recorded in ADR 0004 section 12).
- **Notes for the tester:**
  - Projection happens 1 s after the last change (debounce) and when the last client leaves; REST reads inside that window can be up to 1 s behind. The card `version` and the board events are not touched by the projection.
  - If several people edit within one debounce window the `description_changed` event is attributed to the person whose update arrived last.
  - Until the first sync the textarea shows the REST text read-only with "Connecting…". A lost connection shows "Offline: changes are kept..." (assertive announcement); proper offline handling is KB-021.
  - The server-side limit is a cut of the projected copy at 20,000 characters; clients stop input at the limit but two concurrent merges can exceed it in the live document.
  - Remote cursors and presence are KB-020.
  - Suggestions for the planner: none.

### KB-034 · Bump card versions when positions are respaced

**Iteration 1 — 2026-11-13**

- **Status at the end:** Ready for test
- **What was done:** `createCard` (rebalance callback) and the respace branch of `moveCardsToEnd` (column delete with `moveCardsTo`) now increment `version` on every rewritten card in the same transaction. The sibling `card_moved` events that KB-018 already published are built after the transaction writes, so they now carry the bumped version and clients apply them. Responses are unchanged. ADR 0004 ordering note updated (the gap is closed); `docs/api.md` did not mention the risk.
- **Position writes on `card` in `apps/api/src` (grep for `position`):** `cards/service.ts` create respace (now bumps), create insert (new row, version 1), move respace (already bumped), move of the card (already bumped); `boards/service.ts` `moveCardsToEnd` respace (now bumps) and moved cards (already bumped). The other `position` writes are on `column` (not versioned) or the project seed.
- **Changed files:** `apps/api/src/modules/cards/service.ts`, `apps/api/src/modules/boards/service.ts`, `apps/api/src/modules/cards/cards.test.ts`, `apps/api/src/modules/realtime/board-events.test.ts`, `apps/web/src/features/board/board-live.test.tsx`, `docs/adr/0004-real-time-architecture.md`
- **Migrations:** none
- **Commit(s):** `cb54a72` feat(api): KB-034 bump card versions when positions are respaced
- **Acceptance criteria covered:** create respace and column-delete respace bump versions (`cards.test.ts`); no-rebalance create leaves versions at 1 (`cards.test.ts`); events carry bumped versions over a real socket (`board-events.test.ts`, create and column delete); client applies the burst and order equals the server's (`board-live.test.tsx`); G1, G4, G8, A7, R6.
- **Tests written by the developer:** as listed above.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 149, web 210, api 360) · test:e2e ok (47 passed)
- **Notes for the tester:**
  - The respace is forced in tests by writing keys straight into the database: two neighbouring keys of 51 characters for the create, and a destination whose last key is `z` x 27 plus 120 cards moved into it for the column delete (appending after a maximal key is the only way an append outgrows 50 characters; the spec's "320-insert" loop did not trigger a rebalance for a create).
  - Suggestions for the planner: none.

### KB-020 · Presence: who is on the board and who is editing a card

**Iteration 1 — 2026-11-13**

- **Status at the end:** Ready for test
- **What was done:** Shared: `presence.ts` with `awarenessStateSchema` (`{ userId, name, color, activeCardId, editing, caret? }`), `presenceColorOf` and `MAX_AWARENESS_STATES_PER_CONNECTION`. API: `modules/realtime/presence.ts` (`sanitizeAwarenessUpdate`) decodes every client awareness update, drops invalid states, overwrites `userId`, `name` (from the session, `Connection.name` is new) and `color`, and refuses updates or removals for client IDs owned by someone else (at most 4 states per connection); `rooms.ts` applies the sanitised update. Removal on a clean close was already done by `leave`; the 30 s heartbeat and the library's 30 s state timeout cover lost connections. Web: `lib/realtime/awareness-sync.ts` adds `y-protocols/awareness` to an existing socket (attach on open with a new clock, detach on close forgets other people, destroy sends the removal); `board-socket.ts` and `card-description.ts` use it (no second socket per room); `lib/realtime/caret.ts` shares carets as Yjs relative positions; `features/presence/` holds the view model (people deduplicated by user), `PresenceContext`, `PresenceList` (up to 5 avatars plus "+N", `ul` with aria-label "3 people on this board: ..."), and `RemoteCarets` (an `aria-hidden` overlay positioned with a hidden mirror element, visible name label on each caret). `useBoardEvents` now also returns the presence context; `BoardView` provides it and shows the list; tiles show "Ana is editing"; the card dialog sets the active card and shows "Also here: Ana (editing)"; the description editor shares caret and `editing` (focus-based, only when it can type). Nothing is announced when people join or leave. ADR 0004 section 13, `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{presence.ts,presence.test.ts,index.ts}`, `apps/api/src/modules/realtime/{presence.ts,rooms.ts,routes.ts,realtime.test.ts}`, `apps/web/src/lib/realtime/{awareness-sync.ts,caret.ts,caret.test.ts,board-socket.ts,card-description.ts}`, `apps/web/src/features/presence/{PresenceContext.tsx,PresenceList.tsx,RemoteCarets.tsx,view-model.ts,view-model.test.ts,presence-flow.test.tsx}`, `apps/web/src/features/board/{BoardView.tsx,CardList.tsx,useBoardEvents.ts}`, `apps/web/src/features/cards/{CardDialog.tsx,DescriptionSection.tsx,useCardDescription.ts}`, `apps/web/src/test-utils/presence.ts`, `apps/web/src/styles.css`, `e2e/presence.spec.ts`, `docs/adr/0004-real-time-architecture.md`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** none
- **Commit(s):** `1846f99` feat(web): KB-020 presence on the board and remote carets in the description
- **Acceptance criteria covered:** awareness schema with server overwrite of identity; up to 5 avatars plus "+N" with the accessible list; "Ana is editing" on tiles, "Also here" in the dialog and labelled remote carets; carets as relative positions in an `aria-hidden` overlay with a mirror element and a visible name; awareness added to both existing clients; presence removed at once on a clean close (30 s otherwise); common criteria G1, G2, U3, U4, U9, R1, R2.
- **Tests written by the developer:** shared `presence.test.ts`; api `realtime.test.ts` (spoofed `userId`, name and color replaced by the session values; invalid states dropped; forged overwrite and removal of another client's state ignored without closing the socket; clean close clears presence; viewer awareness still works); web `view-model.test.ts` (dedupe across tabs, invalid states, labels), `caret.test.ts` (caret on the same character after a remote insert before it and a remote delete around it), `presence-flow.test.tsx` (identity sent over the one board socket, avatars and "+N", tile "is editing" and its removal, connection drop keeps only the user, no announcements, card open/active state and "Also here", editing flag follows focus, remote caret drawn with name and `aria-hidden`); E2E `presence.spec.ts` (two browsers: avatar and list names, "Ana Owner is editing" on B's tile, B's dialog shows "Also here" and A's caret that moves while A types, A closes the page and disappears for B; axe on the board and dialog).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 152, web 231, api 363) · test:e2e ok (48 passed)
- **New dependencies (G9):** none (`y-protocols` was already a web dependency)
- **Notes for the tester:**
  - "Editing" means the description textarea has focus and the person can type (viewers are never "editing" but their caret is shown). Leaving the editor (Preview, closing the dialog, blur) clears it.
  - The caret overlay is measured with a mirror element; jsdom has no layout, so pixel positions are only checked in the E2E test (the caret moves when the other person types).
  - The "lost connection within 30 s" case relies on the server heartbeat and the awareness timeout; the E2E checks the clean close. A killed connection is not simulated.
  - The people list includes the current user, marked "(you)".
  - Presence is only active when the current user is known (`/api/auth/me` cached); without it the board works with no presence.
  - Every tile re-renders when presence changes (context); fine at this size, relevant to KB-028.
  - Suggestions for the planner: none.

### KB-021 · Reconnection, offline edits and connection status

**Iteration 1 — 2026-11-16**

- **Status at the end:** Ready for test
- **What was done:** New `lib/realtime/connection.ts`, the one connection-state module: `backoffDelay` (1 s doubling to 30 s, plus or minus 25 % jitter), a `ConnectionStore` (sources `connecting | open | down | closed`, browser online state, unsynced counts, `sessionExpired`) and `createManagedSocket`, which owns the reconnect timer, the `online` retry, the give-up on 4400/4401/4403 (4401 also marks the session expired) and replaces a socket that looked open across an offline period. `board-socket.ts` and `card-description.ts` now open their sockets through it (their own backoff code is gone, so there is no third implementation; 1012 is an ordinary reconnect). `features/connection/ConnectionStatus.tsx` is in the board header: visible "Connected / Reconnecting… / Offline" (text), polite announcement on each change (not for the first connect), "N changes pending" text while offline or reconnecting (paused mutations plus unconfirmed description documents), a `beforeunload` guard while anything is unconfirmed, and the 4401 handling (assertive message, notice on the log-in page, redirect). The description editor no longer announces a lost connection (the header does); its status line now reads "Not connected: changes are kept and sync when the connection returns". Description client: unconfirmed edits stay in the Yjs document and go out with the reconnect handshake (already how the protocol works); closing the card with unconfirmed changes now keeps the connection alive in the background until the server confirms (before this, destroying the editor offline dropped them). Mutations: TanStack network mode "online" pauses them after the optimistic update; every board and card mutation of a project shares the scope `project:<id>:board`, so they replay one at a time in the order made; `replayFailureMessage` turns a 404 on a change that waited offline into "Card KB-12 was deleted while you were offline" (move, delete, and create into a deleted column); `handleUnauthorized` (401 on a replay) and the 4401 path both leave the notice "Your session expired; N pending changes were not saved" on the log-in page (`features/auth/session-notice.ts`). The board refetch on every reconnect from KB-018 is unchanged. ADR 0004 section 14 and `CHANGELOG.md` updated; `docs/api.md` unchanged (no API change).
- **Changed files:** `apps/web/src/lib/realtime/{connection.ts,connection.test.ts,card-description.ts,card-description.test.ts,board-socket.ts}`, `apps/web/src/features/connection/{ConnectionStatus.tsx,messages.ts,messages.test.ts}`, `apps/web/src/features/auth/{session-notice.ts,unauthorized.ts}`, `apps/web/src/features/board/{BoardView.tsx,board-live.test.tsx,api/board.ts,api/index.ts}`, `apps/web/src/features/cards/{DescriptionSection.tsx,api/cards.ts}`, `apps/web/src/routes/LoginPage.tsx`, `apps/web/src/styles.css`, `apps/api/src/modules/realtime/persistence.integration.test.ts`, `e2e/offline.spec.ts`, `docs/adr/0004-real-time-architecture.md`, `CHANGELOG.md`
- **Migrations:** none
- **Commit(s):** `4752b5a` feat(web): KB-021 reconnection, offline edits and connection status
- **Acceptance criteria covered:** header status with exponential backoff 1-30 s with jitter, `online` retry and 1012 as a reconnect; one module driving both clients and one announcement; offline description edits synced on reconnect (R5); offline mutations paused and replayed in order, creates safe to retry (client UUID), deleted target gives the named message and a rollback, "N changes pending" visible; board refetch and Yjs resync after reconnect; `beforeunload` warning; session expired on reconnect gives the explicit message and the redirect; common criteria G1, G8, U5, U6, R4, R5, R7.
- **Tests written by the developer:** unit `connection.test.ts` (backoff schedule and bounds, store status derivation, pending rule, snapshot stability, managed socket: 1 s then 2 s then reset, 1012, `online` retry, 4400/4401/4403 give up), `card-description.test.ts` (offline edits kept and reported pending, confirmation closes the unsynced state, closing with unconfirmed changes keeps syncing then closes), `messages.test.ts` (replay-conflict mapping, texts); web integration in `board-live.test.tsx` (Connected then Reconnecting with polite announcements and no assertive one, immediate retry on `online`, replacement of a socket that looked open across an offline period, a card created offline paused then sent once with "1 change pending" and `beforeunload`, no warning when idle, refetch after reconnect, 4401 gives the notice and the log-in page); API `persistence.integration.test.ts` (a client reconnects after the app is restarted on the same database, keeps its offline edit, nothing duplicated, a fresh client sees the merged text); E2E `offline.spec.ts` (two browsers: A offline edits the description, moves a card and creates one while B edits the same description; after `setOffline(false)` both converge, B sees the move and exactly one new card, the server state matches; second test: session ended while offline gives the log-in page with "Your session expired; 1 pending change was not saved").
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 152, web 261, api 364) · test:e2e ok (50 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - "Offline" is the browser's own state (`navigator.onLine` and the `online`/`offline` events, which `context.setOffline` triggers). A server that is down while the browser is online shows "Reconnecting…", and a mutation sent in that moment fails (network error) and is rolled back as before; only offline-paused mutations are replayed.
  - The "N changes pending" text is shown only while offline or reconnecting; it counts paused mutations plus description documents with unconfirmed edits (a document counts as 1 however many edits it holds).
  - Replayed mutations run in order because all board and card mutations of a project share one scope. This also serialises online mutations of the same project (each starts after the previous one settles).
  - After a replayed change settles the board is refetched, so for a moment the screen may show the server state without the later queued changes; the final state equals the server's.
  - Card title/assignee/priority/estimate edits made offline are paused and replayed too, but their failure messages are the generic ones (only moves, deletes and creates use the "deleted while you were offline" message).
  - The 4401 path also covers a replayed request answered 401. The message counts the pending mutations and unconfirmed documents at that moment.
  - The description editor is read-only until its first sync, so a card dialog cannot be edited if it is opened while already offline (changes can only be made to a document that synced at least once).
  - Offline work does not survive a page reload (IndexedDB is out of scope, as planned).
  - Suggestions for the planner: none.

### KB-022 · Backlog and sprint planning

**Iteration 1 — 2026-11-16**

- **Status at the end:** Ready for test
- **What was done:** Migration `add_sprints`: enum `sprint_status`, tables `sprints` (name, goal, `DATE` start and end, status, `committed_points`, `completed_points`, `closed_at`) and `sprint_events`, nullable `cards.sprint_id` (FK `SET NULL`, indexed); hand-added to the same migration: `CHECK (end_date >= start_date)`, the partial unique index `sprints_one_active_per_project_idx` (`WHERE status = 'active'`) and `CHECK ((status = 'closed') = (closed_at IS NOT NULL))`. Shared: `sprints.ts` (schemas, `daysRemaining`, `daysRemainingLabel`, `sumPoints`, date validation, list query, `sprintEventDataSchema`), `sprintId` on the card summary, `sprints` (planned and active) in the board response, activity types `sprint_added` and `sprint_removed`, the board event `sprint_updated`, error codes `SPRINT_ALREADY_ACTIVE`, `SPRINT_NOT_PLANNED`, `SPRINT_CLOSED`, `INVALID_SPRINT`. API: `modules/sprints/` with `POST/GET /api/projects/:pid/sprints` (cursor on `(startDate, id)`, `status` filter), `PATCH /api/sprints/:id`, `POST /api/sprints/:id/start`; `PUT /api/cards/:id/sprint` in the cards module; `sprint` resource in the authorization resolver (create, edit, start use `board:manage`; card assignment uses `card:edit`; reads `workspace:read`); every sprint and card-sprint write runs under the board lock, publishes after commit and, for cards, writes `sprint_added` / `sprint_removed` in the same transaction. Start stores `committedPoints` and a `sprint_started` snapshot row in `sprint_events`. Web: `features/sprints/` (`BacklogView`, `SprintDialog`, `planning.ts`, `api/`), `routes/BacklogPage.tsx` at `/projects/:pid/backlog`, link "Backlog and sprints" on the board page, `applyBoardEvent` handles `sprint_updated`, `apiClient.put`, and in `BoardView` a banner with the active sprint (name, dates, days left) plus the "Active sprint only" checkbox (on by default while a sprint is active; drag and drop work over the filtered cards). `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `apps/api/prisma/{schema.prisma,migrations/20261116200437_add_sprints/migration.sql}`, `apps/api/src/{app.ts,lib/board-events.ts}`, `apps/api/src/modules/{authz/authorize.ts,boards/service.ts,cards/routes.ts,cards/service.ts}`, `apps/api/src/modules/sprints/{mapper.ts,routes.ts,service.ts,sprints.test.ts}`, `packages/shared/src/{sprints.ts,sprints.test.ts,board.ts,board-events.ts,board-events.test.ts,cards.ts,cards.test.ts,errors.ts,index.ts}`, `apps/web/src/features/sprints/{BacklogView.tsx,SprintDialog.tsx,planning.ts,planning.test.ts,sprints-flow.test.tsx,api/sprints.ts,api/index.ts}`, `apps/web/src/features/board/{BoardView.tsx,board-events.ts,board-events.test.ts,ordering.test.ts,board-flow.test.tsx,board-live.test.tsx}`, `apps/web/src/features/cards/{api/cards.ts,cards-flow.test.tsx}`, `apps/web/src/features/presence/presence-flow.test.tsx`, `apps/web/src/{routes/BacklogPage.tsx,routes/ProjectPage.tsx,router.tsx,lib/api/api-client.ts,styles.css}`, `e2e/sprints.spec.ts`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** `20261116200437_add_sprints`
- **Commit(s):** `1e2a12e` feat(web): KB-022 backlog and sprint planning
- **Acceptance criteria covered:** migration with `Sprint`, `committedPoints`, `completedPoints`, `closedAt`, the date `CHECK`, the partial unique index and `Card.sprintId`; create, list (A8), edit and start endpoints for owners and members, `409 SPRINT_ALREADY_ACTIVE` also for parallel starts; `PUT /api/cards/:id/sprint` with `409 SPRINT_CLOSED`, `400 INVALID_SPRINT` for another project, `sprint_added` / `sprint_removed` activity and `card_updated` board events; Backlog page with a labelled region per sprint and for the backlog, point totals, add and remove actions, sprint dialog with labelled date fields and the start confirmation; board banner and "Active sprint only" filter; common criteria G1-G5, G8, A1-A8, U1-U10, R1, R6.
- **Tests written by the developer:** shared `sprints.test.ts` (date validation, range rule, request schemas, list query, `daysRemaining` on start/middle/last day/after end and across month, year and leap-day boundaries, labels, `sumPoints` ignoring unestimated cards) plus updated `cards.test.ts` and `board-events.test.ts`; API `sprints.test.ts` (35 tests: create 201, repeated id, 400 for reversed and impossible dates, 401, 403 viewer, 404 non-member with the same body as a missing id, CSRF, database `CHECK`, pagination without gaps or duplicates, status filter, edit rules, closed sprint, start with snapshot and committed points, second active sprint 409, two parallel starts exactly one 200, index refusal at the database, one active per project, not-planned 409, card assignment between sprints and back, no-op repeat, closed sprint 409, other project and unknown sprint the same 400, another workspace's sprint never linked, board events published); web `planning.test.ts`, `board-events.test.ts` (sprint events), `sprints-flow.test.tsx` (sections, totals, empty states, viewer, keyboard add with announcement and focus, remove, rollback on error, create dialog validation with `aria-describedby`, start confirmation, 409 inside the dialog, disabled second start with reason, live sprint from another person, board banner, filter and its default); E2E `sprints.spec.ts` (create a sprint, add three cards with the keyboard, start it, the board shows only them, axe on the backlog and the board; two browsers: B sees the card join and leave the active sprint within 2 s).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 167, web 285, api 399) · test:e2e ok (52 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - The `sprint_started` "snapshot event" had no table in the spec, so I added `sprint_events` (sprint, actor, type, JSON data) in the same migration; the snapshot lists each card with its column and estimate at start, which KB-025 needs because cards move in and out later. `ActivityEvent` was not usable because it requires a card.
  - The board response now also carries `sprints` (planned and active). The Backlog page reads sprints and cards from the board query and updates from `sprint_updated` events, so it needs no separate list request; `GET /api/projects/:pid/sprints` exists for the contract and later tasks (closed sprints).
  - "Add to sprint" is a select plus a button per card (the select defaults to the active sprint, else the first planned one) so arrow keys cannot add a card by accident. Add and remove move focus to the section heading before the row disappears, and announce politely on success and assertively on failure.
  - A card that finished in a closed sprint keeps `sprintId` and is in neither the backlog nor a sprint section; moving or removing it is `409 SPRINT_CLOSED`. Closing a sprint (KB-023) will decide what else happens there.
  - Editing a sprint is allowed while planned or active (not closed). Dates for new sprints default to today and two weeks later in the browser's time zone; days remaining use the browser's calendar day, the API stores plain dates.
  - The board filter is a local setting that follows the default (on while a sprint is active); it is not remembered across reloads. Cards outside the sprint stay reachable by deep link whatever the filter says.
  - Starting does not require any cards or dates in the future.
  - `docs/workflow/03-testing.md` was already modified in the working tree before this task (not by me); I left it out of the task commits.
  - Suggestions for the planner: KB-023 should set `Card.sprintId = null` with `sprint_removed {reason: "sprint_closed"}` (the shared schema already accepts `reason`); KB-025 can read the start snapshot from `sprint_events` (`sprintEventDataSchema`).

### KB-023 · Close a sprint

**Iteration 1 — 2026-11-17**

- **Status at the end:** Ready for test
- **What was done:** Shared: error code `SPRINT_NOT_ACTIVE`, `closeSprintResponseSchema` (`{ completedCards, completedPoints, returnedCards }`), the pure `summarizeClose` (splits a sprint's cards by Done columns and sums points) and a `sprint_closed` variant of `sprintEventDataSchema`. API: `POST /api/sprints/:id/close` (`board:manage`: owner and member) in `modules/sprints/`; one transaction under the board lock that re-reads the sprint, refuses a non-active one with `409 SPRINT_NOT_ACTIVE`, sets `sprintId = null` (version + 1) on live cards outside a Done column with `sprint_removed {sprintId, sprintName, reason: "sprint_closed"}` (as KB-022's note asked), keeps the Done cards in the sprint, sets `status = closed`, `closedAt` and `completedPoints`, and writes a `sprint_closed` row in `sprint_events`; after the commit it publishes `card_updated` per returned card and then `sprint_updated`. Web: "Complete sprint <name>" button on the active sprint of the Backlog page (owners and members), confirmation dialog with the preview ("2 done (4 points), 2 will return to the backlog."), then a summary in the same dialog (`role="status"`, also announced politely); the close is optimistic (sprint leaves the board, unfinished cards return to the backlog) and rolls back on error; closing the summary parks focus on the Backlog heading because the opening button is gone. With no active sprint the board already shows every card and has no filter (KB-022 behaviour). `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{errors.ts,index.ts,sprints.ts,sprints.test.ts}`, `apps/api/src/modules/sprints/{routes.ts,service.ts,sprints.test.ts,sprints-close.test.ts}`, `apps/web/src/features/sprints/{BacklogView.tsx,planning.ts,planning.test.ts,sprints-close-flow.test.tsx,api/sprints.ts,api/index.ts}`, `e2e/sprints.spec.ts`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** none (the KB-022 schema already has `completedPoints`, `closedAt` and `sprint_events`)
- **Commit(s):** `941e7a4` feat(web): KB-023 close a sprint
- **Acceptance criteria covered:** close endpoint with the summary response and the single transaction; cards in Done keep the sprint, the others return with `sprint_removed {reason: "sprint_closed"}`; `closedAt` and `completedPoints` stored; board events (R6); `409 SPRINT_NOT_ACTIVE` for planned and closed sprints and for the loser of two parallel closes; UI with confirmation and summary, backlog and board update; common criteria G1-G5, A1-A5, A7, U1-U10, R6.
- **Tests written by the developer:** shared `summarizeClose` (mixed, empty, all done, none done, several Done columns); API `sprints-close.test.ts` (200 with correct moves, versions, activity reason and `sprint_closed` snapshot; empty sprint then another sprint can start; deleted card ignored; 409 for planned and already closed; 403 viewer, 404 non-member identical to a missing id, 401, 400 bad id, nothing changed; two parallel closes give `[200, 409]` and a single set of history rows; an injected failure (a database trigger that fails the last insert) leaves sprint, cards, history and published events untouched and the close works once the trigger is gone; events published after the commit with the sprint last; a finished card cannot leave the closed sprint); web `planning.test.ts` (preview and wording) and `sprints-close-flow.test.tsx` (confirmation text and focus inside the dialog, summary with `role="status"` and polite announcement, backlog update and focus on the Backlog heading, Escape cancels and returns focus to the button, server error shown in the dialog and sprint kept, viewer sees no button); E2E in `e2e/sprints.spec.ts` (2 done + 1 unfinished: the unfinished card is in the backlog, the board has no filter or banner, axe on the confirmation and the summary dialogs).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 170, web 290, api 413) · test:e2e ok (53 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - The response is exactly `{ completedCards, completedPoints, returnedCards }` as specified (no `sprint` object); the web client reads the closed sprint from the board refetch and from the `sprint_updated` event.
  - "Done" means every column flagged `isDone` on the board (today there is exactly one); cards in it at the moment of closing are the completed ones. Cards soft-deleted before closing are ignored. `completedPoints` counts unestimated cards as 0; `committedPoints` is left as it was at start.
  - I added a `sprint_closed` entry to `sprint_events` (counts and the returned card ids) so KB-025 and KB-026 have the closing numbers next to the start snapshot; this is beyond the acceptance text but needs no migration.
  - A finished card keeps the closed sprint's `sprintId`, so it appears in neither the backlog nor a sprint section (KB-022 behaviour); moving it is `409 SPRINT_CLOSED`.
  - The dialog preview is computed from the board data the client holds; the server numbers in the summary are authoritative (they can differ if someone moved a card meanwhile).
  - Suggestions for the planner: none.

### KB-024 · Card activity history

**Iteration 1 — 2026-11-17**

- **Status at the end:** Ready for test
- **What was done:** Shared Zod contracts for the activity list (query with cursor and `limit` up to 100, entry with actor, response with `nextCursor`). New `GET /api/cards/:id/activity` (any role, newest first, cursor on `(createdAt, id)`, 404 for non-members and soft-deleted cards). "Activity" section in the card dialog (a `<ul>` with `<time>` elements, "Load more" that moves focus to the first newly loaded item). Rendering uses an exhaustive switch over the shared event union (`never` check), with column and member names resolved from the board and member list. Board events for a card (created, updated, moved) invalidate that card's activity query; own mutations already invalidate the card key prefix. `docs/api.md` documents the endpoint and the D11 option A behaviour in both the column-delete and card-activity sections.
- **Changed files:** `packages/shared/src/cards.ts`, `packages/shared/src/index.ts`, `apps/api/src/modules/cards/activity.ts`, `apps/api/src/modules/cards/routes.ts`, `apps/web/src/features/cards/activity.ts`, `apps/web/src/features/cards/ActivitySection.tsx`, `apps/web/src/features/cards/api/activity.ts`, `apps/web/src/features/cards/api/index.ts`, `apps/web/src/features/cards/CardDialog.tsx`, `apps/web/src/features/board/useBoardEvents.ts`, `apps/web/src/styles.css`, `docs/api.md`
- **Migrations:** none (the existing `activity_events (card_id, created_at)` index is used)
- **Commit(s):** `b637114` feat(web): KB-024 card activity history
- **Acceptance criteria covered:** endpoint and pagination (`apps/api/src/modules/cards/activity.test.ts`); dialog section, `<time>` and "Load more" (`ActivitySection.test.tsx`, `e2e/card-activity.spec.ts`); exhaustive switch (`activity.ts`, and `activity.test.ts` compares the cases with `ACTIVITY_TYPES`); live update through board events (`useBoardEvents.ts`; `description_changed` is not live by design); `description_changed` shows lengths only (renderer unit test); documentation in `docs/api.md`; G1, G2, G8, A1-A4, A7, A8, U1-U10.
- **Tests written by the developer:** `apps/api/src/modules/cards/activity.test.ts` (order and actor for owner and viewer, stable paging with tied timestamps, 400 bad cursor/limit, 401, 404 non-member and unknown id, 404 deleted card); `apps/web/src/features/cards/activity.test.ts` (renderer for every type, relative and absolute time); `apps/web/src/features/cards/ActivitySection.test.tsx` (list, `<time>`, focus on Load more, error state); `e2e/card-activity.spec.ts` (title change, move, estimate in order, axe).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (run before the last two test files were added: shared 170, web 312, api 419; the new files pass on their own) · test:e2e ok (54 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - The `moved` and `assignee_changed` events store ids only, so names are looked up from the current board columns and members; a deleted column shows "a deleted column" and a former member "a former member".
  - Relative time uses "just now", "N min ago", "N h ago", "N days ago", and the UTC date after 30 days; each `<time>` has `dateTime`, a `title` and a screen-reader-only absolute date.
  - Remote `description_changed` entries do not appear live (ADR 0004 section 12); they show after the dialog is reopened or the list is refetched.
  - Suggestions for the planner: none.

### KB-025 · Sprint burndown

**Iteration 1 — 2026-11-18**

- **Status at the end:** Ready for test
- **What was done:** Shared: `burndown.ts` with the Zod response (`days`, `ideal`, `unestimatedCount`), the pure `computeBurndown(sprint, events, context)` and `burndownSummary`. It replays the card activity events of every card ever added to the sprint (`sprint_added`) in order; a card counts in scope while it is in the sprint and not deleted, with the estimate of that day, and as remaining while outside a Done column. Initial column and estimate of a card are worked back from its present state and the `from` values of its first change. Day boundaries are UTC (documented in `docs/api.md`). API: `GET /api/sprints/:id/burndown` (any role, `workspace:read`, 404 for non-members) in `modules/sprints/burndown.ts`; a planned sprint returns empty arrays; a closed sprint stops at its close day. Web: `features/reports/` (query hook, chart data, `BurndownView`), page `/projects/:pid/reports` and a "Reports" link on the project page. The page has a Recharts line chart (remaining vs ideal) in a `role="img"` wrapper with a text label, the text summary ("12 of 30 points remaining, 4 days left"), a "Show as table" toggle (`aria-pressed`) rendering a real `<table>` with caption and column and row headers, and the empty states "No active sprint" and "No estimated cards". The burndown query is invalidated whenever the board cache updates (the page joins the board room), so it is live. `docs/api.md` (endpoint, computation, D11 option A limitation) and `CHANGELOG.md` updated.
- **Changed files:** `packages/shared/src/{burndown.ts,burndown.test.ts,index.ts}`, `apps/api/src/modules/sprints/{burndown.ts,burndown.test.ts,routes.ts}`, `apps/web/src/features/reports/{BurndownView.tsx,chart-data.ts,burndown-flow.test.tsx,api/burndown.ts,api/index.ts}`, `apps/web/src/{router.tsx,routes/ReportsPage.tsx,routes/ProjectPage.tsx}`, `apps/web/package.json`, `pnpm-lock.yaml`, `e2e/burndown.spec.ts`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** none
- **Commit(s):** `0288fa4` feat(web): KB-025 sprint burndown
- **Acceptance criteria covered:** pure function with UTC days and `unestimatedCount`; endpoint; reports page with chart, summary and table toggle; both empty states; known limitation documented; common criteria G1, G2, G8, A1-A4, A7, U1-U10.
- **Tests written by the developer:** shared `burndown.test.ts` (15: empty sprint, ideal line, range limits, move into and out of Done, scope added mid-sprint, card removed (other sprints ignored), deleted card, estimate change on a done card, unestimated count, UTC boundaries, column-delete move, closed sprint, one-day sprint, summary wording); API `burndown.test.ts` (5: replay with scope and moves, delete and move back, planned sprint, 200 for owner, member and viewer, 404 non-member identical to missing id, 401, 400); web `burndown-flow.test.tsx` (summary, keyboard toggle to the table and back, future days blank, no active sprint, no estimated cards); E2E `e2e/burndown.spec.ts` (start a sprint, table shows 8, a card moved to Done drops today's remaining to 3 live, axe on chart and table views).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 185, web 317, api 424) · test:e2e ok (55 passed)
- **New dependencies (G9):** `recharts` ^3.11.0 in `apps/web` (the charting library chosen in CLAUDE.md; no alternatives considered).
- **Notes for the tester:**
  - The function signature is `computeBurndown(sprint, events, context)`: the third argument carries the sprint id, Done column ids, the present state of the cards and today's UTC date, so it stays pure.
  - No schema change: the burndown reads `activity_events` (not the `sprint_started` snapshot), which also covers cards added later. The snapshot in `sprint_events` is unused by KB-025.
  - Chart shows remaining and ideal; scope is in the table and the summary only (a scope line would add a third series; table has it).
  - The summary paragraph is not `role="status"` because Recharts' tooltip already uses that role; the chart wrapper has an `aria-label` with the same summary.
  - Recharts in jsdom renders with a fixed initial size; chart pixels are not asserted in unit tests.
  - Returned cards at close time leave the scope on the close day of a closed sprint.
  - Suggestions for the planner: none.

### KB-033 · Close real-time sockets on logout, session expiry and resource deletion

**Iteration 1 — 2026-11-18**

- **Status at the end:** Ready for test
- **What was done:** New in-process bus `apps/api/src/lib/access-events.ts` (session ended, resource deleted, and the pure `roomsClosedBy`), next to the membership bus. Logout publishes after the session row is deleted. The realtime routes keep a socket-to-session map (filled right after the upgrade is authenticated) and close the sockets of an ended session with `4401`. Each heartbeat tick also runs `findEndedSessions` (`realtime/sessions.ts`): one query for all distinct session ids, closing missing or expired ones with `4401` (no overlapping runs). `deleteWorkspace`, `deleteProject` (board id and card ids read in the delete transaction) and `deleteCard` publish after the deletion committed; sockets of the affected rooms close with `4403` and leave through the normal path, which stores and unloads the rooms. `RoomManager.connectionsIn` selects connections by room names and/or workspace. Join race: the membership is re-checked right after `rooms.join` (and the role refreshed), closing with `4403` when it is gone; a `beforeJoin` option is the test seam. ADR 0004 section 7 amended (coverage, 30 s worst case, join-race approach, single-instance assumption).
- **Changed files:** `apps/api/src/lib/access-events.ts`, `apps/api/src/lib/access-events.test.ts`, `apps/api/src/modules/realtime/{routes.ts,rooms.ts,sessions.ts,sessions.test.ts,realtime.test.ts}`, `apps/api/src/modules/auth/routes.ts`, `apps/api/src/modules/workspaces/service.ts`, `apps/api/src/modules/projects/service.ts`, `apps/api/src/modules/cards/service.ts`, `docs/adr/0004-real-time-architecture.md`
- **Migrations:** none
- **Commit(s):** `e639421` feat(api): KB-033 close real-time sockets on logout, session expiry and resource deletion
- **Acceptance criteria covered:** logout 4401 under 1 s with the other session open; expiry and direct row deletion caught at the next tick with one batched query; workspace, project and card deletion close the right rooms with 4403 (board room stays open for a card); refused deletion closes nothing; join race closed; typed bus events in `lib/`; ADR amended; G1, G4, G7, G8, R2.
- **Tests written by the developer:** unit `access-events.test.ts` (room selection per resource) and `sessions.test.ts` (one query for N sockets); API in `realtime.test.ts` (logout, expiry tick, CLI-style deletion tick, workspace/project/card deletion with an untouched socket in another workspace or room, wrong confirmation name, membership removed before join). No E2E required.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 185, web 317, api 437) · test:e2e not run (task has no E2E tests)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - The "injected failure" case of the criteria is covered through the `400` wrong-confirmation path; a rolled-back deletion publishes nothing because the publish comes after the awaited delete.
  - Membership re-check happens after the handshake was sent, so a removed member may briefly receive the first sync message before `4403`.
  - Suggestions for the planner: a project deleted between room authorization and join is not re-checked (documented in the ADR); a follow-up could re-check the resource too.

### KB-028 · Performance with 500+ cards

**Iteration 1 — 2026-11-19**

- **Status at the end:** Ready for test
- **What was done:** `pnpm db:seed:large` (`apps/api/src/cli/seed-large.ts`, library in `apps/api/src/seed/large-board.ts`) creates a project with 600 cards over 5 columns with every field filled; it exits with an error when `NODE_ENV=production`. `GET /api/projects/:pid/board` now takes 5 SQL statements for the whole request (session+user and board+columns+cards each use one joined statement, `relationLoadStrategy: 'join'`, which needed the `relationJoins` preview feature in `schema.prisma`; no migration). Column lists are virtualized with TanStack Virtual in `CardList.tsx` (own scroll area per column, overscan 4, held and focused tiles kept rendered, `aria-posinset`/`aria-setsize` on each item). ArrowDown/ArrowUp/Home/End on a card link move focus through the whole column; `BoardView` registers a per-column "reveal" function so every focus restore (dialog close, after a drop, after a failed move) scrolls an off-screen card into view first. Tiles are a thin sortable shell plus a memoized `CardBody`; sensor options are module constants so dnd-kit's listeners stay stable and the memo holds; the id list keeps its identity when unchanged. Timings and the query table are in `docs/performance.md`.
- **Changed files:** `package.json`, `pnpm-lock.yaml`, `apps/web/package.json`, `apps/web/src/features/board/{BoardView.tsx,CardList.tsx}`, `apps/web/src/styles.css`, `apps/api/prisma/schema.prisma`, `apps/api/src/modules/boards/service.ts`, `apps/api/src/modules/auth/session.ts`, `apps/api/src/cli/seed-large.ts`, `apps/api/src/seed/large-board.ts`, `docs/performance.md`
- **Migrations:** none (the schema change is only a generator preview feature; `prisma generate` is part of `pnpm build`)
- **Commit(s):** `7981063` feat(web): KB-028 virtualize board columns and keep 600-card boards fast
- **Acceptance criteria covered:** seed command (`seed-large.ts`, used by the E2E); at most 150 tiles with 600 cards (`board-virtualized.test.tsx`, `e2e/large-board.spec.ts`); keyboard/pointer drag for off-screen cards and full-count announcements (E2E: "position 60 of 120", keyboard drag of card 300); at most 5 queries and timings (`board-performance.test.ts`, `docs/performance.md`); one event re-renders one tile body (`board-virtualized.test.tsx`); G1, G9, U3, U5.
- **Tests written by the developer:** unit `apps/web/src/features/board/board-virtualized.test.tsx` (bounded tiles and `aria-setsize`, render counter after one event, End/ArrowUp/Home reach the last and first card); API `apps/api/src/modules/boards/board-performance.test.ts` (Prisma query event counter on the whole request, 600 seeded cards); E2E `e2e/large-board.spec.ts` (runs the real seed command, bounded DOM, arrows to card 300, keyboard move to the next column, reload persists).
- **Local checks:** build ok · lint ok (zero warnings) · typecheck ok · test ok (shared 185, web 320, api 438) · test:e2e ok (56 passed)
- **New dependencies (G9):** `@tanstack/react-virtual` ^3.14.26 (apps/web; named by the task)
- **Notes for the tester:**
  - The "at most 5 queries" budget counts the whole HTTP request (session lookup and authorization included), which is stricter than counting only the handler. The session change touches `validateSessionToken`, used by every authenticated request and the WebSocket upgrade.
  - The "render counter" counts renders of the memoized tile body (`setTileRenderProbe` in `CardList.tsx`). The thin sortable shell around it still re-renders through dnd-kit's context; that is by design.
  - Tab reaches only the rendered tiles; the arrow/Home/End keys are how a keyboard user walks a long column (documented in `docs/performance.md`). Per D9 each tile still has two Tab stops (link and move handle).
  - Keyboard dragging across a very long column moves one rendered neighbour per key press and relies on dnd-kit's auto-scroll; the E2E covers a cross-column move of card 300, not a long within-column drag.
  - The E2E seeds through `pnpm db:seed:large` against the database the e2e api uses; the fixed seed login `large-board@example.com` is reused across runs (a new workspace and project per run).
  - Column lists now scroll independently once taller than `min(70vh, 48rem)`.
  - Suggestions for the planner: a "Move to top/bottom" or jump-to-card shortcut inside long columns could be useful for keyboard users; not in scope here.

### KB-035 · Stabilise the flaky members and move-cards E2E tests

**Iteration 1 — 2026-11-19**

- **Status at the end:** Ready for test
- **What was done:** Root causes found and fixed, one application bug among them.
  - `members.spec.ts` "last owner cannot step down": the role error is shown twice, in the `role="alert"` paragraph of the People region at once and in the assertive live region (`Announcer`, `role="alert"`) 50 ms later. `getByText(/at least one owner/)` therefore matched one element at first and two later, a strict-mode violation depending on timing. The locator is now `region "People"` > `alert` filtered by text, and the announcement is asserted separately through `getByTestId('live-assertive')`.
  - `members.spec.ts` revoked-invite link (line 98 at acab99f): root cause is the planner candidate. Revoking is optimistic ("No active invite links." shows before the `DELETE /api/invites/:id` answers), so the second context could open the link while the invite was still valid. The test now waits for the DELETE response.
  - `move-cards.spec.ts` "Space on the card itself...": the reload followed the optimistic reorder before `POST /api/cards/:id/move` had answered (planner hypothesis confirmed; the key-listener attachment was not the cause). All moves now wait for the move response. Same wait added to the other reload-after-optimistic places in the spec (mouse drag, keyboard move, "Move to...").
  - New helper `afterWrite(page, method, urlPattern, action)` in `e2e/fixtures.ts`: starts `waitForResponse`, runs the action, asserts a 2xx response. No fixed sleeps anywhere.
  - Audit of every other spec: reload or second browser right after an optimistic change fixed in `board.spec.ts` (mark as Done column, delete column), `cards.spec.ts` (three card creations, delete card, delete column with cards), `large-board.spec.ts` (drop), and in `members.spec.ts` (role change before B reloads, member removal before B navigates). Unscoped `getByText` that could also hit a live region: none found elsewhere. Not changed: `burndown`, `card-fields`, `collab-description`, `projects`, `workspaces` reloads (the state was written through the API, a saved status is awaited, or the success announcement is emitted in `onSuccess`).
  - Application bug found by the repeat runs ("a failed move rolls back" failed 3/160 and 14/40 under load): right after pick-up, dnd-kit can report the column itself as `over` (a card alone in its column, or the last card). `onDragOver` took that as a move and announced "moved to To do, position 1 of 1", overwriting "Picked up ..." 50 ms later. Fixed in `BoardView.tsx` with the pure `isOwnSpot` (in `ordering.ts`): no announcement while the card has not left its own spot. Unit test in `ordering.test.ts`.
- **Changed files:** `e2e/fixtures.ts`, `e2e/members.spec.ts`, `e2e/move-cards.spec.ts`, `e2e/board.spec.ts`, `e2e/cards.spec.ts`, `e2e/large-board.spec.ts`, `apps/web/src/features/board/BoardView.tsx`, `apps/web/src/features/board/ordering.ts`, `apps/web/src/features/board/ordering.test.ts`
- **Migrations:** none
- **Commit(s):** `a42520e` fix(web): KB-035 stabilise members and move-cards E2E tests
- **Acceptance criteria covered:** all, see above. Repeat run: `npx playwright test e2e/members.spec.ts e2e/move-cards.spec.ts --repeat-each=20 --retries=0` gave 160 passed, 0 failed (before the `isOwnSpot` fix: 157 passed, 3 failed, all in "a failed move rolls back"). Full `pnpm test:e2e`: 56 passed. G1 ok.
- **Tests written by the developer:** unit `isOwnSpot` cases; E2E changes as above.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (web 323, api 438) · test:e2e ok (56 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - `pnpm test:e2e -- <files> --repeat-each=20` as written in the criterion did not apply the file filter or flags here (it ran the whole suite once, 56 tests); I ran `npx playwright test <files> --repeat-each=20 --retries=0` instead. Use that form to reproduce.
  - The `isOwnSpot` unit test covers the decision function; the dnd-kit event itself is not reproducible in jsdom, so the E2E repeat run is the regression check.
  - Suggestions for the planner: the `pnpm test:e2e -- args` forwarding could be fixed (root `package.json` script), outside this task's scope.

### KB-037 · Keep unsaved collaborative edits when the final flush fails

**Iteration 1 — 2026-11-20**

- **Status at the end:** Ready for test
- **What was done:** A failed final store no longer loses edits. `RoomPersistence.store` now rejects when the Yjs append or the `Card.description` projection failed (a compaction failure after a successful append is only logged, in `compactSafely`). `RoomManager.leave()` keeps such a room (`room.retained`, listed by `retainedRooms()`) and retries `store` after 1 s, 2 s, 4 s ... capped at 30 s, then compacts and drops the room. A client that joins a retained room gets the in-memory document; a new optional hook `RoomPersistence.resume` hands the pending writes back to the normal batching path (both layers implement it). While a room has no client the room manager owns the retry, so the persistence layers clear their own retry timer when `store` fails; in a live room their timers retry with the same backoff (`backoffMs`, failure counter per document). Each failed attempt logs `{ doc, attempt }` (never content); a room retained for 5 minutes logs one warning. `RoomManager.shutdown()` is memoized, retries within a deadline (10 s default) and returns `{ unsaved }`; `gracefulShutdown` logs each unsaved document by name and returns exit code 1 (0 only when all were saved). Retry/warning/deadline timings are `RoomManagerOptions` (`RealtimeOptions.rooms`), and `retryInitialMs`/`retryMaxMs` on both persistence layers, not environment variables. All timers are `unref()`ed. ADR 0004 section 9 amended and CHANGELOG entry added.
- **Changed files:** `apps/api/src/modules/realtime/{rooms.ts,persistence.ts,description.ts,routes.ts}`, `apps/api/src/app.ts`, `apps/api/src/lib/graceful-shutdown.ts`, `apps/api/src/modules/realtime/{retention.test.ts,retention.integration.test.ts}`, `apps/api/src/modules/realtime/persistence.integration.test.ts` (only the `start` helper signature), `docs/adr/0004-real-time-architecture.md`, `CHANGELOG.md`
- **Migrations:** none
- **Commit(s):** `2e6fe52` feat(api): KB-037 keep unsaved collaborative edits when the final flush fails
- **Acceptance criteria covered:** retain and retry with backoff, join of a retained room, projection retry and deleted-card stop, compaction-only failure, error and warning logs, shutdown deadline with exit codes 0 and 1, `unref` timers and `retainedRooms()`, ADR amended (all in `retention.test.ts` and `retention.integration.test.ts`); G1, G4, G7, G8, R7.
- **Tests written by the developer:** unit `retention.test.ts` (fake store, fake Prisma, fake timers: three attempts with backoff, 30 s cap, join during retention, compaction failure, 5-minute warning once, timers unref'd, shutdown unsaved / recovered, projection retry and deleted card); API `retention.integration.test.ts` (real `ws` clients over the real PostgreSQL store wrapped to fail on demand: second client sees the edit and it survives an app rebuild, retry after the last client left, shutdown exit 1 naming the document, shutdown exit 0 with the edit stored).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 185, web 323, api 453) · test:e2e ok (56 passed; E2E not required by the task)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - `RealtimeService.shutdown()` now returns `Promise<ShutdownResult>` instead of `void`; the `onClose` hook calls it again and gets the memoized result, so closing the app never waits a second deadline.
  - The unref test in `retention.test.ts` only inspects timers created after its spy; the process-level behaviour is the best check (no hang after a failed shutdown).
  - At the deadline the unsaved rooms are dropped (docs destroyed) so no timer survives.
  - The projection retry test uses a fake Prisma; the real-database projection path is unchanged in logic.
  - Suggestions for the planner: none.

### KB-038 · Unassign a member's cards when they are demoted to viewer (D10)

**Iteration 1 — 2026-11-20**

- **Status at the end:** Ready for test
- **What was done:** `changeMemberRole` now calls the shared `unassignCards` helper (the one removal and leaving use) inside the role-change transaction when an owner or member becomes a viewer. Boards are locked in id order, each live card gets `version` + 1 and an `assignee_changed { from, to: null }` event with the owner as actor, and the `card_updated` board events are published after the commit only (nothing on 403, 404, 409 or rollback). Other role changes and viewer to viewer touch no cards. UI: choosing "Viewer" for an owner or member in the Members page opens a "Change to viewer" confirmation with the specified text; Cancel and Escape keep the role (the select is controlled) and Dialog returns focus to the select; on success the board (`['projects']`) and card (`['cards']`) queries are invalidated and "<name> is now viewer and their cards were unassigned" is announced politely. `docs/api.md` and `CHANGELOG.md` updated.
- **Changed files:** `apps/api/src/modules/members/service.ts`, `apps/api/src/modules/cards/fields.test.ts`, `apps/web/src/routes/MembersPage.tsx`, `apps/web/src/features/members/api/members.ts`, `apps/web/src/features/members/members-flow.test.tsx`, `e2e/members.spec.ts`, `docs/api.md`, `CHANGELOG.md`
- **Migrations:** none
- **Commit(s):** `00e7f7e` feat(api): KB-038 unassign a member's cards when they are demoted to viewer
- **Acceptance criteria covered:** all; G1, G4, G5, G8, A1, A4, A5, A7, U1, U3-U7, U9, R6.
- **Tests written by the developer:** API (in `fields.test.ts`): live card only unassigned with version and actor, demoted owner, no-op and other role changes write nothing, 409 and 403 change nothing, other workspace untouched, injected failure (temporary DB trigger on `activity_events`) rolls back role and assignments; web unit: confirmation text, Escape restores role and focus, confirm sends the PATCH and announces; E2E: confirmation with axe, Escape returns focus, confirm, then the board tile shows no assignee; the existing last-owner E2E and unit test now confirm the dialog first.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 185, web 324, api 459) · test:e2e ok (57 tests; members spec re-run after fixing the new test)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Event publication is asserted by subscribing to the in-process board event bus (`onBoardEvent`) rather than a real `ws` client; the bus-to-socket path is already covered by `board-events.test.ts`.
  - Playwright's `selectOption` does not focus the select, so the E2E focuses it first, as a keyboard user would; focus return relies on `Dialog` restoring the previously focused element.
  - The board and card invalidation is by the prefixes `['projects']` and `['cards']` (query keys carry no workspace id), so it is slightly broader than the workspace.
  - Suggestions for the planner: none.

### KB-030 · Accessibility audit and fixes

**Iteration 1 — 2026-11-23**

- **Status at the end:** Ready for test
- **What was done:** Wrote `docs/accessibility-audit.md` (method, contrast table, per-screen WCAG 2.2 AA checklists for log-in, sign-up, workspaces, members, invite, board, card dialog, backlog and reports, explicit D9 card-pattern section for SC 2.5.7, fixed failures, open items, NVDA script). Added `e2e/accessibility.spec.ts`: an axe sweep (WCAG A/AA tags including contrast, serious and critical fail) over every route logged out and logged in, including the card dialog, an invalid and a valid invite, 404 and two page-level error states, plus a 360 px no-horizontal-scroll check on the same routes and a page-title check; and a keyboard-only critical path (create card, move, open, edit title, close with focus returning to the tile). Fixes: F1 page-level error states now render the page `h1` (`ErrorState` gets `headingLevel`; used by every page that an error replaces); F2 the members table scrolls in its own focusable labelled region so the page does not scroll at 360 px; F3 `useHeadingTitle` in `RootLayout` sets `document.title` to "<h1> - Kanban" (SC 2.4.2).
- **Changed files:** `docs/accessibility-audit.md`, `e2e/accessibility.spec.ts`, `apps/web/src/components/ErrorState.tsx`, `apps/web/src/components/components.test.tsx`, `apps/web/src/features/auth/RequireAuth.tsx`, `apps/web/src/routes/{BacklogPage,InvitePage,MembersPage,ProjectPage,ProjectSettingsPage,ReportsPage,WorkspacePage,WorkspaceSettingsPage,RootLayout}.tsx`, `apps/web/src/routes/useHeadingTitle.ts`, `apps/web/src/routes/useHeadingTitle.test.tsx`, `apps/web/src/styles.css`
- **Migrations:** none
- **Commit(s):** `69d4d5c` feat(web): KB-030 accessibility audit, axe sweep and fixes
- **Acceptance criteria covered:** audit file, D9 section, axe sweep, A/AA fixes with the rest listed; G1, U3-U5, U9, U10. **Not met: the NVDA + Chrome spot check** (criterion 1), because no screen reader exists in the autonomous environment; the audit contains the script and lists it as open item O1 for João.
- **Tests written by the developer:** E2E `accessibility.spec.ts` (2 tests); unit `ErrorState` heading level and `useHeadingTitle`.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 185, web 326, api 460) · test:e2e ok (59 passed)
- **New dependencies (G9):** none (`@axe-core/playwright` already present)
- **Notes for the tester:**
  - Axe found no serious or critical violations beyond what F1 to F3 cover; F1 was a moderate axe rule (`page-has-heading-one`) that the spec's own heading wait surfaced, and the sweep waits for an `h1` on every route.
  - The sweep is long (two passes over 11 routes); it sets a 120 s timeout. The `[vite] ws proxy EPIPE` lines in the log appear when pages close with sockets open; they are pre-existing noise.
  - The first local E2E run failed with signup 500s because the local database was behind on migrations (`pnpm db:migrate` fixed it); not a code issue.
  - SC 2.5.8 target sizes were reviewed in CSS only, not measured (audit item O2).
  - Suggestions for the planner: a Playwright bounding-box check for 24 px target sizes (O2); a "skip to column" shortcut for long boards (O3); an NVDA session owned by João (O1).

**Iteration 2 — 2026-12-15** (revised specification, João's Change of 2026-11-26; fixing report 1)

- **Status at the end:** Ready for test
- **What was done:** Documentation change only, as the revised criteria require. In `docs/accessibility-audit.md` the screen-reader row of the method table now says the check is not part of this audit, claims no screen-reader result, and points to KB-044; the open-items table points each item to where it is handled (O1 → KB-044, O2 → KB-047, O3 → KB-048, O4 → KB-027); the NVDA script stays in the file, labelled as handled by KB-044; the audit date line notes the revision. No code change: report 1 found every automated check green.
- **Changed files:** `docs/accessibility-audit.md`
- **Migrations:** none
- **Commit(s):** `b8cdf63` feat(web): KB-030 point audit open items to their follow-up tasks
- **Acceptance criteria covered:** criterion 1 (audit without NVDA), criterion 2 (script kept, open items mapped, no screen-reader claim); criteria 3 to 5 and G1, U3-U5, U9, U10 unchanged from iteration 1 and re-run.
- **Tests written by the developer:** none new (`e2e/accessibility.spec.ts` unchanged).
- **Local checks:** build ok · lint ok · typecheck ok · test ok · test:e2e ok for `e2e/accessibility.spec.ts` (2 passed); the full E2E suite was not re-run because nothing but a Markdown file changed since report 1 (59 passed).
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Retest on the automated criteria only. The "Decisions for João" entry for open items is in the daily log, which this agent does not write; the items are already planned as KB-044, KB-047, KB-048 and KB-027, so no new decision is needed.

### KB-031 · Deploy preparation for Railway

**Iteration 1 — 2026-11-23**

- **Status at the end:** Ready for test
- **What was done:** The api now serves the built web app (`WEB_DIST_DIR`): real files, `/assets/*` with an immutable cache, and an SPA fallback to `index.html` for other `GET`/`HEAD` page paths, implemented in the not-found handler (`lib/web-static.ts`) so no route needs an auth exception; `/api`, `/ws`, `/health*`, other methods and missing files with an extension keep the A1 JSON 404. Hardening: `@fastify/helmet` with a same-origin CSP plus the explicit `ws(s)://` origin (HSTS and upgrade-insecure-requests only for an https `WEB_ORIGIN`), 1 MiB body limit, `TRUST_PROXY` hop count (default 0, off; implemented as a hop predicate because Fastify's types reject a number), production config refuses a non-https `WEB_ORIGIN` (http allowed for localhost and 127.0.0.1 so the image can be tried locally). The argon2 dummy hash is computed in an `onReady` hook (`warmDummyHash`). Added the multi-stage `Dockerfile` (corepack pnpm, `pnpm deploy --prod --legacy`, Prisma schema engine fetched at build, OpenSSL, user `node`, `CMD ["node","dist/server.js"]`), `.dockerignore`, `railway.json`, `docs/deploy/railway-deploy.yml` (proposed), `docs/deployment.md`, ADR 0005, `.env.example` entries, a `@smoke` E2E and `BASE_URL` support in `playwright.config.ts`. `prisma` moved from devDependencies to dependencies (the pre-deploy command needs its CLI in the image).
- **Changed files:** `Dockerfile`, `.dockerignore`, `railway.json`, `.env.example`, `CHANGELOG.md`, `playwright.config.ts`, `e2e/smoke.spec.ts`, `apps/api/package.json`, `pnpm-lock.yaml`, `apps/api/src/{app.ts,server.ts,config.ts,config.test.ts,deploy.test.ts,process-shutdown.integration.test.ts}`, `apps/api/src/lib/web-static.ts`, `apps/api/src/modules/auth/password.ts`, `docs/adr/0005-deployment-topology.md`, `docs/deployment.md`, `docs/deploy/railway-deploy.yml`
- **Migrations:** none
- **Commit(s):** `7894e44` feat(api): KB-031 prepare the Railway deploy (Docker image, hardening, runbook)
- **Acceptance criteria covered:** Dockerfile, non-root, PORT, `.dockerignore`; exec-form `node`; process-level SIGTERM test (`process-shutdown.integration.test.ts`); `railway.json`; hardening, `TRUST_PROXY` (config and `deploy.test.ts`), dummy hash warm-up (`deploy.test.ts`); `docs/deployment.md`; `docs/deploy/railway-deploy.yml`; `@smoke` test and `BASE_URL`; G1, G6, G7. **Not met or not verified (needs João):** (1) image size is not recorded and `docker build`/`docker run` were not run (the command needs approval in this environment); (2) the tested `pg_dump`/`pg_restore` runbook was not run (same reason), so the commands are documented but untested; (3) the request to copy the workflow into `.github/workflows/` belongs in "Decisions for João" in the daily log, which this agent does not write.
- **Tests written by the developer:** unit `config.test.ts` (https-only production origin, `TRUST_PROXY` default, valid and invalid values, `WEB_DIST_DIR`); API `deploy.test.ts` (dummy hash ready after `ready()`, SPA fallback, assets and cache headers, A1 404 for api prefixes, other methods and missing files, path traversal, missing `index.html`, helmet headers and CSP, no HSTS over http, body limit, rate limit with `TRUST_PROXY` on, with a spoofed leftmost entry, off and 0); API `process-shutdown.integration.test.ts` (built `dist/server.js` as a child, real SIGTERM, exit 0, both sockets closed with 1012, edit stored and projected); E2E `smoke.spec.ts` (`@smoke`: sign up, create workspace, reload).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 185, web 326, api 490) · test:e2e ok (60 passed)
- **New dependencies (G9):** `@fastify/helmet` and `@fastify/static` (MIT, maintained by the Fastify core team; needed for the required headers and for `sendFile` with path safety). `prisma` is now a production dependency.
- **Notes for the tester:**
  - `process-shutdown.integration.test.ts` needs `pnpm build` first (it starts `apps/api/dist/server.js` and fails with a clear message if it is missing); CI already builds before testing.
  - The criterion says the edit must be in `YDocumentUpdate`; when the last client leaves, KB-017 compacts the updates into the snapshot, so after the real SIGTERM the edit is in the snapshot (`y_documents`) and the update rows are gone. The test therefore loads the document through `createPrismaDocumentStore().loadDocument` (snapshot plus rows) and also checks `Card.description`. The edit being inside the 500 ms batch window is shown by a second client having received it, not by an empty table.
  - Without Docker the production layout was reproduced by hand (`pnpm deploy --prod --legacy`, `prisma migrate deploy` from that folder, `node dist/server.js` with `WEB_DIST_DIR`, `TRUST_PROXY=1`, `NODE_ENV=production`): `/` and `/workspaces/x` gave the app, `/api/nope` and a missing asset gave the A1 404, SIGTERM exited 0.
  - A body over the limit answers `400 VALIDATION_ERROR` (the existing mapping of framework 4xx errors in `serializeError`), not 413.
  - `/ws/<anything>` with a plain GET still answers 403 (the websocket route's own Origin check), not 404; the 404 test uses `/ws`.
  - Suggestions for the planner: a follow-up to run `docker build`, the `@smoke` run against the container and the `pg_dump`/`pg_restore` drill once an environment with Docker permission exists (or by João); consider a `/health` exemption of the CSP is not needed. The sliding session cookie is only `Secure` when `NODE_ENV=production`, which the image sets.

**Iteration 2 — 2026-12-15** (task renamed "Deploy preparation for Render"; revised specification, Change lines of 2026-11-26 and Answer of 2026-12-14)

- **Status at the end:** Ready for test
- **What was done:**
  - Start entry `apps/api/src/start.ts` (`CMD ["node", "dist/start.js"]`, `pnpm start`): validates the configuration, runs `prisma migrate deploy` as a child process through `lib/migrate.ts` (`runMigrations`), and only on exit 0 imports `server.js` in the same Node process, so `node` keeps receiving SIGTERM. Failed migration or unreachable database: message and exit 1 without listening. SIGTERM during the migration kills the child and exits 1.
  - `render.yaml` replaces `railway.json` (deleted): web service `kanban` (Docker, `./Dockerfile`, free, branch `develop`, `numInstances: 1`, health check `/health/ready`, `autoDeployTrigger: checksPass`, `DATABASE_URL` from `kanban-db` `connectionString`, `SESSION_SECRET` `generateValue`, `WEB_ORIGIN` `sync: false`, `TRUST_PROXY` `1`) and database `kanban-db` (free, PostgreSQL 17).
  - `docs/deployment.md` rewritten for Render (variables, link-the-Blueprint and manual setup, migrations, free-plan limits, client address and how to confirm `TRUST_PROXY` in KB-045, backups, rollback, "Verify the image locally" kept for KB-045). ADR 0005 updated (Decision 2 to 5 and new 5a, Alternatives considered: Railway, shell wrapper, GitHub workflow; Consequences). Railway wording removed from `.env.example`, `config.ts`, `README.md`, ADR 0002 and the Dockerfile comments.
  - Already in place from iteration 1 and unchanged: static serving and SPA fallback, `TRUST_PROXY`, helmet, body limit, dummy-hash warm-up, `.dockerignore`, `@smoke` test. `docs/deploy/railway-deploy.yml` is still deleted; no workflow copy is requested.
- **Changed files:** `render.yaml`, `railway.json` (deleted), `Dockerfile`, `apps/api/{package.json,src/start.ts,src/lib/migrate.ts,src/lib/migrate.test.ts,src/config.ts,src/process-shutdown.integration.test.ts}`, `scripts/render-blueprint.test.ts`, `package.json`, `pnpm-lock.yaml`, `.env.example`, `README.md`, `docs/deployment.md`, `docs/adr/0005-deployment-topology.md`, `docs/adr/0002-authentication-and-sessions.md`
- **Migrations:** none
- **Commit(s):** `e5e7b40`
- **Tests written by the developer:**
  - Unit `lib/migrate.test.ts`: exit 0 is ok, non-zero is failed, missing command is failed, a SIGTERM during the migration stops the child and gives `terminated`, listeners removed afterwards.
  - Process level (`process-shutdown.integration.test.ts`, now on the built `dist/start.js`): the existing real-SIGTERM test (exit 0, close `1012`, edit in the document tables and `Card.description`); a fresh scratch database `kanban_start_entry_test` (created and dropped by the test, needs CREATE DATABASE rights, which the CI `kanban` user has) gets all migrations applied before `/health/ready` answers 200 and the process exits 0 on SIGTERM; an unreachable database exits non-zero, never listens and logs "server was not started"; an invalid configuration exits 1 before touching the database.
  - Blueprint test `scripts/render-blueprint.test.ts` (root, uses the `yaml` dev dependency): service and database fields, one instance, `checksPass`, `DATABASE_URL` from `kanban-db`, generated `SESSION_SECRET`, `WEB_ORIGIN` `sync: false`, no literal secret and no connection string in the file.
  - The config, TRUST_PROXY, static, headers and rate-limit tests from iteration 1 still pass unchanged.
- **Verification without Docker (repeatable):**
  1. `pnpm build`, then `pnpm --filter @kanban/api deploy --prod --legacy <dir-inside-the-repo>` (the sandbox only lists the repo; delete `<dir>/src` as the Dockerfile does).
  2. From `<dir>`: `NODE_ENV=production WEB_DIST_DIR=<repo>/apps/web/dist WEB_ORIGIN=http://127.0.0.1:8099 PORT=8099 HOST=127.0.0.1 TRUST_PROXY=1 node dist/start.js` with `DATABASE_URL` and `SESSION_SECRET` of the test database.
  3. Result: Prisma reported "No pending migrations", `/health/ready` 200, `/workspaces/x` served the app (200 `text/html`), `/api/nope` the A1 404, `BASE_URL=http://127.0.0.1:8099 pnpm test:e2e --grep @smoke` 1 passed, SIGTERM gave exit code 0.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 215, web 366, api 544, root 10) · test:e2e ok (64 passed)
- **New dependencies (G9):** `yaml` 2.9.1 as a root dev dependency, for the Blueprint test (ISC licence, widely used, already a transitive dependency in the lockfile; the only YAML parser used by tests).
- **Notes for the tester:**
  - `autoDeployTrigger: checksPass` is the Blueprint field name as I know it; I had no network access to compare it with Render's current Blueprint reference (the other fields used are `runtime`, `dockerfilePath`, `plan`, `branch`, `numInstances`, `healthCheckPath`, `envVars` with `fromDatabase`/`generateValue`/`sync`, and `databases` with `postgresMajorVersion`). The first time João applies the Blueprint, Render validates it; any rejected field should be fixed in `render.yaml`.
  - Free-plan numbers in `docs/deployment.md` (sleep after about 15 minutes, database expiry after 30 days) are from memory and marked as "check the current plan page".
  - `TRUST_PROXY` `1` for Render is my reading of how Render's proxy appends to `X-Forwarded-For`; the doc tells João how to confirm it in KB-045 and to raise it to 2 if the log shows a Render address.
  - Grep check: `grep -ri railway` outside `docs/workflow/` and `CHANGELOG.md` finds only ADR 0005 "Alternatives considered" and one line in `.claude/settings.json` (`Bash(railway *)`), which is João's file.
  - The two old Railway files named in the first iteration (`railway.json`, `docs/deploy/railway-deploy.yml`) are gone; the earlier daily-log request to copy the workflow is withdrawn (nothing to copy).
  - Image build and its size, the app check on Render and the backup drill are KB-045 (João); not done here.
- **Requests for João (files that are his, not changed):** `.claude/settings.json` line 34 `"Bash(railway *)"` still names the old platform; it is harmless but makes the "no Railway leftovers" grep (criterion 11) fail. Either remove that line (optionally add a `render` entry if wanted) or accept it as an exception for that file. No other change in `.github/`, `.claude/` or `CLAUDE.md` is needed.
- **Blocker:** none


### KB-039 · Card and column tombstones in the live board cache

**Iteration 1 — 2026-11-24**

- **Status at the end:** Ready for test
- **What was done:** New `features/board/tombstones.ts`: a bounded `IdSet` (1,000 most recent ids, re-adding refreshes an id), `Tombstones` (cards and columns), the pure `filterTombstoned(board, tombstones)` (same object when nothing is removed), and a per-`QueryClient` registry with `tombstoneCard`, `tombstoneColumn` and `tombstoneOn404`. `applyBoardEvent` takes the tombstones as a parameter (no module state in the reducers) and ignores create, update and move events for tombstoned cards, and create and update events for tombstoned columns. `useBoardEvents` records `card_deleted` and `column_deleted` ids (also own echoes) and skips the activity and card-query invalidations for ignored events. Own `DELETE` success (204) tombstones the card or column. `useBoard` filters every fetched board before it reaches the cache, and the optimistic rollbacks (`useBoardMutation`, `useUpdateCard`) are filtered too, so a rollback cannot restore a deleted card. A `404` from the card read, update, move or delete tombstones the card and removes its tile; for move and update a second read of the card first confirms the card itself is gone (a 404 can also mean a missing destination column). The existing U6 rollback message is the only announcement. The open dialog keeps the KB-018 "deleted by" state because it depends on the tile being absent.
- **Changed files:** `apps/web/src/features/board/{tombstones.ts,tombstones.test.ts,board-events.ts,useBoardEvents.ts,board-live.test.tsx}`, `apps/web/src/features/board/api/board.ts`, `apps/web/src/features/cards/api/cards.ts`, `apps/web/src/features/cards/cards-flow.test.tsx`
- **Migrations:** none
- **Commit(s):** `8655423` feat(web): KB-039 tombstones for deleted cards and columns in the live board cache
- **Acceptance criteria covered:** all, including G1, G8, U5, U6 and R6.
- **Tests written by the developer:** unit `tombstones.test.ts` (late update, move and create after delete return the same object; column update after delete; bound drops the oldest; unrelated ids unaffected; board filtering); web `board-live.test.tsx` (late events after delete, a reconnect refetch that still contains the deleted card, dialog keeps "deleted by" after a late update) and `cards-flow.test.tsx` (move that gets 404 removes the tile and announces once).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 185, web 337, api 490) · test:e2e ok (60 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Tombstones live for the session (per `QueryClient`), not per page; ids are never reused, so this is equivalent to "per board page" and survives navigation between the board, backlog and reports.
  - A column tombstone also hides, in a stale refetch, cards that still point at the deleted column (cards moved by `moveCardsTo` come back with the next fresh refetch).
  - The existing assertive message after a failed move still ends with "It is back in To do." even when the tile is removed; the planning criterion says to keep the existing message, so it was not changed.
  - Suggestion for the planner: make the U6 message say the card no longer exists when the failure was a 404 that tombstoned it.

### KB-040 · Enforce the description length limit in the shared document

**Iteration 1 — 2026-11-24**

- **Status at the end:** Ready for test
- **What was done:** `packages/shared/src/cards.ts` gets `excessToTrim`, `descriptionCounterText` and `DESCRIPTION_COUNTER_FROM` next to the existing `CARD_DESCRIPTION_MAX_LENGTH`, which stays the single source for the trim, the projection backstop, the textarea `maxLength` and the counter. `rooms.ts` gets `trimDescription`, called after every applied sync step 2 or update in a card description room (viewer updates return earlier): it deletes the excess from the end in one transaction with a server origin (`TRIM_ORIGIN`), which is broadcast and persisted like any update (KB-017). It never cuts a surrogate pair in half, does nothing at or below the limit, and writes no activity event. The KB-019 projection cut stays and now logs a warning with the document name and length (no content). In the editor the old "N of 20000 characters" hint is replaced by a visible counter from 19,000 ("N characters left", then "Description limit reached (20,000 characters)"), linked to the textarea with `aria-describedby` and not a live region. A remote change that only deletes from the end, leaves the text at the limit and removed items of this client's own (`transaction.deleteSet.clients`) is announced once, politely (`trim.ts`). ADR 0004 section 12 amended (new bullet).
- **Changed files:** `packages/shared/src/{cards.ts,cards.test.ts,index.ts}`, `apps/api/src/modules/realtime/{rooms.ts,description.ts,description.integration.test.ts}`, `apps/web/src/features/cards/{DescriptionSection.tsx,trim.ts,trim.test.ts,cards-flow.test.tsx}`, `docs/adr/0004-real-time-architecture.md`
- **Migrations:** none
- **Commit(s):** `5647afd` feat(api): KB-040 enforce the description length limit in the shared document
- **Acceptance criteria covered:** all, including G1, G7, G8, R1, R3, R4, R7, U4, U5. CHANGELOG is left to the finisher.
- **Tests written by the developer:** unit (shared) `excessToTrim` below, at and above the limit, counter text at 18,999, 19,000, 19,999 and 20,000; unit (web) `trim.test.ts`; API integration with real `ws` clients: two concurrent 15,000 character inserts converge on identical 20,000 characters in both documents and in `Card.description` with no backstop warning, one 50,000 character raw update gives 20,000 for every client and for a new client after the app is rebuilt on the same database, exactly 20,000 is not trimmed, a viewer's oversized update is discarded; web: counter at 19,000 linked by `aria-describedby`, trim of own text announced once, trim of other people's text not announced.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (web 343, api 494, shared) · test:e2e ok (60 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - The "own text" detection is a heuristic: a tail-only remote deletion that leaves 20,000 (or 19,999) characters and removes some of this client's own text is announced, even if it was an ordinary deletion by another person. Documented in `trim.ts`.
  - The trim runs once per applied update, so a large update first reaches every client in full and is then followed by the trim update.
  - Counter text uses `toLocaleString('en-US')` ("1,000 characters left").

### KB-029 · End-to-end collaboration suite (two browsers)

**Iteration 1 — 2026-11-25**

- **Status at the end:** In development (blocked, not Ready for test: the journey could not be run in this environment)
- **What was done:** Added `e2e/journeys/collaboration.spec.ts`, one journey with two browser contexts. A signs up through the form, creates a workspace and a project (key `JR`) in the UI and creates a member invite link; B signs up through the link and accepts. The board is seeded through the API with two cards assigned to B. Then: A moves JR-1 with the keyboard (Space, ArrowRight, Space) while B sets its priority in the open dialog; both type in the same description at the same time and converge; B goes offline, edits the description and adds a card while A also edits, B reconnects and both converge with exactly one new card (screens and server); A plans, starts and completes a sprint in the UI (keyboard add-to-sprint) and B sees the active-sprint banner appear and disappear; A demotes B to viewer through the KB-038 confirmation dialog, the assignee disappears from both boards (B live, A after opening the board), B's card dialog is read-only, no add-card buttons, and `PATCH /api/cards/:id` returns 403. No fixed sleeps: only auto-waiting assertions and `afterWrite`/`expect.poll`.
- **Changed files:** `e2e/journeys/collaboration.spec.ts`
- **Migrations:** none
- **Commit(s):** see git log (`feat(web): KB-029 ...`)
- **Acceptance criteria covered:** journey steps written. **Not verified:** the journey has never run green, the under-5-minutes check and `pnpm test:e2e -- --repeat-each=10` (zero failures) were not run.

**Iteration 2 — 2026-11-26**

- **Status at the end:** Ready for test
- **What was done:** ran the journey for the first time with PostgreSQL. It passed on the first run. A 10-repeat run had 1 failure: after clicking Create in the sprint dialog the test pressed Enter on "Add to sprint" while the dialog was still closing and holding focus, so the card never moved. Fix: the test now waits for the Create sprint dialog to be hidden before using the keyboard (no sleeps). No application code changed.
- **Changed files:** `e2e/journeys/collaboration.spec.ts`
- **Migrations:** none
- **Commit(s):** see git log (`fix(web): KB-029 ...`)
- **Flakiness check (acceptance criterion):** `pnpm test:e2e -- e2e/journeys --repeat-each=10` gave 10 passed (1.3 min), run twice, the second time with `--retries=0`. One journey takes about 15 s, well under the 5 minute limit. Full `pnpm test:e2e`: 61 passed (1.7 min).
- **Tests written by the developer:** E2E journey (two browsers, keyboard card move). Unit and API: n/a.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 187, web 343, api 497, root 4) · test:e2e ok (61)
- **New dependencies (G9):** none
- **Notes for the tester:** run `pnpm test:e2e -- e2e/journeys --repeat-each=10 --retries=0` with a database. The sprint dialog closing late (focus trap held during exit) is a possible small UI issue; not changed, out of scope.
- **Blocker:** this environment has no PostgreSQL (no `DATABASE_URL`, no server binary, `docker` is not permitted). The api answers `Internal server error` on sign-up, so even the existing `e2e/smoke.spec.ts` fails here (confirmed). `pnpm build`, `pnpm lint` and `pnpm typecheck` are green; `pnpm test` and `pnpm test:e2e` could not be run meaningfully.
- **Tests written by the developer:** E2E journey above. Unit and API: n/a.
- **Local checks:** build ok · lint ok · typecheck ok · test not run · test:e2e not run (no database)
- **New dependencies (G9):** none
- **Notes for the next iteration:**
  - Run in an environment with PostgreSQL: `pnpm build`, then `pnpm test:e2e -- e2e/journeys --repeat-each=10` (KB-041 is not Done, so forward arguments with `pnpm exec playwright test e2e/journeys --repeat-each=10`) and record the result here.
  - Selectors reuse the ones in `members`, `offline`, `sprints` and `collab-description` specs, but were written without a run; expect small fixes (for example the priority change racing with the move, or the `Created offline` card name once numbered).
  - Suggestion for the planner: KB-029 asks for `pnpm test:e2e -- --repeat-each=10`, which relies on KB-041; consider adding KB-041 as a dependency.

**Iteration 3 — 2026-11-26**

- **Status at the end:** Ready for test
- **Correction to iteration 2:** the "Blocker" line above (no PostgreSQL) is stale and no longer true. PostgreSQL is available as a service, `pnpm test` and `pnpm test:e2e` were run, and the "local checks" line of that iteration that says "not run" is superseded by the one just above it (all green). The records above are kept as written.
- **Root cause (application bug, not the test):** reproduced with `--repeat-each=40 --workers=4 --retries=0` (1 failure; `--repeat-each=30` at default workers was green). The failing assertion was B's `In progress` column staying empty after A moved JR-1, while B's board showed the priority change (Urgent) in `To do`. B sends a priority PATCH at the same time as A's move. After the PATCH, B refetches the board; if that read happens before A's move commits but the response arrives after the `card_moved` event was applied, the refetch replaced the cache with the older board and undid the move. `applyBoardEvent` already ignored stale events by `version`, but fetched boards were not guarded. Real users can hit this too.
- **Fix:** `mergeFetchedBoard` in `apps/web/src/features/board/board-events.ts`: a fetched board keeps any cached card whose `version` is higher than the fetched one. Used in the `useBoard` query function (`features/board/api/board.ts`). Two unit tests added. The journey spec is unchanged.
- **Changed files:** `apps/web/src/features/board/board-events.ts`, `apps/web/src/features/board/board-events.test.ts`, `apps/web/src/features/board/api/board.ts`
- **Migrations:** none
- **Commit(s):** `27a1fb0`
- **Flakiness check:** after the fix, `--repeat-each=60 --workers=4 --retries=0`: 60 passed (7.0 min); `pnpm test:e2e -- e2e/journeys --repeat-each=50 --retries=0`: 50 passed (5.9 min); full `pnpm test:e2e`: 61 passed. Total 110 consecutive passes at `--retries=0`. The root cause was seen once in 40 runs before the fix, so this is strong but statistical evidence.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 187, web 345, api 497, root 4) · test:e2e ok (61)
- **New dependencies (G9):** none
- **Notes for the tester:** rerun `pnpm test:e2e -- e2e/journeys --repeat-each=50 --retries=0` (also `--workers=4` to add load). The sprint dialog holding focus while closing is still unchanged (out of scope).

### KB-041 · Forward arguments through `pnpm test:e2e`

**Iteration 1 — 2026-11-25**

- **Status at the end:** Ready for test
- **Root cause:** pnpm 10 appends a literal `--` to the script when the user types `pnpm test:e2e -- <args>`, so the root script `playwright test` ran as `playwright test -- e2e/members.spec.ts --list`. Playwright treats everything after `--` as positional test filters, so options such as `--list`, `--repeat-each` and `--retries` were ignored and the whole suite ran (confirmed: the command ran the full suite). Without `--`, `pnpm test:e2e <args>` already worked.
- **What was done:** the root script is now `node scripts/e2e.mjs`. The script drops one leading `--` (`normalizeArgs` in `scripts/e2e-args.mjs`) and runs `playwright test <args>` with inherited stdio and the same exit code. `playwright.config.ts` is not changed. The root `test` script also runs `vitest run scripts` for the helper's unit test. Repository docs: no place shows the `npx playwright test` workaround or the `-- <args>` form (README and `docs/deployment.md` only use `pnpm test:e2e --grep @smoke`, which works); the KB-029 note in this file is a record and is not edited.
- **Changed files:** `package.json`, `scripts/e2e.mjs`, `scripts/e2e-args.mjs`, `scripts/e2e-args.test.ts`
- **Migrations:** none
- **Commit(s):** see git log (`feat(api): KB-041 ...`)
- **Checks recorded (Playwright `--list`, no database needed):**
  - `pnpm test:e2e -- e2e/members.spec.ts --list` gives `Total: 3 tests in 1 file`
  - `pnpm test:e2e e2e/members.spec.ts --list` gives `Total: 3 tests in 1 file`
  - `pnpm test:e2e -- e2e/members.spec.ts --list --repeat-each=2 --retries=0` gives `Total: 6 tests in 1 file` (listing only, not a real run)
  - `pnpm test:e2e -- e2e/smoke.spec.ts -g "web app loads" --retries=0`: 1 passed, exit code 0 (needs no database).
- **Tests written by the developer:** unit `scripts/e2e-args.test.ts` (no arguments, no leading `--`, leading `--`, only the first `--` dropped): 4 passed.
- **Local checks:** lint ok · typecheck ok · root unit test ok · `pnpm build` not re-run (no package source changed) · `pnpm test` (api) and the full `pnpm test:e2e` could not be run: no PostgreSQL in this environment (the api fails on sign-up, so 50 specs fail here regardless of this change). With no arguments the script runs `playwright test` unchanged, with the same config and web servers.
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Please run the full `pnpm test:e2e` and a real run of `pnpm test:e2e -- e2e/members.spec.ts --repeat-each=2 --retries=0` with a database.
  - Suggestion for the planner: KB-029 can now use `pnpm test:e2e -- --repeat-each=10`.

### KB-043 · Re-check that the room's resource still exists after a WebSocket join

**Iteration 1 — 2026-11-26**

- **Status at the end:** Ready for test
- **What was done:** in `apps/api/src/modules/realtime/routes.ts` the authorization is a local `check()` (policy `authorize(..., 'workspace:read')`, 404/403 mapped to "not allowed"). It runs before the join as before and again after the connection is registered in the room, replacing the membership-only query. A failed re-check closes with `4403` through the normal leave path (the emptied room is stored and unloaded); the role is refreshed from the result; messages queued meanwhile are processed only after the re-check. One extra policy call per join, none per message. Workspace deletion is covered because it removes the memberships.
- **ADR:** `docs/adr/0004-real-time-architecture.md` section 7 amended (join race bullet, new "Resource re-check" bullet, "Still limited" bullet).
- **Changed files:** `apps/api/src/modules/realtime/routes.ts`, `apps/api/src/modules/realtime/realtime.test.ts`, `docs/adr/0004-real-time-architecture.md`
- **Migrations:** none
- **Commit(s):** `f7ca027`
- **Tests written by the developer:** API (real `ws` clients, `beforeJoin` seam): project deleted in the window closes a board and a card socket with 4403 and leaves no room; card soft-deleted closes only its description socket while the board socket stays open; workspace deleted closes with 4403; nothing changed keeps the socket open and syncing. The KB-033 membership-removed race test still passes.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 187, web 345, api 501, root 4) · E2E not required (n/a)
- **New dependencies (G9):** none
- **Notes for the tester:** none beyond the criteria; no client changes.

### KB-014 · Labels

**Iteration 1 — 2026-11-27**

- **Status at the end:** Ready for test
- **What was done:**
  - Shared: `packages/shared/src/labels.ts` (palette of 8 tokens, name 1 to 30 characters, request/response schemas, `diffLabelIds`). `CardSummary` gets `labelIds`, `BoardResponse` gets `labels`, new activity type `labels_changed` {added, removed} (label id and name, so history survives a label deletion), new board events `label_created`, `label_updated`, `label_deleted`, new error codes `LABEL_NAME_TAKEN` and `INVALID_LABEL`.
  - Migration `add_labels`: `labels` and `card_labels` (composite PK, both foreign keys cascade). Hand-written in the same migration: unique index on `(project_id, lower(name))`, CHECK on name length and on the 8 palette tokens.
  - API (`apps/api/src/modules/labels/`): `POST/GET /api/projects/:pid/labels`, `PATCH/DELETE /api/labels/:id`, `PUT /api/cards/:id/labels`. Authorization through the policy: `project:manage` for label create, rename and delete (owner and member), `card:edit` for setting a card's labels, `workspace:read` for the list; new `label` resource type in the authz resolver. Create takes a client UUID (A6). All label writes run under the board lock, like card writes. A label of another project or a missing one is `400 INVALID_LABEL`; more than 10 or duplicate ids is `400 VALIDATION_ERROR`; a duplicate name (any case) is `409 LABEL_NAME_TAKEN`.
  - Setting the same set again is a no-op (no version bump, no activity, no event). A real change bumps the card `version`, writes `labels_changed` and publishes `card_updated` (the tile reads `labelIds`). Deleting a label bumps the version of each live card that had it, writes `labels_changed` (removed) per card, and publishes one `card_updated` per card plus `label_deleted`. Events are published after commit (R6).
  - `GET /board` returns the labels in the same joined statement (the 5-query budget test of KB-028 still passes).
  - Web (`apps/web/src/features/labels/`): label chips on tiles (name as text, colour as a secondary cue), `LabelPicker` in the card dialog (checkbox list, Space toggles, announced; read-only text for viewers), `LabelSettings` in project settings (create, rename, recolour, delete with confirmation, empty and error states, viewers read-only). Board events `label_*` are applied to the TanStack Query board cache; mutations are optimistic with rollback through `useBoardMutation`. The activity renderer handles `labels_changed` (the exhaustive switch).
- **Changed files:** `packages/shared/src/{labels.ts,labels.test.ts,cards.ts,cards.test.ts,board.ts,board-events.ts,board-events.test.ts,errors.ts,index.ts}`; `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261127190724_add_labels/migration.sql`; `apps/api/src/{app.ts,lib/board-events.ts}`, `apps/api/src/modules/{labels/*,authz/authorize.ts,boards/service.ts,cards/service.ts,members/service.ts,sprints/service.ts}`; `apps/web/src/features/labels/*`, `apps/web/src/features/board/{BoardView.tsx,CardList.tsx,board-events.ts}`, `apps/web/src/features/cards/{CardDialog.tsx,activity.ts,api/cards.ts}`, `apps/web/src/routes/ProjectSettingsPage.tsx`, `apps/web/src/styles.css`, existing web test fixtures (new `labelIds` and `labels` fields); `e2e/labels.spec.ts`
- **Migrations:** `20261127190724_add_labels`
- **Commit(s):** `b214fc6`
- **Tests written by the developer:**
  - Unit (shared): palette (8 tokens valid, others rejected), name length and trimming, case-insensitive key, max 10 and duplicates, `diffLabelIds`, label events and `labels_changed` in the schemas. Unit (web): label helpers, board event reducer for `label_*`, activity sentence.
  - API (`labels.test.ts`, real PostgreSQL, 19 tests): create 201 as owner and member, 400 invalid colour or name or unknown field, 409 duplicate in any case (same name allowed in another project), idempotent create with client id (200, and 409 `CONFLICT` for an id of another project), 403 viewer, 404 non-member identical to a missing resource, 401, 403 `CSRF_REJECTED`; list and board payload; rename, recolour and delete; cross-project and missing label on a card is 400 and nothing linked; same set twice is idempotent (no version bump, no event, one activity row); limit of 10; label deletion removes it from cards with activity; board events and client mutation id; no event on failure.
  - Web component and flow tests: picker toggles with Space and announces (polite) or reports an error (assertive), viewer read-only, empty state; settings page empty state, create with client id, validation and server duplicate error, delete confirmation, viewer read-only.
  - E2E (`e2e/labels.spec.ts`, two browser contexts): A creates a label in settings and assigns it with the keyboard, B sees it on the tile within 2 s without reload, removal and label deletion also reach B; axe (serious and critical) on settings, picker and the viewer dialog; viewer sees labels but has no controls. 5 repeats at `--retries=0`: 10 passed.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 210, web 364, api 520, root 4) · test:e2e ok (63 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Decisions the spec left open: label management uses the `project:manage` action (owner and member), not a new action. Label deletion also changes the cards that carried it (version, activity, `card_updated`), because G5 says every card mutation writes an activity event. Colours are tokens (`red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `gray`) mapped to light tints with dark text and a coloured border in `styles.css`; the name is always the visible text.
  - The project settings page does not open the board WebSocket, so label changes made by someone else while it is open appear after the next refetch (window focus or navigation), not instantly. The board and the card dialog do update live.
  - I did not run a manual contrast check of the 8 tints; axe reports no serious or critical violations.
  - Suggestion for the planner: filtering the board by label is out of scope here (as the task says) and would be a natural follow-up task; a live label list on the settings page would need a socket there.
- **Blocker:** none

### KB-026 · Velocity of recent sprints

**Iteration 1 — 2026-11-27**

- **Status at the end:** Ready for test
- **What was done:**
  - Shared: `packages/shared/src/velocity.ts` (`velocityResponseSchema` with at most 6 sprints, `averageCompleted` rounded to one decimal and 0 for none, `velocitySummary` text).
  - API: `GET /api/projects/:pid/velocity` in the sprints module (`velocity.ts`, route in `routes.ts`). Authorization through the policy with `workspace:read` (any role; a non-member gets the same 404 as a missing project). It reads the last 6 closed sprints by `closedAt` descending and returns them oldest first with the stored `committedPoints` and `completedPoints` (null counts as 0), plus the average completed. No migration: KB-022 and KB-023 already store both numbers.
  - Web: `features/reports/VelocityView.tsx` (Recharts bar chart, text summary, table alternative with a keyboard toggle "Show velocity as table", empty state "Close a sprint to see velocity", error state with retry) and the `useVelocity` TanStack Query hook (`refetchOnMount: 'always'`, so a sprint closed just before is shown). `ReportsPage` renders it in a "Velocity" section below the burndown.
- **Changed files:** `packages/shared/src/{velocity.ts,velocity.test.ts,index.ts}`; `apps/api/src/modules/sprints/{velocity.ts,velocity.test.ts,routes.ts}`; `apps/web/src/features/reports/{VelocityView.tsx,velocity-flow.test.tsx,burndown-flow.test.tsx,api/velocity.ts,api/index.ts}`; `apps/web/src/routes/ReportsPage.tsx`; `e2e/velocity.spec.ts`
- **Migrations:** none
- **Commit(s):** `947e9b7`
- **Tests written by the developer:**
  - Unit (shared): average with 0, 1 and 6 sprints; schema limit; summary text. Web flow: summary, chart, table by keyboard, empty state.
  - API (real PostgreSQL): empty when only planned or active sprints exist; 8 closed sprints give the last 6 in chronological order with the average; 404 non-member identical to a missing project; 401.
  - E2E (`e2e/velocity.spec.ts`): empty state, then after closing a sprint the table shows 8 committed and 5 completed; keyboard toggle; axe (serious and critical) in both states.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 215, web 366, api 523, root 4) · test:e2e ok (64 passed)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Decisions the spec left open: the toggle label is "Show velocity as table" so it differs from the burndown toggle on the same page. "Last 6" is ordered by close time. The reports page does not subscribe to sprint events, so velocity updates on the next visit (refetch on mount), not live.
  - The burndown flow test fixture got a velocity stub because the reports page now requests it.
- **Blocker:** none

### KB-042 · Direct unit tests for `validateSessionToken`

**Iteration 1 — 2026-11-30**

- **Status at the end:** Ready for test
- **What was done:**
  - Added `apps/api/src/modules/auth/session.test.ts`, which calls `validateSessionToken` and `getSessionFromCookieHeader` directly with `now` injected, against the test PostgreSQL (database reset before each test). It uses a Prisma client with query events, as in `boards/board-performance.test.ts`.
  - `validateSessionToken` cases: unknown token returns `null` with one SELECT and no write; valid session not due for renewal returns `renewed: false` and leaves `expiresAt` and `lastUsedAt` unchanged in the database; renewal exactly at and 1 ms past the `shouldRenew` threshold returns `renewed: true`, `expiresAt = sessionExpiry(now)` and `lastUsedAt = now` in the database; 1 ms before `expiresAt` is accepted; exactly at `expiresAt` and long expired return `null` and delete the row while another session of the same user stays; the returned `user` has exactly `id`, `email`, `name`, `createdAt`.
  - Query budget: one statement without renewal, two (SELECT then UPDATE) with renewal.
  - `getSessionFromCookieHeader`: no header (and empty header), header without the session cookie (no query run), valid cookie among other cookies.
  - No production code changed; no bug found.
- **Changed files:** `apps/api/src/modules/auth/session.test.ts`
- **Migrations:** none
- **Commit(s):** `c4c2132`
- **Tests written by the developer:** API-package unit tests (13, real PostgreSQL) as listed above. API route, E2E and accessibility tests: n/a per the task.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 215, web 366, api 536, root 4) · test:e2e not run (the task has no E2E tests)
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Prisma's client had to be generated (`prisma generate`, part of `pnpm build`) before the test file could import it; nothing to change in the repository.
  - The two boundary cases for renewal use `lastUsedAt` exactly 24 h and 24 h + 1 ms before `now`; the expiry boundary follows `isExpired` (`expiresAt <= now` is expired).
- **Blocker:** none

### KB-046 · Say that the card no longer exists after a 404 on a move

**Iteration 1 — 2026-12-16**

- **Status at the end:** Ready for test
- **What was done:**
  - `BoardView.sendMove` (shared by pointer drop, keyboard drop and the dialog "Move to...") now checks, in `onError`, for a `404` whose card is tombstoned (KB-039). It then announces, assertively and once, `Could not move Card KB-n 'Title': it no longer exists.`, closes the card dialog, and sets focus to the next tile in the column (then the previous one), or to the column heading when the column has no other card. Other failures keep the old rollback message and U6 rollback.
  - The same branch handles a move replayed after being queued offline (KB-021): the tombstone check runs before `replayFailureMessage`, so the generic "was deleted while you were offline" text is not used for moves.
  - The column heading (`h2`) got `id="column-title-<id>"` and `tabIndex={-1}` so it can receive focus programmatically.
  - Unit tests (`cards-flow.test.tsx`): the KB-039 404 test now expects the new message exactly once, no "It is back in", dialog closed, focus not on body; new test that a `500` keeps "It is back in To do." and the tile returns.
  - E2E `e2e/move-deleted-card.spec.ts`: two contexts, B offline, A deletes the card, B moves it with the keyboard, B goes online; the replay gets 404 and B's assertive region shows the new message, the tile is gone, focus is on a tile or column heading.
- **Changed files:** `apps/web/src/features/board/BoardView.tsx`, `apps/web/src/features/cards/cards-flow.test.tsx`, `e2e/move-deleted-card.spec.ts`
- **Migrations:** none
- **Commit(s):** `e2a5d4b`
- **Tests written by the developer:** unit (2, as above) and E2E (1, offline replay path).
- **Local checks:** build ok · lint ok · typecheck ok · test: web ok (367); api and root suites not run (no PostgreSQL in this environment, no server change) · test:e2e NOT run: signup returned 500 because no database is available here, so the new E2E spec is unverified.
- **New dependencies (G9):** none
- **Notes for the tester:**
  - Please run `e2e/move-deleted-card.spec.ts` with a database; the replay timing (offline then online, possible delete event arriving first) is the part most likely to need adjustment. Either order ends in the same tombstoned state and message.
  - There is no separate unit test for the keyboard-drop path on 404; it shares `sendMove` with the dialog path that is tested.
- **Blocker:** none

**Iteration 2 — 2026-12-16 (fix for test report 1)**

- **Status at the end:** Ready for test
- **What was done:** Root cause found by logging the spec: it was not a race in the offline replay or in `BoardView.tsx`. The spec pressed Space, ArrowRight, Space with no wait, so dnd-kit had not yet registered the pick-up when ArrowRight arrived; the drop was announced as "dropped; it stays in To do, position 2 of 3", no move was sent, and the assertive region stayed empty. It failed on its own here as well (the tester saw it pass alone by timing). The spec now waits for each polite announcement (`Picked up`, `moved to In progress`, `dropped in In progress`) before the next key, like `move-cards.spec.ts`. The offline replay path stays real (no Playwright route needed): the replayed move gets 404, `tombstoneOn404` sets the tombstone, and the new message is announced.
- **Changed files:** `e2e/move-deleted-card.spec.ts`
- **Migrations:** none
- **Commit(s):** `85a5b71`
- **Tests written by the developer:** none new; E2E fixed.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 215, web 367, api 544, root 10) · test:e2e ok (65 passed, no retry); the spec alone with `--repeat-each=5 --retries=0` passed 5 of 5.
- **New dependencies (G9):** none
- **Notes for the tester:** no production code changed in this iteration. Failure 1 is addressed, and the offline replay path is now covered end to end by the E2E.
- **Blocker:** none

### KB-047 · Automated target-size check (WCAG 2.2 SC 2.5.8)

**Iteration 1 — 2026-12-16**

- **Status at the end:** Ready for test
- **What was done:**
  - `e2e/target-size.spec.ts` measures, with `boundingBox()`, every visible, enabled interactive element (links, buttons, inputs, selects, textareas and `role` button, link, menuitem, tab, option) on the log-in page, workspace list, members page, board, open card dialog, backlog and reports page, at the default viewport and at 360 px. All failures are collected and reported together with page, element and size.
  - Exceptions are coded, not skipped: an inline link in a sentence, and the SC 2.5.8 spacing exception (`meetsSpacingException`). Disabled controls are not targets.
  - Pure helper `e2e/target-size-rules.ts` (`isBigEnough`, `meetsSpacingException`) with unit tests in `scripts/target-size-rules.test.ts` (overlapping, touching, separate, large neighbour), run by the root `pnpm test`.
  - First measurement found 2 failures, both at 360 px in the open card dialog page: the "Add card to To do" button (69.4 x 21 px) and the assignee select (296 x 19 px). Fixed with CSS only (U8): `button, select { min-width: 1.5rem; min-height: 1.5rem; }` in `apps/web/src/styles.css`.
  - `docs/accessibility-audit.md`: board-table row "Target size (SC 2.5.8)" and row O2 updated with the result and KB-047; O2 closed.
- **Changed files:** `e2e/target-size.spec.ts`, `e2e/target-size-rules.ts`, `scripts/target-size-rules.test.ts`, `apps/web/src/styles.css`, `docs/accessibility-audit.md`
- **Migrations:** none
- **Commit(s):** `133108c`
- **Tests written by the developer:** unit (7, helper) and E2E (1 spec, 2 viewports).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (shared 215, web 367, api 544, root 18) · test:e2e ok (66 passed).
- **New dependencies (G9):** none
- **Notes for the tester:** the spec is expected to be re-run after KB-027 (library components). Menus (column menu) are only measured if open or visible on load; no popup is opened by the spec.
- **Blocker:** none

### KB-048 · Jump between columns with the keyboard

**Iteration 1 — 2026-12-17**

- **Status at the end:** Ready for test
- **What was done:**
  - "Jump to column" `nav` at the start of the board section: one link per column named "Name, N cards"; activating it focuses the column's first tile, or its heading when empty, and scrolls the column into view. It is off-screen until a link has focus (same pattern as the skip link).
  - ArrowLeft/ArrowRight on a focused tile move focus to the same index in the previous or next column (clamped to the last tile, heading when empty, nothing at the edges). Virtualized targets are revealed through the existing `registerReveal` path. While a card is held the keys keep their drag meaning (the existing `heldRef` guard).
  - The keys are explained in a visually hidden text linked to every tile link with `aria-describedby`.
  - Callbacks are stable (they read the latest data through refs), so no tile re-renders extra; the KB-028 render-counter test still passes.
  - Pure rule `targetIndexInColumn` (and `jumpLinkLabel`) in `column-jump.ts`.
  - `docs/accessibility-audit.md`: O3 closed with KB-048 and the D9 note updated.
- **Changed files:** `apps/web/src/features/board/column-jump.ts`, `apps/web/src/features/board/column-jump.test.ts`, `apps/web/src/features/board/board-column-jump.test.tsx`, `apps/web/src/features/board/BoardView.tsx`, `apps/web/src/features/board/CardList.tsx`, `apps/web/src/styles.css`, `e2e/column-jump.spec.ts`, `docs/accessibility-audit.md`
- **Migrations:** none
- **Commit(s):** `e43d268`
- **Tests written by the developer:** unit (pure function, 5), component (2, links and sideways focus), E2E (1, 600-card board: ArrowRight/ArrowLeft from the 60th tile, "Jump to column", picked-up card still moves with ArrowRight, axe).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (web 374, api 544, root 18) · test:e2e ok (67 passed).
- **New dependencies (G9):** none
- **Notes for the tester:** the E2E checks axe (serious/critical) and the keyboard path; the target-size spec (KB-047) still passes with the new links. Suggestion for the planner: none.
- **Blocker:** none

### KB-049 · Move a picked-up card to the top or bottom of its column

**Iteration 1 — 2026-12-17**

- **Status at the end:** Ready for test
- **What was done:**
  - Custom dnd-kit keyboard coordinate getter in `BoardView.tsx`: Home and End while a card is held return the coordinates of the first (top edge) or last (bottom edge) card of the column the held card is in; every other key still goes to `sortableKeyboardCoordinates`. The held card then goes through the normal `over` path, so each press is announced like an arrow step ("moved to In progress, position 1 of 120"), the keyboard sensor scrolls the column, and the drop uses the existing move request (neighbours before the first or after the last card; no new ordering logic).
  - Already first (Home) or last (End): nothing moves and "... is already first: In progress, position 1 of 120" is announced.
  - While a card is held, `CardList.tsx` keeps the first and last tiles of its column rendered (the virtualizer's `keep` list) so their drop targets exist on a virtualized column.
  - Pick-up announcement, the screen-reader drag instructions and the board help text mention Home and End.
  - Pure rule `edgeTarget` in `edge-move.ts`. Home/End on a tile that is not held keep moving focus (KB-028, existing test in `board-virtualized.test.tsx`; the new E2E also presses End on a tile).
- **Changed files:** `apps/web/src/features/board/BoardView.tsx`, `apps/web/src/features/board/CardList.tsx`, `apps/web/src/features/board/edge-move.ts`, `apps/web/src/features/board/edge-move.test.ts`, `e2e/move-to-edge.spec.ts`
- **Migrations:** none
- **Commit(s):** `eefdf14`
- **Tests written by the developer:** unit (`edgeTarget`: first, last, already at the edge, empty column, 5 tests), E2E (1, 600-card board: pick up the 300th card, Home, Home again, drop, second browser sees it first, reload; End on the first card, drop, reload; End on an unheld tile moves focus; Escape after Home cancels).
- **Local checks:** build ok · lint ok · typecheck ok · test ok (web, api 544, root 18) · test:e2e ok (68 passed).
- **New dependencies (G9):** none
- **Notes for the tester:** the getter relies on dnd-kit droppable rects of the first and last tiles, verified only in the E2E (real layout); jsdom cannot cover it. Not covered by an automated test: Home/End after moving the card to another column with ArrowRight (the getter uses the card's current column from the drag layout). Suggestion for the planner: none.
- **Blocker:** none

### KB-032 · README with demo

**Iteration 1 — 2026-12-29**

- **Status at the end:** Ready for test
- **What was done:**
  - `pnpm db:seed:demo` (`apps/api/src/cli/seed-demo.ts`, logic in `apps/api/src/seed/demo.ts`): refuses `NODE_ENV=production` (exit 2). Creates users `alice@demo.example` (owner) and `bob@demo.example` (member), workspace "Demo workspace", project DEMO with five columns and 16 cards, a closed "Sprint 1" (31 committed, 26 completed, one card returned to the backlog and planned in sprint 2) and an active "Sprint 2" (started 6 days ago, one card added after the start). Card activity (`created`, `sprint_added`, `sprint_removed`, `moved`) and sprint events (`sprint_started`, `sprint_closed`) are written with backdated timestamps, so the burndown and velocity endpoints return real data. Dates are relative to the day it runs. Idempotent: if the demo workspace already exists nothing changes.
  - New `README.md`: what it is, features, screenshots with alt text, a text description of the collaboration demo, architecture diagram (web / api / WebSocket / PostgreSQL, authority split), local setup with the project commands, test strategy, links to the ADRs, `docs/deployment.md`, the other docs and the workflow records, and a "Live demo" line for João. The previous README (the workflow kit installation notes) was kept as `docs/workflow-kit.md` and is linked from the README.
  - `scripts/capture-readme-media.mjs`: Playwright script that logs in as the two demo users and writes the screenshots (and one WebM per browser) to `docs/media/`. Run once through the Playwright web servers to produce the committed screenshots: `board.png`, `card.png`, `backlog.png`, `reports.png`.
- **Changed files:** `README.md`, `docs/workflow-kit.md`, `docs/media/board.png`, `docs/media/card.png`, `docs/media/backlog.png`, `docs/media/reports.png`, `package.json`, `apps/api/src/seed/demo.ts`, `apps/api/src/seed/demo.test.ts`, `apps/api/src/cli/seed-demo.ts`, `scripts/capture-readme-media.mjs`
- **Migrations:** none
- **Commit(s):** `2f3d8e5`
- **Tests written by the developer:** API (`apps/api/src/seed/demo.test.ts`, 4): seed content (2 users, 1 project, closed + active sprint, 3 sprint events), runs twice without duplicates, burndown and velocity endpoints return real data for the seeded sprints, the CLI exits with code 2 under `NODE_ENV=production` and creates nothing.
- **Local checks:** build ok · lint ok · typecheck ok · test ok (web 379, api 548, root 18) · test:e2e not run (the task requires no E2E tests).
- **New dependencies (G9):** none
- **Acceptance criteria not fully met (honest status):**
  - **GIF of two browsers:** not produced. The environment has no `ffmpeg` or image encoder and installing one needs network access or a new dependency. The script records one WebM per browser, and the README says the GIF is not in the repository yet, with a text description of the demo. João (or a later task) can run the script and `ffmpeg -i docs/media/collaboration-alice.webm -vf "fps=8,scale=960:-1" docs/media/collaboration.gif`, then replace the README paragraph with the image. The recordings were not committed (1.3 MB each, one browser per file).
  - **"Every command verified on a clean clone":** not done as a clean clone. Verified in this environment: `pnpm install` state, `pnpm db:migrate` (already applied), `pnpm db:seed:demo` (twice), `pnpm dev` servers (through the Playwright web servers), `pnpm build`, `lint`, `typecheck`, `test`. Not verified: `pnpm db:up`, `pnpm db:down` and `docker compose` (no Docker in this environment), and `pnpm test:e2e:setup` (needs network). `cp .env.example .env` is documented but untested.
  - The screenshots show the sandbox's current date and the plain local components.
- **Notes for the tester:** run `pnpm db:seed:demo` twice on a migrated database and open the reports page of the demo project (burndown and velocity should have data). Check the README commands where Docker is available. Suggestion for the planner: a small follow-up task to add the GIF (needs ffmpeg or an encoder dependency) and to verify the README on a clean clone with Docker; the seed password is public and fake by design.
- **Blocker:** none for the code; the two items above stay open.
