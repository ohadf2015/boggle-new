import { describe, expect, it } from 'vitest';
import { readTreeSeen, writeTreeSeen } from '../treeSeen';

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), raw: m };
};

describe('tree seen marker', () => {
  it('round-trips per student', () => {
    const s = memory();
    writeTreeSeen(s, 'u1', { points: 12, stageIndex: 1 });
    expect(readTreeSeen(s, 'u1')).toEqual({ points: 12, stageIndex: 1 });
    expect(readTreeSeen(s, 'u2')).toBeNull();
  });

  it('treats junk, a missing store or a throwing store as never seen', () => {
    const s = memory();
    s.setItem('lexiclash.wordTree.seen.u1', '{"points":"x"}');
    expect(readTreeSeen(s, 'u1')).toBeNull();
    expect(readTreeSeen(null, 'u1')).toBeNull();
    const throwing = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } };
    expect(readTreeSeen(throwing, 'u1')).toBeNull();
    expect(() => writeTreeSeen(throwing, 'u1', { points: 1, stageIndex: 0 })).not.toThrow();
  });
});
