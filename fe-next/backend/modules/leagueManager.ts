/**
 * League Manager
 * Weekly leagues with Duolingo-style promotion/relegation
 * 30 players per league, top 10 promote, bottom 5 relegate
 */

import { getSupabase } from './supabaseServer';
import logger from '../utils/logger';

// ─── TYPES ──────────────────────────────────────────────────

export type LeagueTier = 'bronze' | 'silver' | 'gold' | 'diamond' | 'ruby';
export type LeagueZone = 'promotion' | 'safe' | 'relegation';

export interface LeagueStanding {
  userId: string;
  displayName: string;
  weeklyXp: number;
  position: number;
  zone: LeagueZone;
  joinedAt: string;
}

export interface WeeklyResetResult {
  leaguesProcessed: number;
  promoted: number;
  relegated: number;
  stayed: number;
}

// ─── CONSTANTS ──────────────────────────────────────────────

export const LEAGUE_TIERS: LeagueTier[] = ['bronze', 'silver', 'gold', 'diamond', 'ruby'];

export const LEAGUE_CONFIG = {
  PLAYERS_PER_LEAGUE: 30,
  PROMOTION_COUNT: 10,
  RELEGATION_COUNT: 5,
} as const;

// ─── TIER HELPERS ───────────────────────────────────────────

export function getNextTier(tier: LeagueTier): LeagueTier {
  const idx = LEAGUE_TIERS.indexOf(tier);
  if (idx >= LEAGUE_TIERS.length - 1) return tier;
  return LEAGUE_TIERS[idx + 1];
}

export function getPreviousTier(tier: LeagueTier): LeagueTier {
  const idx = LEAGUE_TIERS.indexOf(tier);
  if (idx <= 0) return tier;
  return LEAGUE_TIERS[idx - 1];
}

export function getZone(position: number, totalPlayers: number): LeagueZone {
  if (position <= LEAGUE_CONFIG.PROMOTION_COUNT) return 'promotion';
  if (position > totalPlayers - LEAGUE_CONFIG.RELEGATION_COUNT) return 'relegation';
  return 'safe';
}

// ─── WEEK HELPERS ───────────────────────────────────────────

function getWeekStart(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const start = new Date(now);
  start.setDate(diff);
  start.setHours(0, 0, 0, 0);
  return start;
}

function getWeekEnd(): Date {
  const start = getWeekStart();
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return end;
}

// ─── CORE FUNCTIONS ─────────────────────────────────────────

/**
 * Add XP to a player's current league membership
 */
export async function addXpToLeague(
  userId: string,
  xpAmount: number
): Promise<{ newXp: number }> {
  if (xpAmount <= 0) throw new Error('XP amount must be positive');

  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase client not initialized");
  const { data, error } = await supabase.rpc('add_league_xp', {
    p_user_id: userId,
    p_xp_amount: xpAmount,
  });

  if (error) {
    logger.error('league', 'Failed to add league XP', { userId, xpAmount, error });
    throw error;
  }

  return { newXp: data?.weekly_xp ?? xpAmount };
}

/**
 * Get sorted standings for a league with zone markers
 */
export async function getLeagueStandings(leagueId: string): Promise<LeagueStanding[]> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase client not initialized");

  const { data: members, error } = await supabase
    .from('league_members')
    .select('user_id, weekly_xp, joined_at, display_name')
    .eq('league_id', leagueId)
    .order('weekly_xp', { ascending: false });

  if (error || !members) return [];

  // Sort with tiebreak: higher XP first, then earlier join date
  const sorted = [...members].sort((a, b) => {
    if (b.weekly_xp !== a.weekly_xp) return b.weekly_xp - a.weekly_xp;
    return new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime();
  });

  return sorted.map((m, i) => ({
    userId: m.user_id,
    displayName: m.display_name ?? '',
    weeklyXp: m.weekly_xp,
    position: i + 1,
    zone: getZone(i + 1, sorted.length),
    joinedAt: m.joined_at,
  }));
}

/**
 * Process weekly reset: promote top 10, relegate bottom 5, create history
 */
export async function processWeeklyReset(): Promise<WeeklyResetResult> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase client not initialized");
  const result: WeeklyResetResult = { leaguesProcessed: 0, promoted: 0, relegated: 0, stayed: 0 };

  // Get all active leagues for this week
  const { data: leagues, error } = await supabase
    .from('leagues')
    .select('id, tier')
    .eq('week_start', getWeekStart().toISOString())
    .order('created_at');

  if (error || !leagues) return result;

  for (const league of leagues) {
    const standings = await getLeagueStandings(league.id);
    const tier = league.tier as LeagueTier;
    const historyRecords = [];

    for (const standing of standings) {
      const promoted = standing.zone === 'promotion' && getNextTier(tier) !== tier;
      const relegated = standing.zone === 'relegation' && getPreviousTier(tier) !== tier;

      if (promoted) result.promoted++;
      else if (relegated) result.relegated++;
      else result.stayed++;

      historyRecords.push({
        user_id: standing.userId,
        league_id: league.id,
        tier,
        position: standing.position,
        promoted,
        relegated,
        rewards_claimed: false,
        week_end: getWeekEnd().toISOString(),
      });
    }

    // Batch insert history
    await supabase.from('league_history').insert(historyRecords);

    // Mark league as completed
    await supabase
      .from('leagues')
      .update({ status: 'completed' })
      .eq('id', league.id);

    result.leaguesProcessed++;
  }

  logger.info('league', 'Weekly league reset completed', result);
  return result;
}
