/**
 * Home and End while a card is picked up (KB-049): which card of the column the held card goes
 * over so that it lands first (Home) or last (End).
 */
export type EdgeKey = 'Home' | 'End';

export const isEdgeKey = (key: string): key is EdgeKey => key === 'Home' || key === 'End';

export interface EdgeTarget {
  /** The card whose spot the held card takes: the first (Home) or last (End) of the column. */
  targetId: string;
  /** True when the held card already is on that spot, so nothing moves. */
  atEdge: boolean;
}

/**
 * `ids` is the column the held card is in, `overId` the card (or column) it is currently over.
 * Returns null when the column has no card to go over (an empty target column).
 */
export function edgeTarget(
  ids: readonly string[],
  heldId: string,
  overId: string | null,
  key: EdgeKey,
): EdgeTarget | null {
  const targetId = key === 'Home' ? ids[0] : ids[ids.length - 1];
  if (targetId === undefined) return null;
  // Before the card has been over anything else, its own spot is the one it was picked up from.
  const atEdge = overId === null ? targetId === heldId : overId === targetId;
  return { targetId, atEdge };
}
