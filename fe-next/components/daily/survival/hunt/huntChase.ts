export type ChaseStanding =
  | { kind: 'lead' }
  | { kind: 'behind'; rank: number; next: number; gap: number }
  | { kind: 'topTen'; gap: number };

const SHOWN = 10;

/** Where a live score would place among today's finished scores (best first, top ten fetched). */
export function chaseStanding(board: ReadonlyArray<{ score: number }>, myScore: number, totalPlayers: number): ChaseStanding | null {
  if (board.length === 0) return null;
  const scores = board.map((e) => e.score).sort((a, b) => b - a);
  const ahead = scores.filter((s) => s >= myScore).length;
  if (ahead === 0) return { kind: 'lead' };
  if (ahead >= SHOWN && totalPlayers > SHOWN) return { kind: 'topTen', gap: scores[SHOWN - 1] - myScore + 1 };
  return { kind: 'behind', rank: ahead + 1, next: ahead, gap: scores[ahead - 1] - myScore + 1 };
}
