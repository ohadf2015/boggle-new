/**
 * Redis-backed cache for admin API endpoints.
 * Wraps expensive queries with TTL-based caching to reduce DB load.
 */

import { getRedisClient, isRedisAvailable } from '../../redis/connection';

import logger from '../../utils/logger';

/**
 * Cache wrapper: returns cached value if available, otherwise calls fetcher and caches result.
 * Falls back to fetcher silently if Redis is unavailable.
 */
export async function withCache<T>(key: string, ttlSeconds: number, fetcher: () => Promise<T>): Promise<T> {
  const redis = getRedisClient();

  if (redis && isRedisAvailable()) {
    try {
      const cached = await redis.get(key);
      if (cached) {
        return JSON.parse(cached) as T;
      }
    } catch {
      // Redis read failed — fall through to fetcher
    }
  }

  const result = await fetcher();

  // Cache in background — don't block response
  if (redis && isRedisAvailable()) {
    redis.setex(key, ttlSeconds, JSON.stringify(result)).catch((err: Error) => {
      logger.debug('ADMIN_CACHE', `Cache write failed for ${key}: ${err.message}`);
    });
  }

  return result;
}
