import type { MergedLeaderboardEntry } from '@/lib/daily/mergeDailyLeaderboard';

export interface BoardPeek {
  /** The podium faces for the thin peek. */
  top: MergedLeaderboardEntry[];
  /** The viewer's own row, when they are on today's board. */
  you: MergedLeaderboardEntry | null;
  total: number;
  /** The compact list: the first rows, with the viewer's own row kept in sight. */
  rows: MergedLeaderboardEntry[];
  /** The next rows, shown only where there is room (the desktop rail). */
  more: MergedLeaderboardEntry[];
  /** Names of players who went ahead of you since your last result, as the server returned them. */
  passedBy: string[];
}

const FACES = 3;
const ROWS = 5;

export function boardPeek(entries: readonly MergedLeaderboardEntry[], total: number, passedBy: readonly { name: string }[] = []): BoardPeek {
  const you = entries.find((e) => e.isYou) ?? null;
  const head = entries.slice(0, ROWS);
  const rows = you && !head.includes(you) ? [...head.slice(0, ROWS - 1), you] : head;
  const more = entries.filter((e) => !rows.includes(e)).slice(0, ROWS);
  return { top: entries.slice(0, FACES), you, total: Math.max(total, entries.length), rows, more, passedBy: passedBy.map((p) => p.name).filter(Boolean) };
}
