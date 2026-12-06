import { describe, it, expect } from 'vitest';
import { detectBoardSecrets, createTapHappyCounter, TAP_HAPPY_TAPS } from './detectBoardSecrets';

type Cell = { row: number; col: number };
const c = (row: number, col: number): Cell => ({ row, col });

function perimeter(n: number): Cell[] {
  const p: Cell[] = [];
  for (let col = 0; col < n; col++) p.push(c(0, col));
  for (let row = 1; row < n; row++) p.push(c(row, n - 1));
  for (let col = n - 2; col >= 0; col--) p.push(c(n - 1, col));
  for (let row = n - 2; row > 0; row--) p.push(c(row, 0));
  return p;
}

function snakeAll(n: number): Cell[] {
  const p: Cell[] = [];
  for (let row = 0; row < n; row++) {
    const cols = [...Array(n).keys()];
    if (row % 2) cols.reverse();
    for (const col of cols) p.push(c(row, col));
  }
  return p;
}

const detect = (path: Cell[], rows = 5, cols = 5) => detectBoardSecrets({ path, rows, cols });

describe('detectBoardSecrets', () => {
  it('Given one swipe round every edge letter, Then it is Ring Master', () => {
    expect(detect(perimeter(5))).toContain('ring_master');
    expect(detect(perimeter(4), 4, 4)).toContain('ring_master');
  });

  it('Given an edge swipe that skips one edge letter, Then it is not Ring Master', () => {
    expect(detect(perimeter(5).slice(0, -1))).not.toContain('ring_master');
  });

  it('Given every letter in one swipe, Then it is Board Sweep', () => {
    expect(detect(snakeAll(4), 4, 4)).toContain('board_sweep');
    expect(detect(snakeAll(4).slice(1), 4, 4)).not.toContain('board_sweep');
  });

  it('Given the 8 letters round one letter, Then it is Around the Block', () => {
    const ring = [c(1, 1), c(1, 2), c(1, 3), c(2, 3), c(3, 3), c(3, 2), c(3, 1), c(2, 1)];
    expect(detect(ring)).toContain('around_the_block');
  });

  it('Given 8 letters that do not circle one letter, Then it is not Around the Block', () => {
    const line = [c(0, 0), c(0, 1), c(0, 2), c(0, 3), c(0, 4), c(1, 4), c(2, 4), c(3, 4)];
    expect(detect(line)).not.toContain('around_the_block');
  });

  it('Given a swipe from one corner to the opposite one, Then it is Corner to Corner', () => {
    const diag = [c(0, 0), c(1, 1), c(2, 2), c(3, 3), c(4, 4)];
    expect(detect(diag)).toContain('corner_to_corner');
    expect(detect([...diag].reverse())).toContain('corner_to_corner');
    expect(detect([c(0, 4), c(1, 3), c(2, 2), c(3, 1), c(4, 0)])).toContain('corner_to_corner');
  });

  it('Given a swipe that ends next to the corner, Then it is not Corner to Corner', () => {
    expect(detect([c(0, 0), c(1, 1), c(2, 2), c(3, 3)])).not.toContain('corner_to_corner');
  });

  it('Given a whole row or a whole column, Then it is Straight Line', () => {
    expect(detect([0, 1, 2, 3, 4].map((col) => c(2, col)))).toContain('straight_line');
    expect(detect([4, 3, 2, 1, 0].map((row) => c(row, 1)))).toContain('straight_line');
    expect(detect([0, 1, 2, 3].map((col) => c(2, col)))).not.toContain('straight_line');
  });

  it('Given 15 or more letters in one swipe, Then it is Snake', () => {
    expect(detect(snakeAll(5).slice(0, 15))).toContain('snake');
    expect(detect(snakeAll(5).slice(0, 14))).not.toContain('snake');
  });

  it('Given an ordinary short word, Then nothing is found', () => {
    expect(detect([c(0, 0), c(0, 1), c(1, 2)])).toEqual([]);
  });

  it('Given empty or bad input, Then nothing is found', () => {
    expect(detect([])).toEqual([]);
    expect(detectBoardSecrets({ path: [c(0, 0)], rows: 0, cols: 0 })).toEqual([]);
  });
});

describe('createTapHappyCounter', () => {
  it(`Given ${TAP_HAPPY_TAPS} quick taps on the same letter, Then it fires once`, () => {
    const count = createTapHappyCounter();
    const results = Array.from({ length: TAP_HAPPY_TAPS }, (_, i) => count(c(1, 1), i * 200));
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(results[TAP_HAPPY_TAPS - 1]).toBe(true);
  });

  it('Given a tap on another letter, Then the count starts again', () => {
    const count = createTapHappyCounter();
    for (let i = 0; i < TAP_HAPPY_TAPS - 1; i++) count(c(1, 1), i * 200);
    expect(count(c(2, 2), 2000)).toBe(false);
    expect(count(c(1, 1), 2200)).toBe(false);
  });

  it('Given a long pause between taps, Then the count starts again', () => {
    const count = createTapHappyCounter();
    for (let i = 0; i < TAP_HAPPY_TAPS - 1; i++) count(c(1, 1), i * 200);
    expect(count(c(1, 1), 10_000)).toBe(false);
  });
});
