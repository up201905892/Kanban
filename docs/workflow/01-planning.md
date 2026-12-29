# 01 · Planning

The project's source of truth: every task lives here. Only the `planner` creates or changes specifications; the other agents only update the **Status** column of the table and the task **History**.

Statuses: `Proposed` → `Planned` → `In development` → `Ready for test` → `In test` → `Passed` → `Done` (detours: `Failed` → `In development`; `Proposed` → `Rejected`).

## Index table

| ID | Task | MVP phase | Priority | Depends on | Status |
| --- | --- | --- | --- | --- | --- |
| KB-001 | Monorepo scaffold and tooling | Foundations | High | — | Done |
| KB-002 | Local PostgreSQL, Prisma and validated configuration | Foundations | High | KB-001 | Done |
| KB-003 | API conventions and E2E harness | Foundations | High | KB-001 | Done |
| KB-004 | Web app shell, data layer and minimal local components | Foundations | High | KB-003 | Done |
| KB-005 | Authentication core: accounts and cookie sessions | Authentication and workspaces | High | KB-002, KB-003 | Done |
| KB-006 | Sign-up, log-in and log-out UI with protected routes | Authentication and workspaces | High | KB-004, KB-005 | Done |
| KB-007 | Workspaces, memberships and the authorization policy | Authentication and workspaces | High | KB-005, KB-006 | Done |
| KB-008 | Projects within a workspace | Authentication and workspaces | High | KB-007 | Done |
| KB-009 | Invite links, members and roles | Authentication and workspaces | Medium | KB-007 | Done |
| KB-010 | Fractional indexing utility and ordering/conflict ADR | Board | High | KB-001 | Done |
| KB-011 | Board and configurable columns | Board | High | KB-008, KB-010 | Done |
| KB-012 | Cards: create, view, edit and delete | Board | High | KB-011 | Done |
| KB-013 | Card fields: assignee, priority and estimate | Board | Medium | KB-009, KB-012 | Done |
| KB-014 | Labels | Board | Low | KB-012, KB-018 | Done |
| KB-015 | Drag and drop and keyboard moving of cards | Board | High | KB-012 | Done |
| KB-016 | WebSocket server with the y-websocket protocol and room authorization | Real time | High | KB-007, KB-009 | Done |
| KB-017 | Yjs document persistence in PostgreSQL | Real time | Medium | KB-016 | Done |
| KB-018 | Live board updates | Real time | High | KB-013, KB-015, KB-016 | Done |
| KB-019 | Collaborative card description with Yjs | Real time | Medium | KB-012, KB-017 | Done |
| KB-020 | Presence: who is on the board and who is editing a card | Real time | Medium | KB-019 | Done |
| KB-021 | Reconnection, offline edits and connection status | Real time | Medium | KB-018, KB-019 | Done |
| KB-022 | Backlog and sprint planning | Sprints | Medium | KB-013, KB-018 | Done |
| KB-023 | Close a sprint | Sprints | Medium | KB-022 | Done |
| KB-024 | Card activity history | Reports and history | Medium | KB-013, KB-015 | Done |
| KB-025 | Sprint burndown | Reports and history | Medium | KB-022 | Done |
| KB-026 | Velocity of recent sprints | Reports and history | Low | KB-023 | Done |
| KB-027 | Adopt `@up201905892/ui` and replace local components | Design system | Medium | KB-004, KB-030, external: `@up201905892/ui` 1.0.0 available on the DesignSystem GitHub Release v1.0.0 (met) | Planned |
| KB-028 | Performance with 500+ cards | Quality and delivery | Medium | KB-018 | Done |
| KB-029 | End-to-end collaboration suite (two browsers) | Quality and delivery | Medium | KB-009, KB-021, KB-023, KB-034, KB-038, KB-039 | Done |
| KB-030 | Accessibility audit and fixes | Quality and delivery | Medium | KB-020, KB-021, KB-024, KB-025 | Done |
| KB-031 | Deploy preparation for Render | Quality and delivery | Medium | KB-017, KB-037 | Done |
| KB-032 | README with demo | Quality and delivery | Medium | KB-028, KB-031 | Failed |
| KB-033 | Close real-time sockets on logout, session expiry and resource deletion | Real time | Medium | KB-016 | Done |
| KB-034 | Bump card versions when positions are respaced | Board | High | KB-012, KB-015 | Done |
| KB-035 | Stabilise the flaky members and move-cards E2E tests | Quality and delivery | Medium | KB-009, KB-015 | Done |
| KB-036 | Card actions menu on the board tile (D9) | Board | Low | KB-015, D9 answered | Rejected |
| KB-037 | Keep unsaved collaborative edits when the final flush fails | Real time | Medium | KB-017 | Done |
| KB-038 | Unassign a member's cards when they are demoted to viewer (D10) | Authentication and workspaces | Medium | KB-009, KB-013 | Done |
| KB-039 | Card and column tombstones in the live board cache | Real time | Medium | KB-018 | Done |
| KB-040 | Enforce the description length limit in the shared document | Real time | Medium | KB-019 | Done |
| KB-041 | Forward arguments through `pnpm test:e2e` | Quality and delivery | Medium | KB-003 | Done |
| KB-042 | Direct unit tests for `validateSessionToken` | Authentication and workspaces | Low | KB-005, KB-028 | Done |
| KB-043 | Re-check that the room's resource still exists after a WebSocket join | Real time | Medium | KB-033 | Done |
| KB-044 | Screen-reader spot check with NVDA + Chrome (done by João) | Quality and delivery | Medium | KB-030 | Planned |
| KB-045 | Verify the production image and run the backup drill (done by João) | Quality and delivery | Medium | KB-031 | Planned |
| KB-046 | Say that the card no longer exists after a 404 on a move | Board | Medium | KB-039 | Done |
| KB-047 | Automated target-size check (WCAG 2.2 SC 2.5.8) | Quality and delivery | Low | KB-030 | Done |
| KB-048 | Jump between columns with the keyboard | Board | Low | KB-028 | Done |
| KB-049 | Move a picked-up card to the top or bottom of its column | Board | Low | KB-015, KB-028 | Done |

**Priority rule used:** High = blocks at least one other High/Medium task on the path to the v1.0 release; Medium = MVP scope that blocks nothing (or only Medium tasks at the end of the plan); Low = MVP scope that is the first candidate to move to v1.1 if the schedule slips.

**Estimate convention:** S = 0.25 day, M = 1 day, L = 2.5 days (ideal days). Total: 1 S + 21 M + 10 L = **46.25 ideal days** (51.25 if every L takes the full 3 days).

**Estimate update (2026-11-06):** KB-033 to KB-036 add 2 S + 2 M = 2.5 ideal days; new total 3 S + 23 M + 10 L = **48.75 ideal days** (53.75 if every L takes 3 days). Without KB-036 (only needed if D9 option B is chosen): 47.75.

**Estimate update (2026-11-09):** KB-037 (M) and KB-038 (S) add 1.25 ideal days; new total 4 S + 24 M + 10 L = **50 ideal days** (55 if every L takes 3 days). Without KB-036: 49.75.

**Estimate update (2026-11-10):** KB-039 (S) and KB-040 (M) add 1.25 ideal days. Correction found while recounting every task's Estimate line: the 2026-11-06 update counted KB-033 to KB-036 as 2 S + 2 M, but they are 3 S (KB-034, KB-035, KB-036) + 1 M (KB-033), so the 2026-11-06 and 2026-11-09 totals were 0.75 day too high (correct values: 48.0 and 49.25). Recounted total: 6 S + 24 M + 10 L = **50.5 ideal days** (55.5 if every L takes 3 days); without KB-036: 50.25. Done (KB-001 to KB-013, KB-015 to KB-019): 10 M + 8 L = 30 ideal days. Remaining (all Proposed): 6 S + 14 M + 2 L = 20.5 ideal days (20.25 without KB-036).

**Estimate update (2026-11-13):** KB-036 rejected (D9 = A), so the plan total is 5 S + 24 M + 10 L = **50.25 ideal days** (55.25 if every L takes 3 days). Done: 30 ideal days. Planned: 5 S + 13 M + 2 L = 19.25 ideal days. Still Proposed: KB-027 (M, 1 day; waits for `@up201905892/ui` on npm).

**Estimate update (2026-11-20):** KB-041, KB-042 and KB-043 (all S) add 0.75 ideal day, from João's answers of 2026-11-20 (`approvals.md`). New plan total: 8 S + 24 M + 10 L = **51.0 ideal days** (56.0 if every L takes 3 days).

**Estimate update (2026-11-26):** from João's decisions of 2026-11-26 (`approvals.md`), KB-044 to KB-049 add 5 S (KB-044, KB-045, KB-046, KB-047, KB-049) + 1 M (KB-048) = 2.25 ideal days. New plan total: 13 S + 25 M + 10 L = **53.25 ideal days** (58.25 if every L takes 3 days). KB-044 and KB-045 are João's own time (manual checks), not agent time; without them the agent work is 52.75 ideal days. The KB-031 rework for Render (render.yaml, start-up migrations, documentation) is kept inside KB-031's M; about half a day on top of the original estimate, not counted in the total.

**ADRs required** (files in `docs/adr/NNNN-<slug>.md`, next free number): auth and sessions (KB-005), authorization model (KB-007), ordering and conflict handling (KB-010), real-time architecture and Yjs↔DB authority (KB-016, extended by KB-017, KB-019, KB-033, KB-037, KB-040 and KB-043), deployment topology (KB-031; Render since the 2026-11-26 revision of D4).

## Technical decisions

### D1 · Real-time engine — **Decided** (João, 2026-10-21)

Self-hosted Yjs using the y-websocket protocol, served by `apps/api` and persisted in PostgreSQL (not Liveblocks).
Rationale: no vendor cost or usage limits for a tool used every day; all data (including collaborative documents) lives in our own PostgreSQL, so one backup covers everything; authorization stays in our server with the same policy as the REST API; stronger portfolio signal (the real-time layer is ours). Affects KB-016–KB-021, KB-031.

### D2 · Back-end framework — **Decided** (João, 2026-10-21)

Fastify (not NestJS).
Rationale: lightweight and fast, first-class WebSocket support (`@fastify/websocket`) in the same process, `app.inject` for fast API tests without a network, and Zod type providers that fit the shared-contract rule; NestJS's DI/decorator layer adds ceremony without benefit at this size.

### D3 · Authentication — **Decided** (João, 2026-10-21)

Own email + password authentication: argon2id password hash, session table in PostgreSQL, opaque session token in an httpOnly cookie, following the Lucia guide / Copenhagen Book approach (not Auth.js, Lucia as a library, or Supabase Auth).
Rationale: no external dependency or vendor for a core security path; sessions are revocable server-side (needed when a member is removed); the same session cookie authenticates the WebSocket upgrade; well-documented, auditable approach. Details recorded in the auth ADR (KB-005).

### D4 · Deploy target — **Decided** (João, 2026-10-21) · **Revised: Render** (João, 2026-11-26, `approvals.md`, Change KB-031)

**Current decision (2026-11-26):** Render, free plan, because Railway is not an option. The topology stays the same: one long-running Docker container (built from the root `Dockerfile`) serves the API, the WebSocket endpoint and the built web app on one origin, plus a Render PostgreSQL database. Fixed by João's deploy (Answer KB-031, 2026-11-26): web service **`kanban`** (runtime Docker, branch `develop`, health check `/health/ready`) and PostgreSQL 17 database **`kanban-db`**; `render.yaml` must use these names. Consequences carried into KB-031:
- **Exactly one instance** still applies (Yjs rooms live in memory); the free plan has one instance anyway.
- **Migrations run at container start** (`prisma migrate deploy`), because the free plan has no pre-deploy command; `node` stays the process that receives SIGTERM, so the KB-017 graceful shutdown still runs on every redeploy and spin-down.
- **Deploys:** Render auto-deploy on push, triggered only after CI checks pass; no GitHub Actions deploy workflow (the Railway workflow proposal is withdrawn).
- **Accepted free-plan limits, documented rather than avoided:** the service sleeps after a period without traffic (the first request after that waits for a cold start, and clients reconnect through KB-021); the free database expires after a fixed period unless upgraded, and has no managed backups, so the `pg_dump` runbook is the only backup. The previous constraint "app sleeping disabled" no longer holds on this plan.
- Until KB-031 adds start-up migrations, João runs migrations by hand from his machine (`pnpm db:migrate` against the external database URL), as he did for the first deploy.
- **Live state reported by João (Answer KB-031, 2026-12-16, `approvals.md`):** the image builds on Render and the app works (sign-up and workspaces). Migrations were applied by a **Docker Command override** on `kanban` (`sh -c "node node_modules/prisma/build/index.js migrate deploy && exec node dist/server.js"`), because the image he deployed did not run them and `prisma migrate deploy` from his machine failed with `P1001` (database not reachable). The override keeps `node` as the process that receives SIGTERM (`exec`), but it bypasses the KB-031 start entry (`node dist/start.js`, which since commit e5e7b40 runs the migrations itself) and differs from `docs/deployment.md` ("leave the start command empty"). Open points for João: which commit the deploy ran, removing the override once a commit with e5e7b40 is live, and the `P1001` from his machine, which also blocks the KB-045 backup drill and the operator CLI (both use the external URL). The backup drill is not done (KB-045).

Original decision (2026-10-21), kept for the record:

Railway: one long-running Docker container that serves the API, the WebSocket endpoint and the built web app (same origin), plus Railway managed PostgreSQL.
Rationale: supports long-lived WebSocket connections in an always-on container (serverless platforms do not); one service and one database in the same project with private networking; Dockerfile-based builds keep the app portable. Constraint carried into the plan: **exactly one instance** (Yjs rooms live in memory) and app sleeping disabled. Agents prepare the files (KB-031); João connects the deploy. Affects KB-031, KB-032.

### D5 · Scope of Yjs authority (structured data vs collaborative text) — **Decided** (João, 2026-10-28, `approvals.md`)

**Decision:** hybrid (the working assumption below). Yjs is the authority for card descriptions and presence; PostgreSQL, written through the REST API, is the authority for structured data (columns, cards, fields, positions, sprints), with changes broadcast as board events. ADR 0001 section 7 was written for this option; it is marked Accepted in KB-011, and the real-time ADR (KB-016) records the same split. The tasks listed under "Alternative" keep their current specifications.

Original question, kept for the record:

`CLAUDE.md` says "the Yjs document is the authority; the server updates the database from it", without saying which data lives in Yjs.

- **Working assumption (recommended, chosen):** hybrid. Collaborative text (card descriptions) and presence live in Yjs; the Yjs document is the authority for them and the server projects the text into PostgreSQL. Structured data (columns, cards, fields, positions, sprints) is written through the REST API with server-side validation and authorization, PostgreSQL is the authority, and changes are broadcast to other clients as board events over the same WebSocket. Why: field-level validation and authorization (e.g. an assignee must be a member, a viewer cannot edit, a sprint must belong to the project) are enforceable per request; reports and history query relational data directly; Yjs is used where a CRDT clearly wins (concurrent text editing).
- **Alternative:** the whole board state in one Yjs document per board, projected into PostgreSQL by the server. Simpler offline story for moves, but server-side validation of CRDT updates is hard, invalid updates can only be repaired after the fact, and reports depend on a projection.
- **If the alternative is chosen, these tasks change substantially:** KB-010, KB-012, KB-013, KB-014, KB-015, KB-016, KB-018, KB-021, KB-022, KB-024.
- **Must be answered before KB-010 and KB-012 are approved.**

### D6 · Email delivery and account recovery in v1.0 — **Decided** (João, 2026-10-28, `approvals.md`)

**Decision:** no email in v1.0 (the working assumption below). Invites are links copied and shared by the owner (KB-009); forgotten passwords are handled by the operator CLI in KB-005. No email task is added; email reset and emailed invites are candidates for v1.1.

Original question, kept for the record:

- **Working assumption (recommended, chosen):** no email in v1.0. Invites are links copied and shared by the owner (KB-009); forgotten passwords are handled by an operator CLI that sets a temporary password and revokes the user's sessions (KB-005). Why: avoids an email provider, domain setup (SPF/DKIM) and extra failure modes in a 7–8 week plan; the user base is João and his groups.
- **Alternative:** an email provider (e.g. Resend or Postmark over SMTP) for password reset and emailed invites: about one extra M task, plus a provider account and a sending domain.
- **If the alternative is chosen:** KB-005 (CLI replaced or complemented by a reset flow), KB-009 (optional email invite), KB-031 (new variables); a new task is added.

### D7 · Project key is immutable after creation — **Decided** (João, 2026-11-04, `approvals.md`, Answer KB-008)

**Decision:** confirmed as implemented in KB-008. A project's `key` is set at creation and never changes; `PATCH /api/projects/:pid` accepts only `name` (a body with `key` is rejected as an unknown field, `400 VALIDATION_ERROR`, per A2).
Rationale: card references are built as `KEY-number` (KB-012) and appear in deep links, activity history and announcements; a mutable key would break links and history text. Key renaming (with redirects/aliases) is a candidate for v1.1. Affects KB-012 (card reference stays stable), KB-018, KB-024 (references in events and history).

Original question (daily log, 2026-10-30): confirm that the project key is fixed after creation, or ask for key edits with `Change` on KB-008.

### D8 · Role matrix — **Decided** (João, 2026-11-04, `approvals.md`, Answer KB-007)

**Decision:** confirmed as implemented in ADR 0003 (`docs/adr/0003-authorization-model.md`, Status: Accepted). Members can edit cards and manage columns, labels, sprints and projects; viewers only read; deleting a project, managing members and invites, and renaming or deleting the workspace are owner-only. 404 for non-members and 403 for members without the permission (A4).
Consequence for the plan: every later task authorizes through the KB-007 policy with this matrix; specs that say "owner and member manage; viewer reads" (KB-011, KB-012, KB-013, KB-014, KB-015, KB-022, KB-023) are consistent with it and need no change. ADR 0003 already has Status Accepted, so no ADR amendment is required.

Original question (daily log, 2026-10-30): confirm the role matrix chosen in KB-007 (ADR 0003).

### D9 · Keyboard pick-up key and where "Move to…" lives — **Decided** (João, 2026-11-13, `approvals.md`)

**Decision:** option A, keep KB-015 as built. Enter on the card tile (a link) opens the card dialog; keyboard pick-up is Space on the tile or Space/Enter on the move handle ("Move card KB-n"); "Move to…" lives in the card dialog, which is the single-pointer alternative for WCAG 2.2 SC 2.5.7. KB-015 stays Done with no rework (its "Space/Enter picks up" and "in the card menu" wording is superseded by this decision). KB-036 is Rejected. KB-028 keeps two Tab stops per tile (link and move handle); KB-030 audits this pattern.

Original question, kept for the record:

KB-015 was implemented with two deviations from its wording, both flagged by the developer and the tester: (a) Enter on the card tile (a link) still opens the card dialog, as KB-012 requires; keyboard pick-up is Space on the tile, or Space/Enter on a separate move handle ("Move card KB-n"); the spec said "Space/Enter picks up". (b) "Move to…" lives in the card dialog, because the board has no per-card menu; the spec said "in the card menu".

- **Recommendation (option A): keep both as implemented.** Enter on a link opening it is the behaviour keyboard and screen-reader users expect, and it keeps the deep link from KB-012 one key away; Space and the handle already give a keyboard pick-up. "Move to…" in the dialog already meets WCAG 2.2 SC 2.5.7 (Dragging Movements: a single-pointer alternative exists) and avoids a third Tab stop per tile, which matters on the 500+ card boards of KB-028. KB-015 is recorded as implemented with no rework, and KB-036 is rejected.
- **Option B:** keep Enter = open, and add a per-card "Card actions" menu button on each tile with "Move to…" (and "Open"), so moving without dragging does not need the dialog. This is KB-036 (Low, S).
- **Option C:** Enter on the tile picks up and opening the card moves to another key or control. Not recommended: it breaks the link semantics and the KB-012 E2E flow; if chosen, answer with `Change | KB-036` and the planner rewrites KB-036 for it.
- **How to answer:** `Answer | D9 | A` (and `Reject | KB-036`), or `Answer | D9 | B` (and `Approve | KB-036`), or `Change | KB-036 | option C`.
- **Affects:** KB-015 (record only, no rework under A or B), KB-036, KB-028 (Tab stops per tile), KB-030 (audit of the chosen pattern).

### D10 · What happens to a member's cards when they are demoted to viewer — **Decided** (João, 2026-11-13, `approvals.md`)

**Decision:** option A, demoting an owner or member to viewer unassigns their cards in that workspace, the same way as removal and leaving (one transaction, `version` + 1, an `assignee_changed` event per card with the owner as actor, board events after commit). Invariant: a card's assignee is always an owner or member of the card's workspace. Implemented by KB-038 (approved, Planned). KB-029's journey step "A demotes B to viewer" now also asserts that B's cards are unassigned, so KB-029 depends on KB-038. KB-013 stays Done with no rework.

Original question, kept for the record:

KB-013 unassigns a person's cards when they are removed or leave, but not when an owner demotes them to viewer (the spec did not say). Since viewers cannot be assigned (`400 INVALID_ASSIGNEE`), such cards end up assigned to someone who could not be assigned to them today and who cannot work on them. The KB-013 developer, tester and finisher all flagged this.

- **Recommendation (option A): unassign on demotion**, the same way as on removal: one transaction, `version` bump and an `assignee_changed` event per card, with the owner as actor. Why: it keeps one invariant ("an assignee is always an owner or member of the card's workspace") that the API, burndown and the assignee select can rely on; it matches what removal already does; the activity history shows who caused the change. This is KB-038 (Medium, S).
- **Option B:** keep the assignment and show the person as "(viewer)" on the tile and in the dialog, so the work stays visibly theirs (useful if demotion is temporary). The invariant becomes "an assignee was assignable when set", and the assignee select has to show a person that cannot be picked. Not recommended.
- **How to answer:** `Answer | D10 | A` with `Approve | KB-038`, or `Answer | D10 | B` with `Change | KB-038 | option B` (the planner rewrites KB-038 for B).
- **Affects:** KB-038, KB-029 (the journey step "A demotes B to viewer"), KB-025 (burndown is not affected under either option; it uses estimates, not assignees).

### D11 · History of cards deleted before their column is deleted — **Decided** (João, 2026-11-13, `approvals.md`)

**Decision:** option A, accept and document. In v1.0, deleting a column hard-deletes (through the `cards.column_id` cascade) the cards that were soft-deleted in it earlier, together with their `ActivityEvent` rows. No new task and no migration; the foreign key stays `CASCADE`. Documentation: KB-024 writes the behaviour in `docs/api.md` (column delete and card activity sections); KB-025 adds the matching known limitation of the burndown (scope of past days) to `docs/api.md`. KB-011 and KB-012 stay Done with no rework. Keeping this history (option B) is a candidate for v1.1, together with restoring deleted cards.

Original question, kept for the record:

The `cards.column_id` foreign key cascades (KB-012 development note and test report 1). A column can only be deleted when it has no live cards, or with `moveCardsTo`, which moves only live cards. So deleting a column hard-deletes the cards that were soft-deleted in it earlier, together with their `ActivityEvent` rows.

- **Recommendation (option A): accept and document it for v1.0.** A soft-deleted card cannot be viewed or restored in v1.0: `GET /api/cards/:id` and the KB-024 activity endpoint return 404 for it. The only visible effect is on KB-025: if a column is deleted during the active sprint, cards that were deleted from it earlier in the sprint disappear from the scope line of past days. This needs two rare actions in the same sprint and does not change today's remaining points. KB-024 documents the behaviour in `docs/api.md`; there is no extra task.
- **Option B: keep the history.** Deleting a column also moves its soft-deleted cards (keeping `deletedAt`) to the `moveCardsTo` column, or to the board's Done column when there is no live card to move. The foreign key becomes `RESTRICT`, so the database enforces it (G4). This would be a new task (Board, Medium, S) that KB-025 depends on.
- **How to answer:** `Answer | D11 | A`, or `Answer | D11 | B` (the planner then proposes the task for option B).
- **Affects:** KB-024 (documentation line), KB-025 (burndown of past days), KB-011/KB-012 (record only, no rework under A).

### D12 · Distribution of `@up201905892/ui` — **Decided** (João, 2026-12-25, in conversation)

**Decision:** the Design System packages are not published on npm (npm publishing requires 2FA, which João declines). They are distributed as tarballs on a public GitHub Release of the DesignSystem repository, downloadable without authentication:
- Release: https://github.com/up201905892/DesignSystem/releases/tag/v1.0.0
- `@up201905892/ui` 1.0.0: https://github.com/up201905892/DesignSystem/releases/download/v1.0.0/up201905892-ui-1.0.0.tgz
- `@up201905892/icons` 1.0.0: https://github.com/up201905892/DesignSystem/releases/download/v1.0.0/up201905892-icons-1.0.0.tgz

