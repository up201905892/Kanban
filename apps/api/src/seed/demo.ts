import { keysBetween, toCalendarDate, type ActivityEventData } from '@kanban/shared';
import type { PrismaClient } from '../db.js';
import { hashPassword } from '../modules/auth/password.js';

/** Local development and demos only (the CLI refuses to run in production); not real secrets. */
export const DEMO_PASSWORD = 'demo-password-1234';
export const DEMO_OWNER_EMAIL = 'alice@demo.example';
export const DEMO_MEMBER_EMAIL = 'bob@demo.example';
export const DEMO_WORKSPACE_NAME = 'Demo workspace';

const COLUMN_NAMES = ['Backlog', 'To do', 'In progress', 'Review', 'Done'] as const;
type ColumnName = (typeof COLUMN_NAMES)[number];
type Priority = 'none' | 'low' | 'medium' | 'high' | 'urgent';
type SprintKey = 's1' | 's2';

interface Move {
  /** Days before today (0 = today). */
  day: number;
  to: ColumnName;
}

interface CardSpec {
  title: string;
  estimate: number | null;
  priority: Priority;
  assignee: 'alice' | 'bob' | null;
  /** Day the card was created (days before today) and the column it started in. */
  createdDay: number;
  startsIn: ColumnName;
  moves: Move[];
  /** Sprint membership over time. `removeDay` is set when the card left the sprint again. */
  sprints: { sprint: SprintKey; addDay: number; removeDay?: number }[];
}

// Sprint 1 ran 20 to 7 days ago and was closed; sprint 2 started 6 days ago and is active.
const S1 = { start: -20, end: -7, closedAt: -7 } as const;
const S2 = { start: -6, end: 7 } as const;

