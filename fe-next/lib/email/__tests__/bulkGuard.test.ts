import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ store: new Map<string, string>(), status: 'ready', errors: [] as string[] }));

vi.mock('@/backend/redis/connection', () => ({
  getSharedRedisClient: () => ({
    status: h.status,
    mget: async (...k: string[]) => k.map((x) => h.store.get(x) ?? null),
    exists: async (k: string) => (h.store.has(k) ? 1 : 0),
    incr: async (k: string) => {
      const n = Number(h.store.get(k) ?? 0) + 1;
      h.store.set(k, String(n));
      return n;
    },
    expire: async () => 1,
    set: async (k: string, v: string) => h.store.set(k, v),
  }),
}));
vi.mock('@/lib/email', () => ({ withTimeout: <T,>(p: Promise<T>) => p }));
vi.mock('@/utils/logger', () => ({ default: { error: (m: string) => h.errors.push(m) } }));

import { ACCOUNT_DAILY_STOP, BULK_DAILY_CAP, bulkSlotsLeft, sendBulkEmail } from '../bulkGuard';

const TODAY = new Date('2026-12-18T23:50:00Z');
const TOMORROW = new Date('2026-12-19T00:05:00Z');
const ok = (used = 1) => vi.fn(async () => ({ error: null, headers: { 'x-resend-daily-quota': String(used) } }));
const refuse = (name: string, statusCode: number | null = 429) =>
  vi.fn(async () => ({ error: { name, message: name, statusCode } }));

describe('sendBulkEmail', () => {
  beforeEach(() => {
    h.store.clear();
    h.status = 'ready';
    h.errors = [];
  });

  it('sends up to the daily cap, then holds the rest without calling Resend', async () => {
    const send = ok();
    for (let i = 0; i < BULK_DAILY_CAP; i++) expect((await sendBulkEmail(send, TODAY)).success).toBe(true);
    expect(await sendBulkEmail(send, TODAY)).toMatchObject({ success: false, stop: true });
    expect(send).toHaveBeenCalledTimes(BULK_DAILY_CAP);
    expect(await bulkSlotsLeft(TODAY)).toBe(0);
    expect(await bulkSlotsLeft(TOMORROW)).toBe(BULK_DAILY_CAP);
  });

  it.each(['daily_quota_exceeded', 'monthly_quota_exceeded'])('given %s, it pauses all bulk mail until the next UTC day', async (name) => {
    expect(await sendBulkEmail(refuse(name), TODAY)).toMatchObject({ success: false, stop: true });
    const send = ok();
    expect(await sendBulkEmail(send, TODAY)).toMatchObject({ stop: true });
    expect(send).not.toHaveBeenCalled();
    expect(h.errors).toHaveLength(1);
    expect((await sendBulkEmail(send, TOMORROW)).success).toBe(true);
  });

  it('given other mail has used up the shared allowance, it stops after the send that shows it', async () => {
    expect((await sendBulkEmail(ok(ACCOUNT_DAILY_STOP), TODAY)).success).toBe(true);
    const send = ok();
    expect(await sendBulkEmail(send, TODAY)).toMatchObject({ stop: true });
    expect(send).not.toHaveBeenCalled();
  });

  it('given a per-second rate limit, it ends the run but does not pause the day', async () => {
    expect(await sendBulkEmail(refuse('rate_limit_exceeded'), TODAY)).toMatchObject({ stop: true });
    expect(await bulkSlotsLeft(TODAY)).toBeGreaterThan(0);
  });

  it('given no answer or a server error, it says the email may have gone out', async () => {
    const hang = vi.fn(async () => { throw new Error('timed out'); });
    expect(await sendBulkEmail(hang, TODAY)).toMatchObject({ success: false, maybeSent: true });
    expect(await sendBulkEmail(refuse('application_error', null), TODAY)).toMatchObject({ maybeSent: true });
    expect((await sendBulkEmail(refuse('validation_error', 422), TODAY)).maybeSent).toBeUndefined();
  });

  it('given Redis is down, it sends nothing', async () => {
    h.status = 'reconnecting';
    const send = ok();
    expect(await sendBulkEmail(send, TODAY)).toMatchObject({ stop: true });
    expect(send).not.toHaveBeenCalled();
    expect(await bulkSlotsLeft(TODAY)).toBe(0);
  });
});
