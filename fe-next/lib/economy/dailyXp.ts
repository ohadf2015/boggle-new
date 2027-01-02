import type { SupabaseClient } from '@supabase/supabase-js';
import { getSharedRedisClient } from '@/backend/redis/connection';
import { grantPlayerXp, type XpGrantResult } from '@/backend/modules/xpGrant';
import { PRACTICE_DAILY_XP_CAP } from '@/lib/education/practiceXpLimits';
import logger from '@/utils/logger';

/** Most XP a player's own rounds can add per UTC day. The profile total also takes game XP, so it gets twice the practice cap. */
export const DAILY_XP_CAPS = { profile: 2 * PRACTICE_DAILY_XP_CAP, lesson: PRACTICE_DAILY_XP_CAP } as const;

const OWED_TTL_SECONDS = 30 * 24 * 60 * 60;

/**
 * The part of `amount` that still fits today by the shared counter, which also holds for rounds sent at the same moment.
 * Without it the round goes through, and the count the database keeps of the day decides.
 */
export async function takeDailyXp(
  userId: string,
  kind: keyof typeof DAILY_XP_CAPS,
  amount: number,
  now = new Date(),
): Promise<number> {
  const redis = getSharedRedisClient();
  if (!redis || !amount) return amount;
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

type XpClient = Parameters<typeof grantPlayerXp>[0] & Pick<SupabaseClient, 'from'>;

/** What the database counted today. increment_player_xp writes it on every grant, so it stays right while Redis is away. */
async function countedToday(admin: XpClient, userId: string): Promise<number> {
  try {
    const { data, error } = await admin.from('profiles').select('daily_xp_earned, daily_xp_date').eq('id', userId).maybeSingle();
    if (error) throw new Error(error.message);
    return data?.daily_xp_date === new Date().toISOString().slice(0, 10) ? (data.daily_xp_earned ?? 0) : 0;
  } catch (err) {
    logger.warn('[xp] daily total unreadable:', err instanceof Error ? err.message : String(err));
    return 0;
  }
}

const owedKey = (userId: string, account: string) => `xp:owed:${userId}:${account}`;

async function takeOwed(userId: string, account: string): Promise<number> {
  const redis = getSharedRedisClient();
  if (!redis) return 0;
  try {
    const owed = Number(await redis.get(owedKey(userId, account))) || 0;
    // Only one of two rounds at the same moment deletes the key, and that one pays it.
    return owed > 0 && (await redis.del(owedKey(userId, account))) === 1 ? owed : 0;
  } catch (err) {
    logger.warn('[xp] unpaid XP unreadable:', err instanceof Error ? err.message : String(err));
    return 0;
  }
}

async function owe(userId: string, account: string, xp: number): Promise<void> {
  const redis = getSharedRedisClient();
  let kept = false;
  try {
    if (redis) {
      await redis.incrby(owedKey(userId, account), xp);
      kept = true;
      await redis.expire(owedKey(userId, account), OWED_TTL_SECONDS);
    }
  } catch (err) {
    logger.warn('[xp] unpaid XP counter unavailable:', err instanceof Error ? err.message : String(err));
  }
  logger.error(`[xp] ${xp} XP not paid to ${userId} (${account}), ${kept ? 'added to the next round' : 'needs paying by hand'}`);
}

/**
 * Sends a round's XP within the day limit, along with any an earlier round could not pay.
 * `send` answers null when the payment failed: the XP then waits for the player's next round.
 */
export async function payDailyXp<T>(
  { userId, kind, account = kind, amount }: { userId: string; kind: keyof typeof DAILY_XP_CAPS; account?: string; amount: number },
  send: (xp: number) => Promise<T | null>,
): Promise<T | null> {
  const due = amount + (await takeOwed(userId, account));
  const xp = await takeDailyXp(userId, kind, due);
  let paid: T | null = null;
  try {
    paid = await send(xp);
  } catch (err) {
    logger.error('[xp] payment failed:', err instanceof Error ? err.message : String(err));
  }
  if (paid === null && xp > 0) {
    await takeDailyXp(userId, kind, -due);
    await owe(userId, account, due);
  }
  return paid;
}

/** Profile XP for a round the player submitted. Null when nothing was granted. */
export async function grantDailyXp(admin: XpClient | null, userId: string, amount: number): Promise<XpGrantResult | null> {
  if (!admin) {
    logger.error('[xp] service-role client unavailable, no XP granted');
    if (amount > 0) await owe(userId, 'profile', Math.round(amount));
    return null;
  }
  const left = DAILY_XP_CAPS.profile - (await countedToday(admin, userId));
  if (left <= 0) return null;
  return payDailyXp({ userId, kind: 'profile', amount: Math.round(amount) }, (xp) => grantPlayerXp(admin, userId, Math.min(xp, left)));
}
