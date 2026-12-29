// Captures the README screenshots and one video per browser (Alice and Bob on the same board).
//
// Usage (local only; needs the API and the web app running and `pnpm db:seed:demo` applied):
//   pnpm dev                       # in one terminal
//   pnpm db:seed:demo              # once
//   node scripts/capture-readme-media.mjs
//
// Output goes to docs/media/. The video is a WebM; convert it to a GIF with, for example,
//   ffmpeg -i docs/media/collaboration-alice.webm -vf "fps=8,scale=960:-1" docs/media/collaboration.gif
import { mkdir, readdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { console } from 'node:console';
import process from 'node:process';
import { URL } from 'node:url';
import { chromium } from '@playwright/test';

const BASE_URL = process.env['BASE_URL'] ?? 'http://localhost:5173';
const OUT = path.resolve('docs/media');
const VIDEO_TMP = path.join(OUT, '.video-tmp');
const PASSWORD = 'demo-password-1234';
const SIZE = { width: 1280, height: 800 };

await mkdir(OUT, { recursive: true });
await rm(VIDEO_TMP, { recursive: true, force: true });

const browser = await chromium.launch();

async function openAs(email, { video } = {}) {
  const context = await browser.newContext({
    baseURL: BASE_URL,
    viewport: SIZE,
    recordVideo: video ? { dir: VIDEO_TMP, size: SIZE } : undefined,
  });
  const page = await context.newPage();
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: /log in|sign in/i }).click();
  await page.getByRole('heading', { level: 1 }).first().waitFor();
  return { context, page };
}

let alice;
let bob;
try {
  alice = await openAs('alice@demo.example', { video: true });
  bob = await openAs('bob@demo.example', { video: true });

  // Find the demo project through the workspace page.
  await alice.page.getByRole('link', { name: 'Demo workspace' }).first().click();
  await alice.page.getByRole('link', { name: 'Kanban demo' }).first().click();
  await alice.page.getByRole('region', { name: 'Column Done' }).waitFor();
  const board = new URL(alice.page.url()).pathname;

  await bob.page.goto(board);
  await bob.page.getByRole('region', { name: 'Column Done' }).waitFor();

  await alice.page.screenshot({ path: path.join(OUT, 'board.png') });

  await alice.page.getByRole('link', { name: /Real-time card editing/ }).click();
  await alice.page.getByRole('dialog').waitFor();
  await alice.page.waitForTimeout(800);
  await alice.page.screenshot({ path: path.join(OUT, 'card.png') });
  await alice.page.keyboard.press('Escape');

  await alice.page.goto(`${board}/backlog`);
  await alice.page.getByRole('region', { name: 'Backlog' }).waitFor();
  await alice.page.screenshot({ path: path.join(OUT, 'backlog.png') });

  await alice.page.goto(`${board}/reports`);
  await alice.page
    .getByRole('heading', { name: /burndown/i })
    .first()
    .waitFor();
  await alice.page.waitForTimeout(1500);
  await alice.page.screenshot({ path: path.join(OUT, 'reports.png'), fullPage: true });

  // Two browsers: Bob renames a card while Alice watches the board.
  await alice.page.goto(board);
  await alice.page.getByRole('region', { name: 'Column Done' }).waitFor();
  await bob.page.getByRole('link', { name: /Card activity history/ }).click();
  await bob.page.getByRole('dialog').waitFor();
  await bob.page.waitForTimeout(1500);
  await bob.page.keyboard.press('Escape');
  await alice.page.waitForTimeout(1500);
} finally {
  await alice?.context.close();
  await bob?.context.close();
  await browser.close();
}

// Each browser has its own recording (Alice's is the first one written).
const videos = (await readdir(VIDEO_TMP).catch(() => [])).filter((n) => n.endsWith('.webm'));
for (const [index, name] of videos.entries()) {
  const target = index === 0 ? 'collaboration-alice.webm' : 'collaboration-bob.webm';
  await rename(path.join(VIDEO_TMP, name), path.join(OUT, target));
}
await rm(VIDEO_TMP, { recursive: true, force: true });
console.log(`Wrote the media to ${OUT}`);
