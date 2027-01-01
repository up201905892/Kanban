import { PrismaPg } from '@prisma/adapter-pg';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaClient } from '../../generated/prisma/client.js';
import { resetDatabase } from '../../test-utils/reset-database.js';
import { getSessionFromCookieHeader, validateSessionToken } from './session.js';
import {
  SESSION_COOKIE_NAME,
  SESSION_RENEW_INTERVAL_MS,
  SESSION_TTL_MS,
  generateToken,
  hashToken,
  sessionExpiry,
} from './tokens.js';

// A client that reports every SQL statement, so the tests can count them.
const queries: string[] = [];
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env['DATABASE_URL'] ?? '' }),
  log: [{ emit: 'event', level: 'query' }],
});
prisma.$on('query', (event) => {
  queries.push(event.query);
});

const NOW = new Date('2026-06-15T12:00:00.000Z');
const ago = (ms: number): Date => new Date(NOW.getTime() - ms);

let userId: string;

async function insertSession(opts: {
  expiresAt: Date;
  lastUsedAt: Date;
  userId?: string;
}): Promise<{ token: string; id: string }> {
  const token = generateToken();
  const row = await prisma.session.create({
    data: {
      userId: opts.userId ?? userId,
      tokenHash: hashToken(token),
      expiresAt: opts.expiresAt,
      lastUsedAt: opts.lastUsedAt,
    },
  });
  return { token, id: row.id };
}

const stored = (id: string) => prisma.session.findUnique({ where: { id } });

beforeEach(async () => {
  await resetDatabase(prisma);
  const user = await prisma.user.create({
    data: { email: 'ana@example.com', name: 'Ana', passwordHash: 'not-a-real-hash' },
  });
  userId = user.id;
  queries.length = 0;
});
afterAll(() => prisma.$disconnect());

