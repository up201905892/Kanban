import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../App';
import { createTestRouter } from '../../router';
import { jsonResponse, stubFetch, USER } from '../../test-utils/fetch';

const WID = '0192f000-0000-7000-8000-000000000001';
const PID = '0192f000-0000-7000-8000-0000000000a1';
const BID = '0192f000-0000-7000-8000-0000000000b1';
const NOW = '2026-11-10T10:00:00.000Z';

const id = (n: number) => `0192f000-0000-7000-8000-${String(n).padStart(12, '0')}`;
const COLUMNS = [
  { id: id(101), boardId: BID, name: 'To do', position: 'a0', isDone: false },
  { id: id(102), boardId: BID, name: 'Doing', position: 'a1', isDone: false },
  { id: id(103), boardId: BID, name: 'Empty', position: 'a2', isDone: false },
  { id: id(104), boardId: BID, name: 'Done', position: 'a3', isDone: true },
];
const card = (n: number, columnId: string, position: string) => ({
  id: id(n),
  columnId,
  number: n,
  title: `Card ${n}`,
  position,
  version: 1,
  assigneeId: null,
  priority: 'none',
  estimate: null,
  sprintId: null,
  labelIds: [],
});
const CARDS = [
  card(1, id(101), 'a1'),
  card(2, id(101), 'a2'),
  card(3, id(101), 'a3'),
  card(4, id(102), 'a1'),
  card(5, id(104), 'a1'),
];

async function openBoard() {
  stubFetch({
    'GET /api/auth/me': () => jsonResponse(200, { user: USER }),
    'GET /api/workspaces': () => jsonResponse(200, { workspaces: [] }),
    [`GET /api/workspaces/${WID}/members`]: () => jsonResponse(200, { members: [] }),
    [`GET /api/workspaces/${WID}`]: () =>
      jsonResponse(200, { workspace: { id: WID, name: 'Acme', createdAt: NOW, role: 'owner' } }),
    [`GET /api/projects/${PID}`]: () =>
      jsonResponse(200, {
        project: { id: PID, workspaceId: WID, name: 'Big', key: 'KB', createdAt: NOW },
      }),
    [`GET /api/projects/${PID}/board`]: () =>
      jsonResponse(200, {
        board: { id: BID, projectId: PID },
        columns: COLUMNS,
        cards: CARDS,
        sprints: [],
        labels: [],
      }),
  });
  const user = userEvent.setup();
  render(<App router={createTestRouter([`/projects/${PID}`])} />);
  await screen.findByRole('region', { name: 'Column To do' });
  return { user };
}

const column = (name: string) => screen.getByRole('region', { name: `Column ${name}` });

describe('jump between columns (KB-048)', () => {
  it('lists one link per column with its card count and focuses the first tile', async () => {
    const { user } = await openBoard();
    const nav = screen.getByRole('navigation', { name: 'Jump to column' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((l) => l.textContent),
    ).toEqual(['To do, 3 cards', 'Doing, 1 card', 'Empty, 0 cards', 'Done, 1 card']);

    await user.click(within(nav).getByRole('link', { name: 'Done, 1 card' }));
    expect(within(column('Done')).getByRole('link', { name: 'KB-5 Card 5' })).toHaveFocus();

    await user.click(within(nav).getByRole('link', { name: 'Empty, 0 cards' }));
    expect(within(column('Empty')).getByRole('heading', { name: 'Empty' })).toHaveFocus();
  });

  it('moves focus to the same index in the next or previous column, clamped, or to the heading', async () => {
    const { user } = await openBoard();
    within(column('To do')).getByRole('link', { name: 'KB-3 Card 3' }).focus();

    await user.keyboard('{ArrowRight}');
    await waitFor(() =>
      expect(within(column('Doing')).getByRole('link', { name: 'KB-4 Card 4' })).toHaveFocus(),
    );
    await user.keyboard('{ArrowRight}');
    expect(within(column('Empty')).getByRole('heading', { name: 'Empty' })).toHaveFocus();

    within(column('Doing')).getByRole('link', { name: 'KB-4 Card 4' }).focus();
    await user.keyboard('{ArrowLeft}');
    await waitFor(() =>
      expect(within(column('To do')).getByRole('link', { name: 'KB-1 Card 1' })).toHaveFocus(),
    );
    // First column: nothing happens.
    await user.keyboard('{ArrowLeft}');
    expect(within(column('To do')).getByRole('link', { name: 'KB-1 Card 1' })).toHaveFocus();
  });
});
