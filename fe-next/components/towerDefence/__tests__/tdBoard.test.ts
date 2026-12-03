import { describe, it, expect } from 'vitest';
import { BOARD_KEY, BOARD_SIZE, localBoard, type BoardEntry, type KeyValueStore } from '../tdBoard';

const memory = (seed: Record<string, string> = {}): KeyValueStore & { data: Record<string, string> } => {
  const data = { ...seed };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
};
const entry = (score: number, over: Partial<BoardEntry> = {}): Omit<BoardEntry, 'id'> => ({
  score, tier: 'bronze', wave: 5, waves: 15, won: false, difficulty: 'normal', at: Date.UTC(2026, 11, 3), ...over,
});

describe('this-device high score board', () => {
  it('Given an empty device, when a run is saved, then it is first and a personal best', () => {
    const board = localBoard(memory());
    const r = board.add(entry(4000));
    expect(r.rank).toBe(0);
    expect(r.best).toBe(true);
    expect(board.list()).toHaveLength(1);
  });

  it('Given more than ten runs, then only the top ten are kept, best first', () => {
    const store = memory();
    const board = localBoard(store);
    for (let i = 1; i <= 14; i++) board.add(entry(i * 100));
    const list = board.list();
    expect(list).toHaveLength(BOARD_SIZE);
    expect(list[0]!.score).toBe(1400);
    expect(list.at(-1)!.score).toBe(500);
  });

  it('Given a run too low for the board, then it reports no rank and no best', () => {
    const board = localBoard(memory());
    for (let i = 1; i <= 10; i++) board.add(entry(i * 1000));
    const r = board.add(entry(10));
    expect(r.rank).toBeNull();
    expect(r.best).toBe(false);
  });

  it('Given an easy run with a huge score, then it never outranks a hard run', () => {
    const board = localBoard(memory());
    board.add(entry(900, { difficulty: 'hard' }));
    const r = board.add(entry(99_999, { difficulty: 'easy' }));
    expect(board.list()[0]!.difficulty).toBe('hard');
    expect(r.rank).toBe(1);
  });

  it('Given a personal best, then it is judged against runs of the same difficulty', () => {
    const board = localBoard(memory());
    board.add(entry(9000, { difficulty: 'hard' }));
    expect(board.add(entry(3000, { difficulty: 'normal' })).best).toBe(true);
    expect(board.add(entry(2000, { difficulty: 'normal' })).best).toBe(false);
  });

  it('Given corrupt or old data, then the board starts clean instead of crashing', () => {
    for (const raw of ['{not json', '"a string"', JSON.stringify({ v: 0, entries: [{ score: 'x' }] }), JSON.stringify([{ score: 5 }]), JSON.stringify({ v: 1, entries: [{ score: 5 }, null, entry(700)] })]) {
      const board = localBoard(memory({ [BOARD_KEY]: raw }));
      expect(() => board.list()).not.toThrow();
      expect(board.list().every((e) => Number.isFinite(e.score) && typeof e.id === 'string')).toBe(true);
    }
    expect(localBoard(memory({ [BOARD_KEY]: JSON.stringify({ v: 1, entries: [{ ...entry(700), id: 'a' }, { score: 5 }] }) })).list()).toHaveLength(1);
  });

  it('Given storage that throws (private mode, quota), then saving still returns a result and nothing throws', () => {
    const broken: KeyValueStore = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };
    const board = localBoard(broken);
    expect(board.list()).toEqual([]);
    const r = board.add(entry(100));
    expect(r.rank).toBe(0);
    expect(r.saved).toBe(false);
  });

  it('Given no storage at all, then the board still works in memory', () => {
    const board = localBoard(null);
    expect(board.add(entry(100)).rank).toBe(0);
  });
});
