import type { getSupabase } from '../../modules/supabaseServer';
import logger from '../../utils/logger';
import {
  computeWeekProgress,
  computeChestTierForCycle,
  type HuntScoreRow,
  type WheelScoreRow,
  type PuzzleScoreRow,
} from '../../../lib/daily/weeklyChest';
import { freezeDateToBridge } from '../../../lib/daily/chestFreezeBridge';
import { loadOwnedFreezes, spendFreezeOn } from '../../../lib/daily/streakExtras.server';

type Db = NonNullable<ReturnType<typeof getSupabase>>;

const REWARDS = {
  bronze: { coins: 150, badge_id: 'badge_weekly_bronze' },
  silver: { coins: 300, badge_id: 'badge_weekly_silver' },
  gold: { coins: 600, badge_id: 'badge_weekly_gold' },
} as const;

export interface DailyChestOutcome {
  chestReady: boolean;
  chestTier?: string;
  /** A freeze was newly spent by this result: the one-time "streak saved!" moment. */
  freezeBridged: boolean;
  freezesRemaining?: number;
}

/**
 * After a daily result is stored: spend a held freeze on one missed day, and
 * put out the weekly chest when seven days are full. Shared by Word Hunt and
 * Blast 3D, which fill the same place in the day. Never throws.
 */
export async function settleDailyChest(
  supabase: Db,
  playerId: string | null | undefined,
  { isCatchup, source }: { isCatchup: boolean; source: string },
): Promise<DailyChestOutcome> {
  const out: DailyChestOutcome = { chestReady: false, freezeBridged: false };
  if (!playerId) return out;
  try {
    const today = new Date().toISOString().split('T')[0];
    // Only *completed* attempts count toward the streak: keep in sync with
    // /api/daily/weekly-chest/status + claim. Catch-up plays fill personal stats
    // but must not bridge weekly-chest cycles (anti-farm).
    const [puzzleRes, huntRes, wheelRes] = await Promise.all([
      supabase.from('daily_puzzle_attempts').select('puzzle_date,score,time_seconds').eq('player_id', playerId).gt('word_count', 0),
      supabase.from('daily_main_plays').select('puzzle_date,efficiency_score').eq('player_id', playerId).eq('solved', true).eq('is_catchup', false),
      supabase.from('daily_word_wheel_attempts').select('puzzle_date,score,time_seconds').eq('player_id', playerId).gt('word_count', 0).eq('is_catchup', false),
    ]);
    const allDates = [puzzleRes, huntRes, wheelRes].flatMap((res) => ((res.data ?? []) as { puzzle_date: string }[]).map((r) => r.puzzle_date));

    // Freeze bridge: a held freeze (earned, bought or gifted) can cover ONE missed
    // daily so a nearly complete chest cycle isn't cleared. Never on a catch-up.
    // Frozen days bridge continuity but carry no score row, so they don't inflate
    // the tier (computeChestTierForCycle filters scores by date).
    let frozenDates: string[] = [];
    try {
      const [{ data: freezeRows }, freezesAvailable] = await Promise.all([
        supabase.from('daily_streak_freezes').select('frozen_date').eq('player_id', playerId),
        loadOwnedFreezes(supabase, playerId),
      ]);
      frozenDates = (freezeRows ?? []).map((r: { frozen_date: string }) => r.frozen_date);
      const bridgeDate = isCatchup ? null : freezeDateToBridge(allDates, today, freezesAvailable);
      if (bridgeDate && !frozenDates.includes(bridgeDate) && (await spendFreezeOn(supabase, playerId, bridgeDate))) {
        frozenDates.push(bridgeDate);
        out.freezeBridged = true;
        out.freezesRemaining = Math.max(0, freezesAvailable - 1);
        logger.info('API', `[${source}] freeze bridged missed daily ${bridgeDate} for ${playerId}`);
      }
    } catch (fe) {
      logger.error('API', `[${source}] freeze bridge error: ${(fe as Error).message}`);
    }

    const progress = computeWeekProgress([...allDates, ...frozenDates], today);
    if (!progress.isClaimable) return out;
    const { data: existing } = await supabase
      .from('daily_weekly_chests').select('id').eq('player_id', playerId).eq('cycle_start', progress.cycleStart);
    if (existing?.length) return out;
    // All modes + the consistency floor decide the tier: keep in sync with
    // /api/daily/weekly-chest/status + claim.
    const { weekScore, tier } = computeChestTierForCycle(
      progress.completedDates,
      (huntRes.data ?? []) as HuntScoreRow[],
      (wheelRes.data ?? []) as WheelScoreRow[],
      (puzzleRes.data ?? []) as PuzzleScoreRow[],
    );
    await supabase.from('daily_weekly_chests').insert({
      player_id: playerId, cycle_start: progress.cycleStart,
      cycle_number: progress.cycleNumber, tier,
      contents: { ...REWARDS[tier], week_score: weekScore },
    });
    out.chestReady = true;
    out.chestTier = tier;
  } catch (e) {
    logger.error('API', `[${source}] weekly chest hook error: ${(e as Error).message}`);
  }
  return out;
}
