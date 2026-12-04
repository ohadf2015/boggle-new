import { describe, it, expect } from 'vitest';
import { isBoardScope, pointsToPass, rankBest } from '../board';

const row = (user_id: string, score: number | null, finished_at: string | null = '2026-12-05T10:00:00Z') => ({ user_id, score, finished_at });

describe('arcade board ranking', () => {
  it('Given several rounds per player, then each player shows once with their best score, highest first', () => {
    const ranked = rankBest([row('a', 120), row('b', 300), row('a', 410), row('c', 90), row('b', 200)]);
    expect(ranked.map((r) => [r.id, r.score])).toEqual([['a', 410], ['b', 300], ['c', 90]]);
  });

  it('Given a tie, then whoever reached the score first stays ahead', () => {
    const ranked = rankBest([row('late', 500, '2026-12-05T12:00:00Z'), row('early', 500, '2026-12-05T09:00:00Z')]);
    expect(ranked.map((r) => r.id)).toEqual(['early', 'late']);
  });

  it('Given a player repeats their best later, then their earlier time keeps their place', () => {
    const ranked = rankBest([row('a', 500, '2026-12-05T12:00:00Z'), row('a', 500, '2026-12-05T08:00:00Z'), row('b', 500, '2026-12-05T10:00:00Z')]);
    expect(ranked.map((r) => r.id)).toEqual(['a', 'b']);
  });

  it('Given unfinished rounds, zero scores and hidden accounts, then none of them take a place', () => {
    const ranked = rankBest([row('open', 900, null), row('zero', 0), row('test', 800), row('real', 10)], new Set(['test']));
    expect(ranked.map((r) => r.id)).toEqual(['real']);
  });

  it('Given the player above you, then the points to pass are one more than the gap', () => {
    expect(pointsToPass({ rank: 4, score: 300, ahead: { name: 'Dana', score: 340 } })).toBe(41);
    expect(pointsToPass({ rank: 1, score: 300, ahead: null })).toBeNull();
    expect(pointsToPass(null)).toBeNull();
  });

  it('Given a scope from the address, then only the three known scopes pass', () => {
    expect(['season', 'today', 'friends'].every(isBoardScope)).toBe(true);
    expect(isBoardScope('allTime')).toBe(false);
    expect(isBoardScope(null)).toBe(false);
  });
});
