import { randomUUID } from 'node:crypto';
import type { Page } from '@playwright/test';
import { expect, signUpViaApi, test } from './fixtures.js';

const ORIGIN = 'http://localhost:5173';

const post = (page: Page, url: string, data: object) =>
  page.request.post(url, { data, headers: { origin: ORIGIN } });

test('a move replayed after the card was deleted says it no longer exists (KB-046)', async ({
  userA,
  userB,
}) => {
  const a = userA.page;
  const b = userB.page;
  await signUpViaApi(a, { name: 'Ana Owner' });
  await signUpViaApi(b, { name: 'Bea Member' });

  const ws = (await (
    await post(a, '/api/workspaces', { name: `Gone ${randomUUID().slice(0, 8)}` })
  ).json()) as { workspace: { id: string } };
  const project = (await (
    await post(a, `/api/workspaces/${ws.workspace.id}/projects`, { name: 'Gone', key: 'GN' })
  ).json()) as { project: { id: string } };
  const board = (await (
    await a.request.get(`/api/projects/${project.project.id}/board`)
  ).json()) as { columns: { id: string }[] };
  const ids: string[] = [];
  for (const title of ['First', 'Doomed', 'Third']) {
    const created = (await (
      await post(a, `/api/columns/${board.columns[0]?.id}/cards`, { title })
    ).json()) as { card: { id: string } };
    ids.push(created.card.id);
  }
  const invite = (await (
    await post(a, `/api/workspaces/${ws.workspace.id}/invites`, {
      role: 'member',
      expiresInDays: 1,
    })
  ).json()) as { link: string };
  const accepted = await post(b, `/api/invites/${invite.link.split('/invite/')[1]}/accept`, {});
  expect(accepted.status()).toBe(200);

  await b.goto(`/projects/${project.project.id}`);
  await expect(b.getByTestId('connection-status')).toHaveText('Connected');
  await expect(b.getByRole('link', { name: /GN-2 Doomed/ })).toBeVisible();

  // B is offline, so the delete event cannot cancel the drag; A deletes the card meanwhile.
  await b.context().setOffline(true);
  await expect(b.getByTestId('connection-status')).toHaveText('Offline');
  const deleted = await a.request.delete(`/api/cards/${ids[1]}`, { headers: { origin: ORIGIN } });
  expect(deleted.status()).toBe(204);

  await b.getByRole('button', { name: 'Move card GN-2' }).focus();
  // Wait for each announcement so every key lands after dnd-kit has handled the previous one.
  const polite = b.getByTestId('live-polite');
  await b.keyboard.press('Space');
  await expect(polite).toContainText('Picked up');
  await b.keyboard.press('ArrowRight');
  await expect(polite).toContainText('moved to In progress');
  await b.keyboard.press('Space');
  await expect(polite).toContainText('dropped in In progress');

  await b.context().setOffline(false);
  await expect(b.getByTestId('live-assertive')).toHaveText(
    "Could not move Card GN-2 'Doomed': it no longer exists.",
    { timeout: 20_000 },
  );
  await expect(b.getByTestId('live-assertive')).not.toContainText('It is back in');
  await expect(b.getByRole('link', { name: /GN-2/ })).toHaveCount(0);
  // Focus is on a tile or a column heading, never on body.
  await expect
    .poll(() =>
      b.evaluate(
        () =>
          document.activeElement?.id.startsWith('card-tile-') ||
          document.activeElement?.id.startsWith('column-title-'),
      ),
    )
    .toBe(true);
});
