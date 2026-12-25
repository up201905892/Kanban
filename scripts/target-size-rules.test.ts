import { describe, expect, it } from 'vitest';
import { isBigEnough, meetsSpacingException } from '../e2e/target-size-rules.js';

const box = (x: number, y: number, width = 16, height = 16) => ({ x, y, width, height });

describe('isBigEnough', () => {
  it('accepts 24 by 24 and rejects anything smaller on either side', () => {
    expect(isBigEnough(box(0, 0, 24, 24))).toBe(true);
    expect(isBigEnough(box(0, 0, 23.9, 24))).toBe(false);
    expect(isBigEnough(box(0, 0, 24, 20))).toBe(false);
  });
});

describe('meetsSpacingException', () => {
  it('passes with no other target', () => {
    expect(meetsSpacingException(box(0, 0), [])).toBe(true);
  });

  it('fails when the targets overlap', () => {
    expect(meetsSpacingException(box(0, 0), [box(8, 0)])).toBe(false);
  });

  it('fails when the circle reaches a neighbour although the boxes do not touch', () => {
    // Centres 20 px apart: the 24 px circles overlap.
    expect(meetsSpacingException(box(0, 0), [box(20, 0)])).toBe(false);
  });

  it('passes when the circles only touch (centres exactly 24 px apart)', () => {
    expect(meetsSpacingException(box(0, 0), [box(24, 0)])).toBe(true);
  });

  it('passes for separate targets', () => {
    expect(meetsSpacingException(box(0, 0), [box(100, 100)])).toBe(true);
  });

  it('fails when the circle overlaps a large neighbour box', () => {
    // Circle centre (8, 8), radius 12, large box starts at x = 15.
    expect(meetsSpacingException(box(0, 0), [box(15, 0, 40, 40)])).toBe(false);
  });

  it('ignores the circle (not the box) of a large neighbour', () => {
    // Large neighbour 40 wide starting 20 px right: box is outside the circle (reaches x = 20 > 20? circle ends at 20).
    expect(meetsSpacingException(box(0, 0), [box(20, 0, 40, 40)])).toBe(true);
  });
});
