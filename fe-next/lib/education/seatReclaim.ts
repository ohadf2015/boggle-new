/**
 * A returning guest gets their own seat back instead of "that name is taken".
 *
 * Guests have no password. Their identity is a browser session, and school
 * computers wipe it between lessons. On 2026-12-02 a whole class came back for
 * its second lesson as brand-new anonymous accounts; every name they typed was
 * held by their own seat from the first lesson, so the guest-name check refused
 * them. Nine joined as "<name> 2" (a second roster row, progress split in two)
 * and the rest gave up. Dec 1-3: 27 name_taken refusals across 25 visits.
 *
 * The rule, and why each part is there:
 *   - the seat handed over is idle by SEAT_IDLE_MINUTES (no play, no presence,
 *     no join) and is not seated in the class's live game. This is what stops a
 *     classmate typing someone else's name from taking over a student who is in
 *     the room: that student is refused exactly as before;
 *   - the seat is an anonymous guest. A registered student signs in, and a
 *     registered account's seat is never handed to anyone (checked below and
 *     again by the database);
 *   - the seat is not a teacher's rehearsal seat;
 *   - when SEVERAL members carry the name, the most-idle one is handed over.
 *     The 2026-12-07 prod audit (card t_c6b3541f) showed classes at 45-59 rows
 *     for 14-26 real students: one failed reclaim — a <30-min gap between
 *     lessons, a live-lookup error, a "name 2" row from the 12-02 incident —
 *     used to make the name unreclaimable FOREVER ("exactly one" could never
 *     hold again), so every later lesson added a fresh row for the same child.
 *     All but one of the duplicates are by definition absent (idle 30+ min,
 *     not in the room), so the typer is re-claiming a stale identity of the
 *     same name, never a present student's seat.
 *
 * `reclaim_classroom_seat` in the database re-checks all of this (and that the
 * new account is a fresh guest) before it moves anything, so this module only
 * decides whether to try. Everything here fails CLOSED to today's behaviour: a
 * lookup that breaks means "no seat to reclaim", never a takeover.
 */

import type { createAdminClient } from '@/utils/supabase/admin';
import logger from '@/utils/logger';
import { lookupLiveClassroomGame } from '@/lib/education/classroomGameLookup';
import { lookupLiveGameForClassroom } from '@/lib/education/liveGameForClassroom';

/** Mirrors the interval in supabase/migrations/20261204090000_reclaim_classroom_seat.sql. */
export const SEAT_IDLE_MINUTES = 30;

type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

export interface SeatCandidate {
  studentId: string;
  displayName: string | null;
  isRehearsal: boolean;
  /** Latest of joined_at, last_seen_at, last_game_at (ISO), or null if none is known. */
  lastActiveAt: string | null;
}

/** Same comparison as guestNameCollision: case- and whitespace-insensitive. */
export function normalizeSeatName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

function latest(...isoTimes: Array<string | null | undefined>): string | null {
  let best: number | null = null;
  for (const t of isoTimes) {
    if (!t) continue;
    const ms = Date.parse(t);
    if (Number.isFinite(ms) && (best === null || ms > best)) best = ms;
  }
  return best === null ? null : new Date(best).toISOString();
}

/**
 * The seat this name may reclaim, or null. Pure: anonymity is checked by
 * the caller (and again by the database).
 *
 * A seat qualifies only when its owner is demonstrably absent: known activity
 * record, idle for SEAT_IDLE_MINUTES, not a rehearsal, not seated in the live
 * game. With duplicate names every qualifying seat is one stale identity of the
 * same name; the MOST idle one is the original seat and carries the most
 * history. A seat that is active or seated is never returned, so a student in
 * the room cannot be hijacked by a name-typer.
 */
export function pickReclaimableSeat(
  name: string,
  candidates: SeatCandidate[],
  opts: { now: number; seatedIds?: ReadonlyArray<string> },
): string | null {
  const wanted = normalizeSeatName(name);
  if (!wanted) return null;

  const sameName = candidates.filter(
    (c) => typeof c.displayName === 'string' && normalizeSeatName(c.displayName) === wanted,
  );
  if (sameName.length === 0) return null;

  const qualifying = sameName.filter((c) => {
    if (c.isRehearsal) return false;
    if (opts.seatedIds?.includes(c.studentId)) return false;
    // Unknown activity never counts as idle: no timestamp at all is a malformed
    // row, and handing it over would be a guess.
    if (!c.lastActiveAt) return false;
    const idleMs = opts.now - Date.parse(c.lastActiveAt);
    return Number.isFinite(idleMs) && idleMs >= SEAT_IDLE_MINUTES * 60_000;
  });
  if (qualifying.length === 0) return null;

  // Most idle first — that is the original seat. studentId breaks the tie so
  // two devices reclaiming concurrently ask the database for the same seat,
  // and its per-class advisory lock turns one of them down.
  qualifying.sort(
    (a, b) => Date.parse(a.lastActiveAt!) - Date.parse(b.lastActiveAt!) || a.studentId.localeCompare(b.studentId),
  );
  return qualifying[0].studentId;
}