describe('validateSessionToken', () => {
  it('returns null for an unknown token and writes nothing', async () => {
    const existing = await insertSession({ expiresAt: sessionExpiry(NOW), lastUsedAt: NOW });
    queries.length = 0;

    expect(await validateSessionToken(prisma, generateToken(), NOW)).toBeNull();

    expect(queries).toHaveLength(1);
    expect(queries[0]).toMatch(/^\s*SELECT/i);
    expect(await prisma.session.count()).toBe(1);
    expect((await stored(existing.id))?.lastUsedAt).toEqual(NOW);
  });

  it('returns a valid session that is not due for renewal unchanged', async () => {
    const lastUsedAt = ago(SESSION_RENEW_INTERVAL_MS - 1);
    const expiresAt = new Date(NOW.getTime() + 5 * 24 * 60 * 60 * 1000);
    const { token, id } = await insertSession({ expiresAt, lastUsedAt });

    const result = await validateSessionToken(prisma, token, NOW);

    expect(result).not.toBeNull();
    expect(result?.session).toEqual({ id, expiresAt, renewed: false });
    expect(result?.user.id).toBe(userId);
    const row = await stored(id);
    expect(row?.expiresAt).toEqual(expiresAt);
    expect(row?.lastUsedAt).toEqual(lastUsedAt);
  });

  it.each([
    ['exactly at the renewal threshold', SESSION_RENEW_INTERVAL_MS],
    ['just past the renewal threshold', SESSION_RENEW_INTERVAL_MS + 1],
  ])('renews a session %s', async (_label, idleMs) => {
    const { token, id } = await insertSession({
      expiresAt: new Date(NOW.getTime() + 5 * 24 * 60 * 60 * 1000),
      lastUsedAt: ago(idleMs),
    });

    const result = await validateSessionToken(prisma, token, NOW);

    expect(result?.session.renewed).toBe(true);
    expect(result?.session.expiresAt).toEqual(sessionExpiry(NOW));
    const row = await stored(id);
    expect(row?.lastUsedAt).toEqual(NOW);
    expect(row?.expiresAt).toEqual(sessionExpiry(NOW));
  });

  it('accepts a session one millisecond before expiresAt', async () => {
    const { token } = await insertSession({
      expiresAt: new Date(NOW.getTime() + 1),
      lastUsedAt: NOW,
    });
    const result = await validateSessionToken(prisma, token, NOW);
    expect(result?.user.id).toBe(userId);
    expect(result?.session.renewed).toBe(false);
  });

  it('rejects and deletes a session exactly at expiresAt, leaving the same user other sessions', async () => {
    const { token, id } = await insertSession({ expiresAt: NOW, lastUsedAt: ago(1000) });
    const other = await insertSession({ expiresAt: sessionExpiry(NOW), lastUsedAt: NOW });

    expect(await validateSessionToken(prisma, token, NOW)).toBeNull();

    expect(await stored(id)).toBeNull();
    expect(await stored(other.id)).not.toBeNull();
    expect(await prisma.session.count({ where: { userId } })).toBe(1);
  });

  it('rejects and deletes a long-expired session', async () => {
    const { token, id } = await insertSession({
      expiresAt: ago(SESSION_TTL_MS),
      lastUsedAt: ago(2 * SESSION_TTL_MS),
    });
    const other = await insertSession({ expiresAt: sessionExpiry(NOW), lastUsedAt: NOW });

    expect(await validateSessionToken(prisma, token, NOW)).toBeNull();

    expect(await stored(id)).toBeNull();
    expect(await stored(other.id)).not.toBeNull();
  });

  it('returns a user with exactly id, email, name and createdAt', async () => {
    const { token } = await insertSession({ expiresAt: sessionExpiry(NOW), lastUsedAt: NOW });
    const result = await validateSessionToken(prisma, token, NOW);
    const dbUser = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    expect(Object.keys(result?.user ?? {}).sort()).toEqual(['createdAt', 'email', 'id', 'name']);
    expect(result?.user).toEqual({
      id: dbUser.id,
      email: 'ana@example.com',
      name: 'Ana',
      createdAt: dbUser.createdAt,
    });
  });

  describe('query budget', () => {
    it('runs exactly one SQL statement for a valid session not due for renewal', async () => {
      const { token } = await insertSession({ expiresAt: sessionExpiry(NOW), lastUsedAt: NOW });
      queries.length = 0;

      const result = await validateSessionToken(prisma, token, NOW);

      expect(result?.session.renewed).toBe(false);
      expect(queries, queries.join('\n')).toHaveLength(1);
    });

    it('runs two SQL statements (lookup and update) for a renewal', async () => {
      const { token } = await insertSession({
        expiresAt: sessionExpiry(ago(SESSION_RENEW_INTERVAL_MS)),
        lastUsedAt: ago(SESSION_RENEW_INTERVAL_MS),
      });
      queries.length = 0;

      const result = await validateSessionToken(prisma, token, NOW);

      expect(result?.session.renewed).toBe(true);
      expect(queries, queries.join('\n')).toHaveLength(2);
      expect(queries[0]).toMatch(/^\s*SELECT/i);
      expect(queries[1]).toMatch(/^\s*UPDATE/i);
    });
  });
});

describe('getSessionFromCookieHeader', () => {
  it('returns null without a Cookie header', async () => {
    expect(await getSessionFromCookieHeader(prisma, undefined, NOW)).toBeNull();
    expect(await getSessionFromCookieHeader(prisma, '', NOW)).toBeNull();
    expect(queries).toHaveLength(0);
  });

  it('returns null when the header has no session cookie', async () => {
    await insertSession({ expiresAt: sessionExpiry(NOW), lastUsedAt: NOW });
    queries.length = 0;
    expect(await getSessionFromCookieHeader(prisma, 'theme=dark; lang=en', NOW)).toBeNull();
    expect(queries).toHaveLength(0);
  });

  it('finds a valid session cookie among other cookies', async () => {
    const { token, id } = await insertSession({
      expiresAt: sessionExpiry(NOW),
      lastUsedAt: NOW,
    });
    const header = `theme=dark; ${SESSION_COOKIE_NAME}=${token}; lang=en`;

    const result = await getSessionFromCookieHeader(prisma, header, NOW);

    expect(result?.session.id).toBe(id);
    expect(result?.user.id).toBe(userId);
  });
});
