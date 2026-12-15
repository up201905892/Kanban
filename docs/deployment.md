# Deployment (Render)

Topology and reasons: `docs/adr/0005-deployment-topology.md`. One Docker container serves the web app, `/api` and `/ws` on one origin; PostgreSQL is a Render database in the same account and region. **Run exactly one instance** (Yjs rooms live in memory). The free plan puts the service to sleep when idle (see "Free-plan limits").

Agents prepare the files; João connects and runs the deploy. The services `kanban` (web) and `kanban-db` (PostgreSQL 17) already exist, created by hand (D4, answer of 2026-11-26).

## Files

| File | Purpose |
| --- | --- |
| `Dockerfile`, `.dockerignore` | Production image (Node 22, pnpm through corepack, production dependencies only, non-root user, `node dist/start.js`). |
| `render.yaml` | Render Blueprint: web service `kanban` (Docker, free, branch `develop`, health check `/health/ready`, one instance, auto-deploy after CI checks pass) and database `kanban-db` (PostgreSQL 17, free). |

There is no GitHub Actions deploy workflow: Render deploys a commit by itself once its CI checks pass (`autoDeployTrigger: checksPass`).

## Variables

Set on the Render web service `kanban` (Environment tab). Never commit real values. The Blueprint declares the first four.

| Name | Required | Example | Where it comes from |
| --- | --- | --- | --- |
| `DATABASE_URL` | yes | `postgresql://...` (Render fills it) | From `kanban-db`, the **internal** connection string (`fromDatabase`, property `connectionString`). Use the external URL only from your own machine. |
| `SESSION_SECRET` | yes | generated | Render generates it (`generateValue`). At least 32 characters. Changing it does not log users out (sessions are database rows) but keep it secret. |
| `WEB_ORIGIN` | yes | `https://kanban.onrender.com` | The public URL of the service, exactly `https://host` with no path or trailing slash: the `https://<service>.onrender.com` address shown on the service page (Render also exposes it as `RENDER_EXTERNAL_URL`), or a custom domain. Declared with `sync: false`, so you fill it in the dashboard. Must be https in production (checked at start-up). Used for the Origin check on state-changing requests and WebSocket upgrades, and for the CSP. |
| `TRUST_PROXY` | yes on Render | `1` | Number of proxies in front of the app whose `X-Forwarded-For` is trusted. See "Client address". Default 0 (off): the header is ignored. Must be a non-negative integer (at most 32). |
| `NODE_ENV` | set by the image | `production` | Baked into the image; makes cookies `Secure`. |
| `PORT` | provided by Render | `10000` | Render injects it (default 10000); the image defaults to 8080 when it is absent. |
| `HOST` | no | `0.0.0.0` | Baked into the image. |
| `WEB_DIST_DIR` | set by the image | `/app/web` | Directory of the built web app. |
| `LOG_LEVEL` | no | `info` | Pino level. |

`.env.example` lists the same names with fake values for local use.

### Client address (`TRUST_PROXY`)

