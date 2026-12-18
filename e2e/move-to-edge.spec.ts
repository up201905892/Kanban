import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { afterWrite, expect, logInViaApi, test } from './fixtures.js';

// Printed by `pnpm db:seed:large` (local and CI databases only; the seed refuses production).
const SEED_USER = {
  email: 'large-board@example.com',
  name: 'Large Board',
  password: 'large-board-demo-1234',
};
const ROOT = fileURLToPath(new URL('..', import.meta.url));

function seedLargeProject(): string {
  const output = execFileSync('pnpm', ['db:seed:large'], { cwd: ROOT, encoding: 'utf8' });
  const projectId = /Board: \/projects\/(\S+)/.exec(output)?.[1];
  if (!projectId) throw new Error('The seed command did not print the project id');
  return projectId;
}

const tilesIn = (page: Page, column: string) =>
  page.getByRole('region', { name: `Column ${column}` }).getByRole('link');

test('Home and End move a picked-up card to the top or bottom, keyboard only (R6)', async ({
  userA,
  userB,
}) => {
  test.setTimeout(180_000);
  const projectId = seedLargeProject();
  const a = userA.page;
  const b = userB.page;
  await logInViaApi(a, SEED_USER);
  await logInViaApi(b, SEED_USER);
  await a.goto(`/projects/${projectId}`);
  await b.goto(`/projects/${projectId}`);
  await expect(tilesIn(a, 'In progress').first()).toBeVisible();
  await expect(tilesIn(b, 'In progress').first()).toBeVisible();

  const live = a.getByTestId('live-polite');
  const move = /^\/api\/cards\/[^/]+\/move$/;

  // BIG-300 is the 60th of 120 cards in "In progress". Home puts it first.
  await tilesIn(a, 'In progress').first().focus();
  for (let i = 0; i < 59; i++) await a.keyboard.press('ArrowDown');
  await expect(a.getByRole('link', { name: /^BIG-300 Seeded card 300/ })).toBeFocused();
  await a.getByRole('button', { name: 'Move card BIG-300' }).focus();
  await a.keyboard.press('Space');
  await expect(live).toHaveText(/Home or End/);
  await a.keyboard.press('Home');
  await expect(live).toHaveText(/BIG-300.* moved to In progress, position 1 of 120$/);
  // Already first: nothing moves and the position is announced again.
  await a.keyboard.press('Home');
  await expect(live).toHaveText(/BIG-300.* is already first: In progress, position 1 of 120$/);
  await afterWrite(a, 'POST', move, () => a.keyboard.press('Space'));
  await expect(live).toHaveText(/dropped in In progress, position 1 of 120$/);

  await expect(tilesIn(b, 'In progress').first()).toHaveAccessibleName(/^BIG-300 /);
  await a.reload();
  await expect(tilesIn(a, 'In progress').first()).toHaveAccessibleName(/^BIG-300 /);

  // End on the first card puts it last.
  await a.getByRole('button', { name: 'Move card BIG-300' }).focus();
  await a.keyboard.press('Space');
  await a.keyboard.press('End');
  await expect(live).toHaveText(/BIG-300.* moved to In progress, position 120 of 120$/);
  await afterWrite(a, 'POST', move, () => a.keyboard.press('Space'));
  await expect(live).toHaveText(/dropped in In progress, position 120 of 120$/);
  await a.reload();
  await expect(tilesIn(a, 'In progress').first()).not.toHaveAccessibleName(/^BIG-300 /);
  // On a tile that is not picked up, End still moves focus (KB-028): the last tile is BIG-300.
  await tilesIn(a, 'In progress').first().focus();
  await a.keyboard.press('End');
  await expect(a.getByRole('link', { name: /^BIG-300 / })).toBeFocused();

  // Escape returns the card to where it was picked up.
  await a.reload();
  await tilesIn(a, 'In progress').first().focus();
  for (let i = 0; i < 59; i++) await a.keyboard.press('ArrowDown');
  await expect(a.getByRole('link', { name: /^BIG-301 Seeded card 301/ })).toBeFocused();
  await a.getByRole('button', { name: 'Move card BIG-301' }).focus();
  await a.keyboard.press('Space');
  await a.keyboard.press('Home');
  await a.keyboard.press('Escape');
  await expect(live).toHaveText(/^Move cancelled/);
});
