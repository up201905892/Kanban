/**
 * Where focus lands when it moves sideways from a tile to a neighbouring column (KB-048): the tile
 * at the same index, clamped to the last tile when that column is shorter, or the column heading
 * (`'heading'`) when it is empty.
 */
export function targetIndexInColumn(fromIndex: number, targetLength: number): number | 'heading' {
  if (targetLength <= 0) return 'heading';
  return Math.max(0, Math.min(fromIndex, targetLength - 1));
}

/** "Done, 12 cards": the accessible name of a "Jump to column" link. */
export function jumpLinkLabel(name: string, cardCount: number): string {
  return `${name}, ${cardCount} ${cardCount === 1 ? 'card' : 'cards'}`;
}