Facts about the packages that shape KB-027: `ui` depends on `@up201905892/icons` `^1.0.0` (not resolvable from the npm registry, hence a pnpm override to the icons tarball) and on 12 `@radix-ui/*` packages from npm; `react`/`react-dom` are peers (`^18 || ^19`); `@up201905892/tokens` is bundled into `ui`'s `dist/styles.css` and is not needed at runtime; `ui` exports `.` (ESM + CJS with types) and `./styles.css`.
Consequences: KB-027's external dependency is met (the release exists); upgrading means changing both tarball URLs; if the packages later reach npm, switching back is only replacing the URLs with a semver range. Affects KB-027.
**Note for João:** `CLAUDE.md` (his file) still says the UI uses `@up201905892/ui` "once it is published on npm" and that a dedicated task installs it "once it is published". He may want to update that wording to "once it is available on the DesignSystem GitHub Release". Agents do not edit `CLAUDE.md`.

## Common criteria

Tasks cite these codes in their acceptance criteria instead of repeating them. Each one must be verifiable with the code and a terminal.

### General

- **G1 · Green checks.** `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm test` and (if the task has E2E tests) `pnpm test:e2e` pass locally from a clean install; lint has zero warnings; no `.only`/`.skip` committed; no `any` or `@ts-ignore` without a comment explaining why.
- **G2 · Shared contracts.** Every API request/response body, query string and real-time message has a Zod schema in `packages/shared`; web and api use the inferred types; no hand-written duplicate types.
- **G3 · Migrations.** Schema changes only through a new Prisma migration with a descriptive name in `apps/api/prisma/migrations`; `pnpm db:migrate` succeeds on an empty database and on the previous schema; merged migrations are never edited.
- **G4 · Data integrity.** Writes that touch more than one row run in one database transaction; invariants are enforced by the database where possible (foreign keys, unique and partial unique indexes, `CHECK`), not only in code; deletions cascade or are rejected exactly as the task specifies.
- **G5 · Activity log.** From KB-012 on, every mutation of a card writes an `ActivityEvent` (actor, card, type, changed fields with `from`/`to`, timestamp) in the same transaction as the change; event types are a discriminated union in `packages/shared`.
- **G6 · Configuration and secrets.** No secrets in the repository; every new environment variable is added to `.env.example` with a fake value and to the api's Zod config schema; a missing or invalid variable makes the api exit with a non-zero code and a message naming the variable (never its value).
- **G7 · ADR.** When a task says "ADR required", `docs/adr/NNNN-<slug>.md` exists with Status, Context, Decision, Alternatives considered and Consequences, and references the matching entry in "Technical decisions".
- **G8 · Unit tests for logic.** Every pure function or domain rule introduced (shared utilities, service rules) has unit tests covering normal, boundary and invalid inputs.
- **G9 · Dependencies.** No runtime dependency outside the `CLAUDE.md` stack unless the task names it; any new dependency is pinned in the lockfile and listed in the development entry.

### API

- **A1 · Error format.** Every error response is `{ error: { code, message } }` (validation errors may add `details: [{ path, message }]`); `code` is an UPPER_SNAKE_CASE value of the shared `ErrorCode` enum; no stack traces, SQL or internal identifiers in responses.
- **A2 · Validation.** Params, query and body are validated against the shared Zod schema before the handler runs; schemas are strict (unknown fields rejected); invalid input → `400 VALIDATION_ERROR`.
- **A3 · Authentication.** Every route except those the task lists as public requires a valid session → otherwise `401 UNAUTHENTICATED`. State-changing requests (POST/PUT/PATCH/DELETE) also require an `Origin` matching the configured web origin → otherwise `403 CSRF_REJECTED`.
- **A4 · Authorization without leaks.** Every route calls the shared policy (KB-007) on the server. A user who is not a member of the resource's workspace gets `404 NOT_FOUND` with exactly the same body as a non-existent ID; a member whose role lacks the permission gets `403 FORBIDDEN`. IDs in the body that point to another workspace or project (column, assignee, label, sprint) are rejected and never linked.
- **A5 · Status codes.** `201` create (returns the resource), `200` read/update, `204` delete, `400` invalid input, `409 CONFLICT`-family codes (e.g. `LAST_OWNER`, `SPRINT_ALREADY_ACTIVE`) for conflicts with the current state, `429 RATE_LIMITED` where rate limiting applies.
- **A6 · Idempotent creates.** Entities created from the board (columns, cards, labels) accept a client-generated UUID; repeating the same create returns `200` with the existing resource and never creates a duplicate (safe retries for optimistic updates and offline replay).
- **A7 · API test matrix.** Each new route has `app.inject` tests against a real PostgreSQL covering: success, `400`, `401`, `404` for a non-member, `403` for each role without permission, and the task's specific conflicts; the database is reset between tests.
- **A8 · Bounded lists.** Lists that can grow without bound (activity, members, invites, sprints) use cursor pagination with `limit` ≤ 100 and a stable order.

### UI

- **U1 · Data layer.** Server data only through TanStack Query hooks in `apps/web/src/features/<feature>/api`; no `fetch` outside the API client; mutation errors show the API `message`.
- **U2 · States.** Every data view has a loading state (with an accessible label), an empty state (explanatory text plus the primary action when the role allows it) and an error state (message plus "Retry").
- **U3 · Keyboard.** Everything is operable with the keyboard alone: Tab/Shift+Tab reach every control in a logical order, Enter/Space activate, Escape closes dialogs and menus and returns focus to the trigger; visible focus indicator; no keyboard traps.
- **U4 · Semantics.** Form fields have visible labels; validation errors are linked with `aria-describedby` and focus moves to the first invalid field on submit; icon-only buttons have an accessible name; one `h1` per page and a logical heading order; information is never conveyed by colour alone.
- **U5 · Announcements.** Async results (saved, moved, deleted, failed, remote changes to the focused item) are announced through the shared announcer: `aria-live="polite"` for success, `assertive` for errors; no announcements for background noise.
- **U6 · Optimistic updates.** Optimistic mutations roll back on error, announce the failure and invalidate the affected queries so the UI matches the server afterwards.
- **U7 · Role-aware UI.** Actions the user's role cannot perform are hidden or disabled with an explanation; the server still enforces them (A4).
- **U8 · Local components.** Until KB-027, UI uses only the minimal components in `apps/web/src/components/`; styling limited to layout and a visible focus ring; no UI libraries added.
- **U9 · Automated accessibility check.** The task's E2E tests run axe (`@axe-core/playwright`) on each new or changed screen with zero serious or critical violations.
- **U10 · Narrow screens.** Each screen is usable at 360 px width without horizontal page scroll (the board scrolls horizontally inside its own container).

### Real time

- **R1 · Validated messages.** Every custom real-time message (board events, awareness state) has a Zod schema in `packages/shared` and is validated on receipt on both server and client; invalid messages are dropped and logged without closing other users' connections or crashing the process.
- **R2 · Authenticated connections.** A WebSocket upgrade requires a valid session cookie and an allowed `Origin`; room access uses the same policy as A4; failures close the socket with `4401` (unauthenticated) or `4403` (forbidden or not found, indistinguishable) before any document data is sent.
- **R3 · Read-only viewers.** Viewers receive updates, but the server discards their document updates; the UI is read-only for them.
- **R4 · Convergence.** Concurrent edits from two clients converge to the same state in both clients and in the database after sync, verified with two browser contexts.
- **R5 · No edit loss on reconnect.** Edits made while disconnected (same page session) are synced and persisted after reconnect; verified with Playwright `context.setOffline()`.
- **R6 · Live structured changes.** Every committed mutation that changes what a board shows publishes a board event after the transaction commits (never on rollback); other clients on that board reflect it within 2 s without reloading.
- **R7 · Restart safety.** Yjs updates received by the server are persisted to PostgreSQL within 1 s; after an api restart, clients resync and no acknowledged edit is lost.

## Applied decisions

Lines from `approvals.md` already handled by the planner (prevents applying the same decision twice).

