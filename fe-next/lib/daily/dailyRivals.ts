import type { DailyModeId } from '@/lib/dailyModes';
import type { RankedBoardRow } from './mergeDailyLeaderboard';

export interface DailyRivalPerson {
  name: string;
  avatarEmoji: string | null;
  avatarColor: string | null;
  avatarImage: string | null;
  customAvatar: unknown;
  rank: number;
  total: number;
  /** Points between them and you, always positive (0 on a tie). */
  gap: number;
}

export interface DailyRivals {
  you: { rank: number; total: number } | null;
  /** Next above you; when you lead, the one right behind. */
  closest: (DailyRivalPerson & { above: boolean; tied: boolean }) | null;
  /** Ahead of you now, but not when your last result landed. */
  passedBy: DailyRivalPerson[];
}

const MAX_PASSED = 3;

function person(row: RankedBoardRow, rank: number, yourTotal: number): DailyRivalPerson {
  return {
    name: row.name,
    avatarEmoji: row.avatarEmoji,
    avatarColor: row.avatarColor,
    avatarImage: row.avatarImage,
    customAvatar: row.customAvatar,
    rank,
    total: row.total,
    gap: Math.abs(row.total - yourTotal),
  };
}

/** Their total counting only results that had landed by `at`. */
function totalAt(row: RankedBoardRow, at: string): number {
  let sum = 0;
  for (const mode of row.playedModes) {
    const when = row.modeAt[mode];
    if (!when || when <= at) sum += row.byMode[mode];
  }
  return sum;
}

/** The caller's rivals on today's combined board, among rows anyone may see (same filter and ranks as the public view). */
export function dailyRivalsFor(ranked: RankedBoardRow[], you: string | null): DailyRivals {
  const visible = ranked.filter((r) => r.publicName || r.identity === you);
  const i = you ? visible.findIndex((r) => r.identity === you) : -1;
  if (i < 0) return { you: null, closest: null, passedBy: [] };

  const me = visible[i];
  const neighbour = i > 0 ? visible[i - 1] : visible[i + 1];
  const closest = neighbour
    ? { ...person(neighbour, i > 0 ? i : i + 2, me.total), above: i > 0, tied: neighbour.total === me.total }
    : null;

  const passedBy = visible
    .slice(0, i)
    .map((r, k) => ({ r, rank: k + 1 }))
    .filter(({ r }) => r.total > me.total && totalAt(r, me.reachedAt) <= me.total)
    .slice(-MAX_PASSED)
    .reverse()
    .map(({ r, rank }) => person(r, rank, me.total));

  return { you: { rank: i + 1, total: me.total }, closest, passedBy };
}

export interface PassHit {
  /** Account id of the player who was passed. */
  victim: string;
  passerName: string;
  gap: number;
}

const MAX_VICTIMS = 3;

/**
 * Signed-in players that `passer`'s result in `mode` just moved ahead of, highest first, at most three.
 * Before-total assumes the mode was unplayed; a retry may over-report, which the per-day cap absorbs.
 */
export function justPassed(ranked: RankedBoardRow[], passer: string, mode: DailyModeId): PassHit[] {
  const p = ranked.find((r) => r.identity === passer);
  if (!p || !p.publicName) return [];
  const before = p.total - p.byMode[mode];
  return ranked
    .filter((r) => r.identity !== passer && r.identity.startsWith('u:') && r.total < p.total && r.total >= before)
    .slice(0, MAX_VICTIMS)
    .map((v) => ({ victim: v.identity.slice(2), passerName: p.name, gap: p.total - v.total }));
}
