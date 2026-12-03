import type { SupabaseClient } from '@supabase/supabase-js';
import type { DailyModeId } from '@/lib/dailyModes';
import logger from '@/backend/utils/logger';
import { notifyDailyPass } from '@/backend/modules/pushNotificationTriggers';
import { claimDailyPassPush } from '@/backend/modules/pushDedup';
import { rivalDeps } from '@/lib/rivals/rivalDeps';
import { loadRankedDailyBoard } from './loadDailyBoard';
import { justPassed } from './dailyRivals';
import type { RankedBoardRow } from './mergeDailyLeaderboard';

export interface DailyPassDeps {
  board: (date: string) => Promise<RankedBoardRow[]>;
  /** Account ids that may not be named to, or notified by, the other one. */
  shielded: (victim: string, ids: string[]) => Promise<string[]>;
  /** True only for the recipient's first pass notice of the day. */
  claimSlot: (victim: string, date: string) => Promise<boolean>;
  send: (victim: string, passerName: string, gap: number, date: string, passerId?: string) => Promise<void>;
}

export interface DailyPassArgs {
  date: string;
  /** Board group key of the player who just scored: `u:<id>` or `g:<fp>`. */
  identity: string;
  mode: DailyModeId;
}

export async function checkDailyPass(deps: DailyPassDeps, { date, identity, mode }: DailyPassArgs): Promise<void> {
  const hits = justPassed(await deps.board(date), identity, mode);
  const passerId = identity.startsWith('u:') ? identity.slice(2) : undefined;
  for (const hit of hits) {
    const shielded = await deps.shielded(hit.victim, passerId ? [hit.victim, passerId] : [hit.victim]);
    if (shielded.includes(hit.victim) || (passerId && shielded.includes(passerId))) continue;
    if (!(await deps.claimSlot(hit.victim, date))) continue;
    await deps.send(hit.victim, hit.passerName, hit.gap, date, passerId);
  }
}

/** Score-submit hook: bounded, never throws, never holds the response. */
export async function runDailyPassCheck(
  deps: DailyPassDeps,
  args: DailyPassArgs,
  { timeoutMs = 4_000, onError }: { timeoutMs?: number; onError?: (err: Error) => void } = {},
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cap = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`daily pass check timed out after ${timeoutMs}ms`)), timeoutMs);
  });
  try {
    await Promise.race([checkDailyPass(deps, args), cap]);
  } catch (err) {
    onError?.(err instanceof Error ? err : new Error(String(err)));
  } finally {
    clearTimeout(timer);
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function dailyPassDeps(db: SupabaseClient): DailyPassDeps {
  const rivals = rivalDeps(db);
  return {
    board: (date) => loadRankedDailyBoard(db, date, 'all', null, { fresh: true }),
    shielded: (victim, ids) => rivals.excludedIds(victim, ids),
    async claimSlot(victim, date) {
      const since = new Date(Date.parse(`${date}T00:00:00Z`) - DAY_MS).toISOString();
      const { data, error } = await db
        .from('user_notifications')
        .select('id')
        .eq('user_id', victim)
        .gte('created_at', since)
        .eq('related_entity_type', `daily_pass:${date}`)
        .limit(1);
      if (error) throw new Error(error.message);
      if (data?.length) return false;
      return claimDailyPassPush(victim, date);
    },
    send: notifyDailyPass,
  };
}

/** Fire and forget from a daily score route, after the result is written. */
export function scheduleDailyPassCheck(db: SupabaseClient | null | undefined, args: DailyPassArgs): void {
  if (!db) return;
  void runDailyPassCheck(dailyPassDeps(db), args, {
    onError: (err) => logger.warn('DAILY_PASS', `pass check skipped: ${err.message}`, { mode: args.mode }),
  });
}
