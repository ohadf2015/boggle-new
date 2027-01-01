import { getSharedRedisClient } from '@/backend/redis/connection';
import { COIN_EARNING_OTHER, COIN_REWARDS, COMBO_COIN_REWARDS } from '@/utils/coinManager';
import logger from '@/utils/logger';

/** Coins the game client may ask for, by reason, with the most one claim can be worth. */
const MAX_PER_CLAIM = new Map<string, number>([
  ['Daily Challenge', 2000],
  ['Single Player Game', COIN_EARNING_OTHER.MAX_GAME_REWARD],
  ['Multiplayer Game', COIN_EARNING_OTHER.MAX_GAME_REWARD],
  ['Double Gold Ad', COIN_EARNING_OTHER.MAX_GAME_REWARD],
  ['Brain Drill', 100],
  ['Combo Milestone', COMBO_COIN_REWARDS.MILESTONE_20],
  ['blast_legacy_earn', 2000],
  ['Watched Ad', COIN_REWARDS.WATCH_AD],
]);

/** About 30 top-paying games a day, far past what anyone earns by playing. */
export const DAILY_CLAIM_CEILING = 15_000;

export function claimAllowed(reason: string, amount: number): boolean {
  return Number.isInteger(amount) && amount <= (MAX_PER_CLAIM.get(reason) ?? 0);
}

/** Counts the claim toward today's total. An unreachable counter lets it through: a player must not lose coins to it. */
export async function withinDailyCeiling(userId: string, amount: number, now = new Date()): Promise<boolean> {
  const redis = getSharedRedisClient();
  if (!redis) return true;
  const key = `coins:claimed:${now.toISOString().slice(0, 10)}:${userId}`;
  try {
    const total = await redis.incrby(key, amount);
    if (total === amount) await redis.expire(key, 2 * 24 * 60 * 60);
    return total <= DAILY_CLAIM_CEILING;
  } catch (err) {
    logger.warn('[coins] daily counter unavailable:', err instanceof Error ? err.message : String(err));
    return true;
  }
}
