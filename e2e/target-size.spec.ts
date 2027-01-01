import { randomUUID } from 'node:crypto';
import type { ElementHandle, Page } from '@playwright/test';
import { expect, signUpViaApi, test } from './fixtures.js';
import { isBigEnough, meetsSpacingException, type Box } from './target-size-rules.js';

const ORIGIN = 'http://localhost:5173';

const TARGETS = [
  'a[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  '[role="button"]',
  '[role="link"]',
  '[role="menuitem"]',
  '[role="tab"]',
  '[role="option"]',
].join(', ');

interface Target {
  label: string;
  box: Box;
  inlineInSentence: boolean;
}

/**
 * Exceptions of SC 2.5.8 that are allowed here, each with its reason. Nothing is skipped
 * wholesale: a target is only exempt when it matches one of these.
 *  - "inline": a link inside a sentence of running text.
 *  - "spacing": the 24 px circle rule, computed by `meetsSpacingException`.
 */
async function describeTarget(handle: ElementHandle<HTMLElement>): Promise<Target | null> {
  if (!(await handle.isVisible())) return null;
  const box = await handle.boundingBox();
  if (!box || box.width === 0 || box.height === 0) return null;
  const meta = await handle.evaluate((el) => {
    const disabled = el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true';
    const name =
      el.getAttribute('aria-label') ||
      (el.textContent ?? '').trim().slice(0, 40) ||
      el.getAttribute('name') ||
      '';
    const label = `${el.tagName.toLowerCase()}${el.getAttribute('type') ? `[${el.getAttribute('type')}]` : ''} "${name}"`;
    let inline = false;
    const parent = el.parentElement;
    if (el.tagName === 'A' && parent && getComputedStyle(el).display === 'inline') {
      const own = (el.textContent ?? '').trim();
      const around = (parent.textContent ?? '').replace(own, '').trim();
      inline = around.length > 0;
    }
    return { disabled, label, inline };
  });
  // Disabled controls are not targets (SC 2.5.8 exempts inactive ones).
  if (meta.disabled) return null;
  return { label: meta.label, box, inlineInSentence: meta.inline };
}

async function collect(page: Page): Promise<Target[]> {
  const handles = (await page.locator(TARGETS).elementHandles()) as ElementHandle<HTMLElement>[];
  const found: Target[] = [];
  for (const handle of handles) {
    const target = await describeTarget(handle);
    if (target) found.push(target);
  }
  return found;
}

async function measureTargetSizes(page: Page, where: string): Promise<string[]> {
  const targets = await collect(page);
  expect(targets.length, `${where}: no targets found`).toBeGreaterThan(0);
  const failures: string[] = [];
  targets.forEach((target, index) => {
    if (isBigEnough(target.box)) return;
    if (target.inlineInSentence) return; // exception: inline link in a sentence
    const others = targets.filter((_, i) => i !== index).map((t) => t.box);
    if (meetsSpacingException(target.box, others)) return; // exception: spacing
    const { width, height, x, y } = target.box;
    failures.push(
      `${where}: ${target.label} is ${width.toFixed(1)}x${height.toFixed(1)} at (${x.toFixed(0)}, ${y.toFixed(0)})`,
    );
  });
  return failures;
}

const post = (page: Page, url: string, data: object) =>
  page.request.post(url, { data, headers: { origin: ORIGIN } });

async function settle(page: Page, path: string) {
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await expect(page.getByText(/^Loading/)).toHaveCount(0);
}

test.describe('target size (SC 2.5.8, KB-047)', () => {
  test('interactive targets are at least 24x24 or meet an exception', async ({
    page,
    browser,
    baseURL,
  }) => {
    test.setTimeout(120_000);

    const guestContext = await browser.newContext({ baseURL: baseURL ?? '' });
    const guest = await guestContext.newPage();

    await signUpViaApi(page, { name: 'Tess Target' });
    const ws = (await (
      await post(page, '/api/workspaces', { name: `Targets ${randomUUID().slice(0, 8)}` })
    ).json()) as { workspace: { id: string } };
    const workspaceId = ws.workspace.id;
    const project = (await (
      await post(page, `/api/workspaces/${workspaceId}/projects`, { name: 'Sizes', key: 'TS' })
    ).json()) as { project: { id: string } };
    const projectId = project.project.id;
    const board = (await (await page.request.get(`/api/projects/${projectId}/board`)).json()) as {
      columns: { id: string }[];
    };
    for (const title of ['First card', 'Second card']) {
      await post(page, `/api/columns/${board.columns[0]?.id}/cards`, { title });
    }

    const loggedOut: [string, string][] = [['log-in page', '/login']];
    const loggedIn: [string, string][] = [
      ['workspace list', '/'],
      ['members page', `/workspaces/${workspaceId}/members`],
      ['board', `/projects/${projectId}`],
      ['open card dialog', `/projects/${projectId}/cards/1`],
      ['backlog', `/projects/${projectId}/backlog`],
      ['reports page', `/projects/${projectId}/reports`],
    ];

    const failures: string[] = [];
    const widths = [
      { name: 'default viewport', size: null },
      { name: '360px', size: { width: 360, height: 700 } },
    ];
    for (const { name, size } of widths) {
      if (size) {
        await guest.setViewportSize(size);
        await page.setViewportSize(size);
      }
      for (const [label, path] of loggedOut) {
        await settle(guest, path);
        failures.push(...(await measureTargetSizes(guest, `${label} (${name})`)));
      }
      for (const [label, path] of loggedIn) {
        await settle(page, path);
        if (label === 'board') {
          // The controls named by the task are on screen, so the sweep below measures them.
          await expect(page.getByRole('link', { name: /TS-1 First card/ })).toBeVisible();
          await expect(page.getByRole('button', { name: 'Move card TS-1' })).toBeVisible();
          await expect(page.getByRole('button', { name: 'Add card to To do' })).toBeVisible();
        }
        failures.push(...(await measureTargetSizes(page, `${label} (${name})`)));
      }
    }
    await guestContext.close();
    expect(failures, 'targets under 24x24 CSS px').toEqual([]);
  });
});
