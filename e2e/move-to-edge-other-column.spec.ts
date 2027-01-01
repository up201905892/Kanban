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

test('Home and End act on the column a held card was moved to with ArrowRight (KB-049)', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const projectId = seedLargeProject();
  await logInViaApi(page, SEED_USER);
  await page.goto(`/projects/${projectId}`);
  await expect(tilesIn(page, 'In progress').first()).toBeVisible();

  const live = page.getByTestId('live-polite');
  const move = /^\/api\/cards\/[^/]+\/move$/;

  await tilesIn(page, 'In progress').first().focus();
  for (let i = 0; i < 59; i++) await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('link', { name: /^BIG-300 Seeded card 300/ })).toBeFocused();
  await page.getByRole('button', { name: 'Move card BIG-300' }).focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowRight');
  await expect(live).toHaveText(/moved to Review, position \d+ of 121$/);

  await page.keyboard.press('Home');
  await expect(live).toHaveText(/BIG-300.* moved to Review, position 1 of 121$/);
  await page.keyboard.press('End');
  await expect(live).toHaveText(/BIG-300.* moved to Review, position 121 of 121$/);
  await page.keyboard.press('Home');
  await expect(live).toHaveText(/BIG-300.* moved to Review, position 1 of 121$/);
  await afterWrite(page, 'POST', move, () => page.keyboard.press('Space'));
  await expect(live).toHaveText(/dropped in Review, position 1 of 121$/);

  await page.reload();
  await expect(tilesIn(page, 'Review').first()).toHaveAccessibleName(/^BIG-300 /);
});
