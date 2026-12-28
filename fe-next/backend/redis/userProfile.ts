// userProfile.ts - User profile caching operations

import { circuitBreaker } from './circuitBreaker';
import { getTTLWithJitter, TTL_CONFIG } from './config';
import { getRedisClient, isRedisAvailable } from './connection';
import { KEYS } from './keys';

import logger from '../utils/logger';

/**
 * Cached user profile data for display purposes.
 * This is a subset of the full profile - only what's needed for display.
 */
export interface CachedUserProfile {
  userId: string;
  username: string;
  displayName?: string;
  /** Built avatar (avatar_config). Absent on caches written before this field existed. */
  avatarConfig?: import('@/shared/types/customAvatar').CustomAvatarConfig | null;
  lastSeenAt?: string;
}

/**
 * Get cached user profile by ID.
 * Returns null if not cached or Redis unavailable (fallback to DB).
 */
export async function getCachedUserProfile(userId: string): Promise<CachedUserProfile | null> {
  if (!isRedisAvailable() || !getRedisClient()) {
    return null;
  }

  try {
    const client = getRedisClient()!;
    const data = await circuitBreaker.execute(() => client.get(KEYS.userProfile(userId)));
    return data ? JSON.parse(data) : null;
  } catch (error: unknown) {
    const err = error as Error;
    logger.error('REDIS', `Error getting cached user profile: ${err.message}`);
    return null;
  }
}

/**
 * Cache a user profile.
 */
export async function cacheUserProfile(profile: CachedUserProfile): Promise<void> {
  if (!isRedisAvailable() || !getRedisClient()) {
    return;
  }

  try {
    const client = getRedisClient()!;
    await circuitBreaker.execute(() =>
      client.setex(
        KEYS.userProfile(profile.userId),
        getTTLWithJitter(TTL_CONFIG.USER_PROFILE),
        JSON.stringify(profile)
      )
    );
  } catch (error: unknown) {
    const err = error as Error;
    logger.error('REDIS', `Error caching user profile: ${err.message}`);
  }
}