/** Student ids seated in the class's live game right now (empty when none, or on any failure). */
async function seatedInLiveGame(classroomId: string, liveGameCode?: string | null): Promise<string[] | null> {
  try {
    const code = liveGameCode ?? (await lookupLiveGameForClassroom(classroomId));
    if (!code) return [];
    const game = await lookupLiveClassroomGame(code);
    return game?.playerUserIds ?? [];
  } catch (err) {
    logger.warn('seatReclaim: live game lookup failed', err);
    // We cannot tell who is in the room, so we cannot promise the seat is free.
    return null;
  }
}

/**
 * Find the idle guest seat in `classroomId` that `name` would reclaim.
 * Returns the old student's id, or null. Never throws.
 */
export async function findReclaimableSeat(
  admin: AdminClient | null | undefined,
  classroomId: string,
  name: string,
  opts: { liveGameCode?: string | null; now?: number } = {},
): Promise<string | null> {
  if (!admin || !classroomId || !normalizeSeatName(name)) return null;
  try {
    const { data: memberRows, error: memberError } = await admin
      .from('classroom_memberships')
      .select('student_id, is_rehearsal, joined_at')
      .eq('classroom_id', classroomId);
    if (memberError || !Array.isArray(memberRows) || memberRows.length === 0) return null;

    const members = (memberRows as Array<{ student_id?: unknown; is_rehearsal?: unknown; joined_at?: unknown }>)
      .filter((r): r is { student_id: string; is_rehearsal?: unknown; joined_at?: unknown } => typeof r.student_id === 'string' && r.student_id !== '');
    if (members.length === 0) return null;

    const { data: profileRows, error: profileError } = await admin
      .from('profiles')
      .select('id, display_name, last_seen_at, last_game_at')
      .in('id', members.map((m) => m.student_id));
    if (profileError || !Array.isArray(profileRows)) return null;

    const profiles = new Map(
      (profileRows as Array<{ id?: unknown; display_name?: unknown; last_seen_at?: unknown; last_game_at?: unknown }>)
        .filter((p) => typeof p.id === 'string')
        .map((p) => [p.id as string, p]),
    );
    const str = (v: unknown) => (typeof v === 'string' ? v : null);
    const candidates: SeatCandidate[] = members.map((m) => {
      const p = profiles.get(m.student_id);
      return {
        studentId: m.student_id,
        displayName: str(p?.display_name),
        isRehearsal: m.is_rehearsal === true,
        lastActiveAt: latest(str(m.joined_at), str(p?.last_seen_at), str(p?.last_game_at)),
      };
    });

    // Cheap pure pass first: most names match nobody, or somebody active.
    const now = opts.now ?? Date.now();
    if (!pickReclaimableSeat(name, candidates, { now })) return null;

    const seated = await seatedInLiveGame(classroomId, opts.liveGameCode);
    if (seated === null) return null;
    const seatId = pickReclaimableSeat(name, candidates, { now, seatedIds: seated });
    if (!seatId) return null;

    const { data: owner, error: ownerError } = await admin.auth.admin.getUserById(seatId);
    if (ownerError || !owner?.user || owner.user.is_anonymous !== true) return null;

    return seatId;
  } catch (err) {
    logger.warn('seatReclaim: lookup failed; treating the name as taken', err);
    return null;
  }
}

/**
 * Hand the seat to the joining guest. True only when the database moved it.
 * A missing function (migration not applied yet) or any refusal is false, and
 * the caller carries on with an ordinary join.
 */
export async function reclaimSeat(
  admin: AdminClient | null | undefined,
  args: { classroomId: string; fromStudentId: string; toStudentId: string },
): Promise<boolean> {
  if (!admin) return false;
  try {
    const { data, error } = await admin.rpc('reclaim_classroom_seat', {
      p_classroom_id: args.classroomId,
      p_from_student: args.fromStudentId,
      p_to_student: args.toStudentId,
    });
    if (error) {
      logger.error('seatReclaim: reclaim_classroom_seat failed', error);
      return false;
    }
    return data === true;
  } catch (err) {
    logger.error('seatReclaim: reclaim_classroom_seat threw', err);
    return false;
  }
}
