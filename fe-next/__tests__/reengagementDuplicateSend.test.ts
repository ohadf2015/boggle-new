import { vi, describe, test, expect, beforeEach, type Mock } from 'vitest';

const { send } = vi.hoisted(() => ({ send: vi.fn() }));

vi.mock('@/backend/redis/connection', () => ({
  getSharedRedisClient: () => ({
    status: 'ready',
    exists: async () => 0,
    incr: async () => 1,
    expire: async () => 1,
    set: async () => 'OK',
  }),
}));
vi.mock('@/lib/email/deliverability', () => ({
  checkEmailDeliverable: vi.fn(async () => ({ ok: true })),
}));
vi.mock('@/lib/email', () => ({
  getSupabaseAdmin: vi.fn(),
  withTimeout: vi.fn((p: Promise<unknown>) => p),
  getTodayDate: vi.fn(() => '2026-12-15'),
  getLocalHour: vi.fn(() => 8),
  generateUnsubscribeToken: vi.fn(() => 'tok'),
  isEmailServiceConfigured: vi.fn(() => true),
}));

vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
  },
}));

vi.mock('@/lib/reengagementEmailTemplate', () => ({
  generateReengagementEmailHtml: vi.fn(async () => ({ subject: 's', html: '<p/>' })),
  getReengagementSubject: vi.fn(),
}));

import { getSupabaseAdmin } from '@/lib/email';
import { runReengagementEmailBatch, sendReengagementEmail } from '@/lib/reengagementEmail';

const STAMP = 'last_reengagement_email_sent_at';
type Row = Record<string, unknown>;

/** One shared profiles row; an UPDATE applies only when its filters match, as in Postgres. */
function makeDb(stamp: string | null, opts: { updateError?: string } = {}) {
  const profile: Row = {
    id: 'user-1',
    display_name: 'Test',
    username: 'test',
    timezone: 'UTC',
    country_code: 'US',
    email_unsubscribe_token: 'tok',
    [STAMP]: stamp,
  };

  const from = (table: string) => {
    let patch: Row | null = null;
    const filters: [string, unknown][] = [];
    let cutoff = '';
    const run = async () => {
      await new Promise((r) => setTimeout(r, 1));
      if (table === 'profiles') {
        if (patch && opts.updateError) return { data: null, error: { message: opts.updateError } };
        if (!filters.every(([c, v]) => c === 'daily_email_subscribed' || profile[c] === v)) {
          return { data: [], error: null };
        }
        if (patch) Object.assign(profile, patch);
        return { data: [{ ...profile }], error: null };
      }
      if (table === 'daily_word_hunt_attempts') {
        const longAgo = cutoff !== '' && Date.now() - Date.parse(cutoff) > 60 * 86_400_000;
        return { data: longAgo ? [{ player_id: 'user-1' }] : [], error: null };
      }
      if (table === 'daily_target_words') {
        return { data: [{ target_word: 'apple', override_word: null }], error: null };
      }
      return { data: [], error: null };
    };
    const one = async () => {
      const r = await run();
      return { data: r.data?.[0] ?? null, error: r.error };
    };
    const chain: Record<string, unknown> = {};
    for (const m of ['select', 'in', 'order', 'limit']) chain[m] = () => chain;
    chain.gte = (_c: string, v: string) => { cutoff = v; return chain; };
    chain.eq = (c: string, v: unknown) => { filters.push([c, v]); return chain; };
    chain.is = chain.eq;
    chain.update = (p: Row) => { patch = p; return chain; };
    chain.single = one;
    chain.maybeSingle = one;
    chain.then = (ok: (v: unknown) => unknown, no: (e: unknown) => unknown) => run().then(ok, no);
    return chain;
  };

  (getSupabaseAdmin as unknown as Mock).mockReturnValue({
    from,
    auth: {
      admin: {
        listUsers: async () => ({ data: { users: [{ id: 'user-1', email: 'a@example.com', email_confirmed_at: '2026-01-01T00:00:00Z' }] }, error: null }),
      },
    },
  });
  return profile;
}

const recipient = {
  id: 'user-1',
  email: 'a@example.com',
  display_name: 'Test',
  username: 'test',
  timezone: 'UTC',
  country_code: 'US',
  email_unsubscribe_token: 'tok',
};
const OLD_STAMP = new Date(Date.now() - 40 * 86_400_000).toISOString();

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('RESEND_FROM_EMAIL', 'LexiClash <noreply@example.com>');
  send.mockResolvedValue({ data: { id: 'e1' }, error: null });
});

describe('re-engagement email is sent once', () => {
  test.each([['never emailed', null], ['emailed 40 days ago', OLD_STAMP]])(
    'two runs firing at the same moment send one email (%s)',
    async (_label, stamp) => {
      makeDb(stamp);

      const [a, b] = await Promise.all([runReengagementEmailBatch(), runReengagementEmailBatch()]);

      expect([a.total, b.total]).toEqual([1, 1]);
      expect(send).toHaveBeenCalledTimes(1);
      expect(a.sent + b.sent).toBe(1);
      expect(a.failed + b.failed).toBe(0);
    },
  );

  test('an email Resend rejected puts the previous date back so a later run retries', async () => {
    const profile = makeDb(OLD_STAMP);
    send.mockResolvedValue({ data: null, error: { name: 'validation_error', message: 'rejected', statusCode: 422 } });

    const result = await runReengagementEmailBatch();

    expect(result).toEqual({ sent: 0, failed: 1, total: 1 });
    expect(profile[STAMP]).toBe(OLD_STAMP);
  });

  test('a timed-out send keeps the claim, since the email may have gone out', async () => {
    const profile = makeDb(null);
    send.mockRejectedValue(new Error('Resend API timed out'));

    const result = await runReengagementEmailBatch();

    expect(result.failed).toBe(1);
    expect(profile[STAMP]).not.toBeNull();
  });

  test('a claim that cannot be written is a failure, and nothing is sent', async () => {
    makeDb(null, { updateError: 'db down' });

    const result = await runReengagementEmailBatch();

    expect(result).toEqual({ sent: 0, failed: 1, total: 1 });
    expect(send).not.toHaveBeenCalled();
  });

  test('an admin can still email someone inside the 30-day window, but not twice in a day', async () => {
    makeDb(new Date(Date.now() - 3 * 86_400_000).toISOString());

    expect((await sendReengagementEmail(recipient, 'en', 'A', 'https://x')).success).toBe(true);
    expect((await sendReengagementEmail(recipient, 'en', 'A', 'https://x')).success).toBe(false);
    expect(send).toHaveBeenCalledTimes(1);
  });
});
