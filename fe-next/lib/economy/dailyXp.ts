import { getSharedRedisClient } from '@/backend/redis/connection';
import { grantPlayerXp, type XpGrantResult } from '@/backend/modules/xpGrant';
import { PRACTICE_DAILY_XP_CAP } from '@/lib/education/practiceXpLimits';
import logger from '@/utils/logger';

/** Most XP a player's own rounds can add per UTC day. The profile total also takes game XP, so it gets twice the practice cap. */
export const DAILY_XP_CAPS = { profile: 2 * PRACTICE_DAILY_XP_CAP, lesson: PRACTICE_DAILY_XP_CAP } as const;

/** The part of `amount` that still fits today. An unreachable counter lets it through: a player must not lose XP to it. */
export async function takeDailyXp(
  userId: string,
  kind: keyof typeof DAILY_XP_CAPS,
  amount: number,
  now = new Date(),
): Promise<number> {
  const redis = getSharedRedisClient();
  if (!redis || !(amount > 0)) return amount;
  const key = `xp:earned:${now.toISOString().slice(0, 10)}:${userId}:${kind}`;
  try {
    const total = await redis.incrby(key, amount);
    if (total === amount) await redis.expire(key, 2 * 24 * 60 * 60);
    return Math.max(0, Math.min(amount, DAILY_XP_CAPS[kind] - (total - amount)));
  } catch (err) {
    logger.warn('[xp] daily counter unavailable:', err instanceof Error ? err.message : String(err));
    return amount;
  }
}

type XpClient = Parameters<typeof grantPlayerXp>[0];

/** Profile XP for a round the player submitted. Null when nothing was granted. */
export async function grantDailyXp(admin: XpClient | null, userId: string, amount: number): Promise<XpGrantResult | null> {
  if (!admin) {
    logger.error('[xp] service-role client unavailable, no XP granted');
    return null;
  }
  return grantPlayerXp(admin, userId, await takeDailyXp(userId, 'profile', Math.round(amount)));
}
