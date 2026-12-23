/**
 * API Rate Limiter for Next.js App Router
 *
 * In-memory, per instance, one window per address and endpoint.
 */

import { NextRequest, NextResponse } from 'next/server';
import { clientIpFromHeaders } from '@/lib/clientIp';

import logger from '@/backend/utils/logger';

// Store for rate limit data
interface RateLimitData {
  count: number;
  resetTime: number;
  lastRequest: number;
}

interface BlockData {
  expiry: number;
}

// In-memory stores (per-instance, resets on deploy - acceptable for abuse prevention)
const clientStore = new Map<string, RateLimitData>();
// Keyed by address AND endpoint: a school is one address, so one busy endpoint must not shut the rest.
const blocked = new Map<string, BlockData>();

// Cleanup stale entries every 2 minutes
let cleanupScheduled = false;
function scheduleCleanup() {
  if (cleanupScheduled) return;
  cleanupScheduled = true;

  setTimeout(() => {
    const now = Date.now();
    const staleThreshold = 10 * 60 * 1000; // 10 minutes

    for (const [key, data] of clientStore) {
      if (now - data.lastRequest > staleThreshold) {
        clientStore.delete(key);
      }
    }

    for (const [key, data] of blocked) {
      if (now > data.expiry) {
        blocked.delete(key);
      }
    }

    cleanupScheduled = false;
  }, 120000);
}

function getClientIp(request: NextRequest): string {
  return clientIpFromHeaders(request.headers);
}

interface RateLimitConfig {
  maxRequests: number;       // Max requests per window
  windowMs: number;          // Window size in milliseconds
  blockDurationMs?: number;  // Block duration when limit exceeded (default: 5 min)
}

interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetTime: number;
  blocked: boolean;
  retryAfter?: number;
}

/**
 * Check rate limit for a request
 * @param request - NextRequest object
 * @param endpoint - Endpoint identifier for tracking
 * @param config - Rate limit configuration
 * @returns RateLimitResult
 */
export function checkApiRateLimit(
  request: NextRequest,
  endpoint: string,
  config: RateLimitConfig
): RateLimitResult {
  scheduleCleanup();

  const ip = getClientIp(request);
  const key = `${ip}:${endpoint}`;
  const now = Date.now();

  const blockData = blocked.get(key);
  if (blockData && blockData.expiry > now) {
    return {
      success: false,
      remaining: 0,
      resetTime: blockData.expiry,
      blocked: true,
      retryAfter: Math.ceil((blockData.expiry - now) / 1000),
    };
  }

  let data = clientStore.get(key);

  // Reset window if expired
  if (!data || now > data.resetTime) {
    data = {
      count: 0,
      resetTime: now + config.windowMs,
      lastRequest: now,
    };
    clientStore.set(key, data);
  }

  data.count++;
  data.lastRequest = now;

  const remaining = Math.max(0, config.maxRequests - data.count);

  // Check if limit exceeded
  if (data.count > config.maxRequests) {
    if (data.count > config.maxRequests * 2) {
      const blockDuration = config.blockDurationMs || 300000; // 5 minutes default
      blocked.set(key, { expiry: now + blockDuration });
      logger.warn('RATE_LIMIT', `Blocked ${key} for ${Math.round(blockDuration / 1000)}s`);
    }

    return {
      success: false,
      remaining: 0,
      resetTime: data.resetTime,
      blocked: false,
      retryAfter: Math.ceil((data.resetTime - now) / 1000),
    };
  }

  return {
    success: true,
    remaining,
    resetTime: data.resetTime,
    blocked: false,
  };
}

/**
 * Create a rate limit error response
 */
export function rateLimitResponse(result: RateLimitResult): NextResponse {
  const headers = new Headers();
  headers.set('Retry-After', String(result.retryAfter || 60));
  headers.set('RateLimit-Limit', '0');
  headers.set('RateLimit-Remaining', '0');
  headers.set('RateLimit-Reset', String(Math.ceil(result.resetTime / 1000)));

  return NextResponse.json(
    {
      error: result.blocked ? 'IP temporarily blocked' : 'Too many requests',
      code: 'RATE_LIMIT_EXCEEDED',
      retryAfter: result.retryAfter,
    },
    { status: 429, headers }
  );
}

/**
 * Add rate limit headers to a response
 */
export function addRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult,
  maxRequests: number
): NextResponse {
  response.headers.set('RateLimit-Limit', String(maxRequests));
  response.headers.set('RateLimit-Remaining', String(result.remaining));
  response.headers.set('RateLimit-Reset', String(Math.ceil(result.resetTime / 1000)));
  return response;
}