| Decision date | Decision | IDs | Applied on |
| --- | --- | --- | --- |
| 2026-10-28 | Approve | KB-005 to KB-009 | 2026-10-29 |
| 2026-10-28 | Answer | D6 | 2026-10-29 |
| 2026-10-28 | Answer | D5 | 2026-10-29 |
| 2026-11-04 | Approve | KB-011 to KB-013, KB-015 to KB-019 | 2026-11-05 |
| 2026-11-04 | Answer | KB-008 | 2026-11-05 |
| 2026-11-04 | Answer | KB-007 | 2026-11-05 |
| 2026-11-13 | Approve | KB-034, KB-035, KB-037, KB-039, KB-040, KB-033 | 2026-11-13 |
| 2026-11-13 | Approve | KB-022, KB-021, KB-024 | 2026-11-13 |
| 2026-11-13 | Answer | D9 | 2026-11-13 |
| 2026-11-13 | Reject | KB-036 | 2026-11-13 |
| 2026-11-13 | Answer | D10 | 2026-11-13 |
| 2026-11-13 | Approve | KB-038 | 2026-11-13 |
| 2026-11-13 | Answer | D11 | 2026-11-13 |
| 2026-11-13 | Approve | KB-014, KB-020, KB-023, KB-025, KB-026, KB-028, KB-029, KB-030, KB-031, KB-032 | 2026-11-13 |
| 2026-11-20 | Answer | 2026-11-19 follow-ups (items 1 and 3 planned as KB-041 and KB-042; item 2, the keyboard jump shortcut, not requested and not planned) | 2026-11-20 |
| 2026-11-20 | Answer | ADR 0004 §7 (planned as KB-043) | 2026-11-20 |
| 2026-11-26 | Change | KB-030 (NVDA spot check removed from the criteria; follow-up KB-044 for João) | 2026-11-26 |
| 2026-11-26 | Change | KB-031 (first line: image build and backup drill moved to follow-up KB-045 for João) | 2026-11-26 |
| 2026-11-26 | Answer | 2026-11-24 follow-up (planned as KB-046) | 2026-11-26 |
| 2026-11-26 | Answer | 2026-11-19 follow-ups (item 2 planned as KB-049; focus jumps with Home/End already exist since KB-028) | 2026-11-26 |
| 2026-11-26 | Answer | KB-030 follow-ups (O2 planned as KB-047, O3 as KB-048, O4 added to KB-027) | 2026-11-26 |
| 2026-11-26 | Change | KB-031 (second line: deploy to Render instead of Railway; task renamed; D4 revised) | 2026-11-26 |
| 2026-11-26 | Answer | KB-031 (Render manual deploy: service names `kanban` and `kanban-db`, free plan, manual migrations applied to D4, KB-031 and KB-045; the image-build, app-works and backup-drill fields still hold template placeholders and were not treated as results) | 2026-11-26 |
| 2026-12-14 | Approve | KB-027, KB-030, KB-031, KB-044 to KB-049 (KB-027 still waits for `@up201905892/ui` on npm; KB-044 and KB-045 wait for João's manual results) | 2026-12-15 |
| 2026-12-14 | Answer | KB-031 (ignore the 2026-11-26 placeholders; image build, app check and backup drill are reported in KB-045; recorded in KB-031 and KB-045) | 2026-12-15 |
| 2026-12-16 | Answer | KB-031 (image build on Render ok, app works, migrations via a Docker Command override after `P1001` from João's machine, backup drill not done; recorded in D4, KB-031 and KB-045; no status changes; deployed commit and override removal asked back to João) | 2026-12-16 |
| 2026-12-25 | Approve | KB-027 (revision: install `@up201905892/ui` and `@up201905892/icons` from the DesignSystem GitHub Release v1.0.0 tarballs, D12) | 2026-12-29 |

Note: the first row of the `approvals.md` table (`YYYY-MM-DD · Approve · KB-001 to KB-008`, in italics) is the usage example, not a decision; it is not applied. KB-001 to KB-004 and KB-010 were approved in the conversation on 2026-10-24.

Note (2026-12-25): KB-027 was revised from a decision João gave in the conversation (not an `approvals.md` line, so there is no row above): distribute `@up201905892/ui` and `@up201905892/icons` as GitHub Release tarballs instead of npm (recorded as D12). The revision changes an approved specification, so KB-027 went back from `Planned` to `Proposed` (`Planned` → `Proposed` is not one of the listed detours; recorded here and in the task history so the rule check does not flag it). To resume it, João approves the revision in the conversation or adds `| 2026-12-25 | Approve | KB-027 | ... |` to `approvals.md`.

Note (2026-11-26): KB-030 and KB-031 were `Failed` when João's `Change` lines arrived. A `Change` revises an approved specification, and a task only becomes `Planned` with a decision from João that names it, so both went back to `Proposed` (`Failed` → `Proposed` is not one of the listed detours; it is recorded here and in both histories so the rule check does not flag it). To resume them, João adds `Approve | KB-030, KB-031` to `approvals.md`; they then become `Planned`, the developer applies the remaining changes of the revised specification and hands them over as `Ready for test`, and the tester retests them on the revised criteria.

## Specifications

<!--
Task template (copy for each new task):

### KB-000 · Short title

- **MVP phase:** Foundations | Authentication and workspaces | Board | Real time | Sprints | Reports and history | Design system | Quality and delivery
- **Priority:** High | Medium | Low
- **Depends on:** KB-00X, KB-00Y (or —)
- **Estimate:** S (≤ 2h) | M (≤ 1 day) | L (≤ 3 days); bigger tasks are split

**Goal:** one or two sentences on what gets done and why.

**Acceptance criteria:**
- [ ] verifiable criterion 1
- [ ] verifiable criterion 2
- [ ] common criteria: G1–Gn, A1–An (as applicable)

**Required tests:**
- Unit: what to test
- API: status codes, validation and authorization to test
- E2E: user flows (and two browsers if it touches real time)
- Accessibility: keyboard (which keys, which result), aria-live announcements where applicable

**Out of scope:** what is not part of this task.

**History:**
- YYYY-MM-DD · planner · created as Proposed
-->

### KB-001 · Monorepo scaffold and tooling

- **MVP phase:** Foundations
- **Priority:** High
- **Depends on:** —
- **Estimate:** M

**Goal:** Create the pnpm monorepo so every later task builds, lints, typechecks and tests with exactly the commands CI already runs (`build`, `lint`, `typecheck`, `test`).

**Acceptance criteria:**
- [ ] Root `package.json` pins `"packageManager": "pnpm@10.x.y"` (exact version) and `"engines": { "node": ">=22" }`; `.nvmrc` contains `22`; `pnpm-workspace.yaml` lists `apps/*` and `packages/*`; `pnpm-lock.yaml` is committed and `pnpm install --frozen-lockfile` succeeds.
- [ ] `apps/web` (React + TypeScript + Vite), `apps/api` (Fastify + TypeScript) and `packages/shared` (TypeScript library built to `dist` with declarations, consumed by both through `workspace:*`).
- [ ] A base `tsconfig` with `strict: true` and `noUncheckedIndexedAccess: true`, extended by every package.
- [ ] Root scripts: `build` (topological, `packages/shared` first), `lint` (ESLint flat config + `prettier --check`), `format`, `typecheck` (`tsc --noEmit` in every package), `test` (Vitest in every package), `dev` (api + web in parallel).
- [ ] `GET /health` on the api returns `200 { "status": "ok" }`; the web placeholder page renders a constant imported from `packages/shared` (proves cross-package wiring).
- [ ] `.gitignore` covers `node_modules`, `dist`, `.env`, coverage and Playwright reports.
- [ ] Common criteria: G1, G9.

**Required tests:**
- Unit: one test per package (a shared utility; the web placeholder rendered with Testing Library).
- API: `GET /health` → 200 via `app.inject`.
- E2E: n/a (harness in KB-003).
- Accessibility: n/a.

**Out of scope:** database and Prisma (KB-002), Playwright and error conventions (KB-003), CI (already exists).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · Proposed → Planned · approved by João (conversation, 2026-10-24)
- 2026-10-26 · developer · Planned → In development · started
- 2026-10-26 · developer · In development → Ready for test · commit 34bb1ee
- 2026-10-26 · tester · Ready for test → In test · testing started
- 2026-10-26 · tester · In test → Passed · Report 1 in 03-testing.md, all criteria verified
- 2026-10-26 · finisher · Passed → Done · CHANGELOG, .env.example and docs/api.md added; entry in 04-done.md

### KB-002 · Local PostgreSQL, Prisma and validated configuration

- **MVP phase:** Foundations
- **Priority:** High
- **Depends on:** KB-001
- **Estimate:** M

**Goal:** Provide the database, migrations, test-database helpers and validated configuration so that local runs and CI (PostgreSQL service + `DATABASE_URL` + `SESSION_SECRET`) behave the same way.

**Acceptance criteria:**
- [ ] `docker-compose.yml` with `postgres:17` (same major as CI), a named volume and a healthcheck; creates the `kanban` and `kanban_test` databases; `pnpm db:up` starts it and `pnpm db:down` stops it.
- [ ] Prisma in `apps/api` (`apps/api/prisma/schema.prisma`); `pnpm db:migrate` runs `prisma migrate deploy` (non-interactive, as CI calls it); `pnpm db:migrate:dev` creates new migrations locally; an initial migration named `init` exists.
- [ ] The Prisma client is generated during `pnpm build` (or `postinstall`), so CI's build → typecheck order works before any database exists.
- [ ] Api config module: Zod-validated `DATABASE_URL`, `SESSION_SECRET` (≥ 32 characters), `PORT`, `WEB_ORIGIN`, `NODE_ENV`; invalid configuration exits per G6.
- [ ] `GET /health/ready` returns `200 { "db": "ok" }` when the database answers and `503` otherwise (used later by Railway's healthcheck).
- [ ] Root `.env.example` lists every variable with fake values and a one-line comment each.
- [ ] Vitest global setup applies migrations; a `resetDatabase()` helper truncates all tables between tests and **refuses to run** unless the database name ends in `_test`.
- [ ] Common criteria: G1, G3, G6, G8.

**Required tests:**
- Unit: config schema accepts a valid environment and rejects missing `DATABASE_URL` and a short `SESSION_SECRET` (message names the variable, not its value); `resetDatabase()` throws for a database not ending in `_test`.
- API: `/health/ready` → 200 with the database up; → 503 with an unreachable database URL.
- E2E: n/a.
- Accessibility: n/a.

**Out of scope:** domain tables (each feature adds its own), seed data (KB-028, KB-032).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · Proposed → Planned · approved by João (conversation, 2026-10-24)
- 2026-10-26 · developer · Planned → In development · started
- 2026-10-26 · developer · In development → Ready for test · commit 23baaa8
- 2026-10-26 · tester · Ready for test → In test · testing started
- 2026-10-26 · tester · In test → Passed · Report 1 in 03-testing.md, all criteria verified
- 2026-10-26 · finisher · Passed → Done · CHANGELOG and docs/api.md updated; entry in 04-done.md

### KB-003 · API conventions and E2E harness

- **MVP phase:** Foundations
- **Priority:** High
- **Depends on:** KB-001
- **Estimate:** M

**Goal:** Fix the API conventions (error format, Zod validation, module layout, logging) and a working Playwright harness, including two isolated browser contexts, before any feature is written.

**Acceptance criteria:**
- [ ] Fastify registers a Zod type provider using schemas from `packages/shared`; `ErrorCode` enum and `ApiError` schema live in `packages/shared`.
- [ ] Global error handler and not-found handler return the A1 format; unexpected errors → `500 INTERNAL_ERROR` with a generic message, while the full error is logged with the request id.
- [ ] Structured logging (pino) with a request id per request; passwords and cookies are redacted from logs.
- [ ] `buildApp()` factory used by the server entry point and by tests; module layout `apps/api/src/modules/<domain>/` (routes, service, tests), with `health` as the reference module.
- [ ] `pnpm test:e2e:setup` runs `playwright install --with-deps chromium`; `pnpm test:e2e` starts api and web through Playwright `webServer` (`reuseExistingServer` only when `CI` is not set), runs Chromium only and keeps traces on failure.
- [ ] A Playwright fixture provides two independent browser contexts (`userA`, `userB`) with separate cookies, for the real-time and multi-user tests that follow.
- [ ] Common criteria: G1, G2, A1, A2.

**Required tests:**
- Unit: error serializer maps `ApiError`, Zod errors and unknown errors to A1.
- API: unknown route → 404 in A1 format; invalid body on a test-only route → 400 `VALIDATION_ERROR` with `details`; thrown error → 500 without stack trace.
- E2E: smoke test loads the web app; fixture self-test shows the two contexts do not share cookies.
- Accessibility: n/a.

**Out of scope:** authentication (KB-005), web data layer (KB-004).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · Proposed → Planned · approved by João (conversation, 2026-10-24)
- 2026-10-27 · developer · Planned → In development · started
- 2026-10-27 · developer · In development → Ready for test · commit f93922c
- 2026-10-27 · tester · Ready for test → In test · started testing
- 2026-10-27 · tester · In test → Failed · report 1: G2 violated, /health response schema is local to api instead of packages/shared
- 2026-10-27 · developer · Failed → In development · fixing report 1
- 2026-10-27 · developer · In development → Ready for test · commit e514dee
- 2026-10-27 · tester · Ready for test → In test · started testing iteration 2
- 2026-10-27 · tester · In test → Passed · report 2: all criteria verified, no failures
- 2026-10-27 · finisher · Passed → Done · CHANGELOG and docs/api.md updated; entry in 04-done.md

### KB-004 · Web app shell, data layer and minimal local components

- **MVP phase:** Foundations
- **Priority:** High
- **Depends on:** KB-003
- **Estimate:** M

**Goal:** Give every UI slice a router, a TanStack Query client, a typed API client and a minimal set of accessible local components, without investing in styling before `@up201905892/ui` exists.

**Acceptance criteria:**
- [ ] React Router with a root layout, a 404 page and an error boundary with a "Reload" action.
- [ ] `QueryClient` provider with defaults (no retry on 4xx); a typed `apiClient` in `apps/web/src/lib/api` that sends cookies, validates responses with shared schemas and throws a typed `ApiError` parsed from A1.
- [ ] An ESLint rule forbids `fetch` outside `apps/web/src/lib/api`.
- [ ] Local components in `apps/web/src/components/`: Button, IconButton, TextField, TextArea, Select, Dialog (focus trap, Escape, focus return), Spinner, EmptyState, ErrorState and an Announcer (polite + assertive live regions) with a `useAnnounce()` hook.
- [ ] Vite dev proxy forwards `/api` and `/ws` to the api so cookies are same-origin in development (same as production, KB-031).
- [ ] Common criteria: G1, U1, U3, U4, U5, U8, U9, U10.

**Required tests:**
- Unit: Dialog traps focus, Escape closes it and focus returns to the trigger; TextField links its error with `aria-describedby`; `useAnnounce()` writes to the right live region; `apiClient` turns an A1 body into `ApiError`.
- API: n/a.
- E2E: unknown route renders the 404 page; axe has zero serious/critical violations on it.
- Accessibility: Tab order through the 404 page; Escape behaviour covered by the Dialog unit test.

**Out of scope:** auth pages (KB-006), theme and visual design (KB-027).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · Proposed → Planned · approved by João (conversation, 2026-10-24)
- 2026-10-27 · developer · Planned → In development · started
- 2026-10-27 · developer · In development → Ready for test · commit 488703d
- 2026-10-27 · tester · Ready for test → In test · started testing
- 2026-10-27 · tester · In test → Passed · report 1, all checks green, every criterion verified
- 2026-10-27 · finisher · Passed → Done · CHANGELOG and .env.example updated; entry in 04-done.md

### KB-005 · Authentication core: accounts and cookie sessions

- **MVP phase:** Authentication and workspaces
- **Priority:** High
- **Depends on:** KB-002, KB-003
- **Estimate:** L
- **ADR required:** auth and sessions (D3)

**Goal:** Implement email + password authentication with server-side sessions (D3), the security baseline (CSRF, rate limiting) and the helpers that every later route and the WebSocket server use.

**Acceptance criteria:**
- [ ] ADR (G7): hashing algorithm and parameters, token format and storage, cookie attributes, expiry and renewal, CSRF strategy, rate limits, account-enumeration trade-off, and why D3 was chosen.
- [ ] Migration: `User` (id, email unique and stored lowercased, name, passwordHash, createdAt) and `Session` (id, userId FK with cascade, tokenHash unique, expiresAt, lastUsedAt, createdAt).
- [ ] `POST /api/auth/signup` {email, name, password 10–128 chars} → 201 with the user and a session cookie; duplicate email → `409 EMAIL_TAKEN`.
- [ ] `POST /api/auth/login` → 200 with cookie; unknown email or wrong password → `401 INVALID_CREDENTIALS` with an identical body (a dummy hash is verified for unknown emails to equalise timing).
- [ ] `POST /api/auth/logout` → 204, session row deleted and cookie cleared; `GET /api/auth/me` → 200 current user or 401.
- [ ] Passwords hashed with argon2id; `passwordHash` is never returned or logged.
- [ ] Session token: 32 random bytes; only its SHA-256 hash is stored; cookie `httpOnly`, `SameSite=Lax`, `Path=/`, `Secure` when `NODE_ENV=production`; 30-day sliding expiry renewed at most once a day; expired sessions are rejected and deleted.
- [ ] Origin check for state-changing requests and rate limit on login/signup (10 per minute per IP + email) per A3/A5.
- [ ] `requireAuth` hook exposing `request.user`; public routes listed explicitly (signup, login, health); `getSessionFromCookieHeader()` helper exported for the WebSocket upgrade (KB-016).
- [ ] Test helpers: `createUserAndLogin()` for API tests and a Playwright helper that logs in through the API and stores the cookie.
- [ ] Operator CLI `pnpm --filter api admin:reset-password <email>` sets a random temporary password, prints it once and deletes all of that user's sessions (D6).
- [ ] Common criteria: G1–G4, G6–G8, A1–A3, A5, A7.

**Required tests:**
- Unit: hash/verify round trip; token hashing; cookie options per `NODE_ENV`; Origin check; sliding-expiry rule.
- API: signup 201 / 400 (invalid email, short password, unknown field) / 409; login 200 / 401 for unknown email and wrong password with identical bodies / 429 after the limit; logout 204 then `me` 401; `me` 401 with no cookie, a tampered cookie and an expired session; POST without or with a wrong `Origin` → 403; no response contains `passwordHash`; CLI resets the password and invalidates existing sessions.
- E2E: n/a (UI in KB-006).
- Accessibility: n/a.

**Out of scope:** auth UI (KB-006), email verification and email-based reset (D6), OAuth, 2FA, "log out of all devices".

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-29 · planner · D6 answered by João (approvals.md, 2026-10-28): no email in v1.0; the operator CLI is the password-reset path · spec unchanged except "(D6 working assumption)" → "(D6)"
- 2026-10-29 · planner · Proposed → Planned · approved by João (approvals.md, 2026-10-28)
- 2026-10-29 · developer · Planned → In development · started
- 2026-10-29 · developer · In development → Ready for test · commit 2b198b3
- 2026-10-29 · tester · Ready for test → In test · testing started
- 2026-10-29 · tester · In test → Passed · report 1, all criteria verified, zero failures
- 2026-10-29 · finisher · Passed → Done · definition of done met; CHANGELOG updated, done record written

### KB-006 · Sign-up, log-in and log-out UI with protected routes

- **MVP phase:** Authentication and workspaces
- **Priority:** High
- **Depends on:** KB-004, KB-005
- **Estimate:** M

**Goal:** Let users create an account, log in and log out in the browser, and keep every private route behind a session.

**Acceptance criteria:**
- [ ] `/signup` and `/login` pages with field-level errors (from `details`) and API messages for 401/409/429.
- [ ] `useCurrentUser()` query on `/api/auth/me`; a protected-route wrapper redirects to `/login?next=<path>` and returns there after login; `next` accepts only same-origin relative paths (no open redirect).
- [ ] Any 401 from the API clears the query cache and redirects to login, keeping the current path in `next`.
- [ ] "Log out" in the header clears the cache and goes to `/login`.
- [ ] Password field with a show/hide toggle (`aria-pressed`).
- [ ] Common criteria: G1, U1–U5, U8–U10.

**Required tests:**
- Unit: `next` sanitizer rejects absolute, protocol-relative and `javascript:` URLs.
- API: n/a (covered in KB-005).
- E2E: sign up → lands on the home page; log out → visiting a protected URL redirects to login; log in → returns to that URL; wrong password and duplicate email show the error; axe on both pages.
- Accessibility: complete sign-up and log-in with the keyboard only (Tab, Enter); errors announced assertively and focus on the first invalid field.

**Out of scope:** profile editing, password change, password reset (D6).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-29 · planner · D6 answered by João (approvals.md, 2026-10-28): no password-reset UI in v1.0 · spec unchanged
- 2026-10-29 · planner · Proposed → Planned · approved by João (approvals.md, 2026-10-28)
- 2026-10-29 · developer · Planned → In development · started
- 2026-10-29 · developer · In development → Ready for test · commit f26ab7e
- 2026-10-29 · tester · Ready for test → In test · testing started on commit f26ab7e
- 2026-10-29 · tester · In test → Passed · report 1, all criteria verified, zero failures
- 2026-10-29 · finisher · Passed → Done · CHANGELOG updated, no new endpoints or environment variables, no secrets or TODOs

### KB-007 · Workspaces, memberships and the authorization policy

- **MVP phase:** Authentication and workspaces
- **Priority:** High
- **Depends on:** KB-005, KB-006
- **Estimate:** L
- **ADR required:** authorization model

**Goal:** Introduce the tenant boundary (workspace), the three roles and a single server-side policy used by every later route and by the WebSocket server.

**Acceptance criteria:**
- [ ] ADR (G7): role matrix (owner, member, viewer) × actions (read; edit cards; manage columns, labels and sprints; manage projects; manage members and invites; rename/delete workspace), the 404-vs-403 rule (A4), and how project-level resources resolve to their workspace.
- [ ] Migration: `Workspace` (id, name, createdAt) and `Membership` (workspaceId, userId, role enum; unique (workspaceId, userId); cascades on workspace delete).
- [ ] Policy module `apps/api/src/modules/authz`: `authorize(user, resource, action)` resolves the resource's workspace, loads the membership and throws 404/403 per A4; resolvers for workspace and project IDs, extended by later tasks.
- [ ] `POST /api/workspaces` (creator becomes owner, one transaction) → 201; `GET /api/workspaces` (only mine, with my role); `GET /api/workspaces/:id`; `PATCH /api/workspaces/:id` (owner); `DELETE /api/workspaces/:id` (owner; body must repeat the workspace name) → 204, cascading.
- [ ] UI: home page lists my workspaces (empty state with "Create workspace"); create dialog; workspace switcher in the header; settings page with rename and delete (typed-name confirmation), owner-only per U7.
- [ ] Common criteria: G1–G4, G7, G8, A1–A8, U1–U10.

**Required tests:**
- Unit: table-driven test of the full role × action matrix from the ADR.
- API: create 201 / 400 / 401; list never includes other users' workspaces; get/patch/delete by a non-member → 404 identical to a random ID; patch/delete by member and viewer → 403; owner → 200/204; delete cascades memberships; delete with the wrong confirmation name → 400.
- E2E: create a workspace → visible in the list and switcher; rename; delete with confirmation; axe on home and settings.
- Accessibility: create dialog opened with Enter, cancelled with Escape (focus back on the button); switcher operable with Tab/Enter.

**Out of scope:** invites and member management (KB-009), projects (KB-008).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-29 · planner · Proposed → Planned · approved by João (approvals.md, 2026-10-28)
- 2026-10-29 · planner · Planned (no status change) · formatting correction: the KB-007 and KB-008 index rows were joined on one line and are now separate rows; no content removed
- 2026-10-30 · developer · Planned → In development · started
- 2026-10-30 · developer · In development → Ready for test · commit 3175dc4
- 2026-10-30 · tester · Ready for test → In test · testing started on commit 3175dc4
- 2026-10-30 · tester · In test → Passed · report 1, all criteria verified, zero failures
- 2026-10-30 · finisher · Passed → Done · CHANGELOG, docs/api.md and ADR 0003 in place, no new environment variables, no secrets or TODOs found
- 2026-10-30 · tester · Ready for test → In test · testing started on commit 3175dc4
- 2026-10-30 · tester · In test → Passed · report 1, all criteria verified, zero failures
- 2026-11-05 · planner · Done (no status change) · answer from João (approvals.md, 2026-11-04): role matrix in ADR 0003 confirmed as implemented; recorded as D8 in "Technical decisions"; ADR 0003 already Accepted, spec unchanged

### KB-008 · Projects within a workspace

- **MVP phase:** Authentication and workspaces
- **Priority:** High
- **Depends on:** KB-007
- **Estimate:** M

**Goal:** Workspaces hold projects; each project will own a board, a backlog and sprints.

**Acceptance criteria:**
- [ ] Migration: `Project` (id, workspaceId FK cascade, name 1–80, key 2–5 uppercase letters unique per workspace, nextCardNumber default 1, createdAt).
- [ ] `POST /api/workspaces/:wid/projects` (owner, member) → 201; `GET` list and `GET /api/projects/:pid` (any role); `PATCH` (owner, member); `DELETE` (owner) → 204 with cascade. Duplicate key → `409 PROJECT_KEY_TAKEN`.
- [ ] The authz project resolver is added (project → workspace).
- [ ] UI: workspace page lists projects (loading/empty/error); create dialog with the key suggested from the name; project settings with rename and owner-only delete (typed-name confirmation).
- [ ] Common criteria: G1–G4, A1–A7, U1–U10.

**Required tests:**
- Unit: key suggestion from a name ("Kanban Board" → "KB").
- API: create 201 / 400 (invalid key) / 409 / 401 / 404 non-member / 403 viewer; list isolation between workspaces; delete 403 for member, 204 for owner.
- E2E: create a project → open it (board placeholder); rename; delete; axe on the workspace page.
- Accessibility: create dialog fully by keyboard; project list is a list of links.

**Out of scope:** board and columns (KB-011), archiving projects.

**Decision note (D7, 2026-11-04):** the project key is immutable after creation; `PATCH` accepts only `name`.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-29 · planner · Proposed → Planned · approved by João (approvals.md, 2026-10-28)
- 2026-10-29 · planner · Planned (no status change) · formatting correction: the KB-007 and KB-008 index rows were joined on one line and are now separate rows; no content removed
- 2026-10-30 · developer · Planned → In development · dependency KB-007 is Done
- 2026-10-30 · developer · In development → Ready for test · commit 1ce8f22
- 2026-10-30 · tester · Ready for test → In test · starting report 1
- 2026-10-30 · tester · In test → Passed · report 1, all checks and criteria verified, zero failures
- 2026-10-30 · finisher · Passed → Done · definition of done met; CHANGELOG, docs/api.md and ADR 0003 already updated
- 2026-11-05 · planner · Done (no status change) · answer from João (approvals.md, 2026-11-04): the project key is fixed after creation and `PATCH` accepts only `name`, as implemented; recorded as D7 in "Technical decisions"; no rework

### KB-009 · Invite links, members and roles

- **MVP phase:** Authentication and workspaces
- **Priority:** Medium
- **Depends on:** KB-007
- **Estimate:** L

**Goal:** Owners invite people with a shareable link and a role and manage members, which makes group work possible.

**Acceptance criteria:**
- [ ] Migration: `Invite` (id, workspaceId, tokenHash unique, role member|viewer, createdById, expiresAt, maxUses nullable, uses, revokedAt).
- [ ] `POST /api/workspaces/:wid/invites` (owner) {role, expiresInDays 1–30, maxUses?} → 201 with the link, shown only once; `GET` active invites (owner); `DELETE /api/invites/:id` (owner) → 204 revokes.
- [ ] Public `GET /api/invites/:token` → 200 {workspaceName, role, expiresAt}; unknown, expired, revoked and exhausted tokens all → the same `404 INVITE_INVALID`.
- [ ] `POST /api/invites/:token/accept` (authenticated) creates the membership and increments `uses` with a conditional update in one transaction (never exceeds `maxUses` under concurrency) → 200 {workspaceId}; an existing member gets 200 with no role change.
- [ ] `GET /api/workspaces/:wid/members` (any role); `PATCH /members/:userId` {role} (owner); `DELETE /members/:userId` (owner, or the user themselves to leave). Demoting, removing or leaving as the last owner → `409 LAST_OWNER`.
- [ ] Removing a member deletes nothing they created; their sessions stay valid but they lose access (404) immediately.
- [ ] UI: `/invite/:token` page (workspace and role; logged-out users go through login/sign-up and come back via `next`; "Accept" button); Members page with role select, remove (confirmation), invite dialog with "Copy link" and the list of active invites with "Revoke".
- [ ] Common criteria: G1–G4, G8, A1–A8, U1–U10.

**Required tests:**
- Unit: invite validity (expired, revoked, exhausted, valid).
- API: create 201 / 400 / 401 / 404 non-member / 403 member and viewer; preview 200 and identical 404s for each invalid case; accept 200 / 401 / 404; two parallel accepts on `maxUses=1` → exactly one membership; members list 404 for a non-member; role change 403 for non-owners and 409 for the last owner; member leaves → 204 and then gets 404 on the workspace.
- E2E (two contexts): A creates a viewer invite; B signs up through the link and sees the workspace read-only; A promotes B to member and B can create a project after reload; axe on the invite and members pages.
- Accessibility: "Copy link" by keyboard announces "Link copied" (polite); role select has a label including the member's name.

**Out of scope:** email invites (D6), ownership-transfer wizard (role change covers it), per-project permissions, closing live connections on removal (KB-016).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · priority High → Medium · re-check under João's rule: not on the critical path and blocks only Medium tasks (KB-013, KB-029)
- 2026-10-29 · planner · D6 answered by João (approvals.md, 2026-10-28): invites are shared links only, no email invites in v1.0 · spec unchanged
- 2026-10-29 · planner · Proposed → Planned · approved by João (approvals.md, 2026-10-28)
- 2026-11-02 · developer · Planned → In development · dependency KB-007 is Done
- 2026-11-02 · developer · In development → Ready for test · commit dbdd2e9
- 2026-11-02 · tester · Ready for test → In test · testing started
- 2026-11-02 · tester · In test → Passed · report 1, all checks green, zero failures
- 2026-11-02 · finisher · Passed → Done · definition of done met; CHANGELOG, docs/api.md and ADR 0003 already updated; milestone Authentication and workspaces reached

### KB-010 · Fractional indexing utility and ordering/conflict ADR

- **MVP phase:** Board
- **Priority:** High
- **Depends on:** KB-001
- **Estimate:** M
- **ADR required:** ordering and conflict handling

**Goal:** Decide and implement how columns and cards are ordered and how concurrent structured edits are resolved, before any board code exists.

**Acceptance criteria:**
- [ ] ADR (G7): fractional-index string keys (base-62), deterministic order by (key, id), the server computes final keys from neighbours (client keys are only hints), rebalancing when a key exceeds 50 characters, concurrent-edit rules (field-level last write wins on PATCH, last move wins for the same card, delete wins and later edits get 404, per-card `version` used to order events), idempotent creates (A6), and the Yjs/PostgreSQL authority split from D5.
- [ ] `packages/shared/src/ordering`: `keyBetween(a, b)`, `keysBetween(a, b, n)`, `isValidKey(k)`, `compareByPosition(x, y)`; pure functions (a vetted library may be wrapped behind this API, per G9).
- [ ] Measured key length after 10,000 inserts at the end and 10,000 inserts at the same position recorded in the ADR.
- [ ] Common criteria: G1, G7, G8, G9.

**Required tests:**
- Unit: property-based (fast-check) — for random insert sequences between random neighbours, sorting by key reproduces the expected list order and keys are strictly increasing; `keysBetween(n = 100)` strictly increasing; invalid keys and `a ≥ b` throw.
- API: n/a.
- E2E: n/a.
- Accessibility: n/a.

**Out of scope:** endpoints using it (KB-011, KB-015), real-time transport (KB-016, KB-018).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · Proposed → Planned · approved by João (conversation, 2026-10-24)
- 2026-10-28 · developer · Planned → In development · started
- 2026-10-28 · developer · In development → Ready for test · commit ee1160d (ADR section 7 provisional, D5 pending)
- 2026-10-28 · tester · Ready for test → In test · testing started
- 2026-10-28 · tester · In test → Passed · Report 1 in 03-testing.md, all criteria verified
- 2026-10-28 · finisher · Passed → Done · CHANGELOG updated, ADR 0001 present, entry in 04-done.md (D5 still pending, ADR section 7 provisional)
- 2026-10-29 · planner · D5 answered by João (approvals.md, 2026-10-28): hybrid, the option ADR 0001 section 7 already assumes; sections 3, 5 and 6 stay valid and no rework is needed · marking section 7 as Accepted is assigned to KB-011 (this task stays Done)

### KB-011 · Board and configurable columns

- **MVP phase:** Board
- **Priority:** High
- **Depends on:** KB-008, KB-010
- **Estimate:** M

**Goal:** Each project has a board whose columns users can add, rename, reorder, delete and mark as the "Done" column (needed by sprints and burndown).

**Acceptance criteria:**
- [ ] Migration: `Board` (1:1 with Project) and `Column` (id, boardId, name 1–50, position key with `COLLATE "C"` per ADR 0001 section 1, isDone; index (boardId, position, id)); a data migration creates boards for existing projects.
- [ ] ADR 0001 amended for D5 (decided: hybrid): the Status line and the section 7 heading no longer say "Provisional/pending"; section 7 states the decision and its date and references D5; the original assumption text is kept (amend, do not rewrite history).
- [ ] New projects get "To do", "In progress" and "Done" (Done flagged) in the same transaction as the project.
- [ ] Exactly one Done column per board: setting `isDone` on one column clears it on the other in one transaction; removing the flag without setting another → `409 DONE_COLUMN_REQUIRED`.
- [ ] `GET /api/projects/:pid/board` (board + ordered columns); `POST /api/boards/:bid/columns` (A6); `PATCH /api/columns/:id` (name, position via neighbours, isDone); `DELETE /api/columns/:id` → 204 (the Done column → 409 `DONE_COLUMN_REQUIRED`). Owner and member manage; viewer reads.
- [ ] UI: board page with horizontal columns; "Add column" inline form; rename inline (Enter saves, Escape cancels); column menu with "Move left", "Move right", "Mark as Done column", "Delete" (confirmation); optimistic updates.
- [ ] Common criteria: G1–G4, A1–A7, U1–U10.

**Required tests:**
- Unit: neighbour selection for move left/right at the edges.
- API: get board 200 / 401 / 404 non-member; create 201, same id again → 200 with no duplicate; invalid name 400; viewer 403; Done flag exclusivity; deleting the Done column → 409; a column id from another board → 404; columns whose keys differ only in letter case (e.g. `a0` and `Z0`) are returned in code-unit order (proves the binary collation).
- E2E: add, rename, reorder by keyboard and delete a column; state persists after reload; axe on the board.
- Accessibility: column menu reachable by Tab and opened with Enter; moves announced ("Column In progress moved to position 2 of 3").

**Out of scope:** cards (KB-012), WIP limits, swimlanes, several boards per project, live updates (KB-018).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-29 · planner · spec revised after D5 answer (approvals.md, 2026-10-28): added the ADR 0001 section 7 amendment and the `COLLATE "C"` requirement from ADR 0001 (finisher's KB-010 lesson) · stays Proposed
- 2026-11-05 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-04)
- 2026-11-05 · developer · Planned → In development · started
- 2026-11-05 · developer · In development → Ready for test · commit 60565ef
- 2026-11-05 · tester · Ready for test → In test · testing started
- 2026-11-05 · tester · In test → Passed · report 1, commit 60565ef, zero failures
- 2026-11-05 · finisher · Passed → Done · CHANGELOG and docs in place, recorded in 04-done.md
- 2026-11-13 · planner · Done (no status change) · D11 answered with option A (approvals.md, 2026-11-13): the cascade that hard-deletes previously soft-deleted cards and their activity on column delete is accepted for v1.0 and documented by KB-024/KB-025; no rework

### KB-012 · Cards: create, view, edit and delete

- **MVP phase:** Board
- **Priority:** High
- **Depends on:** KB-011
- **Estimate:** L

**Goal:** Deliver the core card lifecycle (with a markdown description) and the activity-log foundation that history and burndown rely on.

**Acceptance criteria:**
- [ ] Migration: `Card` (id, boardId, columnId, number unique per project, title 1–200, description markdown ≤ 20,000 chars, position key with `COLLATE "C"` (ADR 0001 section 1; index (columnId, position, id)), version, createdById, createdAt, updatedAt, deletedAt) and `ActivityEvent` (id, cardId, actorId, type, data JSONB, createdAt; index (cardId, createdAt)).
- [ ] Card number taken from `Project.nextCardNumber` with an atomic increment in the creation transaction (no duplicates under concurrency).
- [ ] `POST /api/columns/:cid/cards` (A6; appended at the end unless neighbours are given) → 201; `GET /api/cards/:id`; `PATCH /api/cards/:id` {title?, description?} increments `version`; `DELETE /api/cards/:id` → 204 soft delete (`deletedAt`); deleted cards are excluded from every read and later mutations → 404.
- [ ] `GET /api/projects/:pid/board` includes non-deleted cards per column ordered by (position, id).
- [ ] `DELETE /api/columns/:id` with cards → `409 COLUMN_NOT_EMPTY` unless `moveCardsTo` (a column on the same board) is given; cards are appended there in one transaction.
- [ ] Activity per G5: `created`, `title_changed`, `description_changed` (stores lengths, not the text), `deleted`, `column_deleted_moved`.
- [ ] Markdown rendered without raw HTML (no `rehype-raw`); `javascript:` links removed.
- [ ] UI: "Add card" at the bottom of each column (Enter creates and keeps the field open for the next card); tiles show `KEY-number` and title; card detail dialog at `/projects/:pid/cards/:number` (deep link); inline title edit; description textarea with Edit/Preview and an explicit "Save" (replaced by KB-019); delete with confirmation; read-only for viewers.
- [ ] Authority per D5 (hybrid): every card field, including `description` for now, is written only through REST with PostgreSQL as the authority. The REST `description` path is interim: KB-019 makes the Yjs document its authority and removes `description` from PATCH, so no client-side description logic beyond the textarea is built here.
- [ ] Common criteria: G1–G5, G8, A1–A7, U1–U10.

**Required tests:**
- Unit: markdown renderer strips `<script>`, inline event handlers and `javascript:` links.
- API: create 201 / 400 (empty or 201-char title) / 401 / 404 non-member / 403 viewer; repeated create id → 200, no duplicate; 20 parallel creates → 20 distinct numbers; PATCH increments `version` and writes `title_changed` in the same transaction (an injected failure leaves neither); delete 204 then GET and PATCH 404; column delete 409 without and 204 with `moveCardsTo`; `columnId` from another workspace → 404.
- E2E: create several cards using only the keyboard; open one by deep link; edit title and description; delete; axe on board and card dialog.
- Accessibility: tiles focusable; Enter opens the dialog; Escape closes it and returns focus to the tile; creation and deletion announced.

**Out of scope:** card fields (KB-013), labels (KB-014), moving cards (KB-015), live updates (KB-018), activity UI (KB-024), restoring deleted cards.

**Decision notes:** the `KEY-number` card reference is stable because the project key is immutable (D7); card permissions follow the ADR 0003 role matrix (D8): owner and member create, edit and delete cards, viewers read only.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-29 · planner · spec revised after D5 answer (approvals.md, 2026-10-28): the hybrid split matches the existing spec; added an explicit authority criterion (interim REST description until KB-019) and the `COLLATE "C"` position column from ADR 0001 · stays Proposed
- 2026-11-05 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-04); decision notes for D7 and D8 added (no change to criteria)
- 2026-11-05 · developer · Planned → In development · started
- 2026-11-05 · developer · In development → Ready for test · commit 512a5e9
- 2026-11-05 · tester · Ready for test → In test · testing started
- 2026-11-05 · tester · In test → Passed · report 1, commit 512a5e9, zero failures
- 2026-11-05 · finisher · Passed → Done · CHANGELOG and docs/api.md up to date, no production code after the tested commit
- 2026-11-13 · planner · Done (no status change) · D11 answered with option A (approvals.md, 2026-11-13): `cards.column_id` keeps `ON DELETE CASCADE`; the behaviour is documented by KB-024/KB-025; no rework

### KB-013 · Card fields: assignee, priority and estimate

- **MVP phase:** Board
- **Priority:** Medium
- **Depends on:** KB-009, KB-012
- **Estimate:** M

**Goal:** Cards carry who does them, how urgent they are and how big they are; estimates feed sprints, burndown and velocity.

**Acceptance criteria:**
- [ ] Migration: `Card.assigneeId` (nullable FK User), `priority` enum (none, low, medium, high, urgent; default none), `estimate` (nullable integer 0–100 story points, `CHECK` constraint).
- [ ] `PATCH /api/cards/:id` accepts the three fields; the assignee must be an owner or member of the card's workspace → otherwise `400 INVALID_ASSIGNEE`; each change writes an activity event with `from`/`to` (G5).
- [ ] Removing a member (KB-009 flow) unassigns their cards in that workspace in the same transaction, with activity events.
- [ ] Tiles show the assignee's initials (with the full name as accessible name), priority as icon + text and the estimate.
- [ ] Card detail: assignee select (current members), priority select, estimate number input with validation.
- [ ] Common criteria: G1–G5, A1–A7, U1–U10.

**Required tests:**
- Unit: priority display mapping (icon + label).
- API: valid updates 200; non-member or viewer assignee → 400; estimate −1, 101 and 1.5 → 400; viewer PATCH 403; non-member 404; removing a member clears their assignments and records events.
- E2E: set all three fields, reload, values persist and appear on the tile; axe on the card dialog.
- Accessibility: selects labelled; priority not conveyed by colour alone; changes announced.

**Out of scope:** multiple assignees, due dates, custom fields, filtering and search.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · priority High → Medium · João's decision (2026-10-24): card fields are not on the MVP critical path
- 2026-11-05 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-04)
- 2026-11-09 · developer · Planned → In development · started
- 2026-11-09 · developer · In development → Ready for test · commit 13fd332
- 2026-11-09 · tester · Ready for test → In test · testing started
- 2026-11-09 · tester · In test → Passed · report 1, all checks and criteria verified
- 2026-11-09 · finisher · Passed → Done · CHANGELOG, api docs and migration verified; no TODO or secret
- 2026-11-09 · planner · Done (no status change) · the developer, tester and finisher note (demotion to viewer does not unassign the person's cards) is put to João as D10, recommending unassignment; proposed as KB-038; no rework of this task
- 2026-11-13 · planner · Done (no status change) · D10 answered with option A (approvals.md, 2026-11-13): demotion to viewer will unassign cards through KB-038 (Planned), which shares the unassign helper with this task's removal path; no rework of this task

### KB-014 · Labels

- **MVP phase:** Board
- **Priority:** Low
- **Depends on:** KB-012, KB-018
- **Estimate:** M

**Goal:** Project-level labels to categorise cards. Scheduled after live updates so it publishes its own board events from the start.

**Acceptance criteria:**
- [ ] Migration: `Label` (id, projectId, name 1–30 unique per project case-insensitively, color from a fixed palette of 8 tokens) and `CardLabel` (cardId, labelId; composite PK; cascades).
- [ ] `POST/GET/PATCH/DELETE /api/projects/:pid/labels…` (owner and member manage, A6 on create); `PUT /api/cards/:id/labels` {labelIds} (max 10; a label from another project → 400); duplicate name → `409 LABEL_NAME_TAKEN`.
- [ ] Activity `labels_changed` {added, removed} (G5); board events for label and card-label changes (R6); the activity renderer handles the new type if KB-024 is already done (exhaustive switch).
- [ ] UI: labels on tiles (text, colour as a secondary cue); label picker in the card dialog (checkbox list); label management in project settings.
- [ ] Common criteria: G1–G5, A1–A7, U1–U10, R1, R6.

**Required tests:**
- Unit: palette validation.
- API: create 201 / 400 invalid colour / 409 duplicate / 403 viewer / 404 non-member; cross-project label → 400; setting the same labels twice is idempotent.
- E2E (two contexts): A creates a label and assigns it; B sees it on the tile within 2 s without reload; axe on settings and picker.
- Accessibility: picker options toggled with Space; changes announced.

**Out of scope:** filtering by label, custom colours outside the palette.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13); dependencies KB-012 and KB-018 are Done
- 2026-11-27 · developer · Planned → In development · started
- 2026-11-27 · developer · In development → Ready for test · commit b214fc6
- 2026-11-27 · tester · Ready for test → In test · testing started
- 2026-11-27 · tester · In test → Passed · report 1, no failures
- 2026-11-27 · finisher · Passed → Done · CHANGELOG and docs/api.md updated, done record written

### KB-015 · Drag and drop and keyboard moving of cards

- **MVP phase:** Board
- **Priority:** High
- **Depends on:** KB-012
- **Estimate:** L

**Goal:** Move cards between columns and reorder them with the mouse or the keyboard alone (dnd-kit), with optimistic updates and deterministic results under concurrent moves.

**Acceptance criteria:**
- [ ] `POST /api/cards/:id/move` {columnId, afterCardId | null, beforeCardId | null}: the server computes the key from current neighbours inside a transaction (per the KB-010 ADR; stale neighbours resolved by the documented rule), increments `version` and returns the final position; activity `moved` {fromColumnId, toColumnId} only when the column changes.
- [ ] When a computed key exceeds the ADR threshold, the server rebalances that column's keys in the same transaction without changing the order.
- [ ] dnd-kit pointer and keyboard sensors: Space/Enter picks up, arrow keys move within and between columns, Space/Enter drops, Escape cancels and returns the card to its origin.
- [ ] Screen-reader announcements for pick-up, move, drop and cancel, with card, column and position ("Card KB-12 'Fix login' moved to In progress, position 3 of 5").
- [ ] Non-drag alternative: "Move to…" in the card menu (column select + top/bottom).
- [ ] Optimistic move with rollback and announcement on error; viewers cannot pick up cards (handles disabled) and the API returns 403.
- [ ] Common criteria: G1–G5, G8, A1–A5, A7, U1–U10.

**Required tests:**
- Unit: neighbour-to-key resolution, stale-neighbour rule, rebalance trigger.
- API: move within and between columns 200; to a column on another board 404; viewer 403; non-member 404; deleted card 404; two parallel moves into the same gap → both cards present once, in deterministic order; two parallel moves of the same card → it exists exactly once; rebalance keeps the order.
- E2E: mouse drag between columns persists after reload; keyboard move (Tab to the card, Space, ArrowRight, ArrowDown, Space) persists; Escape cancels; "Move to…" works; axe on the board.
- Accessibility: the key sequence above; live-region text asserted for pick-up, move, drop and cancel.

**Out of scope:** multi-select drag, dragging columns (menu in KB-011), live propagation (KB-018), virtualization (KB-028).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-05 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-04)
- 2026-11-06 · developer · Planned → In development · started
- 2026-11-06 · developer · In development → Ready for test · commit 4cf8b44
- 2026-11-06 · tester · Ready for test → In test · testing started
- 2026-11-06 · tester · In test → Passed · report 1, all checks and criteria verified
- 2026-11-06 · finisher · Passed → Done · definition of done confirmed; CHANGELOG and docs/api.md up to date
- 2026-11-06 · planner · Done (no status change) · the two wording deviations noted by developer and tester (Enter on the tile opens the card; "Move to…" lives in the card dialog) are put to João as D9 with the recommendation to keep them as implemented; the optional tile menu is proposed as KB-036; the flaky `move-cards.spec.ts:105` is covered by KB-035; the create-card and column-delete respacing that does not bump sibling `version` (ADR 0001 section 4) is covered by KB-034
- 2026-11-13 · planner · Done (no status change) · D9 answered with option A (approvals.md, 2026-11-13): kept as built. Enter on the tile opens the card, pick-up is Space on the tile or Space/Enter on the move handle, and "Move to…" lives in the card dialog; the "Space/Enter picks up" and "in the card menu" wording above is superseded by D9. KB-036 rejected; no rework

