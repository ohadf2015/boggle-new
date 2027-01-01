import { getSharedRedisClient } from '@/backend/redis/connection';
import { COIN_EARNING_OTHER, COIN_REWARDS, COMBO_COIN_REWARDS } from '@/utils/coinManager';
import logger from '@/utils/logger';

/** Coins the game client may ask for, by reason: the most one claim can be worth, and the most in a day. */
const CLAIMS = new Map<string, { perClaim: number; perDay: number }>([
  // Once per language, and there are six.
  ['Daily Challenge', { perClaim: 2000, perDay: 12_000 }],
  ['Single Player Game', { perClaim: COIN_EARNING_OTHER.MAX_GAME_REWARD, perDay: 10_000 }],
  ['Multiplayer Game', { perClaim: COIN_EARNING_OTHER.MAX_GAME_REWARD, perDay: 10_000 }],
  ['Double Gold Ad', { perClaim: COIN_EARNING_OTHER.MAX_GAME_REWARD, perDay: 5_000 }],
  ['Brain Drill', { perClaim: 100, perDay: 3_000 }],
  ['Combo Milestone', { perClaim: COMBO_COIN_REWARDS.MILESTONE_20, perDay: 3_000 }],
  ['blast_legacy_earn', { perClaim: 2000, perDay: 10_000 }],
  // award_ad_coins counts the day's ads itself.
  ['Watched Ad', { perClaim: COIN_REWARDS.WATCH_AD, perDay: Infinity }],
]);

/** About 30 top-paying games a day, far past what anyone earns by playing. */
export const DAILY_CLAIM_CEILING = 15_000;

export function claimAllowed(reason: string, amount: number): boolean {
  return Number.isInteger(amount) && amount <= (CLAIMS.get(reason)?.perClaim ?? 0);
}

const dayKey = (userId: string, now: Date) => `coins:claimed:${now.toISOString().slice(0, 10)}:${userId}`;

/** Counts the claim toward today's totals. An unreachable counter lets it through: a player must not lose coins to it. */
export async function withinDailyCeiling(userId: string, reason: string, amount: number, now = new Date()): Promise<boolean> {
  const redis = getSharedRedisClient();
  if (!redis) return true;
  const key = dayKey(userId, now);
  const addTo = async (counter: string) => {
    const total = await redis.incrby(counter, amount);
    if (total === amount) await redis.expire(counter, 2 * 24 * 60 * 60);
    return total;
  };
  try {
    if ((await addTo(`${key}:${reason}`)) > (CLAIMS.get(reason)?.perDay ?? 0)) return false;
    return (await addTo(key)) <= DAILY_CLAIM_CEILING;
  } catch (err) {
    logger.warn('[coins] daily counter unavailable:', err instanceof Error ? err.message : String(err));
    return true;
  }
}

/** Whether doubling `amount` with an ad would still pay today, so nobody watches one for nothing. */
export async function canDoubleToday(userId: string, amount: number, now = new Date()): Promise<boolean> {
  const redis = getSharedRedisClient();
  if (!redis) return true;
  const reason = 'Double Gold Ad';
  const key = dayKey(userId, now);
  try {
    const [doubled, total] = await Promise.all([redis.get(`${key}:${reason}`), redis.get(key)]);
    return (
      Number(doubled ?? 0) + amount <= (CLAIMS.get(reason)?.perDay ?? 0) && Number(total ?? 0) + amount <= DAILY_CLAIM_CEILING
    );
  } catch (err) {
    logger.warn('[coins] daily counter unavailable:', err instanceof Error ? err.message : String(err));
    return true;
  }
}
