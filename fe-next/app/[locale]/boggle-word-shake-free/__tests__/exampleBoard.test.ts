import { describe, expect, it } from 'vitest';
import { EXAMPLE_BOARD, EXAMPLE_WORDS } from '../exampleBoard';

describe('worked example on /en/boggle-word-shake-free', () => {
  it.each(EXAMPLE_WORDS)('$word can really be traced on the board shown', ({ word, path }) => {
    expect(path.map(([r, c]) => EXAMPLE_BOARD[r][c]).join('')).toBe(word);
    expect(new Set(path.map(String)).size).toBe(path.length);
    path.slice(1).forEach(([r, c], i) => {
      const [pr, pc] = path[i];
      expect(Math.max(Math.abs(r - pr), Math.abs(c - pc))).toBe(1);
    });
  });
});