### KB-016 · WebSocket server with the y-websocket protocol and room authorization

- **MVP phase:** Real time
- **Priority:** High
- **Depends on:** KB-007, KB-009
- **Estimate:** L
- **ADR required:** real-time architecture and Yjs↔DB authority (D1, D5)

**Goal:** Build the real-time layer in `apps/api`: an authenticated, authorized WebSocket endpoint speaking the y-websocket protocol, on which descriptions, presence and board events are built.

**Acceptance criteria:**
- [ ] ADR (G7): room naming (`board:<id>` for awareness and board events, `card:<id>:description` for text), y-protocols sync + awareness messages and the custom board-event message type, authority split per D5, persistence strategy (completed in KB-017), single-instance constraint and the scaling path (e.g. Redis pub/sub later), reconnection semantics.
- [ ] `@fastify/websocket` endpoint `/ws/:room` on the same port and origin as the API; the upgrade authenticates with the session cookie (`getSessionFromCookieHeader()`) and the Origin, and authorizes the room through the authz resolvers (R2).
- [ ] Server side of the y-websocket protocol with `y-protocols`: one in-memory `Y.Doc` per room, loaded on first connection and unloaded after the last client leaves (through a persistence hook implemented in KB-017).
- [ ] Viewer connections: document updates discarded, awareness allowed (R3).
- [ ] Heartbeat ping every 30 s; dead connections terminated; messages over 1 MB close the socket with 1009.
- [ ] Removing a member or changing their role (KB-009) closes or re-authorizes that user's open sockets in the workspace within 1 s (in-process event bus).
- [ ] Room-name schema and custom message schemas in `packages/shared` (R1).
- [ ] Common criteria: G1, G2, G7, G8, R1–R4.

**Required tests:**
- Unit: room-name parser and validation.
- API (integration with a real WebSocket client in Vitest): no cookie → 4401; wrong Origin → rejected; non-member → 4403 and no document bytes received; two members sync the same doc and converge (R4); a viewer's update is not applied on the server nor seen by the other client; removing a member closes their socket; oversized message → 1009.
- E2E: n/a (UI in KB-019 and KB-020).
- Accessibility: n/a.

**Out of scope:** persistence (KB-017), UI bindings (KB-019, KB-020), board events content (KB-018), several instances.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-29 · planner · D5 answered by João (approvals.md, 2026-10-28): hybrid; the ADR records Yjs as authority for descriptions and presence and PostgreSQL for structured data, consistent with ADR 0001 section 7 · spec unchanged
- 2026-10-29 · planner · dependency KB-009 added: the socket close/re-authorization criterion and its "removing a member closes their socket" test need KB-009's member removal and role change; KB-009 is Planned, so there is no cycle · stays Proposed
- 2026-11-05 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-04); room authorization uses the ADR 0003 role matrix confirmed as D8
- 2026-11-06 · developer · Planned → In development · started
- 2026-11-06 · developer · In development → Ready for test · commit cc55adb
- 2026-11-06 · tester · Ready for test → In test · testing started
- 2026-11-06 · tester · In test → Passed · report 1 in 03-testing.md, zero failures
- 2026-11-06 · finisher · Passed → Done · definition of done checked; CHANGELOG, docs/api.md and ADR 0004 in place
- 2026-11-06 · planner · Done (no status change) · gaps listed in ADR 0004 section 7 and the development/test records (sockets not closed on logout, session expiry or workspace/project/card deletion; removal between authorization and room join) proposed as KB-033

### KB-017 · Yjs document persistence in PostgreSQL

- **MVP phase:** Real time
- **Priority:** Medium
- **Depends on:** KB-016
- **Estimate:** M

**Goal:** Collaborative documents survive restarts and deploys, and live in PostgreSQL so a single database backup covers everything.

**Acceptance criteria:**
- [ ] Migration: `YDocument` (name PK, snapshot bytea, updatedAt) and `YDocumentUpdate` (id, docName FK, update bytea, createdAt).
- [ ] Incoming updates are appended in batches at most 500 ms apart (R7); on load, snapshot + updates are merged; compaction into the snapshot happens on unload or after 100 updates, in a transaction that never drops an update arriving during compaction.
- [ ] Graceful shutdown on SIGTERM/SIGINT: stop accepting connections, flush pending batches, close sockets with 1012 (service restart), then exit with code 0.
- [ ] Documents larger than 5 MB are logged as a warning.
- [ ] The ADR from KB-016 is updated with the persistence design and the backup implication (pg_dump captures documents).
- [ ] Common criteria: G1, G3, G4, G7, R7.

**Required tests:**
- Unit: batching timer and compaction trigger.
- API (integration): client edits → app closed and rebuilt on the same database → a new client receives the edits; compaction keeps the document identical (`Y.Text#toString()` and state vector); updates sent during compaction are not lost; SIGTERM handler flushes the pending batch before exit.
- E2E: n/a.
- Accessibility: n/a.

**Out of scope:** version history UI, purging documents of deleted cards.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · priority High → Medium · re-check under João's rule: not on the critical path and blocks only Medium tasks (KB-019, KB-031)
- 2026-11-05 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-04)
- 2026-11-09 · developer · Planned → In development · dependency KB-016 is Done
- 2026-11-09 · developer · In development → Ready for test · commit ff62944
- 2026-11-09 · tester · Ready for test → In test · testing started
- 2026-11-09 · tester · In test → Passed · report 1, all checks and criteria verified
- 2026-11-09 · finisher · Passed → Done · CHANGELOG, ADR 0004 and docs/api.md verified; no TODO or secret found
- 2026-11-09 · planner · Done (no status change) · tester observation in report 1 confirmed by a code read: when the final append in `store()` fails, `RoomManager.leave()` swallows the error and drops the room, and the doc `destroy` handler clears the retry timer, so the last batch is lost if no client still holds it; proposed as KB-037 and added as a KB-031 dependency

### KB-018 · Live board updates

- **MVP phase:** Real time
- **Priority:** High
- **Depends on:** KB-013, KB-015, KB-016
- **Estimate:** L

**Goal:** Everyone looking at a board sees structured changes made by others (columns, cards, fields, moves) without reloading.

**Acceptance criteria:**
- [ ] After each committed mutation of columns, cards, card fields and moves, the service publishes a `BoardEvent` {type, boardId, entity, version, actorId, clientMutationId?, at} (Zod discriminated union in `packages/shared`) to the `board:<id>` room (R6); no event on rollback.
- [ ] Client hook `useBoardEvents(boardId)` applies events to the TanStack Query cache, ignores events with `version` ≤ the cached one (idempotent, out-of-order safe) and ignores the echo of its own mutations.
- [ ] On connect and reconnect the client refetches the board to cover missed events.
- [ ] Open card dialog: remote changes to fields the user is not editing update in place; a field being edited locally is not overwritten; if the card is deleted remotely, the dialog says "This card was deleted by <name>" and closes on confirm.
- [ ] Remote moves of the focused card keep focus on it and announce "Card KB-12 was moved to Done by Ana" (U5); no announcements for unfocused cards.
- [ ] Viewers receive events.
- [ ] Common criteria: G1, G2, G8, U5, U6, R1, R2, R6.

**Required tests:**
- Unit: cache reducer for every event type, stale/duplicate event handling, own-echo suppression.
- API (integration): a mutation through `app.inject` → event received by a WebSocket client in the board room; a forced rollback → no event; a non-member socket never receives events.
- E2E (two browsers): A creates, edits, moves and deletes a card → B sees each change within 2 s; a viewer B also sees them; axe unaffected.
- Accessibility: announcement for a remote move of the focused card asserted in the live region; focus stays on the card.

**Out of scope:** presence (KB-020), offline queue (KB-021), label events (KB-014), sprint events (KB-022, KB-023).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-05 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-04)
- 2026-11-06 · planner · Planned (no status change) · note: the version-based event filter in this task relies on every position change bumping `version`; KB-034 (Proposed) fixes the two respacing paths that do not. The planner recommends João adds KB-034 as a dependency with `Change | KB-018 | add dependency KB-034`; the spec is not changed without that decision
- 2026-11-10 · developer · Planned → In development · started
- 2026-11-10 · developer · In development → Ready for test · commit acab99f
- 2026-11-10 · tester · Ready for test → In test · testing started
- 2026-11-10 · tester · In test → Passed · report 1, all checks and criteria verified
- 2026-11-10 · finisher · Passed → Done · definition of done met; CHANGELOG, docs/api.md and ADR 0004 already updated
- 2026-11-10 · planner · Done (no status change) · lessons from the development note, test report 1 and done record: (1) the recommendation `Change | KB-018 | add dependency KB-034` is no longer relevant because the task is Done, but KB-034 is still needed (respaced siblings keep their `version`, so clients drop their `card_moved` events); KB-034 is now a dependency of KB-029. (2) With no tombstone, a `card_updated` after `card_deleted` (and the same for columns) re-adds the entity until the next refetch; proposed as KB-039. (3) `members.spec.ts:98` was flaky; added to KB-035. No rework of this task

### KB-019 · Collaborative card description with Yjs

- **MVP phase:** Real time
- **Priority:** Medium
- **Depends on:** KB-012, KB-017
- **Estimate:** L

**Goal:** Several people edit a card description at the same time without conflicts; the Yjs document is the authority and the server keeps `Card.description` in sync.

**Acceptance criteria:**
- [ ] The description editor is bound to a `Y.Text` in the room `card:<id>:description` (CodeMirror 6 + `y-codemirror.next` in markdown mode, or an equivalent binding recorded in the real-time ADR); autosave replaces the "Save" button; status shows "Saved" / "Syncing…"; Edit/Preview toggle kept.
- [ ] Seeding: when no Yjs state exists, the server initializes the `Y.Text` from `Card.description` exactly once, even when two clients open the card at the same moment.
- [ ] Projection: the server writes the `Y.Text` content into `Card.description` within 2 s of the last change and on unload, so REST reads are current; `description_changed` events coalesced per actor per 10 minutes (G5).
- [ ] REST `PATCH /api/cards/:id` no longer accepts `description` (400 `VALIDATION_ERROR`): one write path.
- [ ] Editor limits input to 20,000 characters; viewers get a read-only editor (`aria-readonly`) that still updates live (R3).
- [ ] Tab does not trap focus (indent with Tab not enabled); the editor has the accessible name "Description".
- [ ] Common criteria: G1, G2, G5, G7, U3–U5, U9, R1–R4, R7.

**Required tests:**
- Unit: coalescing rule for `description_changed`.
- API (integration): single seeding under two simultaneous connections (no duplicated text); projection updates `Card.description`; PATCH with `description` → 400.
- E2E (two browsers): A and B type at the same time in different places of the same description → both show identical text, and after reload the text equals `GET /api/cards/:id` (R4); viewer B cannot type; axe on the dialog.
- Accessibility: Tab moves out of the editor; sync errors announced assertively; no announcements while typing.

**Out of scope:** remote cursors and presence (KB-020), offline indicator (KB-021), WYSIWYG rich text, comments.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · priority High → Medium · re-check under João's rule: not on the critical path and blocks only Medium tasks (KB-020, KB-021)
- 2026-11-05 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-04)
- 2026-11-10 · developer · Planned → In development · started
- 2026-11-10 · developer · In development → Ready for test · commit 4edff2c
- 2026-11-10 · tester · Ready for test → In test · testing started
- 2026-11-10 · tester · In test → Passed · report 1, all checks and criteria verified
- 2026-11-10 · finisher · Passed → Done · definition of done checked; CHANGELOG, api.md and ADR 0004 already updated
- 2026-11-10 · planner · Done (no status change) · lessons from the development note, test report 1 and done record: (1) a failed final flush at unload can lose the last edit window; KB-037 already covers the Yjs append and now also covers the description projection added here. (2) Concurrent merges, or a client that bypasses the textarea, can take the live `Y.Text` past 20,000 characters, while the projection silently cuts the stored copy; proposed as KB-040. (3) Real SIGTERM delivery is only tested at handler level; a process-level test is added to KB-031. (4) A textarea binding is used instead of CodeMirror (ADR 0004 section 12); KB-020 is adjusted for remote carets on a textarea. No rework of this task

### KB-020 · Presence: who is on the board and who is editing a card

- **MVP phase:** Real time
- **Priority:** Medium
- **Depends on:** KB-019
- **Estimate:** M

**Goal:** Show who is looking at the board and who is editing which card, so collaborators avoid stepping on each other.

**Acceptance criteria:**
- [ ] Awareness state {userId, name, color, activeCardId, editing} with a Zod schema (R1); the server overwrites `userId` and `name` from the session (no identity spoofing).
- [ ] Board header shows up to 5 avatars (initials) plus "+N", with an accessible list "3 people on this board: …".
- [ ] Tiles show "Ana is editing" when someone is editing that card; the card dialog shows who else has it open; the description editor shows remote carets labelled with names.
- [ ] Remote carets on the KB-019 textarea binding (ADR 0004 section 12; no CodeMirror): awareness carries the caret as a Yjs relative position (`Y.createRelativePositionFromTypeIndex`), so it stays correct while text changes. Each caret is drawn in an overlay with `aria-hidden="true"`, positioned with a mirror element that copies the textarea's text and styles. The label with the person's name is visible text, so the caret is not shown by colour alone. Remote selection ranges are out of scope.
- [ ] Awareness is added to the existing clients (`lib/realtime/board-socket.ts` for `board:<id>`, `lib/realtime/card-description.ts` for the card room) through `y-protocols/awareness`; there is no second socket per room.
- [ ] Presence disappears immediately on a clean close and within 30 s after a lost connection.
- [ ] Common criteria: G1, G2, U3, U4, U9, R1, R2.

**Required tests:**
- Unit: awareness → presence view model (dedupe by user across tabs); relative-position caret stays on the same character after a remote insert before it and after a remote delete around it.
- API (integration): a spoofed `userId` in awareness is replaced by the session user.
- E2E (two browsers): A opens the board → B sees A's avatar; A opens a card and types → B sees "A is editing" on the tile and A's cursor; A closes the page → removed for B within 30 s.
- Accessibility: presence readable as a list by screen readers; indicators not colour-only; no live announcements for people joining/leaving.

**Out of scope:** follow mode, typing indicators outside the description, presence across boards, remote selection highlights.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-10 · planner · spec revised after KB-019 (Done): the editor is a textarea binding, not CodeMirror, so remote carets are drawn in an overlay from Yjs relative positions, and selections are out of scope. Awareness reuses the existing board and card socket clients · stays Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-11-13 · developer · Planned → In development · started
- 2026-11-13 · developer · In development → Ready for test · commit 1846f99
- 2026-11-13 · tester · Ready for test → In test · testing started
- 2026-11-13 · tester · In test → Passed · report 1, all checks and criteria verified
- 2026-11-13 · finisher · Passed → Done · definition of done met; CHANGELOG, docs/api.md and ADR 0004 already updated; no milestone (KB-021 not Done)

### KB-021 · Reconnection, offline edits and connection status

- **MVP phase:** Real time
- **Priority:** Medium
- **Depends on:** KB-018, KB-019
- **Estimate:** L

**Goal:** Losing the connection (Wi-Fi drop, laptop sleep, server restart) never loses work: users see the connection state, keep working, and everything syncs when the connection returns.

**Acceptance criteria:**
- [ ] Connection status in the board header: "Connected", "Reconnecting…", "Offline", announced politely on change; WebSocket reconnect with exponential backoff (1 s up to 30 s, with jitter); the browser `online` event triggers an immediate retry; a 1012 close (KB-017) is treated as a reconnect.
- [ ] One connection-state module drives both existing clients: the KB-018 board socket (`lib/realtime/board-socket.ts`, backoff today 0.5–10 s, stops on 4400/4401/4403) and the KB-019 description client (`lib/realtime/card-description.ts`, states `connecting | saved | syncing | reconnecting | unavailable`, and an assertive "Offline: changes are kept…" message). Both use the backoff above. The header status is derived from both, and the description's own offline announcement is replaced by the header status, so a lost connection is announced once, not twice. There is no third reconnect implementation.
- [ ] Description edits made offline keep working locally and sync on reconnect (R5).
- [ ] Structured mutations made offline are paused (TanStack Query network mode) and replayed in order on reconnect; creates are safe to retry (A6); a target deleted meanwhile → rollback plus "Card KB-12 was deleted while you were offline"; the header shows "N changes pending".
- [ ] After reconnect the board is refetched (KB-018) and Yjs resyncs; the final state equals the server state.
- [ ] `beforeunload` warning while there are unsynced Yjs updates or paused mutations.
- [ ] Session expired while offline (4401 on reconnect) → explicit message "Your session expired; N pending changes were not saved" and redirect to login; never a silent loss.
- [ ] Common criteria: G1, G8, U5, U6, R4, R5, R7.

**Required tests:**
- Unit: backoff schedule; replay order and conflict-to-message mapping.
- API (integration): a Node y-websocket client reconnects after the app is restarted on the same database and keeps its edits.
- E2E (two browsers): A goes offline (`context.setOffline(true)`), edits the description, moves one card and creates one; meanwhile B edits the same description; A comes back online → both converge, B sees A's move and exactly one new card, nothing lost (R4, R5).
- Accessibility: status changes announced politely; pending count is visible text.

