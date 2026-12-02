import { describe, it, expect } from 'vitest';
import { pickChaos } from '../partyChaos';

const word = (n: number) => ({ kind: 'word-submitted' as const, wordLength: n, gemLetterUsed: false });

describe('pickChaos', () => {
  it('scales the gag with the play', () => {
    expect(pickChaos(word(3), 0, 10_000)).toBeNull();
    expect(pickChaos(word(4), 0, 10_000)).toBe('hop');
    expect(pickChaos(word(6), 0, 10_000)).toBe('launch');
    expect(pickChaos({ kind: 'word-rejected' }, 0, 10_000)).toBe('splat');
    expect(pickChaos({ kind: 'combo-milestone', level: 5 }, 0, 10_000)).toBe('stampede');
  });
  it('keeps quiet right after the last gag, except for a stampede', () => {
    expect(pickChaos(word(8), 9_000, 10_000)).toBeNull();
    expect(pickChaos({ kind: 'wave-clear' }, 9_000, 10_000)).toBe('stampede');
  });
});
