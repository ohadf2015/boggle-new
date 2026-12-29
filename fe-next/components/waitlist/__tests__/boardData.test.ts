import { describe, it, expect } from 'vitest';
import { BOARD, traceWord } from '../boardData';

describe('letter board', () => {
  it('spells كتاب along the traced path', () => {
    expect(traceWord()).toBe('كتاب');
  });

  it('is a square grid of single isolated letters', () => {
    expect(BOARD.every((row) => row.length === BOARD.length)).toBe(true);
    expect(BOARD.flat().every((ch) => [...ch].length === 1)).toBe(true);
  });
});