**Out of scope:** keeping offline edits across page reloads or browser restarts (IndexedDB), service worker / PWA.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · priority High → Medium · João's decision (2026-10-24): robustness layer that only blocks the Medium KB-029
- 2026-11-10 · planner · spec revised after KB-018 and KB-019 (Done): both already ship a simple reconnect, so this task unifies them under one connection-state module and one announcement instead of adding a third one · stays Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-11-16 · developer · Planned → In development · started
- 2026-11-16 · developer · In development → Ready for test · commit 4752b5a
- 2026-11-16 · tester · Ready for test → In test · testing started
- 2026-11-16 · tester · In test → Passed · report 1: all checks green, every criterion verified
- 2026-11-16 · finisher · Passed → Done · definition of done met; CHANGELOG and ADR 0004 section 14 already updated, no API or env changes; Real time phase not complete (other tasks open), no milestone

### KB-022 · Backlog and sprint planning

- **MVP phase:** Sprints
- **Priority:** Medium
- **Depends on:** KB-013, KB-018
- **Estimate:** L

**Goal:** Plan work in sprints: a backlog of cards outside sprints, sprints with dates, moving cards into them and starting a sprint.

**Acceptance criteria:**
- [ ] Migration: `Sprint` (id, projectId, name 1–80, goal ≤ 500, startDate and endDate as calendar dates, status planned|active|closed, committedPoints, completedPoints, closedAt, createdAt; `CHECK endDate >= startDate`; partial unique index allowing at most one active sprint per project) and nullable `Card.sprintId`.
- [ ] `POST/GET/PATCH /api/projects/:pid/sprints…` (owner and member manage; list paginated per A8); `POST /api/sprints/:id/start` → 200 for a planned sprint, stores `committedPoints` and writes a `sprint_started` snapshot event; another active sprint → `409 SPRINT_ALREADY_ACTIVE` (also under concurrency, guaranteed by the index).
- [ ] `PUT /api/cards/:id/sprint` {sprintId | null}: only a planned or active sprint of the same project (closed → `409 SPRINT_CLOSED`, other project → 400); activity `sprint_added` / `sprint_removed` (G5); board events (R6).
- [ ] UI: Backlog page per project with the cards in no sprint and one section per planned/active sprint showing total points; "Add to sprint" / "Remove from sprint" actions per card; create/edit sprint dialog with date fields; start-sprint confirmation.
- [ ] Board: "Active sprint only" filter (on by default when a sprint is active) with the sprint name, dates and days remaining.
- [ ] Common criteria: G1–G5, G8, A1–A8, U1–U10, R1, R6.

**Required tests:**
- Unit: date validation; days remaining (start, middle, last day, after end); points totals ignoring unestimated cards.
- API: create 201 / 400 (end before start) / 403 viewer / 404 non-member; start 200 and 409 for a second active sprint, including two parallel starts; assign to a closed sprint 409; another project's sprint 400; events recorded.
- E2E: create a sprint, add three cards with the keyboard, start it → the board filter shows only them; two browsers: B sees the card join the sprint on the board within 2 s; axe on the backlog page.
- Accessibility: date fields labelled; each sprint section is a labelled region with a heading; add/remove actions announced.

**Out of scope:** drag and drop on the backlog (buttons only), reordering the backlog, several active sprints, sprint templates.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · priority High → Medium · re-check under João's rule: not on the critical path and blocks only Medium tasks (KB-023, KB-025)
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-11-16 · developer · Planned → In development · started
- 2026-11-16 · developer · In development → Ready for test · commit 1e2a12e
- 2026-11-16 · tester · Ready for test → In test · testing started
- 2026-11-16 · tester · In test → Passed · report 1, zero failures
- 2026-11-16 · finisher · Passed → Done · CHANGELOG, api.md and checks verified; no production code after tested commit 1e2a12e

### KB-023 · Close a sprint

- **MVP phase:** Sprints
- **Priority:** Medium
- **Depends on:** KB-022
- **Estimate:** M

**Goal:** Close the active sprint safely: finished work stays in the sprint, unfinished cards return to the backlog, and the numbers needed for velocity are recorded.

**Acceptance criteria:**
- [ ] `POST /api/sprints/:id/close` (owner, member) → 200 {completedCards, completedPoints, returnedCards}; in one transaction: cards not in the Done column get `sprintId = null` with `sprint_removed {reason: "sprint_closed"}`, cards in Done keep the sprint, the sprint becomes `closed` with `closedAt` and `completedPoints`; board events (R6).
- [ ] Closing a sprint that is not active → `409 SPRINT_NOT_ACTIVE`; two parallel closes → exactly one 200.
- [ ] UI: "Complete sprint" with a confirmation dialog stating what will happen ("4 done, 2 will return to the backlog"), then a summary; backlog and board update.
- [ ] Common criteria: G1–G5, A1–A5, A7, U1–U10, R6.

**Required tests:**
- Unit: close summary computation.
- API: 200 with correct moves and snapshot; 409; 403 viewer; 404 non-member; parallel double close; an injected failure leaves the sprint and cards untouched.
- E2E: close a sprint with 2 done cards and 1 unfinished → the unfinished one is in the backlog and the board filter turns off; axe on the dialog.
- Accessibility: dialog focus management; result announced politely.

**Out of scope:** moving unfinished cards to the next sprint, reopening a sprint.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · priority High → Medium · João's decision (2026-10-24): end of the sprint flow, blocks only Medium/Low tasks (KB-026, KB-029)
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-11-17 · developer · Planned → In development · started
- 2026-11-17 · developer · In development → Ready for test · commit 941e7a4
- 2026-11-17 · tester · Ready for test → Passed · report 1, commit 941e7a4
- 2026-11-17 · finisher · Passed → Ready for test · production code changed after the tested commit 941e7a4 (b637114 KB-024 touches packages/shared/src/index.ts and apps/web/src/features/board/useBoardEvents.ts); retest required before closing
- 2026-11-17 · tester · Ready for test → In test · testing started
- 2026-11-17 · tester · In test → Passed · report 1, all checks and criteria verified
- 2026-11-17 · tester · Ready for test → In test · retest on HEAD after KB-024 changes
- 2026-11-17 · tester · In test → Passed · report 2, commit 02b0ff0, all checks and criteria verified, no regression from KB-024
- 2026-11-17 · finisher · Passed → Done · report 2 Passed, no production code after the tested commit, CHANGELOG and docs/api.md already updated

### KB-024 · Card activity history

- **MVP phase:** Reports and history
- **Priority:** Medium
- **Depends on:** KB-013, KB-015
- **Estimate:** M

**Goal:** Show what happened to a card, by whom and when, using the events recorded since KB-012.

**Acceptance criteria:**
- [ ] `GET /api/cards/:id/activity?cursor&limit` → newest first, cursor on (createdAt, id), `limit` ≤ 100 (A8), each event with actor {id, name}.
- [ ] "Activity" section in the card dialog with readable lines ("Ana moved this card from To do to In progress · 2 h ago"), a `<time>` element with the absolute date, and "Load more".
- [ ] Rendering uses an exhaustive switch over the shared event union, so any future event type fails the typecheck until it has a renderer.
- [ ] New events for the open card appear live (board event → activity query invalidated). Exception: the KB-019 projection writes `description_changed` without a board event (ADR 0004 section 12), so these entries appear the next time the activity is fetched (dialog reopened or "Load more"). They are not required to appear live.
- [ ] `description_changed` lines show the coalesced shape from KB-019 (one line per person per 10-minute window, lengths only, never the text).
- [ ] `docs/api.md` states, in the column-delete section and in the card-activity section, that in v1.0 deleting a column permanently removes the cards that were soft-deleted in it earlier, together with their activity (D11, decided: option A). It also states that a soft-deleted card cannot be viewed or restored (`GET /api/cards/:id` and the activity endpoint return 404).
- [ ] Common criteria: G1, G2, G8, A1–A4, A7, A8, U1–U10.

**Required tests:**
- Unit: renderer text for every event type existing at that time; relative-time formatting.
- API: stable pagination with no duplicates or gaps across pages; 401; 404 non-member; deleted card 404.
- E2E: change the title, move the card and set an estimate → three entries in the right order; axe on the dialog.
- Accessibility: activity is a list; "Load more" moves focus to the first newly loaded item.

**Out of scope:** workspace-wide activity feed, comments, notifications, live updates of `description_changed` entries.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-10 · planner · spec revised after KB-018 and KB-019 (Done): `description_changed` entries do not appear live because the projection publishes no board event, and they keep the coalesced shape; added a documentation line for D11 (recommended option A). Approving this task does not have to wait for D11 · stays Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-11-13 · planner · Planned (no status change) · D11 answered with option A (approvals.md, 2026-11-13): the documentation criterion is made final (both `docs/api.md` sections named, the "if option B" clause removed); no new task
- 2026-11-17 · developer · Planned → In development · started
- 2026-11-17 · developer · In development → Ready for test · commit b637114
- 2026-11-17 · tester · Ready for test → In test · testing started
- 2026-11-17 · tester · In test → Passed · report 1, all checks and criteria verified
- 2026-11-17 · finisher · Passed → Done · report 1 Passed, no production code after tested commit b637114, CHANGELOG and docs/api.md updated

### KB-025 · Sprint burndown

- **MVP phase:** Reports and history
- **Priority:** Medium
- **Depends on:** KB-022
- **Estimate:** M

**Goal:** Show how much work remains in the current sprint, day by day, against the ideal line.

**Acceptance criteria:**
- [ ] Pure function `computeBurndown(sprint, events)` derives per-day `remainingPoints` and `scopePoints` from activity events (estimate changes, moves into/out of the Done column, sprint add/remove, card deletion) from `startDate` to min(today, `endDate`); day boundaries in UTC (documented); unestimated cards count as 0 and are reported as `unestimatedCount`.
- [ ] `GET /api/sprints/:id/burndown` → {days, ideal, unestimatedCount} (any role).
- [ ] Reports page per project: Recharts line chart (remaining vs ideal), a text summary ("12 of 30 points remaining, 4 days left") and a "Show as table" toggle rendering a real `<table>` with caption and headers.
- [ ] Empty states: no active sprint; no estimated cards.
- [ ] Known limitation documented in the burndown section of `docs/api.md` (D11, option A): if a column is deleted during the active sprint, cards that were soft-deleted from it earlier in the sprint, and their events, no longer exist, so they drop out of the scope line of past days; today's remaining points are not affected.
- [ ] Common criteria: G1, G2, G8, A1–A4, A7, U1–U10.

**Required tests:**
- Unit: fixtures — scope added mid-sprint raises the scope line; a card moved out of Done increases remaining; a deleted card leaves the scope; estimate change on a done card; empty sprint.
- API: 200 for each role; 404 non-member; 401.
- E2E: start a sprint with estimated cards, move one to Done → today's remaining value drops in the table; axe on the reports page.
- Accessibility: table toggle reachable by keyboard; the chart is never the only source of the information.

**Out of scope:** burnup, cumulative flow, hour-based burndown, burndown of past sprints, per-project time zones, keeping the history of cards removed by a column delete (D11 option B, v1.1 candidate).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-13 · planner · spec revised for D11 = A (approvals.md, 2026-11-13): added the documented known limitation on past-day scope and the matching out-of-scope line; no change to tests or estimate
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-11-18 · developer · Planned → In development · started
- 2026-11-18 · developer · In development → Ready for test · commit 0288fa4
- 2026-11-18 · tester · Ready for test → In test · testing started
- 2026-11-18 · tester · In test → Passed · report 1, all checks green
- 2026-11-18 · finisher · Passed → Done · entry check ok, definition of done met, CHANGELOG already updated

### KB-026 · Velocity of recent sprints

- **MVP phase:** Reports and history
- **Priority:** Low
- **Depends on:** KB-023
- **Estimate:** S

**Goal:** Show committed vs completed points for recent sprints to support planning.

**Acceptance criteria:**
- [ ] `GET /api/projects/:pid/velocity` → last 6 closed sprints {name, committedPoints, completedPoints} in chronological order, plus the average completed.
- [ ] Reports page: Recharts bar chart plus a table alternative and a text summary; empty state "Close a sprint to see velocity".
- [ ] Common criteria: G1, G2, A1–A4, A7, U1–U10.

**Required tests:**
- Unit: average with 0, 1 and 6 sprints.
- API: order and limit; 404 non-member; 401.
- E2E: after closing a sprint, the velocity table shows it; axe.
- Accessibility: as KB-025 (table toggle by keyboard).

**Out of scope:** forecasting, per-member velocity.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-11-27 · developer · Planned → In development · started
- 2026-11-27 · developer · In development → Ready for test · commit 947e9b7
- 2026-11-27 · tester · Ready for test → In test · testing started
- 2026-11-27 · tester · In test → Passed · report 1, all checks green
- 2026-11-27 · finisher · Passed → Done · closed; CHANGELOG and docs/api.md updated

### KB-027 · Adopt `@up201905892/ui` and replace local components

- **MVP phase:** Design system
- **Priority:** Medium
- **Depends on:** KB-004, KB-030 (both Done); **external dependency:** `@up201905892/ui` 1.0.0 available on the DesignSystem GitHub Release v1.0.0 (D12) — **met** (the release exists and its tarballs download without authentication).
  - *Previous wording, kept for the record (superseded 2026-12-25 by D12):* "`@up201905892/ui` published on npm (Design System project). This task stays `Proposed` until the package is published. (Superseded 2026-12-14: João approved the task ahead of the publication; it is `Planned`, but the developer only starts it when KB-030 is `Done` **and** `npm view @up201905892/ui version` returns a published version. Until then the external dependency counts as not satisfied, like an unfinished task dependency.)"
- **Estimate:** M

**Goal:** Replace the minimal local components with the design-system library (distributed as GitHub Release tarballs, D12) so the app gets a consistent, accessible visual identity.

**Package source (D12):**
- ui: `https://github.com/up201905892/DesignSystem/releases/download/v1.0.0/up201905892-ui-1.0.0.tgz`
- icons: `https://github.com/up201905892/DesignSystem/releases/download/v1.0.0/up201905892-icons-1.0.0.tgz`
- `ui` depends on `@up201905892/icons` `^1.0.0`, which is not on the npm registry, so it is resolved through a pnpm override. Overrides go in **`pnpm-workspace.yaml` under `overrides:`** (pnpm 10 workspace settings; the file is already copied by the `Dockerfile` before `pnpm install`, so the Render build sees it). Not in root `package.json` `pnpm.overrides`.
- `@up201905892/tokens` is bundled into `ui`'s `dist/styles.css`; it is not installed.

**Acceptance criteria:**
- [ ] `apps/web/package.json` lists `"@up201905892/ui"` with the ui tarball URL above as its version specifier (no semver range, no registry version); `pnpm-workspace.yaml` has `overrides: { "@up201905892/icons": "<icons tarball URL>" }`; no `.npmrc` registry or auth token is added for `@up201905892`.
- [ ] `pnpm-lock.yaml` records both `@up201905892/ui` and `@up201905892/icons` resolved from their tarball URLs with an `integrity` hash, and the override appears in the lockfile's `overrides` section.
- [ ] `pnpm install --frozen-lockfile` succeeds from a clean clone with no registry token or npm login (as in CI), and `docker build .` from the root `Dockerfile` (the Render build) succeeds with the same lockfile; the development entry records both commands and their result.
- [ ] `@up201905892/ui/styles.css` is imported exactly once, in the web entry (`apps/web/src/main.tsx` or equivalent), and the library's theme (tokens bundled in that stylesheet) is applied; no separate tokens package is installed. `react`/`react-dom` versions in `apps/web` satisfy the peer range `^18 || ^19` with no peer-dependency warnings for them.
- [ ] Upgrade procedure documented in `docs/` or the README (e.g. a short "Design system package" section in `README.md`): a new version means changing **both** URLs (ui in `apps/web/package.json`, icons in the `pnpm-workspace.yaml` override) and running `pnpm install`; and if the packages later reach npm, switching back is only replacing both URLs with a semver range (and removing the override).
- [ ] Every local component in `apps/web/src/components/` that has a library equivalent is removed and its usages migrated; no duplicate implementations remain.
- [ ] Every local component in `apps/web/src/components/` that has a library equivalent is removed and its usages migrated; no duplicate implementations remain.
- [ ] Components missing from the library are not fully reimplemented; each one is listed in "Decisions for João" in the daily log as a request to the Design System project.
- [ ] All existing unit, E2E and axe tests pass (only selectors may change); web bundle size before/after recorded in the development entry.
- [ ] Accessibility re-audit of the library components (open item O4 of `docs/accessibility-audit.md`): `e2e/accessibility.spec.ts` (axe sweep of every route and the keyboard-only path) passes, the target-size check of KB-047 passes if KB-047 is Done, and the audit file gets a dated "Re-audit after `@up201905892/ui`" section listing each replaced component with its result; O4 is marked closed with this task's ID. Any A/AA failure caused by a library component is reported as a request to the Design System project in "Decisions for João", not patched locally.
- [ ] Common criteria: G1, G9 (the tarball URL plus lockfile integrity is the pin for `@up201905892/ui` and `@up201905892/icons`; the `@radix-ui/*` dependencies come from npm through the lockfile), U3, U4, U9, U10.

**Required tests:**
- Unit: existing suites pass.
- API: n/a.
- E2E: full suite plus axe on every main page.
- Accessibility: keyboard regression of dialogs, menus, selects and keyboard drag and drop.
- Install: `pnpm install --frozen-lockfile` from a clean clone without any npm token, and `docker build .` (results in the development entry).

**Out of scope:** new features, changes to the library itself, publishing the packages to npm, editing `CLAUDE.md` (it still says "once it is published on npm"; updating that wording is João's call, see the note in D12).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-26 · planner · spec revised from João's answer on the KB-030 follow-ups (approvals.md, 2026-11-26: "O4 after KB-027"): added the accessibility re-audit criterion (O4) and the dependency KB-030 (the audit file and sweep spec come from it; no cycle) · stays Proposed (still waits for `@up201905892/ui` on npm)
- 2026-12-15 · planner · Proposed → Planned · approved by João (approvals.md, 2026-12-14); the external dependency is not lifted by the approval: the developer must confirm `@up201905892/ui` is published on npm (and KB-030 is Done) before starting, otherwise the task is skipped as blocked
- 2026-12-25 · planner · Planned → Proposed · revised: GitHub Release tarballs instead of npm (João, 2026-12-25); awaits approval
- 2026-12-29 · planner · Proposed → Planned · approved by João (approvals.md, 2026-12-25): revision approved, install `@up201905892/ui` and `@up201905892/icons` from the DesignSystem GitHub Release v1.0.0 tarballs (D12); dependencies KB-004 and KB-030 are Done and the external dependency (the release) is met, so the task is ready for development

### KB-028 · Performance with 500+ cards

- **MVP phase:** Quality and delivery
- **Priority:** Medium
- **Depends on:** KB-018
- **Estimate:** M

**Goal:** Keep the board fast and fully keyboard-operable with 500+ cards.

**Acceptance criteria:**
- [ ] `pnpm db:seed:large` (refuses to run when `NODE_ENV=production`) creates a project with 600 cards over 5 columns, with fields filled.
- [ ] Column card lists virtualized with TanStack Virtual: with 600 cards at most 150 tile elements are in the DOM.
- [ ] Keyboard navigation and keyboard/pointer drag still work for cards outside the viewport (target scrolled into view, auto-scroll while dragging); announced positions use the full count ("position 300 of 320").
- [ ] `GET /api/projects/:pid/board` uses at most 5 database queries regardless of card count (no N+1); timings for 600 cards recorded in `docs/performance.md`.
- [ ] Applying one board event re-renders only the affected tiles (memoized tiles).
- [ ] Common criteria: G1, G9, U3, U5.

**Required tests:**
- Unit: virtualized column renders a bounded number of tiles; a render counter shows unrelated tiles do not re-render on an event.
- API: query count ≤ 5 on the seeded 600-card board (Prisma query event counter).
- E2E: seeded board loads; keyboard move of the 300th card to another column persists after reload.
- Accessibility: Tab/arrow navigation through a virtualized column reaches the last card.

**Out of scope:** server-side pagination of the board, web workers, load testing of the WebSocket server.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13); D9 = A keeps two Tab stops per tile (link and move handle) for the virtualized keyboard navigation
- 2026-11-19 · developer · Planned → In development · started
- 2026-11-19 · developer · In development → Ready for test · commit 7981063
- 2026-11-19 · tester · Ready for test → In test · entry check passed
- 2026-11-19 · tester · In test → Passed · report 1, all checks green
- 2026-11-19 · finisher · Passed → Done · CHANGELOG updated, recorded in 04-done.md

### KB-029 · End-to-end collaboration suite (two browsers)

- **MVP phase:** Quality and delivery
- **Priority:** Medium
- **Depends on:** KB-009, KB-021, KB-023, KB-034, KB-038, KB-039
- **Estimate:** M

**Goal:** One reliable journey test that proves the product works for a real group, run in CI on every push.

**Acceptance criteria:**
- [ ] Playwright spec(s) in `e2e/journeys/` with two users: A signs up, creates a workspace and project, creates an invite; B signs up through the link; both open the board; A moves a card while B edits its fields; both edit the same description; B goes offline, makes changes and reconnects; A starts and closes a sprint; A demotes B to viewer (confirming the KB-038 dialog) and B can no longer edit (read-only UI and API 403), and the cards that were assigned to B show no assignee in both browsers (D10).
- [ ] No fixed sleeps (only auto-waiting assertions); the suite runs in under 5 minutes in CI.
- [ ] `pnpm test:e2e -- --repeat-each=10` on the journey passes with zero failures (flakiness check, result recorded in the development entry).
- [ ] Common criteria: G1, R4, R5, R6.

**Required tests:**
- Unit: n/a.
- API: n/a.
- E2E: the journey above (two browsers).
- Accessibility: the journey's card move is done with the keyboard.

**Out of scope:** Firefox/WebKit, load testing.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-10 · planner · dependencies KB-034 and KB-039 added: the journey asserts convergence (R4, R6) and must pass 10 repeats, so the two known causes of client divergence in the live board (respaced siblings keep their `version`, and a late event re-adds a deleted card or column) are fixed first. No cycle: neither task depends on KB-029 · stays Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-11-13 · planner · Planned (no status change) · D10 answered with option A (approvals.md, 2026-11-13): the demotion step now also asserts that B's cards are unassigned, so KB-038 is added as a dependency (no cycle: KB-038 does not depend on KB-029); estimate stays M
- 2026-11-25 · developer · Planned → In development · started
- 2026-11-26 · developer · In development → Ready for test · commit da6fb1f
- 2026-11-26 · tester · Ready for test → In test · testing started
- 2026-11-26 · tester · In test → Failed · report 1: journey flaky, 1 of 10 failed with --repeat-each=10 --retries=0 (later runs green)
- 2026-11-26 · developer · Failed → In development · fixing the flakiness from report 1
- 2026-11-26 · developer · In development → Ready for test · commit 27a1fb0
- 2026-11-26 · tester · Ready for test → In test · testing started (report 2)
- 2026-11-26 · tester · In test → Passed · report 2: all checks green, 50/50 and 10/10 journey repeats with --retries=0
- 2026-11-26 · finisher · Passed → Done · CHANGELOG updated, recorded in 04-done.md

### KB-030 · Accessibility audit and fixes

- **MVP phase:** Quality and delivery
- **Priority:** Medium
- **Depends on:** KB-020, KB-021, KB-024, KB-025
- **Estimate:** M

**Goal:** Verify the whole app against WCAG 2.2 AA and fix what blocks it, beyond the per-task automated checks.

**Acceptance criteria:**
- [ ] `docs/accessibility-audit.md`: WCAG 2.2 AA checklist per screen (log-in, sign-up, workspaces, members, invite, board, card dialog, backlog, reports), keyboard-only walkthrough with results, text contrast ≥ 4.5:1. *(Revised 2026-11-26, Change KB-030: the NVDA + Chrome screen-reader spot check is no longer part of this task; it is KB-044, done by João.)*
- [ ] The NVDA spot-check script for open item O1 stays in the audit file, and the open-items table points each item to where it is handled: O1 → KB-044 (João), O2 → KB-047, O3 → KB-048, O4 → KB-027. The audit's summary does not claim a screen-reader result.
- [ ] The audit covers the D9 card pattern explicitly: Enter on a tile opens the card, Space on the tile or Space/Enter on the move handle picks it up, and "Move to…" in the card dialog is the single-pointer alternative to dragging (WCAG 2.2 SC 2.5.7); the result is written in the board section of the audit.
- [ ] An axe sweep spec visits every route with zero serious/critical violations.
- [ ] Every A/AA failure found is fixed in this task; anything else is listed in the audit with severity and added to "Decisions for João" in the daily log for planning.
- [ ] Common criteria: G1, U3–U5, U9, U10.

