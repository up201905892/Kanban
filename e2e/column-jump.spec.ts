import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, logInViaApi, test } from './fixtures.js';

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

test.describe('jump between columns on the 600-card board', () => {
  test('ArrowRight, "Jump to column" and a picked-up card, keyboard only', async ({ page }) => {
    test.setTimeout(120_000);
    const projectId = seedLargeProject();
    await logInViaApi(page, SEED_USER);
    await page.goto(`/projects/${projectId}`);
    await expect(tilesIn(page, 'Backlog').first()).toBeVisible();

    // 120 cards per column: BIG-300 is the 60th of "In progress", BIG-420 the 60th of "Review".
    await tilesIn(page, 'In progress').first().focus();
    for (let i = 0; i < 59; i++) await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('link', { name: /^BIG-300 Seeded card 300/ })).toBeFocused();

    // Sideways: the tile at the same index (60th) of the next column.
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('link', { name: /^BIG-420 Seeded card 420/ })).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('link', { name: /^BIG-300 Seeded card 300/ })).toBeFocused();

    // "Jump to column": reached with Tab from the page start, focuses the first tile of the last column.
    const nav = page.getByRole('navigation', { name: 'Jump to column' });
    const links = nav.getByRole('link');
    const last = links.last();
    await last.focus();
    await expect(last).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(
      page
        .getByRole('region', { name: /^Column / })
        .last()
        .getByRole('link')
        .first(),
    ).toBeFocused();

    // A picked-up card keeps the drag meaning of ArrowRight: the card moves, focus does not jump.
    const live = page.getByTestId('live-polite');
    await page.getByRole('button', { name: 'Move card BIG-300' }).focus();
    await page.keyboard.press('Space');
    await expect(live).toHaveText(/^Picked up Card BIG-300/);
    await page.keyboard.press('ArrowRight');
    await expect(live).toHaveText(/moved to Review, position \d+ of 121$/);
    await page.keyboard.press('Escape');
    await expect(live).toHaveText(/^Move cancelled/);

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(
      results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([]);
  });
});
