import { loadConfigOrExit, loadDotEnv } from '../config.js';
import { createPrismaClient } from '../db.js';
import { DEMO_MEMBER_EMAIL, DEMO_OWNER_EMAIL, DEMO_PASSWORD, seedDemo } from '../seed/demo.js';

// Usage: pnpm db:seed:demo (local development and demos only; refuses to run in production)
loadDotEnv();
if (process.env['NODE_ENV'] === 'production') {
  console.error('Refusing to seed demo data when NODE_ENV=production.');
  process.exit(2);
}
const config = loadConfigOrExit();
const prisma = createPrismaClient(config.DATABASE_URL);
try {
  const seed = await seedDemo(prisma);
  console.log(
    seed.created
      ? 'Created the demo workspace: a closed sprint and an active sprint with history.'
      : 'The demo workspace already exists; nothing changed.',
  );
  console.log(
    `Log in as ${DEMO_OWNER_EMAIL} or ${DEMO_MEMBER_EMAIL} with password ${DEMO_PASSWORD}`,
  );
  console.log(`Board: /projects/${seed.projectId}`);
} catch {
  console.error('Could not seed the database: check DATABASE_URL and that migrations are applied.');
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