**Required tests:**
- Unit: n/a.
- API: n/a.
- E2E: axe sweep of all routes; keyboard-only critical path (create card → move → open → edit → close dialog) with no mouse.
- Accessibility: as above.

**Out of scope:** AAA criteria, fixes inside `@up201905892/ui` (reported to the Design System project), the NVDA + Chrome spot check (KB-044), the target-size measurement (KB-047), the "skip to column" navigation (KB-048).

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-13 · planner · spec revised for D9 = A (approvals.md, 2026-11-13): added a criterion to audit the chosen keyboard pattern for cards; estimate stays M
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-11-23 · developer · Planned → In development · started
- 2026-11-23 · developer · In development → Ready for test · commit 69d4d5c
- 2026-11-23 · tester · Ready for test → In test · testing started
- 2026-11-23 · tester · In test → Failed · report 1: NVDA + Chrome spot check criterion not met; all automated checks green
- 2026-11-26 · planner · Failed → Proposed · spec revised by João's Change (approvals.md, 2026-11-26): the NVDA + Chrome spot check is removed from the criteria and planned as KB-044 (done by João, script O1 in `docs/accessibility-audit.md`); added a criterion to point the audit's open items to KB-044, KB-047, KB-048 and KB-027 (from the Answer "KB-030 follow-ups" of the same day). Retest on the automated criteria only. A Change puts an approved task back to Proposed; João must approve it again (`Approve | KB-030`) before the developer resumes it. Estimate stays M (remaining work is a small documentation change)
- 2026-12-15 · planner · Proposed → Planned · approved by João (approvals.md, 2026-12-14); the developer resumes it on the revised specification and the tester retests it on the automated criteria only
- 2026-12-15 · developer · Planned → In development · resumed on the revised specification
- 2026-12-15 · developer · In development → Ready for test · commit b8cdf63
- 2026-12-15 · tester · Ready for test → In test · retest on the automated criteria started
- 2026-12-15 · tester · In test → Passed · report 2: all checks green, every automated criterion verified, zero failures
- 2026-12-15 · finisher · Passed → Done · CHANGELOG updated, recorded in 04-done.md

### KB-031 · Deploy preparation for Render

*(Renamed on 2026-11-26 from "Deploy preparation for Railway", Change KB-031: Railway is not an option, D4 revised to Render.)*

- **MVP phase:** Quality and delivery
- **Priority:** Medium
- **Depends on:** KB-017, KB-037
- **Estimate:** M
- **ADR required:** deployment topology (D4) — update `docs/adr/0005-deployment-topology.md`

**Goal:** Prepare everything João needs to run the app on Render's free plan (D4, revised 2026-11-26): container, Render Blueprint, start-up migrations, configuration and documentation, matching the services João already created by hand (`kanban` and `kanban-db`), without any agent deploying or editing `.github/`. The Docker image build with its size and the `pg_dump`/`pg_restore` drill are done by João in KB-045, not here.

**Acceptance criteria:**
- [ ] Multi-stage `Dockerfile` at the root: pnpm via corepack (version from `packageManager`), Node 22, production dependencies only, non-root user; the api serves the built web app (static files + SPA fallback) on the same origin as `/api` and `/ws`; listens on the `PORT` that Render injects; `.dockerignore` present. *(Image build and size: moved to KB-045.)*
- [ ] **Migrations at container start, `node` keeps the signal.** The image's start command is a Node entry (for example `node dist/start.js`, exec form, no shell wrapper) that first runs `prisma migrate deploy` as a child process and, only if it exits 0, starts the server in the same Node process. A failing migration makes the process exit non-zero without listening (Render then keeps the previous deploy). A SIGTERM received while the migration runs stops the child and exits non-zero; a SIGTERM after the server listens runs the KB-017 graceful shutdown and exits 0. Running it against an up-to-date database applies nothing and starts normally, so João's manual `pnpm db:migrate` and the start-up step can coexist.
- [ ] A process-level test covers real signal delivery through the start entry (extends the existing child-process test, which KB-017 and KB-019 only covered at handler level): it starts the built start entry as a child process against the test database, has a `ws` client edit a card description, sends a real `SIGTERM` before the batch window ends, and asserts exit code 0, the client closed with `1012`, and the edit present in `YDocumentUpdate` and in `Card.description`. Further process-level cases: a pending migration is applied before `/health/ready` answers `200`; an unreachable database makes the start entry exit non-zero without listening.
- [ ] **`render.yaml` (Blueprint) replaces `railway.json`**, which is deleted. It declares the web service `kanban` (runtime Docker, the root `Dockerfile`, plan free, branch `develop`, health check path `/health/ready`, no more than one instance, auto-deploy only after CI checks pass — Blueprint field `autoDeployTrigger: checksPass`, checked against Render's current Blueprint reference and noted in the development entry if it differs) and the database `kanban-db` (PostgreSQL 17, plan free). `DATABASE_URL` comes from `kanban-db` (`fromDatabase`, internal connection string); `SESSION_SECRET` is generated by Render (`generateValue`); `WEB_ORIGIN` and `TRUST_PROXY` are listed (with `sync: false` where João must fill the value); no secret values in the file. The names match exactly what João created (Answer KB-031, 2026-11-26), so applying the Blueprint adopts the existing services instead of creating duplicates; `docs/deployment.md` says how to link the Blueprint to the existing services.
- [ ] No GitHub Actions deploy workflow: deploys use Render's auto-deploy after CI. `docs/deploy/railway-deploy.yml` stays deleted, and no request to copy a workflow is left open (the earlier request in the daily log is withdrawn in the development entry).
- [ ] Production hardening (kept from the first version, retargeted to Render): `trustProxy` for Render's proxy, `Secure` cookies, `WEB_ORIGIN` set to the public Render URL (`https://<service>.onrender.com`, the value Render also exposes as `RENDER_EXTERNAL_URL`) or a custom domain, security headers (`@fastify/helmet`, CSP compatible with the app and its WebSocket), request body limit.
- [ ] `trustProxy` comes from a validated config variable (`TRUST_PROXY` as a hop count, default off so local and test runs ignore `X-Forwarded-*`), in `.env.example` and `docs/deployment.md` per G6; when it is on, `request.ip` (the KB-005 rate-limit key) is the client address from `X-Forwarded-For`, not the proxy's. `docs/deployment.md` gives the recommended value for Render with the reason, and says how João confirms it in KB-045 (the client address in the request logs is his public IP).
- [ ] The argon2 dummy hash used for unknown-email logins (KB-005) is computed once at start-up, before the server starts listening (kept from the first version).
- [ ] `docs/deployment.md` rewritten for Render: variables table (name, required, example, where it comes from — `DATABASE_URL` from `kanban-db`); Blueprint and manual setup steps for `kanban` and `kanban-db` (branch `develop`, health check, one instance, auto-deploy after CI checks pass); migrations (automatic at start since this task; by hand with `pnpm db:migrate` and the external database URL until then and for emergencies); **free-plan limits**: the service sleeps after a period without traffic, the first request then waits for a cold start, the shutdown before sleeping goes through the graceful shutdown and clients reconnect through KB-021; the free database expires after a fixed period unless upgraded (state Render's current period and what to do before it: upgrade, or `pg_dump` and restore into a new database) and has no managed backups, so the `pg_dump`/`pg_restore` runbook is the only backup; password reset with the operator CLI run from João's machine against the external database URL (the free plan has no shell into the service); rollback steps (redeploy a previous deploy in Render; migrations are forward-only). The "Verify the image locally" and backup-drill sections stay as instructions for KB-045.
- [ ] ADR 0005 updated, not rewritten: Decision says Render free plan with the service names above; Railway moves to "Alternatives considered" with the reason (not an option); Consequences list the free-plan limits, start-up migrations instead of a pre-deploy command, and auto-deploy after CI instead of a workflow; it references D4 (revised 2026-11-26).
- [ ] No Railway leftovers: outside `docs/workflow/`, `CHANGELOG.md` and the "Alternatives considered" section of ADR 0005, `grep -ri railway` over the repository (excluding `node_modules`) finds nothing.
- [ ] Verification without Docker (kept from the first version, re-run): the production layout (`pnpm --filter @kanban/api deploy --prod --legacy`, then the start entry with `WEB_DIST_DIR`, `NODE_ENV=production` and the test database) serves the app, and `BASE_URL=<that url> pnpm test:e2e --grep @smoke` passes. The steps are recorded in the development entry so the tester can repeat them.
- [ ] Common criteria: G1, G6, G7, G9 (`yaml` may be added as a dev dependency for the Blueprint test).

**Required tests:**
- Unit: config rejects a production environment without `Secure`-compatible settings (e.g. `WEB_ORIGIN` not https); `TRUST_PROXY` accepts a non-negative integer, defaults to off and rejects invalid values; the dummy hash is ready right after `buildApp()` resolves, before any login request; `render.yaml` parses and has the service `kanban` (Docker, free, branch `develop`, health check `/health/ready`, at most one instance, auto-deploy after checks pass) and the database `kanban-db` (PostgreSQL 17), with `DATABASE_URL` taken from `kanban-db` and no literal secret values.
- API: static web files and SPA fallback served by the api; `/api/*` unknown routes still return A1 404 (not the SPA); security headers present; with `TRUST_PROXY` on, logins with two different `X-Forwarded-For` addresses use separate rate-limit buckets; with it off, a changing `X-Forwarded-For` header does not get around the limit (still `429`). Process-level: the start-entry cases in the criteria above.
- E2E: `@smoke` tag on the sign-up → create workspace flow, runnable against `BASE_URL`.
- Accessibility: n/a.

**Out of scope:** running any deploy, editing `.github/`, building the Docker image, recording its size and running the backup drill (KB-045, João), custom domain and DNS, paid Render plans, multiple instances, monitoring/alerting service.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-10-24 · planner · priority High → Medium · João's decision (2026-10-24): release preparation at the end of the plan, blocks only the Medium KB-032
- 2026-10-29 · planner · spec revised from the KB-005 developer, tester and finisher notes: `trustProxy` made configurable (`TRUST_PROXY`) and testable (rate-limit key behind the proxy); argon2 dummy hash warmed at start-up · stays Proposed
- 2026-11-09 · planner · dependency KB-037 added: every redeploy goes through the graceful shutdown, and a database hiccup during its final flush must not lose the last edits of open descriptions before the app is deployed · stays Proposed
- 2026-11-10 · planner · spec revised from the KB-017 and KB-019 test observations (real SIGTERM delivery tested only at handler level): added a child-process SIGTERM test against the built api · stays Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-11-23 · developer · Planned → In development · started
- 2026-11-23 · developer · In development → Ready for test · commit 7894e44
- 2026-11-23 · tester · Ready for test → In test · testing started
- 2026-11-23 · tester · In test → Failed · report 1: image size not recorded and image never built; pg_dump/pg_restore runbook untested
- 2026-11-26 · planner · Failed → Proposed · spec revised by two Change lines from João (approvals.md, 2026-11-26): (1) the Docker image build with its size and the `pg_dump`/`pg_restore` drill move to KB-045, done by João; (2) deploy to Render instead of Railway on the free plan: `render.yaml` replaces `railway.json`, `prisma migrate deploy` runs at container start with `node` still receiving SIGTERM, Render auto-deploy after CI replaces the proposed GitHub workflow, free-plan sleeping and database expiry documented, ADR 0005 and `docs/deployment.md` updated; task renamed to "Deploy preparation for Render"; D4 revised. Retest on the remaining criteria. A Change puts an approved task back to Proposed; João must approve it again (`Approve | KB-031`) before the developer resumes it. Estimate stays M (about half a day of rework on top)
- 2026-11-26 · planner · Proposed (no status change) · João's Answer KB-031 (approvals.md, 2026-11-26) applied: he deployed by hand on Render free, web service `kanban` (Docker, branch `develop`, health check `/health/ready`) and PostgreSQL 17 `kanban-db`, migrations run from his machine with `pnpm db:migrate`; `render.yaml` must use these names (now in the criteria). The same line still has unfilled template fields ("Image build on Render: <ok / failed: ...>", "App works: <yes / problems: ...>", "Backup drill: <done / not done>"); they are not treated as results and are asked back to João in the daily log
- 2026-12-15 · planner · Proposed → Planned · approved by João (approvals.md, 2026-12-14); the developer resumes it on the revised (Render) specification
- 2026-12-15 · planner · Planned (no status change) · João's Answer KB-031 (approvals.md, 2026-12-14): ignore the placeholders in the 2026-11-26 line; the image build, the app check and the backup drill are reported in KB-045, not here. The question asked back in the daily log is closed; KB-031's criteria are unchanged (they already leave these checks to KB-045)
- 2026-12-15 · developer · Planned → In development · resumed on the revised (Render) specification
- 2026-12-15 · developer · In development → Ready for test · commit e5e7b40
- 2026-12-15 · tester · Ready for test → In test · testing started
- 2026-12-15 · tester · In test → Passed · report 2: all checks green, criteria verified; `Bash(railway *)` in João's `.claude/settings.json` accepted as a known exception and flagged
- 2026-12-16 · planner · Passed (no status change) · João's Answer KB-031 (approvals.md, 2026-12-16) recorded: image build on Render ok; app works (sign-up and workspaces); migrations applied by a Docker Command override on `kanban` (`sh -c "node node_modules/prisma/build/index.js migrate deploy && exec node dist/server.js"`) because the image he deployed did not run them and `prisma migrate deploy` from his machine failed with `P1001`; backup drill not done (KB-045). The current `Dockerfile` (`CMD ["node", "dist/start.js"]`) and `apps/api/src/start.ts` do run `prisma migrate deploy` before listening, so the report most likely comes from a deploy of a commit before e5e7b40 (KB-031's revision); asked back to João: which commit was deployed. No change to KB-031's criteria or status. If a deploy of e5e7b40 or later with the override removed still does not apply migrations, that is a defect and the planner proposes a fix task. The override bypasses the start entry and contradicts `docs/deployment.md` ("leave the start command empty"); recommendation to João: remove it once a commit with e5e7b40 is live and check the deploy log for the start entry's migration output
- 2026-12-29 · finisher · Passed → Ready for test · production code under apps/web/src changed after the tested commit e5e7b40 (KB-046 e2a5d4b, KB-047 133108c, KB-048 e43d268, KB-049 eefdf14; none in KB-031 files), so the entry check requires a new test; the `Bash(railway *)` exception is already gone from `.claude/settings.json`
- 2026-12-29 · tester · Ready for test → In test · testing started (report 3)
- 2026-12-29 · tester · In test → Passed · report 3: all checks green (69 E2E), no KB-031 file changed since e5e7b40, Railway leftovers criterion now fully met
- 2026-12-29 · finisher · Passed → Done · definition of done met: CHANGELOG entry updated from Railway to Render, `.env.example` and `docs/deployment.md` current, ADR 0005 updated, no new endpoints, no TODO, no secret; closing record in 04-done.md

### KB-032 · README with demo

- **MVP phase:** Quality and delivery
- **Priority:** Medium
- **Depends on:** KB-028, KB-031
- **Estimate:** M

**Goal:** A README that lets a recruiter understand the product and the process in two minutes and a developer run it in ten.

**Acceptance criteria:**
- [ ] `pnpm db:seed:demo` (refuses `NODE_ENV=production`) creates a demo workspace with two users, a project, a closed sprint and an active sprint with history, so burndown and velocity show real data.
- [ ] README: what it is, feature list, a GIF of two browsers collaborating, screenshots (board, card, backlog, reports), architecture diagram (web / api / WebSocket / PostgreSQL, Yjs authority split), local setup with the `CLAUDE.md` commands, test strategy, links to the ADRs, `docs/deployment.md` and the workflow records in `docs/workflow/`, and a "Live demo" line for João to fill after deploying.
- [ ] Every command in the README is verified on a clean clone.
- [ ] Common criteria: G1.

**Required tests:**
- Unit: n/a.
- API: demo seed runs twice without errors (idempotent) and refuses production.
- E2E: n/a.
- Accessibility: images have alt text; the GIF has a text description.

**Out of scope:** marketing site, video, documentation site.

**History:**
- 2026-10-21 · planner · created as Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13)
- 2026-12-29 · developer · Planned → In development · started
- 2026-12-29 · developer · In development → Ready for test · commit 2f3d8e5
- 2026-12-29 · tester · Ready for test → In test · started
- 2026-12-29 · tester · In test → Failed · report 1: two-browser GIF missing, README commands not verified on a clean clone, misleading alt text on board.png

### KB-033 · Close real-time sockets on logout, session expiry and resource deletion

- **MVP phase:** Real time
- **Priority:** Medium
- **Depends on:** KB-016
- **Estimate:** M
- **ADR required:** amend `docs/adr/0004-real-time-architecture.md` section 7

**Goal:** Close the access gaps listed in ADR 0004 section 7: an open WebSocket keeps receiving documents and presence after its session ends or after the workspace, project or card it is attached to is deleted. Access over WebSocket must end when access over REST ends.

**Acceptance criteria:**
- [ ] `POST /api/auth/logout` publishes a session-ended event on the in-process bus after the session row is deleted; every socket opened with that session closes with `4401` within 1 s. Sockets of the same user opened with other sessions stay open.
- [ ] Sessions that end without an in-process event (expiry, or deletion by the operator CLI `admin:reset-password`, which runs in another process) are caught by a revalidation on each heartbeat tick (KB-016, 30 s, configurable for tests): one database query per tick for all open sockets' session ids (no query per socket); a missing or expired session closes its sockets with `4401`.
- [ ] Deleting a workspace (`DELETE /api/workspaces/:id`), a project (`DELETE /api/projects/:pid`) or a card (`DELETE /api/cards/:id`, soft delete) publishes a resource-deleted event after the transaction commits. Within 1 s the server closes, with `4403`, every socket in the affected rooms: all board and card rooms of the workspace; the project's board room and its cards' rooms; the card's description room. Those rooms are then unloaded through the persistence hook, as with any room whose last client leaves. Sockets in other rooms are untouched (for a deleted card, the board room stays open).
- [ ] A refused or rolled-back deletion (e.g. wrong confirmation name → `400`, or an injected failure) publishes nothing and closes nothing.
- [ ] Race closed: if a membership is removed between the room authorization and joining the room, the socket ends up closed with `4403`. Accepted approaches: subscribe to the bus before authorizing, or re-check the membership right after joining. The approach used is recorded in the ADR.
- [ ] The bus event types (session ended, resource deleted) are typed in `apps/api/src/lib/`, next to the membership events. They are server-internal, so they need no shared schema.
- [ ] ADR 0004 section 7 is amended (not rewritten): it lists what is now covered, the 30 s worst case for expiry and CLI resets, and the single-instance assumption of the bus (section 10).
- [ ] Common criteria: G1, G4, G7, G8, R2.

**Required tests:**
- Unit: room selection for a deleted resource (workspace → all its board and card rooms; project → its board and card rooms; card → its description room only); session-revalidation batching (one query for N sockets).
- API (integration with a real `ws` client, as in KB-016): logout closes that session's sockets with `4401` in under 1 s while a second session of the same user stays open; a session whose `expiresAt` is moved into the past closes at the next heartbeat tick; a session deleted directly in the database (simulating the CLI) closes at the next tick; workspace deletion closes board and card sockets of that workspace with `4403` and leaves a socket in another workspace open; project deletion closes its board and card rooms; card deletion closes its description room and leaves the board room open; a delete with the wrong confirmation name closes nothing; a membership removed during authorization (test seam that delays the join) leaves the socket closed with `4403`.
- E2E: n/a (client handling of `4401`/`4403` comes with KB-019, KB-020 and KB-021).
- Accessibility: n/a.

**Out of scope:** client UI for closed sockets (KB-021 handles `4401`; KB-019/KB-020 show "no access"), purging the Yjs documents of deleted cards (KB-017 out of scope), multi-instance fan-out of bus events (ADR 0004 section 10), "log out of all devices".

**History:**
- 2026-11-06 · planner · created as Proposed · follow-up from KB-016 (ADR 0004 section 7, developer and tester notes)
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13; "quality debt first")
- 2026-11-18 · developer · Planned → In development · entry check passed (KB-016 Done, fewer than 2 tasks in development)
- 2026-11-18 · developer · In development → Ready for test · commit e639421
- 2026-11-18 · tester · Ready for test → In test · entry check passed
- 2026-11-18 · tester · In test → Passed · report 1, all checks and criteria verified
- 2026-11-18 · finisher · Passed → Done · definition of done met; CHANGELOG and docs/api.md updated, ADR 0004 amended by the task; Real time phase not complete (KB-037, KB-039, KB-040 open), no milestone

### KB-034 · Bump card versions when positions are respaced

- **MVP phase:** Board
- **Priority:** High
- **Depends on:** KB-012, KB-015
- **Estimate:** S

**Goal:** Every change to a card's position increments its `version`, as ADR 0001 section 4 requires. Without this, the version-based event filter of KB-018 would drop the new positions of respaced siblings, and their order would differ between clients.

**Acceptance criteria:**
- [ ] When a card create rebalances its column (`apps/api/src/modules/cards/service.ts`, `createCard` → `placeWithRebalance`), every sibling whose position is rewritten gets `version` incremented in the same transaction (the move path already does this).
- [ ] When a column delete with `moveCardsTo` respaces the destination (`apps/api/src/modules/boards/service.ts`, the respace branch of the cards-move helper), every rewritten existing card also gets `version` incremented.
- [ ] No other card position write in `apps/api/src` skips the `version` increment. The developer greps for writes to `position` on `card` and lists them in the development entry.
- [ ] The response of the triggering request is unchanged (no new fields); clients see the new versions through `GET /api/projects/:pid/board`.
- [ ] The sibling `card_moved` events that KB-018 already publishes for respaced cards carry the bumped `version`, so `useBoardEvents` applies them instead of dropping them as stale. After a respacing create or column delete, a second client on the board has the same order as `GET /api/projects/:pid/board` without refetching.
- [ ] The KB-018 ordering-risk note in ADR 0004 (and `docs/api.md`, if it mentions it) is updated to say the gap is closed.
- [ ] Common criteria: G1, G4, G8, A7, R6.

**Required tests:**
- Unit: n/a (no new pure logic).
- API: creating a card into a column whose keys force a rebalance (as in the 320-insert move test) leaves every sibling with `version` + 1 and the same relative order; a column delete with `moveCardsTo` whose destination needs respacing bumps the existing cards' `version`; a create with no rebalance leaves siblings' `version` unchanged; a board-room `ws` client receives the sibling `card_moved` events with the new versions (extend `realtime/board-events.test.ts`).
- Web: in `board-live.test.tsx`, a cached board receives a respacing burst of sibling `card_moved` events with bumped versions → every tile takes its new position, and the rendered order equals the server order.
- E2E: n/a.
- Accessibility: n/a.

**Out of scope:** column `version` (columns are not versioned), publishing events (KB-018).

**History:**
- 2026-11-06 · planner · created as Proposed · follow-up from the KB-015 developer note (create-card rebalance does not bump sibling `version`); a code read found the same gap in the column-delete respace. Priority High because KB-018 (High) relies on it; recommended as a KB-018 dependency (see the KB-018 history)
- 2026-11-10 · planner · spec revised after KB-018 (Done, without this dependency): the KB-018 developer, tester and finisher confirm that clients drop the sibling `card_moved` events, so order can differ between clients until a refetch. Added the event and client criteria and tests, and R6. Priority stays High: it fixes a convergence defect in a Done High task and is now a dependency of KB-029 · stays Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13; "quality debt first")
- 2026-11-13 · developer · Planned → In development · started
- 2026-11-13 · developer · In development → Ready for test · commit cb54a72
- 2026-11-13 · tester · Ready for test → In test · testing started
- 2026-11-13 · tester · In test → Passed · report 1, all checks and criteria verified, no failures
- 2026-11-13 · finisher · Passed → Done · report 1 (commit cb54a72) Passed; CHANGELOG updated, documentation complete

### KB-035 · Stabilise the flaky members and move-cards E2E tests

- **MVP phase:** Quality and delivery
- **Priority:** Medium
- **Depends on:** KB-009, KB-015
- **Estimate:** S

**Goal:** Remove two known E2E flakes before more two-browser tests are added. A flake that passes on retry hides real regressions and makes every tester's G1 check less reliable.

