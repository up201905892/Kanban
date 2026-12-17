import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import {
  cardReference,
  columnNameSchema,
  daysRemainingLabel,
  moveNeighbours,
  type BoardResponse,
  type CardSummary,
  type Column,
  type Member,
  type MoveDirection,
  type Project,
} from '@kanban/shared';
import {
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  Select,
  Spinner,
  TextField,
  useAnnounce,
} from '../../components';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { AddCard, addCardButtonId } from '../cards/AddCard';
import { CardDialog } from '../cards/CardDialog';
import { useCreateCard, useDeleteCard, useMoveCard } from '../cards/api';
import { useCurrentUser } from '../auth/api/auth';
import { dateRangeLabel, localToday } from '../sprints/planning';
import { useMembers } from '../members/api';
import { ConnectionStatus } from '../connection/ConnectionStatus';
import { isOffline, replayFailureMessage } from '../connection/messages';
import { PresenceContext } from '../presence/PresenceContext';
import { PresenceList } from '../presence/PresenceList';
import { CARD_KEYS_HELP_ID, CardOverlay, ColumnCards, cardHandleId, cardTileId } from './CardList';
import { jumpLinkLabel, targetIndexInColumn } from './column-jump';
import { edgeTarget, isEdgeKey } from './edge-move';
import { ColumnMenu, type ColumnMenuItem } from './ColumnMenu';
import { useBoard, useCreateColumn, useDeleteColumn, useUpdateColumn } from './api';
import { cardsOf, isOwnSpot, layoutOf, neighboursAt, sortColumns } from './ordering';
import { useBoardEvents } from './useBoardEvents';
import { tombstonesOf } from './tombstones';
import { isApiError } from '../../lib/api';
import { useQueryClient } from '@tanstack/react-query';

/** Which column of a drag layout holds `id` (a card id) or is `id` (a column id). */
function containerOf(layout: Record<string, string[]>, id: string): string | undefined {
  if (id in layout) return id;
  return Object.keys(layout).find((columnId) => layout[columnId]?.includes(id));
}

const DRAG_INSTRUCTIONS =
  'To pick up a card, press Space or Enter on its move handle, or Space on the card. While moving, ' +
  'use the arrow keys to change column or position, Home or End to move it to the top or bottom ' +
  'of the column, Space or Enter to drop, and Escape to cancel.';

// Announcements go through the app announcer (one live region for everything), not dnd-kit's own.
const SILENT_ANNOUNCEMENTS = {
  onDragStart: () => undefined,
  onDragOver: () => undefined,
  onDragEnd: () => undefined,
  onDragCancel: () => undefined,
};

const POINTER_SENSOR_OPTIONS = { activationConstraint: { distance: 5 } };

const triggerIdOf = (columnId: string) => `column-menu-${columnId}`;
const columnTitleId = (columnId: string) => `column-title-${columnId}`;
const ADD_BUTTON_ID = 'add-column-button';

const validate = (name: string): string | undefined => {
  const parsed = columnNameSchema.safeParse(name);
  return parsed.success ? undefined : (parsed.error.issues[0]?.message ?? 'Invalid name');
};

interface ColumnTitleProps {
  column: Column;
  canManage: boolean;
  editing: boolean;
  onStartEdit: () => void;
  onCancel: () => void;
  onSave: (name: string) => void;
}

/** The column name: a heading, and for managers an inline editor (Enter saves, Escape cancels). */
function ColumnTitle({
  column,
  canManage,
  editing,
  onStartEdit,
  onCancel,
  onSave,
}: ColumnTitleProps) {
  if (editing) return <ColumnNameEditor column={column} onCancel={onCancel} onSave={onSave} />;
  return (
    <h2 className="column-title" id={columnTitleId(column.id)} tabIndex={-1}>
      {canManage ? (
        <button type="button" onClick={onStartEdit} title="Rename column">
          {column.name}
        </button>
      ) : (
        column.name
      )}
      {column.isDone && <span className="badge"> (Done column)</span>}
    </h2>
  );
}

interface ColumnNameEditorProps {
  column: Column;
  onCancel: () => void;
  onSave: (name: string) => void;
}

