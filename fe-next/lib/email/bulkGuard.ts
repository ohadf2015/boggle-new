import { getSharedRedisClient } from '@/backend/redis/connection';
import { withTimeout } from '@/lib/email';
import logger from '@/utils/logger';

/**
 * Resend's free plan takes 100 emails a day across every product on the account. Past that it refuses
 * account mail too, or answers "accepted" and drops the email. Other mail runs at about 50 a day,
 * so bulk mail stops at 40 of its own, or once the whole account has used 70.
 */
export const BULK_DAILY_CAP = 40;
export const ACCOUNT_DAILY_STOP = 70;

const SEND_TIMEOUT_MS = 15_000;
const QUOTA_ERRORS = new Set(['daily_quota_exceeded', 'monthly_quota_exceeded']);

const countKey = (now: Date) => `email:bulk:count:${now.toISOString().slice(0, 10)}`;
const pausedKey = (now: Date) => `email:bulk:paused:${now.toISOString().slice(0, 10)}`;
const KEY_TTL_S = 2 * 24 * 3600;

export interface BulkSendOutcome {
  success: boolean;
  error?: string;
  /** No more bulk mail in this run; the recipient was not sent to. */
  stop?: boolean;
  /** Resend never answered, so it may have gone out: never send this one again. */
  maybeSent?: boolean;
}

interface ResendReply {
  error: { name: string; message: string; statusCode?: number | null } | null;
  headers?: Record<string, string> | null;
}

function readyRedis() {
  const client = getSharedRedisClient();
  return client?.status === 'ready' ? client : null;
}

/** How many bulk emails may still go out today (UTC, as Resend counts). 0 when the count cannot be read. */
export async function bulkSlotsLeft(now = new Date()): Promise<number> {
  const redis = readyRedis();
  if (!redis) return 0;
  const [used, paused] = await redis.mget(countKey(now), pausedKey(now));
  return paused ? 0 : Math.max(0, BULK_DAILY_CAP - Number(used ?? 0));
}

/** Every campaign send goes through here. `send` is called at most once, and only inside the daily allowance. */
export async function sendBulkEmail(send: () => Promise<ResendReply>, now = new Date()): Promise<BulkSendOutcome> {
  const redis = readyRedis();
  if (!redis) return { success: false, stop: true, error: 'bulk mail held: send counter unavailable' };
  try {
    if (await redis.exists(pausedKey(now))) return { success: false, stop: true, error: 'bulk mail paused until tomorrow' };
    const used = await redis.incr(countKey(now));
    await redis.expire(countKey(now), KEY_TTL_S);
    if (used > BULK_DAILY_CAP) return { success: false, stop: true, error: `bulk mail cap of ${BULK_DAILY_CAP} a day reached` };
  } catch (err) {
    return { success: false, stop: true, error: `bulk mail held: ${(err as Error).message}` };
  }

  const pause = (reason: string) =>
    redis
      .set(pausedKey(now), reason, 'EX', KEY_TTL_S)
      .catch((err: Error) => logger.error(`[Bulk Email] could not save the pause: ${err.message}`));

  let error: ResendReply['error'];
  let headers: ResendReply['headers'];
  try {
    ({ error, headers } = await withTimeout(send(), SEND_TIMEOUT_MS, 'Resend API timed out after 15 seconds'));
  } catch (err) {
    return { success: false, maybeSent: true, error: (err as Error).message };
  }
  if (!error) {
    if (Number(headers?.['x-resend-daily-quota'] ?? 0) >= ACCOUNT_DAILY_STOP) await pause('account usage');
    return { success: true };
  }

  if (QUOTA_ERRORS.has(error.name)) {
    logger.error(`[Bulk Email] Resend refused with ${error.name}; bulk mail paused until tomorrow (UTC)`);
    await pause(error.name);
    return { success: false, stop: true, error: error.message };
  }
  if (error.name === 'rate_limit_exceeded') return { success: false, stop: true, error: error.message };
  const refused = typeof error.statusCode === 'number' && error.statusCode < 500;
  return { success: false, error: error.message, ...(refused ? {} : { maybeSent: true }) };
}