**Acceptance criteria:**
- [ ] `e2e/members.spec.ts` ("the last owner cannot step down…", currently line 108): the `getByText(/at least one owner/)` assertion is scoped so it matches only the form or row error, and not the assertive live region that shows the same text. Use a role or `aria-describedby`-based locator, or a locator inside the members region. If the test wants to check the announcement, it asserts it separately through `getByTestId('live-assertive')`.
- [ ] `e2e/move-cards.spec.ts` ("Space on the card itself picks it up and ArrowDown reorders in the column", currently line 105): the root cause is found and written in the development entry. Planner hypothesis to check first: the test reloads right after the optimistic reorder, before `POST /api/cards/:id/move` has answered, so the reload can show the old order. A second candidate is the next-tick attachment of the dnd-kit key listeners after pick-up. The fix waits on an observable signal (the move response, e.g. `page.waitForResponse`, or a state that only appears after the server confirms), never a fixed sleep.
- [ ] `e2e/members.spec.ts` (the revoked-invite-link test, line 98 at commit acab99f; flaky in the KB-018 test run and passed on retry): the root cause is found and written in the development entry, and fixed the same way (an observable signal, never a fixed sleep). Candidate to check first: the revoke request is still in flight when the second context opens the link.
- [ ] Every other spec in `e2e/` is checked for the same two patterns: a reload or navigation right after an optimistic assertion without waiting for the server, and an unscoped `getByText` that can also match a live region. Each place found is fixed and listed in the development entry. This includes the reload in the keyboard-move test of `move-cards.spec.ts`.
- [ ] If the root cause is an application bug and not a test bug, it is fixed in the application with a unit test that reproduces it.
- [ ] `pnpm test:e2e -- e2e/members.spec.ts e2e/move-cards.spec.ts --repeat-each=20 --retries=0` passes with zero failures; the command and its result are recorded in the development entry. The full `pnpm test:e2e` also passes.
- [ ] Common criteria: G1.

**Required tests:**
- Unit: only if an application bug is found (see above).
- API: n/a.
- E2E: the two specs above (three tests), repeated 20 times with retries disabled.
- Accessibility: the scoped locators keep asserting the same user-visible error and announcement text.

**Out of scope:** the full journey suite and its flakiness check (KB-029), Playwright configuration changes beyond what the fix needs, Firefox/WebKit.

**History:**
- 2026-11-06 · planner · created as Proposed · follow-up from the KB-012 and KB-015 development notes, the KB-012 and KB-016 test reports and the daily log of 2026-11-05
- 2026-11-10 · planner · spec revised: added the revoked-invite flake (`members.spec.ts:98`) from the KB-018 test report 1; estimate stays S · stays Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13; "quality debt first")
- 2026-11-19 · developer · Planned → In development · started
- 2026-11-19 · developer · In development → Ready for test · commit a42520e
- 2026-11-19 · tester · Ready for test → In test · testing started
- 2026-11-19 · tester · In test → Passed · report 1, all checks and criteria verified, repeat runs 160/160 and 80/80
- 2026-11-19 · finisher · Passed → Done · CHANGELOG updated, recorded in 04-done.md

### KB-036 · Card actions menu on the board tile (D9)

- **MVP phase:** Board
- **Priority:** Low
- **Depends on:** KB-015; D9 answered with option B (approve this task only then; under option A it is rejected)
- **Estimate:** S

**Goal:** Let keyboard and pointer users move a card from the board without opening its dialog or dragging, through a per-card actions menu. This is option B of D9.

**Acceptance criteria:**
- [ ] Each tile has a menu button with the accessible name "Actions for card KB-n" (icon-only, U4), placed after the move handle in Tab order. Its menu has "Open" and "Move to…". Viewers do not see "Move to…" (U7).
- [ ] "Move to…" opens a small dialog with the same column select and Top/Bottom choice as the card dialog. It reuses the KB-015 form component and `useMoveCard` (optimistic, with rollback, same announcements); no second implementation.
- [ ] Enter on the tile link still opens the card dialog, and Space/handle pick-up is unchanged (D9).
- [ ] The menu follows the KB-011 column-menu pattern: opens with Enter, Space or ArrowDown; arrows move between items; Escape closes it and returns focus to the button. After a move, focus goes to the moved card's tile.
- [ ] Common criteria: G1, U1, U3–U7, U9, U10.

**Required tests:**
- Unit: the menu hides "Move to…" for viewers; the dialog submits the same request body as the card-dialog form.
- API: n/a (uses `POST /api/cards/:id/move`).
- E2E: keyboard only: Tab to "Actions for card MV-2", Enter, choose "Move to…", select Done and Top, confirm → the tile is in Done after reload, and focus is on it; axe on the board with the menu open.
- Accessibility: the key sequence above; the move is announced as in KB-015; Escape returns focus to the menu button.

**Out of scope:** other menu actions (delete, assign), multi-select, changes to drag and drop.

**History:**
- 2026-11-06 · planner · created as Proposed · from the KB-015 developer and tester notes; depends on João's answer to D9 (recommendation: option A, which rejects this task)
- 2026-11-13 · planner · Proposed → Rejected · rejected by João (approvals.md, 2026-11-13): "Not needed with D9 = A"; specification kept for the record

### KB-037 · Keep unsaved collaborative edits when the final flush fails

- **MVP phase:** Real time
- **Priority:** Medium
- **Depends on:** KB-017
- **Estimate:** M
- **ADR required:** amend `docs/adr/0004-real-time-architecture.md` section 9

**Goal:** A database failure while a room is unloaded or the server shuts down must not lose collaborative edits silently. Today, in `apps/api/src/modules/realtime/persistence.ts`, `store()` re-throws when the final `appendUpdate` fails. `RoomManager.leave()` (`rooms.ts`) swallows the error and drops the room, and the doc's `destroy` handler clears the retry timer. The batch of the last window (up to 500 ms of edits, or more if earlier retries were failing) is lost once no client holds it. This breaks R7.

**Acceptance criteria:**
- [ ] When the last client leaves and appending the pending updates fails, the room is **not** dropped. The `Y.Doc` and its pending batch stay in memory, and the write is retried with backoff (start at 1 s, double each time, cap at 30 s). After a successful write, compaction runs and the room is dropped as before.
- [ ] A client that joins a room whose store is being retried gets the in-memory document (with the unsaved edits), not a fresh load from PostgreSQL. The room then behaves as a live room: the pending batch is written by the normal batching path, and the room is unloaded again when the last client leaves.
- [ ] The KB-019 description projection (`apps/api/src/modules/realtime/description.ts`, which wraps this persistence) follows the same rule. If writing `Card.description` fails on unload or shutdown, the room is retained and the projection is retried with the same backoff, even when the Yjs append succeeded. Otherwise REST reads would keep the old text until someone edits the description again. A card deleted meanwhile ends the retry (nothing to project).
- [ ] A failure in compaction alone, after the append succeeded, does not keep the room: the updates are already in `y_document_updates`. It is logged, and the next load merges the rows as usual.
- [ ] Each failed attempt logs an error with the document name and attempt number (never the content). A room retained for more than 5 minutes logs one warning, `collaborative document retained after failed stores`, with the document name.
- [ ] Graceful shutdown (KB-017): flushing and storing are retried within a shutdown deadline (default 10 s; set through a `PersistenceOptions`/shutdown option in tests, not an environment variable). If every document is stored in time, the process exits with code 0 as before. If not, the process logs an error naming each document whose edits could not be saved and exits with code 1. The documented SIGTERM behaviour changes only in this failure case.
- [ ] No retry loop keeps the process alive: timers stay `unref()`ed, and the retained rooms are listed by a test-visible accessor (e.g. `RoomManager.retainedRooms()`), so tests can assert on them without reaching into private state.
- [ ] ADR 0004 section 9 is amended (not rewritten): failure semantics of unload and shutdown, the backoff, the memory implication of retained rooms, and the exit code 1 on an unsaved shutdown.
- [ ] Common criteria: G1, G4, G7, G8, R7.

**Required tests:**
- Unit (fake `DocumentStore` and fake timers): the final append fails twice and then succeeds → the room and doc are not destroyed in between, the third attempt writes the merged batch, compaction runs, then the room is dropped; the backoff follows 1 s, 2 s, 4 s … capped at 30 s; a compaction failure after a successful append drops the room; the 5-minute retention warning is logged once; a projection that fails once on unload is retried and then `Card.description` equals the `Y.Text`; a projection retry for a card deleted meanwhile stops and drops the room.
- API (integration with real `ws` clients and a store wrapper that fails on demand over the real PostgreSQL store): a client edits a description and disconnects while appends fail → a second client joins during the retries and sees the edit; then the store recovers → after the room is unloaded and the app is rebuilt on the same database, a new client gets the edit. Shutdown with a store that never recovers → the shutdown function resolves to exit code 1 within the deadline and logs the document name; with a store that recovers inside the deadline → exit code 0 and the edit is in the database.
- E2E: n/a.
- Accessibility: n/a.

**Out of scope:** persisting pending edits anywhere other than PostgreSQL (local disk spool), client-side handling (KB-021), a health signal for retained rooms (`/health/ready` already reports the database), purging documents of deleted cards.

**History:**
- 2026-11-09 · planner · created as Proposed · follow-up from the KB-017 test report 1 observation, confirmed by reading `persistence.ts` (`store()`, the doc `destroy` handler) and `rooms.ts` (`leave()`, `drop()`); added as a KB-031 dependency so it is fixed before the first deploy
- 2026-11-10 · planner · spec revised after KB-019 (Done): its done record repeats the lost-last-window risk, and KB-019 added a second write on unload and shutdown (the projection into `Card.description`). Both writes are now covered by the retain-and-retry rule; estimate stays M · stays Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13; "quality debt first")
- 2026-11-20 · developer · Planned → In development · entry check passed, dependencies Done
- 2026-11-20 · developer · In development → Ready for test · commit 2e6fe52
- 2026-11-20 · tester · Ready for test → In test · entry check passed, commit 2e6fe52 in history
- 2026-11-20 · tester · In test → Passed · report 1, all checks green, every criterion verified
- 2026-11-20 · finisher · Passed → Done · definition of done met; CHANGELOG updated, ADR 0004 section 9 amended by the task; Real time phase not complete (KB-039, KB-040, KB-043 open), no milestone

### KB-038 · Unassign a member's cards when they are demoted to viewer (D10)

- **MVP phase:** Authentication and workspaces
- **Priority:** Medium
- **Depends on:** KB-009, KB-013 (D10 answered with option A on 2026-11-13)
- **Estimate:** S

**Goal:** Keep the invariant "a card's assignee is always an owner or member of the card's workspace". A role change to viewer unassigns that person's cards, as removal and leaving already do (KB-013).

**Acceptance criteria:**
- [ ] `PATCH /api/workspaces/:wid/members/:userId` with `{ role: "viewer" }` for a current owner or member unassigns every non-deleted card of that workspace assigned to them. This happens in the same transaction as the role change, with the boards locked in the same order as the removal path. Each card gets `version` + 1 and an `assignee_changed { from: userId, to: null }` event, with the owner who made the change as actor (G5).
- [ ] The removal/leave path and this path use one shared unassign helper in the members service (no second implementation). The KB-018 board events (`card_updated` per unassigned card, published after the commit) are emitted for both paths in the same way, and a refused or rolled-back demotion publishes nothing (R6).
- [ ] Other role changes (member → owner, owner → member, viewer → member or owner) and a no-op change (viewer → viewer) unassign nothing and write no card events.
- [ ] A refused change (`409 LAST_OWNER`, `403 FORBIDDEN`, `404 NOT_FOUND`) leaves every assignment and `version` untouched. Cards in other workspaces are never touched.
- [ ] UI (Members page): choosing "Viewer" for an owner or member asks for confirmation: "<name> will become a viewer and their cards in this workspace will be unassigned." Cancel restores the previous value in the select and returns focus to it. After the change, the board and card queries of that workspace are invalidated, and the result is announced politely.
- [ ] `docs/api.md` documents the side effect on the members endpoint, and `CHANGELOG.md` has an entry.
- [ ] Common criteria: G1, G4, G5, G8, A1, A4, A5, A7, U1, U3–U7, U9, R6.

**Required tests:**
- Unit: n/a, unless the developer extracts pure logic.
- API: demoting a member with two assigned cards (one deleted) → `200`, only the live card is unassigned with `version` + 1 and one event with the owner as actor; demoting an owner (with another owner left) unassigns the same way; promoting a viewer and member → owner unassign nothing; viewer → viewer writes nothing; last-owner demotion `409` keeps the assignment; a member (not owner) trying the change → `403` and nothing changes; cards assigned to the same person in another workspace keep their assignee; an injected failure after the role update leaves both the role and the assignments unchanged; a board-room `ws` client receives one `card_updated` per unassigned card after a demotion, and nothing after a `409` or a rollback.
- E2E: an owner demotes a member who has an assigned card → confirmation → the board tile no longer shows the assignee after navigating to the board; cancelling the confirmation keeps the role; axe on the Members page with the confirmation open.
- Accessibility: the confirmation is reachable and operable with the keyboard alone; Escape cancels and returns focus to the role select; the result is announced.

**Out of scope:** repairing assignments already held by viewers in existing local databases (nothing is deployed yet; local databases can be reset), option B of D10 (keep the assignment and show "(viewer)"), notifications to the demoted person.

**History:**
- 2026-11-09 · planner · created as Proposed · follow-up from the KB-013 developer, tester and finisher notes; approve only together with `Answer | D10 | A` (recommended)
- 2026-11-10 · planner · spec revised after KB-018 (Done): board events now exist, so the demotion path must publish them like the removal path (criterion, test and R6 added); estimate stays S · stays Proposed
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13) together with `Answer | D10 | A`; the dependency line now records the answer; KB-029 now depends on this task
- 2026-11-20 · developer · Planned → In development · started
- 2026-11-20 · developer · In development → Ready for test · commit 00e7f7e
- 2026-11-20 · tester · Ready for test → In test · testing started
- 2026-11-20 · tester · In test → Passed · report 1, all checks and criteria verified, zero failures
- 2026-11-20 · finisher · Passed → Done · definition of done met; CHANGELOG and docs/api.md updated by the task; Authentication and workspaces phase not complete (KB-042 open), no milestone

### KB-039 · Card and column tombstones in the live board cache

- **MVP phase:** Real time
- **Priority:** Medium
- **Depends on:** KB-018
- **Estimate:** S

**Goal:** A card or column deleted on the server never comes back on a client because of a late event or a refetch that started before the deletion ("delete wins", ADR 0001). Today the cache reducers in `apps/web/src/features/board/board-events.ts` do not remember deletions. A `card_updated` or `card_moved` that arrives after `card_deleted` re-adds the card until the next refetch. Column events have `version: null` and are always applied, so the same happens to columns. The same happens when a board refetch that started before the deletion resolves after it. This was found in the KB-018 development note, test report 1 and done record, and becomes more likely once KB-021 adds reconnects and offline replay.

**Acceptance criteria:**
- [ ] `useBoardEvents` keeps a tombstone set per board page for card ids and column ids. An id is added when a `card_deleted` or `column_deleted` event arrives, and when this tab's own `DELETE` succeeds (204). The set is bounded (the 1,000 most recent ids; deleted cards and columns cannot be restored in v1.0).
- [ ] Events for a tombstoned id (`card_created`, `card_updated`, `card_moved`, `column_created`, `column_updated`) are ignored, and the reducer returns the same object (no re-render). The KB-018 version filter and own-echo suppression are unchanged.
- [ ] Board data written to the cache by a refetch is filtered: tombstoned cards and columns are removed before they reach the cache, so a refetch that started before the deletion cannot bring them back. The open card query for a tombstoned card keeps the KB-018 "This card was deleted by <name>" state instead of loading the card again.
- [ ] A `404` from a card read or mutation for a card that is in the board cache adds the card to the tombstones and removes its tile. The existing U6 rollback message is announced; no second message is added.
- [ ] The reducers stay pure: the tombstone set is passed in, not module state, so they stay unit-testable.
- [ ] Common criteria: G1, G8, U5, U6, R6.

**Required tests:**
- Unit: `card_deleted` then `card_updated`, `card_moved` or `card_created` with the same id → the card is absent and the same object is returned; the same for `column_deleted` then `column_updated`; board data containing a tombstoned card or column is filtered; the bound drops the oldest id; ids not in the set are unaffected.
- Web (integration, fake WebSocket as in `board-live.test.tsx`): a `card_deleted` event, then a delayed board refetch response that still contains the card → the tile does not reappear; a late `card_updated` after the delete → no tile; a move that gets `404` → the tile is removed and the failure is announced once.
- API: n/a (client-only change).
- E2E: n/a. The race cannot be reproduced deterministically in a browser; the integration tests cover it.
- Accessibility: no announcement for ignored events; focus behaviour of the KB-018 deleted-card dialog unchanged.

**Out of scope:** server-side tombstones or event sequence numbers with replay, restoring deleted cards, column versioning, the offline replay queue (KB-021).

**History:**
- 2026-11-10 · planner · created as Proposed · follow-up from the KB-018 development note ("no tombstone"), test report 1 observations and done record lessons; columns included because their events are never filtered by version
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13; "quality debt first")
- 2026-11-24 · developer · Planned → In development · started
- 2026-11-24 · developer · In development → Ready for test · commit 8655423
- 2026-11-24 · tester · Ready for test → In test · testing started
- 2026-11-24 · tester · In test → Passed · report 1: all checks green, every criterion verified
- 2026-11-24 · finisher · Passed → Done · definition of done met; CHANGELOG updated, no API, env or ADR change needed; Real time phase not complete (KB-040, KB-043 open), no milestone

### KB-040 · Enforce the description length limit in the shared document

- **MVP phase:** Real time
- **Priority:** Medium
- **Depends on:** KB-019
- **Estimate:** M
- **ADR required:** amend `docs/adr/0004-real-time-architecture.md` section 12

**Goal:** Make the 20,000-character limit hold in the live document, not only in the stored copy. Today the textarea stops input at 20,000, but two concurrent merges can go past it. Any client with a member session that bypasses the textarea can also grow the `Y.Text` without bound (each message is only limited to 1 MB, KB-016). The projection then cuts the copy in `Card.description`, so what people see and what REST returns differ silently. This breaks R4 ("converge … in the database") and leaves the document size unbounded. Found in the KB-019 development note, test report 1 and done record.

**Acceptance criteria:**
- [ ] After the server applies a member's update in a `card:<id>:description` room, it checks the length of the description `Y.Text`. If it is above 20,000, the server deletes the excess from the end in one transaction with a server origin. That transaction is broadcast to every client in the room and persisted like any other update (KB-017), so all clients, the stored document and `Card.description` end up identical.
- [ ] The trim is deterministic and idempotent: nothing happens at ≤ 20,000 characters, and the trim does not run again on its own update. It does not run for viewer updates, which are already discarded (R3). It writes no activity event of its own; KB-019 coalescing is unchanged.
- [ ] The projection cut from KB-019 stays as a backstop. If it ever has to cut, it logs a warning with the document name and length (never the content), because that means the trim did not run.
- [ ] Editor: from 19,000 characters a visible counter "N characters left" appears, linked to the editor with `aria-describedby` (not a live region). At the limit the text "Description limit reached (20,000 characters)" is visible. When a server trim removes text that this client inserted, it is announced once, politely: "The description reached the 20,000 character limit; the end was removed."
- [ ] Shared constant: the limit is read from one constant in `packages/shared`, used by the server trim, the projection backstop, the textarea `maxLength` and the counter.
- [ ] ADR 0004 section 12 is amended (not rewritten). It explains why the server trims the end: this converges, while dropping an update would leave the sender diverged. It records the trade-off that the trimmed text may belong to someone else, and the backstop.
- [ ] Common criteria: G1, G7, G8, R1, R3, R4, R7, U4, U5.

**Required tests:**
- Unit: pure trim planner (`excessToTrim(length, limit)`: below, at and above the limit); counter text thresholds (18,999, 19,000, 20,000).
- API (integration, real `ws` clients): starting from an empty description, two clients each insert 15,000 characters concurrently → after sync both documents and `Card.description` have exactly 20,000 identical characters, and there is no backstop warning. A raw client sends one update inserting 50,000 characters → every client sees 20,000, and after the room unloads and the app is rebuilt on the same database a new client gets 20,000. A text of exactly 20,000 → no trim. A viewer's oversized update → discarded, no trim.
- Web: the counter appears at 19,000 and is linked with `aria-describedby`; a remote trim of locally inserted text is announced once; a remote trim that touches only other people's text is not announced.
- E2E: n/a (covered by the integration tests; the textarea already stops input at the limit).
- Accessibility: counter and limit message are visible text; one polite announcement per trim that affects the user; nothing announced while typing below the limit.

**Out of scope:** limits on other shared types inside the document, per-user quotas, rejecting updates on the server, the 5 MB document warning (KB-017, unchanged).

**History:**
- 2026-11-10 · planner · created as Proposed · follow-up from the KB-019 development note, test report 1 observations and done record lessons (concurrent merges can exceed 20,000 characters; the projection cuts the copy silently)
- 2026-11-13 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-13; "quality debt first")
- 2026-11-24 · developer · Planned → In development · started
- 2026-11-24 · developer · In development → Ready for test · commit 5647afd
- 2026-11-24 · tester · Ready for test → In test · started
- 2026-11-24 · tester · In test → Passed · test report 1, all criteria verified, zero failures
- 2026-11-24 · finisher · Passed → Done · definition of done met; CHANGELOG updated, ADR 0004 section 12 amended by the task, no API or env change needed; Real time phase not complete (KB-043 open), no milestone

### KB-041 · Forward arguments through `pnpm test:e2e`

- **MVP phase:** Quality and delivery
- **Priority:** Medium
- **Depends on:** KB-003
- **Estimate:** S

**Goal:** Make `pnpm test:e2e` accept Playwright arguments (file filters, `--repeat-each`, `--retries`, `--grep`), so the commands written in task specs work as written. Today `pnpm test:e2e -- e2e/members.spec.ts --repeat-each=20` runs the whole suite once and ignores the arguments (KB-035 development entry, test report 1 and done record); developers had to use `npx playwright test` instead. KB-029 asks for `pnpm test:e2e -- --repeat-each=10`, so it relies on this.

**Acceptance criteria:**
- [ ] The root cause is found and written in the development entry (for example, the literal `--` that pnpm 10 passes to the script, or how the root script is defined).
- [ ] Both forms forward every argument to Playwright: `pnpm test:e2e <args>` and `pnpm test:e2e -- <args>`. Example checks, each recorded in the development entry with the number of tests Playwright reports: `pnpm test:e2e -- e2e/members.spec.ts --list` and `pnpm test:e2e e2e/members.spec.ts --list` list only the tests of that file; `pnpm test:e2e -- e2e/members.spec.ts --repeat-each=2 --retries=0` runs that file's tests twice each and no other file.
- [ ] `pnpm test:e2e` with no arguments behaves exactly as before (whole suite, same `playwright.config.ts`, same web servers), because CI (`.github/workflows/ci.yml`, not changed by this task) runs it that way.
- [ ] The fix stays in the root `package.json` scripts (and, only if needed, a small script under `scripts/` with no new runtime dependency, G9). `playwright.config.ts` is not changed unless the root cause is there.
- [ ] Any place in the repository docs (README, `docs/`) that shows the `npx playwright test` workaround or the `pnpm test:e2e -- <args>` form is updated to the working form.
- [ ] Common criteria: G1, G9.

**Required tests:**
- Unit: n/a (script change); if a helper script is added, it has a unit test for the argument handling (with and without a leading `--`, no arguments).
- API: n/a.
- E2E: the commands in the criteria above, run and recorded by the developer and repeated by the tester; the full `pnpm test:e2e` passes.
- Accessibility: n/a.

**Out of scope:** changes to the CI workflow, other browsers, changes to individual specs.

**History:**
- 2026-11-20 · planner · created as Proposed · item (1) of the 2026-11-19 follow-ups (KB-035 development entry, test report 1 and done record)
- 2026-11-20 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-20, Answer "2026-11-19 follow-ups": "Plan (1) pnpm test:e2e forwards arguments")
- 2026-11-25 · developer · Planned → In development · started
- 2026-11-25 · developer · In development → Ready for test · commit see git log (feat(api): KB-041)
- 2026-11-25 · tester · Ready for test → In test · testing started
- 2026-11-25 · tester · In test → Passed · report 1, all criteria verified, full e2e 61 passed
- 2026-11-25 · finisher · Passed → Done · definition of done met; CHANGELOG updated, no API, env or ADR change needed; Quality and delivery phase not complete, no milestone

### KB-042 · Direct unit tests for `validateSessionToken`

- **MVP phase:** Authentication and workspaces
- **Priority:** Low
- **Depends on:** KB-005, KB-028
- **Estimate:** S

