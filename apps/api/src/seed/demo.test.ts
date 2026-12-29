import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PrismaPg } from '@prisma/adapter-pg';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { burndownResponseSchema, velocityResponseSchema } from '@kanban/shared';
import { buildApp } from '../app.js';
import { PrismaClient } from '../generated/prisma/client.js';
import { TEST_ORIGIN, cookiePair } from '../test-utils/auth.js';
import { resetDatabase } from '../test-utils/reset-database.js';
import { DEMO_OWNER_EMAIL, DEMO_PASSWORD, seedDemo } from './demo.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env['DATABASE_URL'] ?? '' }),
});
const run = promisify(execFile);

beforeEach(() => resetDatabase(prisma));
afterAll(() => prisma.$disconnect());

describe('seedDemo', () => {
  it('creates two users, a project, a closed sprint and an active sprint with history', async () => {
    const seed = await seedDemo(prisma);
    expect(seed.created).toBe(true);
    expect(await prisma.user.count()).toBe(2);
    expect(await prisma.project.count()).toBe(1);
    const sprints = await prisma.sprint.findMany({ orderBy: { startDate: 'asc' } });
    expect(sprints.map((s) => s.status)).toEqual(['closed', 'active']);
    expect(sprints[0]?.completedPoints).toBeGreaterThan(0);
    expect(await prisma.sprintEvent.count()).toBe(3);
  });

  it('runs twice without errors and without duplicating anything', async () => {
    await seedDemo(prisma);
    const again = await seedDemo(prisma);
    expect(again.created).toBe(false);
    expect(await prisma.workspace.count()).toBe(1);
    expect(await prisma.user.count()).toBe(2);
    expect(await prisma.card.count()).toBe(16);
  });

  it('gives the burndown and the velocity real data through the API', async () => {
    await seedDemo(prisma);
    const app = buildApp({ prisma, webOrigin: TEST_ORIGIN });
    await app.ready();
    try {
      const login = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        headers: { origin: TEST_ORIGIN },
        payload: { email: DEMO_OWNER_EMAIL, password: DEMO_PASSWORD },
      });
      expect(login.statusCode).toBe(200);
      const headers = { cookie: cookiePair(login.headers['set-cookie']), origin: TEST_ORIGIN };
      const project = await prisma.project.findFirstOrThrow();
      const active = await prisma.sprint.findFirstOrThrow({ where: { status: 'active' } });

      const burndown = burndownResponseSchema.parse(
        (
          await app.inject({ method: 'GET', url: `/api/sprints/${active.id}/burndown`, headers })
        ).json(),
      );
      expect(burndown.days.length).toBeGreaterThanOrEqual(6);
      const first = burndown.days[0];
      const last = burndown.days.at(-1);
      expect(first?.scopePoints).toBeGreaterThan(0);
      expect(last?.remainingPoints).toBeLessThan(first?.remainingPoints ?? 0);

      const velocity = velocityResponseSchema.parse(
        (
          await app.inject({ method: 'GET', url: `/api/projects/${project.id}/velocity`, headers })
        ).json(),
      );
      expect(velocity.sprints).toHaveLength(1);
      expect(velocity.sprints[0]?.completedPoints).toBeGreaterThan(0);
    } finally {
      await app.close();
    }
  });

  it('is refused by the CLI when NODE_ENV=production', async () => {
    const result = await run('pnpm', ['exec', 'tsx', 'src/cli/seed-demo.ts'], {
      cwd: new URL('../..', import.meta.url).pathname,
      env: { ...process.env, NODE_ENV: 'production' },
    }).then(
      () => ({ code: 0, stderr: '' }),
      (error: { code?: number; stderr?: string }) => ({
        code: error.code ?? -1,
        stderr: error.stderr ?? '',
      }),
    );
    expect(result.code).toBe(2);
    expect(result.stderr).toContain('Refusing to seed demo data');
    expect(await prisma.user.count()).toBe(0);
  });
});
