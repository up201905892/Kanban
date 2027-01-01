import { describe, expect, it } from 'vitest';
import { edgeTarget, isEdgeKey } from './edge-move';

const ids = ['a', 'b', 'c', 'd'];

describe('edgeTarget', () => {
  it('Home goes over the first card and End over the last', () => {
    expect(edgeTarget(ids, 'c', 'c', 'Home')).toEqual({ targetId: 'a', atEdge: false });
    expect(edgeTarget(ids, 'c', 'c', 'End')).toEqual({ targetId: 'd', atEdge: false });
  });

  it('reports the edge when the held card is already over the target', () => {
    expect(edgeTarget(ids, 'a', 'a', 'Home')).toEqual({ targetId: 'a', atEdge: true });
    expect(edgeTarget(ids, 'd', 'd', 'End')).toEqual({ targetId: 'd', atEdge: true });
    // Moved there with the arrows: the list order has not changed yet, the card it is over has.
    expect(edgeTarget(ids, 'c', 'a', 'Home')).toEqual({ targetId: 'a', atEdge: true });
  });

  it('uses the held card own spot before it has been over anything', () => {
    expect(edgeTarget(ids, 'a', null, 'Home')?.atEdge).toBe(true);
    expect(edgeTarget(ids, 'b', null, 'Home')?.atEdge).toBe(false);
  });

  it('has no target in an empty column', () => {
    expect(edgeTarget([], 'x', null, 'Home')).toBeNull();
    expect(edgeTarget([], 'x', 'col', 'End')).toBeNull();
  });

  it('recognises only Home and End', () => {
    expect(isEdgeKey('Home')).toBe(true);
    expect(isEdgeKey('End')).toBe(true);
    expect(isEdgeKey('ArrowUp')).toBe(false);
  });
});