**Goal:** Cover `validateSessionToken` (`apps/api/src/modules/auth/session.ts`) with direct tests. Every authenticated request and every WebSocket upgrade goes through it, and KB-028 changed it to one joined query (`relationLoadStrategy: 'join'`), but today only route tests cover it indirectly. Direct tests pin its contract (expiry, deletion of expired rows, sliding renewal, returned fields, query budget) so later changes cannot break it silently.

**Acceptance criteria:**
- [ ] A test file next to the module (e.g. `apps/api/src/modules/auth/session.test.ts`) calls `validateSessionToken` directly, with `now` injected, against the test PostgreSQL used by the API tests (the joined query cannot be verified with a fake client). The database is reset between tests (A7 setup).
- [ ] Cases covered: unknown token → `null` and no write; valid session not due for renewal → the user and session, `renewed: false`, `expiresAt` and `lastUsedAt` unchanged in the database; valid session due for renewal (at and just past the `shouldRenew` threshold) → `renewed: true`, new `expiresAt` equal to `sessionExpiry(now)`, `lastUsedAt = now` in the database; session just before and exactly at `expiresAt` (boundary as defined by `isExpired`) → the expected result; expired session → `null` and the row is deleted, other sessions of the same user are untouched; the returned `user` has exactly `id`, `email`, `name`, `createdAt` (no password hash or other columns).
- [ ] Query budget: with Prisma query events (as in `boards/board-performance.test.ts`), a valid session not due for renewal runs exactly one SQL statement; a renewal runs two (lookup + update).
- [ ] `getSessionFromCookieHeader` has direct cases too: no header, header without the session cookie, and a valid cookie among other cookies.
- [ ] No production code changes, unless a test finds a bug; then it is fixed with that test as the reproduction and listed in the development entry.
- [ ] Common criteria: G1, G8.

**Required tests:**
- Unit: the cases above (this task is the tests).
- API: n/a (existing route tests stay as they are).
- E2E: n/a.
- Accessibility: n/a.

**Out of scope:** changes to the session lifetime or renewal rules, tests for `createSession`/`deleteSession` beyond what the cases above need, the WebSocket session revalidation (KB-033, already tested).

**History:**
- 2026-11-20 · planner · created as Proposed · item (3) of the 2026-11-19 follow-ups (KB-028 tester note: `validateSessionToken` has no direct unit test)
- 2026-11-20 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-20, Answer "2026-11-19 follow-ups": "Plan … (3) unit test for validateSessionToken")
- 2026-11-30 · developer · Planned → In development · started
- 2026-11-30 · developer · In development → Ready for test · commit c4c2132
- 2026-11-30 · tester · Ready for test → In test · testing started
- 2026-11-30 · tester · In test → Passed · report 1 in 03-testing.md, all criteria verified, zero failures
- 2026-11-30 · finisher · Passed → Done · definition of done met; CHANGELOG updated, no API, env or ADR changes needed

### KB-043 · Re-check that the room's resource still exists after a WebSocket join

- **MVP phase:** Real time
- **Priority:** Medium
- **Depends on:** KB-033
- **Estimate:** S
- **ADR required:** amend `docs/adr/0004-real-time-architecture.md` section 7

**Goal:** Close the last gap listed in ADR 0004 section 7 ("Still limited"): a project deleted (or a card soft-deleted) between the room authorization and the join is not re-checked, so the socket can stay in a room of a resource that no longer exists until the client leaves. KB-033 already re-checks the membership after the join (`apps/api/src/modules/realtime/routes.ts`); this task extends that re-check to the room's resource.

**Acceptance criteria:**
- [ ] After the connection is registered in the room, the server re-checks both the membership and that the room's resource still resolves: for `board:<id>`, the board and its project exist; for `card:<id>:description`, the card exists, is not soft-deleted, and its board and project exist. Recommended approach: call the shared policy `authorize(prisma, user, resource, 'workspace:read')` again (its resolvers already return 404 for a missing project or a soft-deleted card), replacing the membership-only query; any 404/403 closes the socket with `4403` (R2, missing and forbidden indistinguishable) and the refreshed role is taken from the result as today.
- [ ] A socket closed by this re-check leaves the room through the normal path, so a room left with no clients is unloaded through the persistence hook as in KB-033; no pending message of that socket is processed and no document data is sent to it after the close.
- [ ] Joins where nothing changed behave as before (no extra close, same role refresh). The re-check adds at most one policy call per join; no query is added per message.
- [ ] Workspace deletion during the window is covered by the same check (it removes the memberships); the KB-033 membership-removed race keeps passing.
- [ ] ADR 0004 section 7 is amended (not rewritten): the "Still limited" bullet says the project and card cases are now re-checked after the join, and names the approach.
- [ ] Common criteria: G1, G7, G8, R2.

**Required tests:**
- Unit: n/a, unless the developer extracts pure logic.
- API (integration with real `ws` clients and the existing `beforeJoin` test seam, as in the KB-033 race test): a project deleted during the widened window → a board socket and a card socket of that project end closed with `4403`, and the board room is not left loaded; a card soft-deleted during the window → its description socket ends closed with `4403` while a board socket of the same project stays open; a workspace deleted during the window → closed with `4403`; nothing changed during the window → the socket stays open and syncs; the existing KB-033 membership-removed race test still passes.
- E2E: n/a (client handling of `4403` exists since KB-019/KB-020/KB-021).
- Accessibility: n/a.

**Out of scope:** multi-instance fan-out of bus events (ADR 0004 section 10), purging documents of deleted cards, client-side changes.

**History:**
- 2026-11-20 · planner · created as Proposed · follow-up from KB-033 (ADR 0004 section 7 "Still limited"; daily log 2026-11-18)
- 2026-11-20 · planner · Proposed → Planned · approved by João (approvals.md, 2026-11-20, Answer "ADR 0004 §7": "Plan a follow-up: re-check the project still exists on room join")
- 2026-11-26 · developer · Planned → In development · started
- 2026-11-26 · developer · In development → Ready for test · commit f7ca027
- 2026-11-26 · tester · Ready for test → In test · testing started
- 2026-11-26 · tester · In test → Passed · report 1, all checks and criteria verified
- 2026-11-26 · finisher · Passed → Done · definition of done met; CHANGELOG updated, ADR 0004 section 7 amended by the task, no API or env change needed; Real time phase complete, milestone recorded

### KB-044 · Screen-reader spot check with NVDA + Chrome (done by João)

- **MVP phase:** Quality and delivery
- **Priority:** Medium
- **Depends on:** KB-030
- **Estimate:** S (João's time, about 15 minutes plus recording)
- **Performed by:** João (manual). Agents cannot run a screen reader, so the developer never starts this task on its own.

**Goal:** Close open item O1 of `docs/accessibility-audit.md`: confirm with a real screen reader that keyboard drag and drop and the live announcements work as the automated tests say, before the v1.0 release sign-off. Split out of KB-030 by João's Change of 2026-11-26.

**How it moves through the workflow:** after approval it is `Planned`. João runs the script and reports the result with a line `Answer | KB-044 | <result per step, NVDA and Chrome versions, date>` in `approvals.md` (or edits the O1 section of the audit file himself). Only then does the developer take it: records the result in the audit file if João did not, writes the development entry quoting João's line, and moves it to `Ready for test`; the tester checks the record against the criteria below.

**Acceptance criteria:**
- [ ] Every step of the "NVDA spot-check script (for O1)" in `docs/accessibility-audit.md` has a recorded result (ok, or what NVDA actually said), with the NVDA and Chrome versions and the date, in the O1 section of the audit file.
- [ ] O1 in the open-items table is marked closed with this task's ID, or, if any step failed, stays open with the failure described.
- [ ] Every A/AA failure found is not fixed here: it is listed in "Decisions for João" in the daily log as a candidate task for the planner.
- [ ] The result comes from João (his `approvals.md` line or his own commit to the audit file); agents do not invent or infer results.

**Required tests:**
- Unit: n/a.
- API: n/a.
- E2E: n/a (manual check).
- Accessibility: the NVDA + Chrome script itself.

**Out of scope:** other screen readers (JAWS, VoiceOver), fixing what the check finds (separate tasks), the target-size check (KB-047).

**History:**
- 2026-11-26 · planner · created as Proposed · from João's Change KB-030 (approvals.md, 2026-11-26): the NVDA + Chrome spot check leaves KB-030 and becomes a follow-up done by João (script O1 in `docs/accessibility-audit.md`)
- 2026-12-15 · planner · Proposed → Planned · approved by João (approvals.md, 2026-12-14); manual task: the developer only takes it after KB-030 is Done and João has reported the result (`Answer | KB-044 | …` or his own commit to the audit file)

### KB-045 · Verify the production image and run the backup drill (done by João)

- **MVP phase:** Quality and delivery
- **Priority:** Medium
- **Depends on:** KB-031
- **Estimate:** S (João's time, about one hour)
- **Performed by:** João (manual). Agents have no permission for `docker build`, `pg_dump` or `pg_restore` in this environment, so the developer never starts this task on its own.

**Goal:** Do the two checks that KB-031 could not do in the agents' environment (moved out of it by João's Change of 2026-11-26): build and run the production image and record its size, and prove that the backup runbook works. On the Render free plan the `pg_dump`/`pg_restore` runbook is the only backup of `kanban-db`, so it must be tested before real data goes in.

**How it moves through the workflow:** after approval it is `Planned`. João follows `docs/deployment.md` ("Verify the image locally" and "Backups") and reports with a line `Answer | KB-045 | <image size, smoke result, drill result and date>` in `approvals.md` (or edits `docs/deployment.md` himself). Only then does the developer take it: copies the results into `docs/deployment.md` if João did not, writes the development entry quoting João's line, and moves it to `Ready for test`; the tester checks the record.

**Acceptance criteria:**
- [ ] Image: `docker build -t kanban .` succeeds from a clean clone of the commit that closed KB-031; the image size is recorded in `docs/deployment.md` (replacing the "not recorded yet" line) with the date and commit. A successful build on Render of the same commit counts for the build, but the size still comes from a local `docker images`.
- [ ] Container smoke: the image started against the compose database (migrations applied by the start entry from KB-031) serves the app at `http://localhost:8080`, `BASE_URL=http://localhost:8080 pnpm test:e2e --grep @smoke` passes, and `docker stop` ends with exit code 0 and a `shutting down` log line.
- [ ] Backup drill: a `pg_dump --format=custom` of `kanban-db` (external URL, client tools version 17) is restored with `pg_restore` into an empty throwaway database; the `_prisma_migrations` row count and the row counts of `User`, `Card` and `YDocumentUpdate` match the source. Date, sizes and counts are written in the "Backups" section of `docs/deployment.md`, replacing the "not run" note.
- [ ] Render check: in the `kanban` service logs, the client address of a request João makes is his public IP, not a Render internal address (confirms the `TRUST_PROXY` value documented by KB-031); the result is recorded next to the variable in `docs/deployment.md`.
- [ ] Anything that fails is not fixed here: it is listed in "Decisions for João" in the daily log as a candidate task.

**Required tests:**
- Unit: n/a.
- API: n/a.
- E2E: the `@smoke` run against the container (above).
- Accessibility: n/a.

**Out of scope:** scheduled or automated backups, restoring into production, paid Render plans, performance of the deployed service.

**History:**
- 2026-11-26 · planner · created as Proposed · from João's two Change lines on KB-031 (approvals.md, 2026-11-26): the Docker image build (size check) and the `pg_dump`/`pg_restore` drill become a follow-up done by João. His Answer KB-031 of the same day leaves the "Image build on Render" and "Backup drill" fields unfilled, so nothing of this task is recorded as done yet
- 2026-12-15 · planner · Proposed → Planned · approved by João (approvals.md, 2026-12-14); João's Answer KB-031 of the same day confirms the image build, the app check and the backup drill are reported here (the 2026-11-26 placeholders are ignored). Manual task: the developer only takes it after KB-031 is Done and João has reported the results (`Answer | KB-045 | …` or his own commit to `docs/deployment.md`)
- 2026-12-16 · planner · Planned (no status change) · partial results from João's Answer KB-031 (approvals.md, 2026-12-16), recorded here because they belong to this task: **image build on Render: ok** (counts for the build part of the image criterion; the size from a local `docker images` and the commit are still missing); **app works: yes** (sign-up and workspaces on the deployed service; this is not the container smoke criterion, which needs `@smoke` against a local container and a clean `docker stop`); **migrations** were applied by a Docker Command override on `kanban` (`sh -c "node node_modules/prisma/build/index.js migrate deploy && exec node dist/server.js"`), so the "migrations applied by the start entry" part is not shown yet; `prisma migrate deploy` from João's machine failed with `P1001`; **backup drill: not done**; Render `TRUST_PROXY` check: not reported. The task stays Planned and is not complete: the developer still waits for KB-031 to be Done and for João's `Answer | KB-045 | …` with the remaining results. Risk noted for João: the drill's `pg_dump` uses the same external URL that returned `P1001`, so external access to `kanban-db` (Render's inbound IP rules for the database, and `sslmode=require` in the URL) must work first. When the developer takes the task, the development entry also quotes this line, so the override and the `P1001` reach `docs/deployment.md` with the other results

### KB-046 · Say that the card no longer exists after a 404 on a move

- **MVP phase:** Board
- **Priority:** Medium
- **Depends on:** KB-039
- **Estimate:** S

**Goal:** When a card move fails because the card no longer exists (404, the card was deleted by someone else), the board removes the tile (KB-039) but the assertive announcement still ends with "It is back in To do.", which is false and misleading for screen-reader users. Make the message match what happened. Planned from João's answer to the 2026-11-24 follow-up (KB-039 development entry, test report observation 1 and done record).

**Acceptance criteria:**
- [ ] When a move fails with `404 NOT_FOUND` and the card is tombstoned, the assertive message is `Could not move Card <KEY-n> '<title>': it no longer exists.` (or equivalent wording that names the card and says it no longer exists) and does not contain "It is back in". Focus moves to a sensible place (the column's next tile, or the column heading when it is empty), never to `body`.
- [ ] Every path that announces a failed move uses this rule: pointer drop, keyboard drop, "Move to…" in the card dialog (the dialog closes and the same message is announced), and a move queued offline and replayed after reconnect (KB-021) when the replay returns 404.
- [ ] Failures other than 404 keep the existing rollback message ("Could not move … : <API message>. It is back in <column>.") and the U6 rollback.
- [ ] The message is said once (no duplicate from a board event or the refetch that follows).
- [ ] Common criteria: G1, U5, U6.

**Required tests:**
- Unit: `cards-flow.test.tsx` (or the board test that covers rollbacks) updated: a 404 on a keyboard move announces the new message once and removes the tile; a `500` keeps the old message and the card returns to its column; the dialog "Move to…" path on 404.
- API: n/a (no server change).
- E2E: two browser contexts on the same board. B goes offline (`context.setOffline(true)`, so the delete event cannot cancel the drag first), A deletes a card, B moves that card with the keyboard and comes back online; the replayed move gets 404; B's assertive region has the "no longer exists" message and no "It is back in", the tile is gone and focus is on a tile or column heading. If the offline replay path cannot be made deterministic, the developer may instead answer B's move request with a Playwright route returning the real A1 404 body, and records why in the development entry.
- Accessibility: the E2E above, done with the keyboard.

**Out of scope:** changing other failure messages, restoring deleted cards.

**History:**
- 2026-11-26 · planner · created as Proposed · from João's Answer "2026-11-24 follow-up" (approvals.md, 2026-11-26): "Plan the fix: after a 404 on a card move, do not announce 'It is back in To do.'"
- 2026-12-15 · planner · Proposed → Planned · approved by João (approvals.md, 2026-12-14)
- 2026-12-16 · developer · Planned → In development · started
- 2026-12-16 · developer · In development → Ready for test · commit e2a5d4b
- 2026-12-16 · tester · Ready for test → In test · testing started
- 2026-12-16 · tester · In test → Failed · report 1: new E2E `move-deleted-card.spec.ts` fails in the full suite (and its retry), passes alone; replay announcement not reliable
- 2026-12-16 · developer · Failed → In development · fixing report 1
- 2026-12-16 · developer · In development → Ready for test · commit 85a5b71 · the E2E sent keys without waiting for dnd-kit announcements, so no move was sent; spec fixed, full E2E green
- 2026-12-16 · tester · Ready for test → In test · testing started (iteration 2)
- 2026-12-16 · tester · In test → Passed · report 2: all checks green (E2E 65 passed, spec 5 of 5), every criterion verified
- 2026-12-16 · finisher · Passed → Done · CHANGELOG updated; no new endpoints, messages or variables; no ADR required

### KB-047 · Automated target-size check (WCAG 2.2 SC 2.5.8)

- **MVP phase:** Quality and delivery
- **Priority:** Low
- **Depends on:** KB-030
- **Estimate:** S

**Goal:** Close open item O2 of `docs/accessibility-audit.md`: target sizes were only reviewed in the stylesheet, never measured in a browser. Add a Playwright check that measures the interactive targets, fix any that fail, and keep the check as a regression test (it is re-run after KB-027).

**Acceptance criteria:**
- [ ] A Playwright spec (for example `e2e/target-size.spec.ts`) measures, with `boundingBox()`, every visible interactive element (links, buttons, inputs, selects, and elements with a `role` of button, link, menuitem, tab or option) on the log-in page, the workspace list, the members page, the board (tile link, move handle, column menu, add-card and add-column controls), the open card dialog, the backlog and the reports page, at the default viewport and at 360 px width.
- [ ] Each target is at least 24 by 24 CSS px, or meets the SC 2.5.8 spacing exception (a 24 px circle centred on it does not overlap another target or its circle), or is an inline link in a sentence (exception). Exceptions are listed in the spec with the reason, never as a blanket skip.
- [ ] Every target that fails is fixed in this task with CSS only (U8, no new components); fixes are listed in the development entry.
- [ ] The audit file's O2 row and the board table row "Target size (SC 2.5.8)" are updated with the measured result and this task's ID; O2 is marked closed.
- [ ] Common criteria: G1, U8, U9, U10.

**Required tests:**
- Unit: the spacing-exception helper (if extracted as a pure function) with overlapping, touching and separate targets.
- API: n/a.
- E2E: the spec above, part of `pnpm test:e2e`; existing specs still pass.
- Accessibility: this task is the check.

**Out of scope:** AAA target size (SC 2.5.5, 44 px), touch-device testing, the NVDA check (KB-044).

**History:**
- 2026-11-26 · planner · created as Proposed · from João's Answer "KB-030 follow-ups" (approvals.md, 2026-11-26): "Plan O2 (24 px target size)"
- 2026-12-15 · planner · Proposed → Planned · approved by João (approvals.md, 2026-12-14)
- 2026-12-16 · developer · Planned → In development · started
- 2026-12-16 · developer · In development → Ready for test · commit 133108c
- 2026-12-16 · tester · Ready for test → In test · testing started
- 2026-12-16 · tester · In test → Passed · Report 1 in 03-testing.md, all criteria verified
- 2026-12-16 · finisher · Passed → Done · CHANGELOG updated; no endpoints, messages, variables or ADR needed

### KB-048 · Jump between columns with the keyboard

- **MVP phase:** Board
- **Priority:** Low
- **Depends on:** KB-028
- **Estimate:** M

**Goal:** Close open item O3 of `docs/accessibility-audit.md`: each tile has two Tab stops (D9), so on a large board a keyboard-only user must Tab through every card of a column to reach the next one. Give keyboard users a direct way to reach any column.

**Acceptance criteria:**
- [ ] A "Jump to column" navigation at the start of the board (a `nav` with an accessible name, visible at least when it has focus, reached right after the board heading): one link per column with its name and card count ("Done, 12 cards"). Activating a link moves focus to that column's first card tile, or to the column heading when the column is empty, scrolling it into view in the horizontal board container.
- [ ] On a focused card tile (not while a card is picked up), ArrowLeft and ArrowRight move focus to the tile at the same index in the previous or next column (the last tile when that column is shorter; the column heading when it is empty), scrolling it into view, including in virtualized columns (KB-028). At the first or last column nothing happens. While a card is picked up the arrow keys keep their drag meaning (no change to KB-015).
- [ ] The existing ArrowUp/ArrowDown/Home/End focus navigation inside a column is unchanged.
- [ ] The keys are explained in the board's existing keyboard help text (or a short visually hidden description linked to the tiles with `aria-describedby`), and in `docs/accessibility-audit.md`; the O3 row is marked closed with this task's ID.
- [ ] Works on the 600-card seeded board (`pnpm db:seed:large`) with no extra re-render of unrelated tiles (KB-028 render counter still passes).
- [ ] Common criteria: G1, U3, U4, U9, U10.

**Required tests:**
- Unit: the target-index rule (same index, clamped to the shorter column, empty column → heading, edges) as a pure function.
- API: n/a.
- E2E: on the seeded large board, from the 300th card of column 1, ArrowRight focuses a tile in column 2; "Jump to column" → the last column focuses its first tile; picked-up card: ArrowRight still moves the card, not the focus; axe on the board.
- Accessibility: the E2E above with the keyboard only.

**Out of scope:** search or "go to card by reference", a configurable shortcut map, changes to the drag keys (KB-049 adds Home/End while held).

**History:**
- 2026-11-26 · planner · created as Proposed · from João's Answer "KB-030 follow-ups" (approvals.md, 2026-11-26): "Plan … O3 (skip to column)"
- 2026-12-15 · planner · Proposed → Planned · approved by João (approvals.md, 2026-12-14)
- 2026-12-17 · developer · Planned → In development · started
- 2026-12-17 · developer · In development → Ready for test · commit e43d268
- 2026-12-17 · tester · Ready for test → In test · testing started
- 2026-12-17 · tester · In test → Passed · report 1, all checks green and every criterion verified
- 2026-12-17 · finisher · Passed → Done · CHANGELOG updated; no endpoints, messages, variables or ADR needed

### KB-049 · Move a picked-up card to the top or bottom of its column

- **MVP phase:** Board
- **Priority:** Low
- **Depends on:** KB-015, KB-028
- **Estimate:** S

**Goal:** In long columns, moving a card to the top or bottom with the keyboard takes one arrow press per position. Add Home and End while a card is picked up. This is item (2) of the 2026-11-19 follow-ups ("jump to card" / "Move to top/bottom"). The "jump" half already exists for focus: Home and End on a tile move focus to the first or last card of its column since KB-028, so this task covers moving.

**Acceptance criteria:**
- [ ] While a card is picked up with the keyboard (KB-015, D9), Home moves it to the first position and End to the last position of the column it is currently over (with the dnd-kit keyboard coordinates extended for these keys, the virtualized column scrolled so the card stays visible). Each press is announced politely like an arrow step ("Card KB-7 … position 1 of 320 in To do"). Space drops it as today; Escape cancels and returns it to where it was picked up.
- [ ] The drop persists through the normal move API with a fractional index before the first or after the last card (KB-010); no respacing beyond what the ordering ADR already allows.
- [ ] When the card is already first (Home) or last (End), nothing moves and the current position is announced again.
- [ ] The keyboard instructions announced on pick-up (and the board's help text) mention Home and End.
- [ ] Home and End on a tile that is not picked up keep moving focus (KB-028 behaviour unchanged); this is covered by a test.
- [ ] Common criteria: G1, U3, U5, R6.

**Required tests:**
- Unit: the Home/End branch of the keyboard coordinate logic (first, last, already at the edge, empty target column).
- API: n/a (existing move endpoint).
- E2E: on the seeded large board, pick up the 300th card with the keyboard, press Home, drop; after reload it is first in its column, and the announcement said position 1; End on the first card moves it last; a second browser sees the new position (R6).
- Accessibility: the E2E above with the keyboard only.

**Out of scope:** Home/End to change column, PageUp/PageDown steps, a "Move to top/bottom" button on the tile (the card dialog's "Move to…" already offers any position).

**History:**
- 2026-11-26 · planner · created as Proposed · from João's Answer "2026-11-19 follow-ups" (approvals.md, 2026-11-26): "Plan (2) 'jump to card' / 'Move to top/bottom' keyboard shortcut"; the focus jump already exists (Home/End on a tile, KB-028), so the task covers moving a held card
- 2026-12-15 · planner · Proposed → Planned · approved by João (approvals.md, 2026-12-14)
- 2026-12-17 · developer · Planned → In development · started
- 2026-12-17 · developer · In development → Ready for test · commit eefdf14
- 2026-12-17 · tester · Ready for test → In test · testing started
- 2026-12-17 · tester · In test → Passed · report 1, all checks green, 69 E2E, Home/End after ArrowRight covered by a new E2E
- 2026-12-17 · finisher · Passed → Done · definition of done met, CHANGELOG updated, milestone "Board" reached