The login rate limit (ADR 0002) is keyed by client address. Behind Render's proxy the socket address is always the proxy's, so without `TRUST_PROXY` every user would share one bucket. Recommended value: **`1`**, because one proxy (Render's load balancer) appends the client address to `X-Forwarded-For` before the request reaches the app, and Fastify then takes the entry that one hop from the socket, which a client cannot forge.

João confirms it during KB-045: sign in once and read the request log of `kanban` (Logs tab); the `remoteAddress` of the login request must be his own public IP. If it shows an address that belongs to Render or its CDN, the platform has one more hop in front: raise the value to `2` and check again. If it shows his IP with `1`, keep it.

## Setup

Two ways to get the same result. The services already exist, so use A, or B to compare.

**A. Link the Blueprint to the existing services**

1. In Render, **New, Blueprint**, pick this repository and the branch `develop`. Render reads `render.yaml`. Because `kanban` and `kanban-db` have exactly the names in the file, Render matches the existing service and database instead of creating new ones; check the plan shown before applying: it must list both as existing, not as new. If it proposes creating duplicates, cancel and use B.
2. Fill in `WEB_ORIGIN` when asked (the public URL of `kanban`).
3. Apply. From now on a change to `render.yaml` on `develop` updates the services.

**B. Manual setup** (what was done the first time, and the fallback)

1. Database: PostgreSQL 17, name `kanban-db`, free plan, same region as the service.
2. Web service `kanban`: runtime **Docker**, repository branch `develop`, Dockerfile path `./Dockerfile`, plan free, health check path `/health/ready`, **1 instance**, auto-deploy **After CI checks pass**. Leave the start command empty (the image starts `node` directly, so SIGTERM reaches the process).
3. Environment: the variables in the table above.

Then, either way:

1. Deploy. The sequence per deploy is: build image, start the container, the start entry runs `prisma migrate deploy` (a failure exits non-zero before the server listens, so Render keeps the previous deploy), the server listens, the health check `GET /health/ready` (database reachable) passes, Render switches traffic.
2. Create the first account through the sign-up page.
3. A forgotten password is reset from your machine (the free plan has no shell into the service), against the **external** database URL of `kanban-db`:

```sh
DATABASE_URL='<external connection string>' pnpm --filter @kanban/api admin:reset-password <email>
```

Redeploys: the old container gets SIGTERM, flushes pending collaborative edits, closes sockets with code 1012 (clients reconnect and re-sync, KB-021) and exits 0. If the logs of the old container contain `could not be saved before shutdown`, the database was unreachable at that moment and the last edits of that document were lost (ADR 0004 section 9).

## Migrations

- **Automatic at start (since KB-031).** `node dist/start.js` runs `prisma migrate deploy` as a child process and starts the server in the same process only if it exits 0. An up-to-date database applies nothing, so it is safe on every start (and every wake-up from sleep). A failing migration or an unreachable database makes the process exit non-zero without listening. A SIGTERM during the migration stops it and exits non-zero.
- **By hand**, for emergencies or to apply a migration before a deploy: `pnpm db:migrate` with `DATABASE_URL` set to the external connection string of `kanban-db`. It can coexist with the start-up step: the second one finds nothing to apply.
- Migrations are forward-only.

## Free-plan limits

These are the limits of Render's free plan as understood on 2026-12-15; check the current plan page before relying on a number.

- **The service sleeps** after about 15 minutes without incoming traffic. The first request after that waits for a cold start (tens of seconds: new container, migration check, argon2 warm-up). Before sleeping, Render sends SIGTERM, so the graceful shutdown runs: pending edits are saved, sockets close with 1012 and open tabs reconnect (KB-021) once the service is up again. Do not count on open browser tabs to keep it awake (Render's documentation counts inbound requests; check how it treats long-lived WebSockets), and do not use a pinger to cheat the limit: the plan is for demos and testing.
- **The free database expires** after a fixed period (30 days from creation at the time of writing; a short grace period follows before it is deleted) unless upgraded to a paid plan. Before it expires: upgrade `kanban-db`, or dump it (below) and restore into a new database, then point `DATABASE_URL` at the new one. Note the expiry date shown on the database page in the dashboard.
- **No managed backups** on the free database. The `pg_dump`/`pg_restore` runbook below is the only backup; keep a copy off Render.
- One instance only, so no zero-downtime overlap beyond the brief one at a deploy.
- Monthly free instance hours are limited per workspace; a service that is always busy may run out.

## Verify the image locally

For KB-045 (João). Agents have no permission for `docker build`. It uses the compose database.

```sh
pnpm db:up
docker build -t kanban .
docker images kanban --format '{{.Size}}'      # record the size in KB-045
docker run --rm --network host \
  -e DATABASE_URL=postgresql://kanban:kanban@localhost:5432/kanban \
  -e SESSION_SECRET=$(openssl rand -hex 32) \
  -e WEB_ORIGIN=http://localhost:8080 \
  -e PORT=8080 \
  kanban
```

Open `http://localhost:8080` (production mode accepts an http origin on localhost only; the cookie is still `Secure`, which browsers allow on localhost). The container applies pending migrations by itself before it listens.

Smoke test the running container with the browser tests:

```sh
pnpm test:e2e:setup
BASE_URL=http://localhost:8080 pnpm test:e2e --grep @smoke
```

`BASE_URL` makes Playwright skip its own development servers. Check graceful shutdown with `docker stop <container>`: the log shows `shutting down` and the exit code is 0 (`docker inspect --format '{{.State.ExitCode}}' <container>` on a container started without `--rm`).

What was verified without Docker (KB-031): the production layout (`pnpm --filter @kanban/api deploy --prod --legacy <dir>`, then `node dist/start.js` from that folder with `WEB_DIST_DIR`, `NODE_ENV=production`, `TRUST_PROXY=1` and the test database) applied the migrations check, answered `/health/ready` with 200, served the app, the SPA fallback and the A1 404, passed `BASE_URL=<that url> pnpm test:e2e --grep @smoke`, and exited 0 on SIGTERM. The image build and its size are not recorded here: KB-045.

## Backups

Render's free PostgreSQL has no managed backups, so this runbook is the backup. The collaborative documents live in the same database (ADR 0004), so one dump covers everything.

- **Manual `pg_dump`** (portable, keep at least one copy off Render). Use the **external** connection string of `kanban-db` from your machine; the PostgreSQL client tools must be the same major version as the server (17).

```sh
pg_dump --format=custom --no-owner --no-privileges "$EXTERNAL_DATABASE_URL" -f kanban-$(date +%F).dump
```

- **Restore into an empty database** (a new Render database, or a local one for a drill):

```sh
createdb kanban_restore
pg_restore --no-owner --no-privileges --exit-on-error -d kanban_restore kanban-YYYY-MM-DD.dump
psql kanban_restore -c 'select count(*) from _prisma_migrations'   # matches the source
```

  To restore into production, create the new database, restore into it, point `DATABASE_URL` of `kanban` at its internal connection string and redeploy; the start-up step applies any migration newer than the dump.
- Restoring brings back at most everything up to the last stored batch; after a crash, up to the last 500 ms of description edits can be missing (ADR 0004 section 9).
- **Drill:** to be run by João once against a throwaway database and reported in KB-045. The agents did not run these commands.

## Rollback

1. **Application only:** in Render, on `kanban`, open Events or Deploys, pick the last good deploy and **Rollback** to it (or redeploy that commit). The database is not touched. Turn off auto-deploy meanwhile if the next commit would redeploy the bad version.
2. **A bad migration:** Prisma migrations are forward-only. Fix forward with a new migration. If data was damaged, stop the service (suspend it), restore the last good backup (see above), then redeploy a version whose migrations match the backup (migrations not in the dump are re-applied at start, so roll back the code only if its schema matches).
3. **Bad configuration:** restore the previous value in Environment; Render redeploys.
4. A failed migration at start or a failed health check leaves the previous deploy running; read the deploy logs before doing anything else.
