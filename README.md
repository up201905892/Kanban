# Kanban

An agile project management tool: a kanban board, sprint planning, burndown and velocity charts, and real-time collaborative editing. People on the same board see each other, see cards move as they move, and edit a card description together.

**Live demo:** _to be filled in after the first deploy (see [docs/deployment.md](docs/deployment.md))._

This is also a portfolio project about process. Every line was planned, built, tested and closed through a four-phase workflow run by AI agents (planner, developer, tester, finisher) with one human approving the plan. The full records are in [docs/workflow/](docs/workflow/).

## Collaboration in two browsers

![Two browsers on the same board: avatars in the board header show who else is online, and a card moved in one browser moves in the other.](docs/media/board.png)

Text description of the demo: two people open the same project. Each sees the other's avatar and connection status ("Connected") in the board header. When one person moves a card, creates a card or edits a card, the other person's board updates within a few seconds without a reload. Two people can type in the same card description at once; Yjs merges the edits, and edits made while offline are merged when the connection returns. An animated GIF of this session is not in the repository yet; `scripts/capture-readme-media.mjs` records one video per browser (see [Screenshots and media](#screenshots-and-media)).

## Features

- Accounts, workspaces, invite links and three roles (owner, member, viewer), enforced on the server in every route.
- Projects with a kanban board: columns, cards, labels, assignee, priority, estimate and a Markdown description.
- Drag and drop between columns, and the same with the keyboard (pick up, move, drop, jump to a column, Home and End), announced to screen readers.
- Real time: live board updates, presence (who is on the board and who is editing a card), collaborative card descriptions, reconnection and offline edits.
- Backlog and sprint planning, starting and closing sprints.
- Burndown for the active sprint and velocity of recent sprints, each with a table alternative.
- Card activity history.
- Boards with 500+ cards stay responsive (virtualized columns; see [docs/performance.md](docs/performance.md)).
- Accessibility audit and fixes ([docs/accessibility-audit.md](docs/accessibility-audit.md)).

## Screenshots

| Board | Card |
| --- | --- |
| ![The board of the demo project: columns Backlog, To do, In progress, Review and Done with cards that show a key, title, assignee, priority and points.](docs/media/board.png) | ![A card open in a dialog with its fields and the collaborative description.](docs/media/card.png) |

| Backlog and sprints | Reports |
| --- | --- |
| ![The backlog page listing the active sprint and the backlog with their cards and points.](docs/media/backlog.png) | ![The reports page: the burndown line chart of the active sprint against the ideal line, and the velocity bar chart of closed sprints.](docs/media/reports.png) |

The UI uses minimal local components for now; adopting the `@up201905892/ui` design system is planned work (KB-027).

## Architecture

```
 Browser (apps/web)                      apps/api (one Node process)                PostgreSQL
 React + TanStack Query                  Fastify
 dnd-kit, Recharts          REST         ┌──────────────────────────┐   Prisma
 ┌────────────────────┐  /api/*  JSON    │ modules/<domain>         │  ───────────►  users, workspaces,
 │ features/<feature> │ ───────────────► │ routes, service, schema, │               projects, boards, cards,
 │                    │ ◄─────────────── │ authorization            │               sprints, activity
 │                    │                  │                          │
 │ Yjs doc per card   │  WebSocket       │ rooms (in memory)        │  snapshot +     y_documents,
 │ + awareness        │  /ws/:room       │  board:<id>   presence + │  updates   ───► y_document_updates
 │                    │ ◄──────────────► │               board      │
 └────────────────────┘  y-protocols     │               events     │
                                         │  card:<id>:description   │
        packages/shared                  └──────────────────────────┘
        Zod schemas and types used by both sides
```

Authority split (ADR 0004):

- **PostgreSQL is the authority for structured data** (columns, cards, fields, positions, sprints). Clients write it through the REST API. After each committed change the API pushes a board event over the WebSocket, so every other open board updates.
- **Yjs is the authority for card descriptions and presence.** The description lives in a `Y.Text` in a per-card room; the server stores it in PostgreSQL (snapshot and updates) and projects the text into the `cards` table.
- Card order uses fractional indexing (ADR 0001), so a move changes one row.
- The API runs as a **single instance**: room state and the event buses are in memory (ADR 0004, section 10).

Repository layout:

| Path | What it holds |
| --- | --- |
| `apps/web` | React + TypeScript + Vite front end |
| `apps/api` | Fastify API, WebSocket rooms, Prisma schema and migrations |
| `packages/shared` | Zod contracts and utilities used by web and api |
| `e2e` | Playwright tests, including two browsers at once |
| `docs` | ADRs, API reference, deployment, performance and accessibility notes, workflow records |

## Run it locally

Requirements: Node.js 22 or newer, pnpm 10 (the version is pinned in `package.json`), and Docker for the local PostgreSQL.

```sh
pnpm install
cp .env.example .env     # all values are fake; edit SESSION_SECRET (at least 32 characters)
pnpm db:up               # local PostgreSQL (docker compose)
pnpm db:migrate          # apply the Prisma migrations
pnpm db:seed:demo        # optional: demo workspace with two users and sprint history
pnpm dev                 # api on :3000 and web on :5173
```

Open <http://localhost:5173>. After `pnpm db:seed:demo`, log in as `alice@demo.example` (owner) or `bob@demo.example` (member) with the password `demo-password-1234`. Use two browsers (or one normal and one private window), one for each user, to see the real-time features.

The demo seed creates a workspace with two users, a project with a board, a closed sprint (with its velocity) and an active sprint with a week of history, so the burndown and velocity charts show real data. Dates are relative to the day you run it. It is safe to run twice, and it refuses to run when `NODE_ENV=production`. `pnpm db:seed:large` creates a separate project with 600 cards for performance checks.

Other commands:

```sh
pnpm build               # build every package (run before typecheck)
pnpm lint                # ESLint + Prettier
pnpm typecheck           # tsc --noEmit in every package
pnpm test                # Vitest: unit and API (needs DATABASE_URL, a database whose name ends in _test)
pnpm test:e2e:setup      # install the Playwright Chromium browser
pnpm test:e2e            # Playwright (starts api + web)
pnpm db:down             # stop the local PostgreSQL
```

## Test strategy

- **Unit** (Vitest + Testing Library): pure rules (ordering, burndown, permissions), hooks and components.
- **API** (Vitest + Fastify `app.inject` against a real PostgreSQL): every route, including authorization for each role, validation and the error format.
- **Real time**: WebSocket integration tests for rooms, persistence, reconnection and closing sockets when access ends.
- **End to end** (Playwright): user journeys, a two-browser collaboration suite, keyboard-only flows, axe accessibility checks and a 600-card board.
- Every task also passes build, lint (zero warnings) and typecheck, and CI runs them on each change.

## Documentation

- Decisions (ADRs): [0001 ordering and conflicts](docs/adr/0001-ordering-and-conflict-handling.md), [0002 authentication and sessions](docs/adr/0002-authentication-and-sessions.md), [0003 authorization model](docs/adr/0003-authorization-model.md), [0004 real-time architecture](docs/adr/0004-real-time-architecture.md), [0005 deployment topology](docs/adr/0005-deployment-topology.md).
- [API reference](docs/api.md)
- [Deployment (Render)](docs/deployment.md)
- [Performance with 500+ cards](docs/performance.md)
- [Accessibility audit](docs/accessibility-audit.md)
- [Changelog](CHANGELOG.md)
- Workflow records: [planning](docs/workflow/01-planning.md), [development](docs/workflow/02-development.md), [testing](docs/workflow/03-testing.md), [done](docs/workflow/04-done.md), [daily log](docs/workflow/daily-log.md). How the workflow is set up: [docs/workflow-kit.md](docs/workflow-kit.md).

## Screenshots and media

The images in `docs/media/` come from the demo seed. To refresh them, start the app (`pnpm dev`), seed it (`pnpm db:seed:demo`) and run `node scripts/capture-readme-media.mjs` (needs `pnpm test:e2e:setup` once). It writes the screenshots and one WebM video per browser; `ffmpeg` can turn a video into a GIF, as described at the top of the script.
