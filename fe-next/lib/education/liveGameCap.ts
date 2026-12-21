/**
 * Free plan: FREE_TIER_LIMITS.liveClassGamesPerMonth live class games per calendar month (UTC).
 *
 * A class game is a classroom round with REAL_CLASS_MIN_PLAYERS+ players: the same predicate
 * as "ran a class game" (classGameHistory.ts), so practice alone never counts. The cap is
 * checked when a teacher opens a NEW live room (classroomGameHandler createClassroomGame);
 * Play again inside an open room is a new round in the same room and never checked, so a
 * lesson in progress is never cut. Paid Pro or a live access trial lifts it.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { FREE_TIER_LIMITS } from './freeTierLimits';
import { REAL_CLASS_MIN_PLAYERS } from './teacherUsagePrompt';

export const LIVE_GAME_CAP = FREE_TIER_LIMITS.liveClassGamesPerMonth;
/** The lobby meter shows from this many games used, so the cap is never a surprise. */
export const LIVE_GAME_METER_FROM = 10;

export function monthStartUtcIso(nowMs: number): string {
  const d = new Date(nowMs);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();
}

export function nextMonthStartUtcIso(nowMs: number): string {
  const d = new Date(nowMs);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString();
}

/** Real class games this teacher started this calendar month (UTC). Throws on a failed read. */
export async function countClassGamesThisMonth(
  db: Pick<SupabaseClient, 'from'>,
  teacherId: string,
  nowMs: number = Date.now(),
): Promise<number> {
  const { count, error } = await db
    .from('classroom_rounds')
    .select('id', { count: 'exact', head: true })
    .eq('teacher_id', teacherId)
    .gte('player_count', REAL_CLASS_MIN_PLAYERS)
    .gte('started_at', monthStartUtcIso(nowMs));
  if (error) throw new Error(`classroom_rounds count failed: ${error.message}`);
  return count ?? 0;
}

export type LiveGameCapView = 'none' | 'meter' | 'capped';

/**
 * What the lobby shows. Unknown usage (null) or an entitlement read that failed shows
 * nothing: the server is the wall, and it fails open too.
 */
export function liveGameCapView(args: {
  used: number | null | undefined;
  hasProAccess: boolean;
  capHit?: boolean;
  limit?: number;
}): LiveGameCapView {
  if (args.hasProAccess) return 'none';
  if (args.capHit) return 'capped';
  const limit = args.limit ?? LIVE_GAME_CAP;
  if (typeof args.used !== 'number') return 'none';
  if (args.used >= limit) return 'capped';
  return args.used >= LIVE_GAME_METER_FROM ? 'meter' : 'none';
}

/** Server rule: refuse a new room only when the teacher has no Pro access and the count is at the cap. */
export function liveGameCapRefuses(args: { proAccess: boolean | null; used: number | null; limit?: number }): boolean {
  if (args.proAccess !== false) return false;
  if (args.used === null) return false;
  return args.used >= (args.limit ?? LIVE_GAME_CAP);
}