const CARDS: CardSpec[] = [
  // Sprint 1: finished cards (26 committed, 21 completed, one card returned to the backlog).
  {
    title: 'Set up the project skeleton',
    estimate: 3,
    priority: 'high',
    assignee: 'alice',
    createdDay: -25,
    startsIn: 'To do',
    moves: [
      { day: -19, to: 'In progress' },
      { day: -17, to: 'Done' },
    ],
    sprints: [{ sprint: 's1', addDay: -21 }],
  },
  {
    title: 'Sign-up and login pages',
    estimate: 5,
    priority: 'high',
    assignee: 'bob',
    createdDay: -25,
    startsIn: 'To do',
    moves: [
      { day: -18, to: 'In progress' },
      { day: -14, to: 'Review' },
      { day: -12, to: 'Done' },
    ],
    sprints: [{ sprint: 's1', addDay: -21 }],
  },
  {
    title: 'Create a workspace',
    estimate: 3,
    priority: 'medium',
    assignee: 'alice',
    createdDay: -25,
    startsIn: 'To do',
    moves: [
      { day: -16, to: 'In progress' },
      { day: -13, to: 'Done' },
    ],
    sprints: [{ sprint: 's1', addDay: -21 }],
  },
  {
    title: 'Invite teammates with a link',
    estimate: 5,
    priority: 'medium',
    assignee: 'bob',
    createdDay: -24,
    startsIn: 'To do',
    moves: [
      { day: -13, to: 'In progress' },
      { day: -10, to: 'Review' },
      { day: -9, to: 'Done' },
    ],
    sprints: [{ sprint: 's1', addDay: -21 }],
  },
  {
    title: 'Board with columns and cards',
    estimate: 8,
    priority: 'urgent',
    assignee: 'alice',
    createdDay: -24,
    startsIn: 'To do',
    moves: [
      { day: -15, to: 'In progress' },
      { day: -9, to: 'Review' },
      { day: -8, to: 'Done' },
    ],
    sprints: [{ sprint: 's1', addDay: -21 }],
  },
  {
    title: 'Card labels',
    estimate: 2,
    priority: 'low',
    assignee: 'bob',
    createdDay: -22,
    startsIn: 'To do',
    moves: [{ day: -11, to: 'Done' }],
    sprints: [{ sprint: 's1', addDay: -21 }],
  },
  {
    // Not finished in sprint 1: returned to the backlog at close, then planned in sprint 2.
    title: 'Drag and drop between columns',
    estimate: 5,
    priority: 'high',
    assignee: 'alice',
    createdDay: -22,
    startsIn: 'To do',
    moves: [{ day: -8, to: 'In progress' }],
    sprints: [
      { sprint: 's1', addDay: -21, removeDay: -7 },
      { sprint: 's2', addDay: -7 },
    ],
  },
  // Sprint 2: committed on its first day.
  {
    title: 'Real-time card editing',
    estimate: 8,
    priority: 'urgent',
    assignee: 'bob',
    createdDay: -12,
    startsIn: 'To do',
    moves: [
      { day: -5, to: 'In progress' },
      { day: -2, to: 'Review' },
    ],
    sprints: [{ sprint: 's2', addDay: -7 }],
  },
  {
    title: 'Presence: who is on the board',
    estimate: 3,
    priority: 'medium',
    assignee: 'alice',
    createdDay: -12,
    startsIn: 'To do',
    moves: [
      { day: -4, to: 'In progress' },
      { day: -3, to: 'Done' },
    ],
    sprints: [{ sprint: 's2', addDay: -7 }],
  },
  {
    title: 'Sprint planning view',
    estimate: 5,
    priority: 'medium',
    assignee: 'bob',
    createdDay: -12,
    startsIn: 'To do',
    moves: [
      { day: -5, to: 'In progress' },
      { day: -4, to: 'Review' },
      { day: -1, to: 'Done' },
    ],
    sprints: [{ sprint: 's2', addDay: -7 }],
  },
  {
    title: 'Card activity history',
    estimate: 3,
    priority: 'low',
    assignee: 'alice',
    createdDay: -12,
    startsIn: 'To do',
    moves: [{ day: -3, to: 'In progress' }],
    sprints: [{ sprint: 's2', addDay: -7 }],
  },
  {
    title: 'Sprint burndown chart',
    estimate: 5,
    priority: 'high',
    assignee: 'bob',
    createdDay: -12,
    startsIn: 'To do',
    moves: [],
    sprints: [{ sprint: 's2', addDay: -7 }],
  },
  {
    // Added after the sprint started (scope change visible in the burndown).
    title: 'Keyboard shortcuts help',
    estimate: 2,
    priority: 'low',
    assignee: 'alice',
    createdDay: -3,
    startsIn: 'To do',
    moves: [{ day: -2, to: 'Done' }],
    sprints: [{ sprint: 's2', addDay: -3 }],
  },
  // Backlog.
  {
    title: 'Export a sprint report',
    estimate: 5,
    priority: 'low',
    assignee: null,
    createdDay: -10,
    startsIn: 'Backlog',
    moves: [],
    sprints: [],
  },
  {
    title: 'Dark theme',
    estimate: 3,
    priority: 'none',
    assignee: null,
    createdDay: -9,
    startsIn: 'Backlog',
    moves: [],
    sprints: [],
  },
  {
    title: 'Card templates',
    estimate: null,
    priority: 'none',
    assignee: null,
    createdDay: -2,
    startsIn: 'Backlog',
    moves: [],
    sprints: [],
  },
];

export interface DemoSeed {
  /** False when the demo workspace already existed and nothing was changed. */
  created: boolean;
  workspaceId: string;
  projectId: string;
}

/** A UTC instant `day` days from today at the given hour. */
function instant(today: Date, day: number, hour: number): Date {
  return new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + day, hour),
  );
}

const calendarDate = (today: Date, day: number): Date =>
  new Date(`${toCalendarDate(instant(today, day, 0))}T00:00:00.000Z`);

/**
 * Creates the demo workspace: two users, a project, a closed sprint and an active sprint with
 * history, so the burndown and velocity charts show real data. Dates are relative to `now`, so the
 * active sprint is always in progress. Safe to run twice: when the demo workspace exists (an owner
 * membership of the demo owner in a workspace with its name) nothing is changed.
 */
