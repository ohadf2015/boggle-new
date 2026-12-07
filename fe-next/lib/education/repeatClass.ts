/**
 * "Same class, same time": a class the teacher ran with students one (or two) weeks ago is likely due again at
 * the same weekday and hour. Pure: the reminder cron and the Teacher Home nudge both ask this.
 */

/** utm_campaign on every link the reminder sends. */
export const REPEAT_CLASS_CAMPAIGN = 'repeat_class';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;

/** Rounds closer than this belong to one lesson. */
export const SESSION_GAP_MS = 3 * HOUR_MS;
/** A round needs this many players to count as a real class, not a teacher rehearsing alone. */
export const REAL_CLASS_MIN_PLAYERS = 2;
/** Weeks back we look for the slot; after two missed weeks the reminders stop on their own. */
export const REPEAT_WEEKS = [1, 2] as const;
export const REPEAT_LOOKBACK_MS = (REPEAT_WEEKS[REPEAT_WEEKS.length - 1] * 7 + 1) * DAY_MS;
/** A class played this recently is already running today: nothing to remind. */
export const PLAYED_RECENTLY_MS = 12 * HOUR_MS;
/** The cron runs every 15 minutes, so a 30-75 minute window lands the email 45-75 minutes before class. */
export const EMAIL_WINDOW = { fromMs: 30 * MINUTE_MS, toMs: 75 * MINUTE_MS } as const;
/** Teacher Home shows the nudge from 90 minutes before the slot until 45 minutes into it. */
export const NUDGE_WINDOW = { fromMs: -45 * MINUTE_MS, toMs: 90 * MINUTE_MS } as const;

export interface RepeatRound {
  classroom_id: string;
  teacher_id: string;
  started_at: string;
  player_count: number | null;
  game_mode: string | null;
}

export interface ClassSession {
  classroomId: string;
  teacherId: string;
  startMs: number;
  players: number;
  rounds: number;
  gameMode: string | null;
}

export interface RepeatSlot {
  classroomId: string;
  teacherId: string;
  /** When last time's lesson started. */
  lastStartMs: number;
  /** The same weekday and time, this week. */
  nextMs: number;
  weeksAgo: number;
  players: number;
  rounds: number;
  gameMode: string | null;
}

function ms(iso: string): number {
  const n = Date.parse(iso);
  return Number.isFinite(n) ? n : Number.NaN;
}

/** Real-class rounds grouped into lessons per class, oldest first. */
export function classSessions(rounds: readonly RepeatRound[]): ClassSession[] {
  const real = rounds
    .map((r) => ({ ...r, at: ms(r.started_at) }))
    .filter((r) => Number.isFinite(r.at) && (r.player_count ?? 0) >= REAL_CLASS_MIN_PLAYERS)
    .sort((a, b) => a.at - b.at);
  const open = new Map<string, ClassSession & { lastMs: number }>();
  const out: Array<ClassSession & { lastMs: number }> = [];
  for (const r of real) {
    const cur = open.get(r.classroom_id);
    if (cur && r.at - cur.lastMs < SESSION_GAP_MS) {
      cur.lastMs = r.at;
      cur.rounds += 1;
      cur.players = Math.max(cur.players, r.player_count ?? 0);
      cur.gameMode = r.game_mode ?? cur.gameMode;
      continue;
    }
    const next = {
      classroomId: r.classroom_id,
      teacherId: r.teacher_id,
      startMs: r.at,
      lastMs: r.at,
      players: r.player_count ?? 0,
      rounds: 1,
      gameMode: r.game_mode,
    };
    open.set(r.classroom_id, next);
    out.push(next);
  }
  return out.map(({ lastMs: _lastMs, ...s }) => s);
}

/**
 * Classes whose lesson one or two weeks ago falls, this week, inside [now + fromMs, now + toMs]. Skips a class
 * played in the last 12 hours, and a two-weeks-ago slot the teacher already came back to last week (that week's
 * lesson is the one that counts). One slot per class, the soonest.
 */
export function repeatSlots(
  rounds: readonly RepeatRound[],
  now: number,
  window: { fromMs: number; toMs: number },
): RepeatSlot[] {
  const sessions = classSessions(rounds);
  const byClass = new Map<string, ClassSession[]>();
  for (const s of sessions) byClass.set(s.classroomId, [...(byClass.get(s.classroomId) ?? []), s]);

  const best = new Map<string, RepeatSlot>();
  for (const [classroomId, list] of byClass) {
    if (list.some((s) => s.startMs <= now && now - s.startMs < PLAYED_RECENTLY_MS)) continue;
    for (const s of list) {
      for (const weeks of REPEAT_WEEKS) {
        const nextMs = s.startMs + weeks * WEEK_MS;
        if (nextMs < now + window.fromMs || nextMs > now + window.toMs) continue;
        const cameBack = list.some((o) => o !== s && Math.abs(o.startMs - (s.startMs + WEEK_MS)) < SESSION_GAP_MS);
        if (weeks > 1 && cameBack) continue;
        const prev = best.get(classroomId);
        if (prev && (prev.nextMs < nextMs || (prev.nextMs === nextMs && prev.weeksAgo <= weeks))) continue;
        best.set(classroomId, {
          classroomId,
          teacherId: s.teacherId,
          lastStartMs: s.startMs,
          nextMs,
          weeksAgo: weeks,
          players: s.players,
          rounds: s.rounds,
          gameMode: s.gameMode,
        });
      }
    }
  }
  return [...best.values()].sort((a, b) => a.nextMs - b.nextMs);
}

/** One reminder per class per day: the ledger key. */
export function repeatPeriodKey(slot: Pick<RepeatSlot, 'classroomId' | 'nextMs'>): string {
  return `${slot.classroomId}:${new Date(slot.nextMs).toISOString().slice(0, 10)}`;
}

type RoundsQuery = {
  select: (cols: string) => RoundsQuery;
  in: (col: string, values: readonly string[]) => RoundsQuery;
  gte: (col: string, value: string | number) => RoundsQuery;
  limit: (n: number) => PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;
};
export type RepeatClient = { from: (table: 'classroom_rounds') => RoundsQuery };

/** The teacher's own real-class rounds of the last 15 days (RLS keeps it to their classes). */
export async function fetchRepeatRounds(client: RepeatClient | null, classroomIds: readonly string[], now: number): Promise<RepeatRound[]> {
  if (!client || classroomIds.length === 0) return [];
  const { data, error } = await client
    .from('classroom_rounds')
    .select('classroom_id, teacher_id, started_at, player_count, game_mode')
    .in('classroom_id', classroomIds.slice(0, 50))
    .gte('started_at', new Date(now - REPEAT_LOOKBACK_MS).toISOString())
    .gte('player_count', REAL_CLASS_MIN_PLAYERS)
    .limit(1000);
  if (error) throw new Error(error.message);
  return (data ?? []) as RepeatRound[];
}
