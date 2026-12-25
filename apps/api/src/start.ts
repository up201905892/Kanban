import { fileURLToPath } from 'node:url';
import { loadConfigOrExit, loadDotEnv } from './config.js';
import { runMigrations } from './lib/migrate.js';

/**
 * Production entry (`node dist/start.js`, KB-031). Applies pending Prisma migrations in a child
 * process and, only when they succeed, starts the server in this same Node process, so `node`
 * is still the one that receives SIGTERM and runs the graceful shutdown (ADR 0005).
 */
loadDotEnv();
loadConfigOrExit(); // an invalid environment stops here, before touching the database

// The api package root: `dist/start.js` and `src/start.ts` are both one level below it.
const apiRoot = fileURLToPath(new URL('..', import.meta.url));
const result = await runMigrations({
  command: process.execPath,
  args: ['node_modules/prisma/build/index.js', 'migrate', 'deploy'],
  cwd: apiRoot,
});
if (result !== 'ok') {
  console.error(
    result === 'terminated'
      ? 'terminated while applying migrations; the server was not started'
      : 'migrations failed; the server was not started',
  );
  process.exit(1);
}

await import('./server.js');
