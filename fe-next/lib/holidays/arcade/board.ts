import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import type { ArcadeGameId } from './games';

export const BOARD_SCOPES = ['season', 'today', 'friends'] as const;
export type BoardScope = (typeof BOARD_SCOPES)[number];

/** Rows a board shows; everyone else still gets their own rank. */
export const BOARD_SIZE = 50;

export function isBoardScope(v: unknown): v is BoardScope {
  return typeof v === 'string' && (BOARD_SCOPES as readonly string[]).includes(v);
}

export interface BoardEntry {
  id: string;
  rank: number;
  score: number;
  /** null when the player never chose a name: the board shows them as a guest. */
  name: string | null;
  avatar: CustomAvatarConfig | null;
  title: string | null;
}

export interface BoardYou {
  rank: number;
  score: number;
  /** The player one place above, so the results screen can say how far to go. */
  ahead: { name: string | null; score: number } | null;
}

export interface BoardPayload {
  game: ArcadeGameId;
  scope: BoardScope;
  players: number;
  entries: BoardEntry[];
  you: BoardYou | null;
}

export interface ScoreRow {
  user_id: string;
  score: number | null;
  finished_at: string | null;
}

export interface Ranked {
  id: string;
  score: number;
  at: string;
}

/**
 * One line per player: their best settled score, highest first. A tie goes to
 * whoever got there first, so a rank never changes because someone matched it.
 */
export function rankBest(rows: ScoreRow[], excluded: ReadonlySet<string> = new Set()): Ranked[] {
  const best = new Map<string, Ranked>();
  for (const r of rows) {
    if (!r.finished_at || excluded.has(r.user_id)) continue;
    const score = Math.floor(Number(r.score) || 0);
    if (score <= 0) continue;
    const prev = best.get(r.user_id);
    if (!prev || score > prev.score || (score === prev.score && r.finished_at < prev.at)) {
      best.set(r.user_id, { id: r.user_id, score, at: r.finished_at });
    }
  }
  return [...best.values()].sort((a, b) => b.score - a.score || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
}

/** How many points take the player past the one above (one more than the gap). */
export function pointsToPass(you: BoardYou | null): number | null {
  if (!you?.ahead) return null;
  return you.ahead.score - you.score + 1;
}
