/** Friendship lookups shared by the friends modules: kept apart so messaging and challenges need not import the manager. */

import { getSupabase } from './supabaseServer';
import logger from '../utils/logger';
import { getCachedFriendshipStatus, cacheFriendshipStatus } from '../redis';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * User ids are interpolated into PostgREST `.or()` filter strings below, so
 * anything that is not a UUID (commas, parens, dots) could rewrite the filter.
 */
export function isValidUserId(id: unknown): id is string {
  return typeof id === 'string' && UUID_RE.test(id);
}

/** PostgREST `.or()` filter matching the friendship row between two users in either direction. */
export function pairFilter(a: string, b: string): string {
  return `and(user_id.eq.${a},friend_id.eq.${b}),and(user_id.eq.${b},friend_id.eq.${a})`;
}

/**
 * Check if two users are friends (with Redis caching)
 */
export async function areFriends(userAId: string, userBId: string): Promise<boolean> {
  try {
    const cached = await getCachedFriendshipStatus(userAId, userBId);
    if (cached !== null) {
      return cached;
    }

    const supabase = getSupabase();
    if (!supabase) {
      logger.error('FRIENDS_MANAGER', 'Supabase client not available');
      return false;
    }

    if (!isValidUserId(userAId) || !isValidUserId(userBId)) return false;

    const { data, error } = await supabase
      .from('friends')
      .select('id')
      .eq('status', 'accepted')
      .or(pairFilter(userAId, userBId))
      .limit(1);

    if (error) {
      logger.error('FRIENDS_MANAGER', `Error checking friendship: ${error.message}`);
      return false;
    }

    const isFriends = (data?.length ?? 0) > 0;
    await cacheFriendshipStatus(userAId, userBId, isFriends);

    return isFriends;
  } catch (error) {
    logger.error('FRIENDS_MANAGER', `Exception checking friendship: ${(error as Error).message}`);
    return false;
  }
}

/**
 * Check if either user has blocked the other
 */
export async function isBlocked(userAId: string, userBId: string): Promise<boolean> {
  try {
    const supabase = getSupabase();
    if (!supabase) return false;
    if (!isValidUserId(userAId) || !isValidUserId(userBId)) return false;

    const { data, error } = await supabase
      .from('friends')
      .select('id')
      .eq('status', 'blocked')
      .or(pairFilter(userAId, userBId))
      .limit(1);

    if (error) {
      logger.error('FRIENDS_MANAGER', `Error checking block status: ${error.message}`);
      return false;
    }

    return (data?.length ?? 0) > 0;
  } catch (error) {
    logger.error('FRIENDS_MANAGER', `Exception checking block status: ${(error as Error).message}`);
    return false;
  }
}