/** Mounted only while editing, so its state always starts from the current name. */
function ColumnNameEditor({ column, onCancel, onSave }: ColumnNameEditorProps) {
  const [value, setValue] = useState(column.name);
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);
  const finished = useRef(false);
  const errorId = useId();

  useLayoutEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const submit = () => {
    if (finished.current) return;
    const problem = validate(value);
    if (problem) {
      setError(problem);
      inputRef.current?.focus();
      return;
    }
    finished.current = true;
    const name = value.trim();
    if (name === column.name) onCancel();
    else onSave(name);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      finished.current = true;
      onCancel();
    }
  };

  return (
    <form
      className="column-title"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        submit();
      }}
    >
      <input
        ref={inputRef}
        value={value}
        aria-label={`Name of column ${column.name}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={submit}
      />
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </form>
  );
}

interface AddColumnProps {
  onAdd: (name: string) => void;
}

function AddColumn({ onAdd }: AddColumnProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    setName('');
    setError(undefined);
    // The button is re-rendered after the form closes; focus it on the next frame.
    requestAnimationFrame(() => buttonRef.current?.focus());
  };

  if (!open) {
    return (
      <button ref={buttonRef} id={ADD_BUTTON_ID} type="button" onClick={() => setOpen(true)}>
        Add column
      </button>
    );
  }

  return (
    <form
      aria-label="Add column"
      onSubmit={(event) => {
        event.preventDefault();
        const problem = validate(name);
        if (problem) {
          setError(problem);
          inputRef.current?.focus();
          return;
        }
        onAdd(name.trim());
        close();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          close();
        }
      }}
    >
      <TextField
        ref={inputRef}
        label="Column name"
        value={name}
        error={error}
        onChange={(event) => setName(event.target.value)}
      />
      <div className="dialog-actions">
        <Button type="submit">Add</Button>
        <Button onClick={close}>Cancel</Button>
      </div>
    </form>
  );
}

interface DeleteColumnBodyProps {
  column: Column;
  otherColumns: Column[];
  cardCount: number;
  onConfirm: (moveCardsTo: string | undefined) => void;
  onCancel: () => void;
}

/** Mounted only while the dialog is open, so the chosen destination always starts fresh. */
function DeleteColumnBody({
  column,
  otherColumns,
  cardCount,
  onConfirm,
  onCancel,
}: DeleteColumnBodyProps) {
  const [moveTo, setMoveTo] = useState(otherColumns[0]?.id ?? '');
  const hasCards = cardCount > 0;
  return (
    <>
      {hasCards ? (
        <>
          <p>
            This column has {cardCount} {cardCount === 1 ? 'card' : 'cards'}. They are not deleted:
            they move to the end of the column you choose.
          </p>
          <Select
            label="Move cards to"
            value={moveTo}
            options={otherColumns.map((c) => ({ value: c.id, label: c.name }))}
            onChange={(event) => setMoveTo(event.target.value)}
          />
        </>
      ) : (
        <p>The column {column.name} is empty. It is removed from the board.</p>
      )}
      <div className="dialog-actions">
        <Button onClick={() => onConfirm(hasCards ? moveTo : undefined)}>Delete column</Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </>
  );
}

const NO_MEMBERS: Member[] = [];

export interface BoardViewProps {
  project: Project;
  /** True for owners and members (`board:manage`); viewers get a read-only board. */
  canManage: boolean;
  /** True for owners and members (`card:edit`); viewers cannot add, edit or delete cards. */
  canEditCards: boolean;
  /** Number of the card named by the address (`/projects/:pid/cards/:number`), if any. */
  openCardNumber?: number | undefined;
  /** Closes the card dialog (the page removes the card from the address). */
  onCloseCard: () => void;
}

export function BoardView({
  project,
  canManage,
  canEditCards,
  openCardNumber,
  onCloseCard,
}: BoardViewProps) {
  const announce = useAnnounce();
  const tombstones = tombstonesOf(useQueryClient());
  const board = useBoard(project.id);
  // Names for the assignee initials and the card dialog; the board still works without them.
  const members = useMembers(project.workspaceId).data ?? NO_MEMBERS;
  const boardId = board.data?.board.id ?? '';
  const createColumn = useCreateColumn(project.id, boardId);
  const updateColumn = useUpdateColumn(project.id);
  const deleteColumn = useDeleteColumn(project.id);
  const createCard = useCreateCard(project.id);
  const deleteCard = useDeleteCard(project.id);
  const moveCard = useMoveCard(project.id);
  // The options are module constants so the sensors (and the listeners dnd-kit derives from them)
  // keep their identity between renders: tiles are memoized on them.
  // Home and End while a card is held (KB-049): the latest handler is read through a ref so the
  // sensor options below keep their identity.
  const edgeKeyRef = useRef<(key: 'Home' | 'End', overId: string | null) => string | null>(
    () => null,
  );
  const keyboardOptions = useMemo(
    () => ({
      coordinateGetter: ((event, args) => {
        if (!isEdgeKey(event.key)) return sortableKeyboardCoordinates(event, args);
        const { droppableRects, collisionRect, over } = args.context;
        const targetId = edgeKeyRef.current(event.key, over ? String(over.id) : null);
        const rect = targetId ? droppableRects.get(targetId) : undefined;
        if (!rect) return args.currentCoordinates;
        // The held card takes the spot of the first card (its top) or of the last one (its bottom).
        const height = collisionRect?.height ?? rect.height;
        return { x: rect.left, y: event.key === 'Home' ? rect.top : rect.bottom - height };
      }) satisfies KeyboardCoordinateGetter,
    }),
    [],
  );
  const sensors = useSensors(
    useSensor(PointerSensor, POINTER_SENSOR_OPTIONS),
    useSensor(KeyboardSensor, keyboardOptions),
  );
  // While a card is being dragged: the ids of every column in the order the drag currently shows,
  // the card being held and where it started (for Escape and for "nothing changed").
  const [layout, setLayout] = useState<Record<string, string[]> | null>(null);
  const [heldId, setHeldId] = useState<string | null>(null);
  const origin = useRef<{ columnId: string; index: number } | null>(null);
  // False until the held card has been over anything but itself: hovering its own spot right
  // after pick-up is not a move and must not overwrite the "Picked up" announcement.
  const leftOwnSpot = useRef(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Column | null>(null);
  const focusAfterRender = useRef<string | null>(null);

  // Columns register a function that scrolls one of their cards into view: with a virtualized list
  // the card to focus may not be in the DOM yet.
  const reveals = useRef(new Map<string, (cardId: string) => boolean>());
  const registerReveal = useCallback((columnId: string, reveal: (cardId: string) => boolean) => {
    reveals.current.set(columnId, reveal);
    return () => {
      if (reveals.current.get(columnId) === reveal) reveals.current.delete(columnId);
    };
  }, []);

  /** Focuses an element by id; a card tile or handle that is not rendered is scrolled to first. */
  function focusById(id: string, attempts = 8): void {
    const element = document.getElementById(id);
    if (element) {
      element.focus();
      return;
    }
    const cardId = /^card-(?:tile|handle)-(.+)$/.exec(id)?.[1];
    if (!cardId || attempts <= 0) return;
    for (const reveal of reveals.current.values()) if (reveal(cardId)) break;
    requestAnimationFrame(() => focusById(id, attempts - 1));
  }

  // Latest focus helper, columns and card ids, read by the stable sideways-navigation callbacks
  // below (a new callback identity would re-render every tile).
  const focusByIdRef = useRef(focusById);
  focusByIdRef.current = focusById;
  const jumpData = useRef<{ columns: Column[]; idsOf: (columnId: string) => string[] }>({
    columns: [],
    idsOf: () => [],
  });

  /** Moves focus to a column: its tile at `index` (clamped), or its heading when it is empty. */
  const focusColumn = useCallback((columnId: string, index: number) => {
    const ids = jumpData.current.idsOf(columnId);
    const target = targetIndexInColumn(index, ids.length);
    const id = target === 'heading' ? undefined : ids[target];
    if (id) focusByIdRef.current(cardTileId(id));
    else document.getElementById(columnTitleId(columnId))?.focus();
    // Bring the column into view in the horizontal board container.
    document
      .getElementById(columnTitleId(columnId))
      ?.closest('.board-column')
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, []);

  /** ArrowLeft/ArrowRight on a tile: the tile at the same index in the neighbouring column. */
  const stepColumn = useCallback(
    (columnId: string, index: number, direction: -1 | 1) => {
      const list = jumpData.current.columns;
      const next = list[list.findIndex((c) => c.id === columnId) + direction];
      if (next) focusColumn(next.id, index);
    },
    [focusColumn],
  );

  // Keyed DOM nodes that move can lose focus; put it back where the user was.
  useLayoutEffect(() => {
    const id = focusAfterRender.current;
    if (id) {
      focusAfterRender.current = null;
      focusById(id);
    }
  });

  const [deletedBy, setDeletedBy] = useState<{ number: number; name: string } | null>(null);
  // "Active sprint only" (KB-022): null follows the default (on while a sprint is active).
  const [sprintFilter, setSprintFilter] = useState<boolean | null>(null);

  // Other people's moves and deletions (KB-018): announced only where they matter to this user.
  const user = useCurrentUser().data ?? null;
  const self = useMemo(() => (user ? { id: user.id, name: user.name } : null), [user]);
  const presence = useBoardEvents(
    project.id,
    boardId,
    ({ change, before, after }) => {
      const who = members.find((m) => m.userId === change.actorId)?.name ?? 'someone';
      if (change.kind === 'deleted') {
        if (change.number === openCardNumber) {
          setDeletedBy({ number: change.number, name: who });
          announce(`Card ${cardReference(project.key, change.number)} was deleted by ${who}`);
        }
        return;
      }
      const { card } = change;
      const indexIn = (b: BoardResponse) =>
        cardsOf(b, card.columnId).findIndex((c) => c.id === card.id);
      const previous = before.cards.find((c) => c.id === card.id);
      // A sibling that was only respaced keeps its place in the list: nothing to announce.
      if (previous?.columnId === card.columnId && indexIn(before) === indexIn(after)) return;
      const active = document.activeElement;
      const focusedId = active?.id;
      if (focusedId !== cardTileId(card.id) && focusedId !== cardHandleId(card.id)) return;
      focusAfterRender.current = focusedId;
      const column = after.columns.find((c) => c.id === change.toColumnId)?.name ?? '';
      announce(`Card ${cardReference(project.key, card.number)} was moved to ${column} by ${who}`);
    },
    self,
  );

  if (board.isPending) return <Spinner label="Loading board" />;
  if (board.isError) {
    return (
      <ErrorState
        title="Board unavailable"
        message={board.error.message}
        onRetry={() => void board.refetch()}
      />
    );
  }

  const columns = sortColumns(board.data.columns);
  const failed = (action: string) => (error: Error) =>
    announce(`${action}: ${error.message}`, 'assertive');

  function addColumn(name: string) {
    createColumn.mutate(
      { id: crypto.randomUUID(), name },
      {
        onSuccess: () => announce(`Column ${name} added`),
        onError: failed('Could not add the column'),
      },
    );
  }

  function rename(column: Column, name: string) {
    setEditingId(null);
    focusAfterRender.current = triggerIdOf(column.id);
    updateColumn.mutate(
      { id: column.id, patch: { name } },
      {
        onSuccess: () => announce(`Column renamed to ${name}`),
        onError: failed('Could not rename the column'),
      },
    );
  }

  function move(column: Column, direction: MoveDirection) {
    const neighbours = moveNeighbours(
      columns.map((c) => c.id),
      column.id,
      direction,
    );
    if (!neighbours) return;
    focusAfterRender.current = triggerIdOf(column.id);
    const target = columns.findIndex((c) => c.id === column.id) + (direction === 'left' ? -1 : 1);
    updateColumn.mutate(
      { id: column.id, patch: neighbours },
      {
        onSuccess: () =>
          announce(`Column ${column.name} moved to position ${target + 1} of ${columns.length}`),
        onError: failed('Could not move the column'),
      },
    );
  }

  function markDone(column: Column) {
    focusAfterRender.current = triggerIdOf(column.id);
    updateColumn.mutate(
      { id: column.id, patch: { isDone: true } },
      {
        onSuccess: () => announce(`Column ${column.name} is now the Done column`),
        onError: failed('Could not mark the column as Done'),
      },
    );
  }

  function confirmDelete(moveCardsTo: string | undefined) {
    const column = deleting;
    if (!column) return;
    setDeleting(null);
    focusAfterRender.current = ADD_BUTTON_ID;
    const destination = columns.find((c) => c.id === moveCardsTo);
    const moved = cardsOf(board.data as BoardResponse, column.id).length;
    deleteColumn.mutate(
      { id: column.id, ...(moveCardsTo && { moveCardsTo }) },
      {
        onSuccess: () =>
          announce(
            destination && moved > 0
              ? `Column ${column.name} deleted; ${moved} ${moved === 1 ? 'card' : 'cards'} moved to ${destination.name}`
              : `Column ${column.name} deleted`,
          ),
        onError: failed('Could not delete the column'),
      },
    );
  }

  function addCard(column: Column, title: string) {
    const queuedOffline = isOffline();
    createCard.mutate(
      { id: crypto.randomUUID(), columnId: column.id, title },
      {
        onSuccess: ({ card }) =>
          announce(`Card ${cardReference(project.key, card.number)} created in ${column.name}`),
        onError: (error) =>
          announce(
            replayFailureMessage(error, {
              queuedOffline,
              reference: `Column ${column.name}`,
              fallback: `Could not create the card: ${error.message}`,
            }),
            'assertive',
          ),
      },
    );
  }

  function removeCard(card: CardSummary) {
    const reference = cardReference(project.key, card.number);
    const queuedOffline = isOffline();
    onCloseCard();
    deleteCard.mutate(card.id, {
      onSuccess: () => announce(`Card ${reference} deleted`),
      onError: (error) =>
        announce(
          replayFailureMessage(error, {
            queuedOffline,
            reference: `Card ${reference}`,
            fallback: `Could not delete card ${reference}: ${error.message}`,
          }),
          'assertive',
        ),
    });
    // The tile is gone and the dialog unmounts (restoring focus to that tile first); the column's
    // "Add card" button is the next sensible stop, so move there once both have settled.
    window.setTimeout(() => document.getElementById(addCardButtonId(card.columnId))?.focus(), 50);
  }

  function closeCard(card: CardSummary | undefined) {
    setDeletedBy(null);
    onCloseCard();
    // A deep link has no earlier focus to return to; the tile is the natural place.
    if (card) {
      requestAnimationFrame(() => focusById(cardTileId(card.id)));
    }
  }

  const activeSprint = board.data.sprints.find((s) => s.status === 'active');
  const filtering = activeSprint !== undefined && (sprintFilter ?? true);
  // What the board shows (and drags over): only the active sprint's cards while the filter is on.
  // The dialog, the column delete and the cache keep working with the whole board.
  const data: BoardResponse = filtering
    ? { ...board.data, cards: board.data.cards.filter((c) => c.sprintId === activeSprint.id) }
    : board.data;
  const cardsById = new Map(data.cards.map((c) => [c.id, c]));
  const cardById = (id: string) => cardsById.get(id);
  const label = (card: CardSummary) =>
    `Card ${cardReference(project.key, card.number)} '${card.title}'`;
  const columnName = (columnId: string) => columns.find((c) => c.id === columnId)?.name ?? '';
  /** "In progress, position 3 of 5" for the card at `index` of a column's id list. */
  const where = (columnId: string, ids: readonly string[], index: number) =>
    `${columnName(columnId)}, position ${index + 1} of ${ids.length}`;

  /** What the board shows for one column: the drag layout while dragging, the cache otherwise. */
  const cardsShown = (columnId: string): CardSummary[] => {
    const ids = layout?.[columnId];
    if (!ids) return cardsOf(data, columnId);
    return ids.flatMap((id) => cardById(id) ?? []);
  };

  function onDragStart({ active }: DragStartEvent) {
    const id = String(active.id);
    const card = cardById(id);
    const start = layoutOf(data);
    const columnId = containerOf(start, id);
    if (!card || !columnId) return;
    const ids = start[columnId] ?? [];
    origin.current = { columnId, index: ids.indexOf(id) };
    leftOwnSpot.current = false;
    setLayout(start);
    setHeldId(id);
    announce(
      `Picked up ${label(card)}. ${where(columnId, ids, ids.indexOf(id))}. ` +
        'Use the arrow keys to move it, Home or End to move it to the top or bottom, ' +
        'Space to drop it, Escape to cancel.',
    );
  }

  // Home/End: the card to go over (null when there is none), announcing when nothing will move.
  edgeKeyRef.current = (key, overId) => {
    const id = heldId;
    const card = id ? cardById(id) : undefined;
    const column = layout && id ? containerOf(layout, id) : undefined;
    if (!id || !card || !layout || !column) return null;
    const ids = layout[column] ?? [];
    const target = edgeTarget(ids, id, leftOwnSpot.current ? overId : null, key);
    if (!target) return null;
    if (target.atEdge) {
      const index = key === 'Home' ? 0 : ids.length - 1;
      const edge = key === 'Home' ? 'first' : 'last';
      announce(`${label(card)} is already ${edge}: ${where(column, ids, index)}`);
    }
    return target.targetId;
  };

  function onDragOver({ active, over }: DragOverEvent) {
    if (!layout || !over) return;
    const id = String(active.id);
    const overId = String(over.id);
    if (overId === id && !leftOwnSpot.current) return;
    const from = containerOf(layout, id);
    const to = containerOf(layout, overId);
    const card = cardById(id);
    if (!from || !to || !card) return;
    const target = layout[to] ?? [];
    if (from === to) {
      const index = overId in layout ? target.length - 1 : target.indexOf(overId);
      // Right after pick-up the column itself can be reported as "over": still its own spot.
      if (!leftOwnSpot.current && isOwnSpot(target, id, overId, overId in layout)) return;
      leftOwnSpot.current = true;
      if (index >= 0) announce(`${label(card)} moved to ${where(to, target, index)}`);
      return;
    }
    leftOwnSpot.current = true;
    // Into another column: the card goes where it is hovering (below the hovered card when the
    // dragged copy is past its middle), or last when the column itself is the target.
    let index = target.length;
    if (!(overId in layout)) {
      const overIndex = target.indexOf(overId);
      const translated = active.rect.current.translated;
      const below = translated !== null && translated.top > over.rect.top + over.rect.height / 2;
      index = overIndex >= 0 ? overIndex + (below ? 1 : 0) : target.length;
    }
    const next = {
      ...layout,
      [from]: (layout[from] ?? []).filter((x) => x !== id),
      [to]: [...target.slice(0, index), id, ...target.slice(index)],
    };
    setLayout(next);
    announce(`${label(card)} moved to ${where(to, next[to] ?? [], index)}`);
  }

  function endDrag(focusId?: string) {
    // Let the optimistic cache update land before the drag layout is dropped, so nothing flickers.
    // Cards that changed column are remounted, so focus goes back to the handle after that settles.
    window.setTimeout(() => {
      setLayout(null);
      if (focusId) focusHandle(focusId);
    }, 0);
    setHeldId(null);
  }

  function focusHandle(id: string) {
    requestAnimationFrame(() => focusById(cardHandleId(id)));
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    const id = String(active.id);
    const card = cardById(id);
    const start = origin.current;
    origin.current = null;
    if (!layout || !card || !start) return endDrag();
    const to = over ? containerOf(layout, String(over.id)) : undefined;
    if (!over || !to) {
      announce(cancelText(card, start));
      return endDrag(id);
    }
    let ids = layout[to] ?? [];
    const overId = String(over.id);
    if (!(overId in layout) && ids.includes(overId) && overId !== id) {
      ids = arrayMove(ids, ids.indexOf(id), ids.indexOf(overId));
    }
    const index = ids.indexOf(id);
    endDrag(id);
    if (to === start.columnId && index === start.index) {
      announce(`${label(card)} dropped; it stays in ${where(to, ids, index)}`);
      return;
    }
    announce(`${label(card)} dropped in ${where(to, ids, index)}`);
    sendMove(card, to, ids, index, start);
  }

  function cancelText(card: CardSummary, start: { columnId: string; index: number }) {
    const ids = layoutOf(data)[start.columnId] ?? [];
    return `Move cancelled. ${label(card)} returned to ${where(start.columnId, ids, start.index)}`;
  }

  function onDragCancel() {
    const start = origin.current;
    const id = heldId;
    origin.current = null;
    const card = id ? cardById(id) : undefined;
    if (card && start) announce(cancelText(card, start));
    endDrag(id ?? undefined);
  }

  /** Sends the move; the optimistic cache update shows it at once and an error rolls it back. */
  function sendMove(
    card: CardSummary,
    columnId: string,
    ids: readonly string[],
    index: number,
    start: { columnId: string; index: number },
  ) {
    const queuedOffline = isOffline();
    moveCard.mutate(
      { id: card.id, columnId, ...neighboursAt(ids, index) },
      {
        onError: (error) => {
          // The card was deleted by someone else (KB-046): its tile is already gone (KB-039), so
          // say that instead of "It is back in ..." and move focus to a neighbour or the heading.
          if (isApiError(error) && error.status === 404 && tombstones.cards.has(card.id)) {
            announce(`Could not move ${label(card)}: it no longer exists.`, 'assertive');
            onCloseCard();
            const siblings = layoutOf(data)[start.columnId] ?? [];
            const at = Math.max(siblings.indexOf(card.id), 0);
            const next = [...siblings.slice(at + 1), ...siblings.slice(0, at).reverse()].find(
              (id) => id !== card.id && !tombstones.cards.has(id),
            );
            focusAfterRender.current = next ? cardTileId(next) : columnTitleId(start.columnId);
            return;
          }
          announce(
            replayFailureMessage(error, {
              queuedOffline,
              reference: `Card ${cardReference(project.key, card.number)}`,
              fallback: `Could not move ${label(card)}: ${error.message}. It is back in ${columnName(start.columnId)}.`,
            }),
            'assertive',
          );
          focusAfterRender.current = cardHandleId(card.id);
        },
      },
    );
  }

  /** The non-drag alternative: "Move to..." in the card dialog (column and top or bottom). */
  function moveTo(card: CardSummary, columnId: string, placement: 'top' | 'bottom') {
    const others = cardsOf(data, columnId)
      .map((c) => c.id)
      .filter((id) => id !== card.id);
    const index = placement === 'top' ? 0 : others.length;
    const ids = [...others.slice(0, index), card.id, ...others.slice(index)];
    const start = { columnId: card.columnId, index: 0 };
    announce(`${label(card)} moved to ${where(columnId, ids, index)}`);
    sendMove(card, columnId, ids, index, start);
  }

  const heldCard = heldId ? cardById(heldId) : undefined;
  jumpData.current = {
    columns,
    idsOf: (columnId) => cardsOf(data, columnId).map((c) => c.id),
  };

  const menuItems = (column: Column, index: number): ColumnMenuItem[] => [
    { label: 'Rename', onSelect: () => setEditingId(column.id) },
    {
      label: 'Move left',
      onSelect: () => move(column, 'left'),
      ...(index === 0 && { disabledReason: 'Already the first column' }),
    },
    {
      label: 'Move right',
      onSelect: () => move(column, 'right'),
      ...(index === columns.length - 1 && { disabledReason: 'Already the last column' }),
    },
    {
      label: 'Mark as Done column',
      onSelect: () => markDone(column),
      ...(column.isDone && { disabledReason: 'Already the Done column' }),
    },
    {
      label: 'Delete',
      onSelect: () => setDeleting(column),
      ...(column.isDone && {
        disabledReason: 'The Done column cannot be deleted; mark another column as Done first',
      }),
    },
  ];

  return (
    <PresenceContext.Provider value={presence}>
      <section aria-label="Board">
        {columns.length > 0 && (
          <nav className="jump-nav" aria-label="Jump to column">
            <ul>
              {columns.map((column) => (
                <li key={column.id}>
                  <a
                    href={`#${columnTitleId(column.id)}`}
                    onClick={(event) => {
                      event.preventDefault();
                      focusColumn(column.id, 0);
                    }}
                  >
                    {jumpLinkLabel(column.name, cardsOf(data, column.id).length)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <span id={CARD_KEYS_HELP_ID} className="sr-only">
          Arrow up and down move between cards, arrow left and right move to the neighbouring
          column, Home and End go to the first and last card. While a card is picked up, Home and
          End move it to the top or bottom of its column.
        </span>
        <div className="board-header">
          <ConnectionStatus />
          <PresenceList people={presence.people} />
        </div>
        {activeSprint && (
          <section className="sprint-banner" aria-label="Active sprint">
            <p>
              <strong>{activeSprint.name}</strong> ·{' '}
              {dateRangeLabel(activeSprint.startDate, activeSprint.endDate)} ·{' '}
              {daysRemainingLabel(activeSprint.startDate, activeSprint.endDate, localToday())}
            </p>
            <label>
              <input
                type="checkbox"
                checked={filtering}
                onChange={(e) => setSprintFilter(e.target.checked)}
              />{' '}
              Active sprint only
            </label>
          </section>
        )}
        {columns.length === 0 && (
          <EmptyState
            title="No columns yet"
            description={
              canManage ? 'Add a column to start organising work.' : 'This board has no columns.'
            }
          />
        )}
        {/* The scroll container is focusable so keyboard users can scroll it (axe: scrollable-region). */}
        <div className="board-scroll" tabIndex={0} role="group" aria-label="Board columns">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            accessibility={{
              announcements: SILENT_ANNOUNCEMENTS,
              screenReaderInstructions: { draggable: DRAG_INSTRUCTIONS },
            }}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDragEnd={onDragEnd}
            onDragCancel={onDragCancel}
          >
            <ul className="board">
              {columns.map((column, index) => (
                <li key={column.id} className="board-column">
                  <section aria-label={`Column ${column.name}`}>
                    <header className="column-header">
                      <ColumnTitle
                        column={column}
                        canManage={canManage}
                        editing={editingId === column.id}
                        onStartEdit={() => setEditingId(column.id)}
                        onCancel={() => {
                          setEditingId(null);
                          focusAfterRender.current = triggerIdOf(column.id);
                        }}
                        onSave={(name) => rename(column, name)}
                      />
                      {canManage && (
                        <ColumnMenu
                          triggerId={triggerIdOf(column.id)}
                          columnName={column.name}
                          items={menuItems(column, index)}
                        />
                      )}
                    </header>
                    <ColumnCards
                      project={project}
                      column={column}
                      cards={cardsShown(column.id)}
                      canDrag={canEditCards}
                      members={members}
                      labels={board.data.labels}
                      heldId={heldId}
                      registerReveal={registerReveal}
                      onStepColumn={stepColumn}
                    />
                    {canEditCards && (
                      <AddCard
                        columnId={column.id}
                        columnName={column.name}
                        onAdd={(title) => addCard(column, title)}
                      />
                    )}
                  </section>
                </li>
              ))}
              {canManage && (
                <li className="board-column">
                  <AddColumn onAdd={addColumn} />
                </li>
              )}
            </ul>
            <DragOverlay dropAnimation={null}>
              {heldCard && <CardOverlay project={project} card={heldCard} />}
            </DragOverlay>
          </DndContext>
        </div>
        <Dialog
          open={deleting !== null}
          onClose={() => setDeleting(null)}
          title={`Delete column ${deleting?.name ?? ''}?`}
        >
          {deleting && (
            <DeleteColumnBody
              column={deleting}
              otherColumns={columns.filter((c) => c.id !== deleting.id)}
              cardCount={cardsOf(board.data, deleting.id).length}
              onConfirm={confirmDelete}
              onCancel={() => setDeleting(null)}
            />
          )}
        </Dialog>
        {openCardNumber !== undefined && (
          <CardDialog
            projectId={project.id}
            projectKey={project.key}
            number={openCardNumber}
            summary={board.data.cards.find((c) => c.number === openCardNumber)}
            deletedBy={deletedBy?.number === openCardNumber ? deletedBy.name : undefined}
            canEdit={canEditCards}
            columns={columns}
            members={members}
            labels={board.data.labels}
            onMove={moveTo}
            onClose={() => closeCard(board.data.cards.find((c) => c.number === openCardNumber))}
            onDelete={removeCard}
          />
        )}
      </section>
    </PresenceContext.Provider>
  );
}
