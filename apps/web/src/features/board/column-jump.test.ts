import { describe, expect, it } from 'vitest';
import { jumpLinkLabel, targetIndexInColumn } from './column-jump';

describe('targetIndexInColumn', () => {
  it('keeps the same index when the column is long enough', () => {
    expect(targetIndexInColumn(0, 5)).toBe(0);
    expect(targetIndexInColumn(299, 600)).toBe(299);
  });
  it('clamps to the last tile of a shorter column', () => {
    expect(targetIndexInColumn(299, 120)).toBe(119);
    expect(targetIndexInColumn(3, 1)).toBe(0);
  });
  it('goes to the heading of an empty column', () => {
    expect(targetIndexInColumn(0, 0)).toBe('heading');
    expect(targetIndexInColumn(7, 0)).toBe('heading');
  });
  it('never returns a negative index', () => {
    expect(targetIndexInColumn(-2, 4)).toBe(0);
  });
});

describe('jumpLinkLabel', () => {
  it('pluralises the card count', () => {
    expect(jumpLinkLabel('Done', 12)).toBe('Done, 12 cards');
    expect(jumpLinkLabel('Done', 1)).toBe('Done, 1 card');
    expect(jumpLinkLabel('Done', 0)).toBe('Done, 0 cards');
  });
});
