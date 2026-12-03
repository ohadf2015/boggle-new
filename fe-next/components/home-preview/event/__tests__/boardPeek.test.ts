import { describe, expect, it } from 'vitest';
import { boardPeek } from '../boardPeek';
import type { MergedLeaderboardEntry } from '@/lib/daily/mergeDailyLeaderboard';

const row = (rank: number, extra: Partial<MergedLeaderboardEntry> = {}) =>
  ({ rank, key: `k${rank}`, name: `P${rank}`, total: 1000 - rank, avatarImage: null, customAvatar: null, ...extra }) as MergedLeaderboardEntry;

describe('boardPeek', () => {
  it('is empty when nobody has played', () => {
    expect(boardPeek([], 0)).toEqual({ top: [], you: null, total: 0, rows: [], more: [], passedBy: [] });
  });

  it('shows the top three faces and the first five rows', () => {
    const peek = boardPeek([1, 2, 3, 4, 5, 6, 7].map((r) => row(r)), 7);
    expect(peek.top.map((e) => e.rank)).toEqual([1, 2, 3]);
    expect(peek.rows.map((e) => e.rank)).toEqual([1, 2, 3, 4, 5]);
    expect(peek.you).toBeNull();
  });

  it('keeps your own row in the list when you rank below the cut', () => {
    const peek = boardPeek([1, 2, 3, 4, 5, 6, 7, 8, 9].map((r) => row(r, { isYou: r === 9 })), 40);
    expect(peek.you?.rank).toBe(9);
    expect(peek.rows.map((e) => e.rank)).toEqual([1, 2, 3, 4, 9]);
    expect(peek.total).toBe(40);
  });

  it('never reports fewer players than rows it holds', () => {
    expect(boardPeek([row(1), row(2)], 0).total).toBe(2);
  });

  it('holds the next five rows for a wide rail, never repeating a row already listed', () => {
    const peek = boardPeek([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((r) => row(r, { isYou: r === 7 })), 12);
    expect(peek.rows.map((e) => e.rank)).toEqual([1, 2, 3, 4, 7]);
    expect(peek.more.map((e) => e.rank)).toEqual([5, 6, 8, 9, 10]);
  });

  it('carries the names of players who passed you, as the server returned them', () => {
    expect(boardPeek([row(1)], 1, [{ name: 'Dana' }, { name: 'Omer' }]).passedBy).toEqual(['Dana', 'Omer']);
  });
});
