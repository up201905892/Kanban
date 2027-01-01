/** Pure helpers for the WCAG 2.2 SC 2.5.8 (Target Size, Minimum) check. */

export const MIN_TARGET = 24;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const isBigEnough = (box: Box): boolean =>
  box.width >= MIN_TARGET && box.height >= MIN_TARGET;

const center = (box: Box) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });

/** True when a circle of the given diameter centred on `a` overlaps the rectangle `b`. */
function circleHitsBox(a: Box, b: Box): boolean {
  const c = center(a);
  const r = MIN_TARGET / 2;
  const nearestX = Math.max(b.x, Math.min(c.x, b.x + b.width));
  const nearestY = Math.max(b.y, Math.min(c.y, b.y + b.height));
  return Math.hypot(c.x - nearestX, c.y - nearestY) < r;
}

/** True when the 24 px circles centred on `a` and `b` overlap (touching is not overlapping). */
function circlesOverlap(a: Box, b: Box): boolean {
  const ca = center(a);
  const cb = center(b);
  return Math.hypot(ca.x - cb.x, ca.y - cb.y) < MIN_TARGET;
}

/**
 * SC 2.5.8 spacing exception for an undersized target: a 24 px circle centred on it must not
 * intersect another target, nor the 24 px circle of another undersized target.
 */
export function meetsSpacingException(target: Box, others: Box[]): boolean {
  return others.every((other) => {
    if (circleHitsBox(target, other)) return false;
    if (!isBigEnough(other) && circlesOverlap(target, other)) return false;
    return true;
  });
}