export async function seedDemo(prisma: PrismaClient, now: Date = new Date()): Promise<DemoSeed> {
  const existing = await prisma.workspace.findFirst({
    where: {
      name: DEMO_WORKSPACE_NAME,
      memberships: { some: { role: 'owner', user: { email: DEMO_OWNER_EMAIL } } },
    },
    include: { projects: { select: { id: true }, take: 1 } },
  });
  if (existing) {
    return {
      created: false,
      workspaceId: existing.id,
      projectId: existing.projects[0]?.id ?? '',
    };
  }

  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const alice =
    (await prisma.user.findUnique({ where: { email: DEMO_OWNER_EMAIL } })) ??
    (await prisma.user.create({
      data: { email: DEMO_OWNER_EMAIL, name: 'Alice Demo', passwordHash },
    }));
  const bob =
    (await prisma.user.findUnique({ where: { email: DEMO_MEMBER_EMAIL } })) ??
    (await prisma.user.create({
      data: { email: DEMO_MEMBER_EMAIL, name: 'Bob Demo', passwordHash },
    }));
  const people = { alice, bob };

  return prisma.$transaction(async (tx) => {
    const workspace = await tx.workspace.create({
      data: {
        name: DEMO_WORKSPACE_NAME,
        memberships: {
          create: [
            { userId: alice.id, role: 'owner' },
            { userId: bob.id, role: 'member' },
          ],
        },
      },
    });
    const project = await tx.project.create({
      data: {
        workspaceId: workspace.id,
        name: 'Kanban demo',
        key: 'DEMO',
        nextCardNumber: CARDS.length + 1,
      },
    });
    const board = await tx.board.create({ data: { projectId: project.id } });
    const columnKeys = keysBetween(null, null, COLUMN_NAMES.length);
    const columns = new Map<ColumnName, { id: string; name: string }>();
    for (const [index, name] of COLUMN_NAMES.entries()) {
      const column = await tx.column.create({
        data: {
          boardId: board.id,
          name,
          position: columnKeys[index] as string,
          isDone: name === 'Done',
        },
      });
      columns.set(name, { id: column.id, name });
    }
    const column = (name: ColumnName): { id: string; name: string } => {
      const found = columns.get(name);
      if (!found) throw new Error(`Unknown column ${name}`);
      return found;
    };

    const sprint1 = await tx.sprint.create({
      data: {
        projectId: project.id,
        name: 'Sprint 1',
        goal: 'Accounts, workspaces and a first board',
        startDate: calendarDate(now, S1.start),
        endDate: calendarDate(now, S1.end),
        status: 'closed',
        closedAt: instant(now, S1.closedAt, 17),
      },
    });
    const sprint2 = await tx.sprint.create({
      data: {
        projectId: project.id,
        name: 'Sprint 2',
        goal: 'Collaborate in real time and plan sprints',
        startDate: calendarDate(now, S2.start),
        endDate: calendarDate(now, S2.end),
        status: 'active',
      },
    });
    const sprints = { s1: sprint1, s2: sprint2 };

    // Final column and sprint of every card, then the rows and their history.
    const finalColumn = (spec: CardSpec): ColumnName => spec.moves.at(-1)?.to ?? spec.startsIn;
    const finalSprint = (spec: CardSpec): SprintKey | null => {
      const open = spec.sprints.find((s) => s.removeDay === undefined);
      return open ? open.sprint : null;
    };
    const perColumn = new Map<ColumnName, number>();
    const positions = new Map<ColumnName, string[]>();
    for (const name of COLUMN_NAMES) {
      const count = CARDS.filter((c) => finalColumn(c) === name).length;
      positions.set(name, keysBetween(null, null, Math.max(count, 1)));
    }

    const cardIds: string[] = [];
    for (const [index, spec] of CARDS.entries()) {
      const name = finalColumn(spec);
      const slot = perColumn.get(name) ?? 0;
      perColumn.set(name, slot + 1);
      const sprintKey = finalSprint(spec);
      const author = spec.assignee ? people[spec.assignee] : alice;
      const card = await tx.card.create({
        data: {
          boardId: board.id,
          columnId: column(name).id,
          number: index + 1,
          title: spec.title,
          description: `Demo card: ${spec.title.toLowerCase()}.`,
          position: positions.get(name)?.[slot] as string,
          createdById: author.id,
          assigneeId: spec.assignee ? people[spec.assignee].id : null,
          priority: spec.priority,
          estimate: spec.estimate,
          sprintId: sprintKey ? sprints[sprintKey].id : null,
          createdAt: instant(now, spec.createdDay, 9),
        },
      });
      cardIds.push(card.id);

      const events: { at: Date; event: ActivityEventData }[] = [
        {
          at: instant(now, spec.createdDay, 9),
          event: {
            type: 'created',
            data: {
              title: spec.title,
              column: { columnId: column(spec.startsIn).id, columnName: spec.startsIn },
            },
          },
        },
      ];
      for (const membership of spec.sprints) {
        const target = sprints[membership.sprint];
        events.push({
          at: instant(now, membership.addDay, 10),
          event: { type: 'sprint_added', data: { sprintId: target.id, sprintName: target.name } },
        });
        if (membership.removeDay !== undefined) {
          events.push({
            at: instant(now, membership.removeDay, 17),
            event: {
              type: 'sprint_removed',
              data: { sprintId: target.id, sprintName: target.name, reason: 'sprint_closed' },
            },
          });
        }
      }
      let from = spec.startsIn;
      for (const move of spec.moves) {
        events.push({
          at: instant(now, move.day, 14),
          event: {
            type: 'moved',
            data: { fromColumnId: column(from).id, toColumnId: column(move.to).id },
          },
        });
        from = move.to;
      }
      await tx.activityEvent.createMany({
        data: events.map(({ at, event }) => ({
          cardId: card.id,
          actorId: author.id,
          type: event.type,
          data: event.data,
          createdAt: at,
        })),
      });
    }

    // Sprint history: what each sprint began with and how sprint 1 ended.
    const startedWith = (key: SprintKey, startDay: number) =>
      CARDS.flatMap((spec, i) => {
        const membership = spec.sprints.find((s) => s.sprint === key);
        if (!membership || membership.addDay > startDay) return [];
        // Column the card was in at the start of the sprint.
        let at: ColumnName = spec.startsIn;
        for (const move of spec.moves) if (move.day <= startDay) at = move.to;
        return [{ cardId: cardIds[i] as string, columnId: column(at).id, estimate: spec.estimate }];
      });
    const points = (cards: { estimate: number | null }[]): number =>
      cards.reduce((sum, c) => sum + (c.estimate ?? 0), 0);

    const s1Start = startedWith('s1', S1.start);
    const s2Start = startedWith('s2', S2.start);
    const s1Done = CARDS.flatMap((spec, i) =>
      spec.sprints.some((s) => s.sprint === 's1' && s.removeDay === undefined)
        ? [{ id: cardIds[i] as string, estimate: spec.estimate }]
        : [],
    );
    const returned = CARDS.flatMap((spec, i) =>
      spec.sprints.some((s) => s.sprint === 's1' && s.removeDay !== undefined)
        ? [cardIds[i] as string]
        : [],
    );
    const committed1 = points(s1Start);
    const completed1 = points(s1Done);
    await tx.sprint.update({
      where: { id: sprint1.id },
      data: { committedPoints: committed1, completedPoints: completed1 },
    });
    await tx.sprint.update({
      where: { id: sprint2.id },
      data: { committedPoints: points(s2Start) },
    });
    await tx.sprintEvent.createMany({
      data: [
        {
          sprintId: sprint1.id,
          actorId: alice.id,
          type: 'sprint_started',
          data: { committedPoints: committed1, cards: s1Start },
          createdAt: instant(now, S1.start, 9),
        },
        {
          sprintId: sprint1.id,
          actorId: alice.id,
          type: 'sprint_closed',
          data: {
            completedCards: s1Done.length,
            completedPoints: completed1,
            returnedCards: returned.length,
            returnedCardIds: returned,
          },
          createdAt: instant(now, S1.closedAt, 17),
        },
        {
          sprintId: sprint2.id,
          actorId: alice.id,
          type: 'sprint_started',
          data: { committedPoints: points(s2Start), cards: s2Start },
          createdAt: instant(now, S2.start, 9),
        },
      ],
    });
    return { created: true, workspaceId: workspace.id, projectId: project.id };
  });
}
