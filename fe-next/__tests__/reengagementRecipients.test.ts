/**
 * Tests for getReengagementRecipients() — recipient filtering.
 *
 * Focus:
 *  - the "any game" gate that skips users who played any mode (MP, SP, brain
 *    drills, party, daily) within INACTIVITY_DAYS via
 *    `player_engagement.last_played_at`.
 *  - the daily-activity gates (recent-daily exclude + historical-daily keep)
 *    read the LIVE daily tables (Word Hunt + Word Wheel), NOT the legacy,
 *    now-empty `daily_puzzle_attempts` table. Reading the dead table starved
 *    the recipient pool to zero — no re-engagement email sent for ~7 weeks
 *    (regression caught via live DB, not these mocks).
 */

import { vi, describe, test, expect, beforeEach, type Mock } from 'vitest';

vi.mock('@/lib/email/deliverability', () => ({
  checkEmailDeliverable: vi.fn(async () => ({ ok: true })),
}));
vi.mock('@/lib/email', () => ({
  getSupabaseAdmin: vi.fn(),
  withTimeout: vi.fn((p: Promise<unknown>) => p),
  getTodayDate: vi.fn(() => '2026-04-27'),
  getLocalHour: vi.fn(() => 8), // inside the 7–9 AM window
  generateUnsubscribeToken: vi.fn(() => 'tok'),
  isEmailServiceConfigured: vi.fn(() => true),
}));

vi.mock('resend', () => ({
  Resend: vi.fn().mockImplementation(() => ({ emails: { send: vi.fn() } })),
}));

import { getSupabaseAdmin } from '@/lib/email';
import { getReengagementRecipients } from '@/lib/reengagementEmail';

const mockGetSupabaseAdmin = getSupabaseAdmin as unknown as Mock;

interface QueryStub {
  table: string;
  data: unknown;
}

/**
 * Build a Supabase mock where each `.from(table)` call returns a fresh chain
 * whose terminal `.single()` / `.maybeSingle()` resolves to the matching stub.
 * Stubs are matched in declaration order — first stub for a table wins, then
 * is consumed (so a second `from('daily_word_hunt_attempts')` hits the next
 * stub for that table).
 */
function makeSupabase(stubs: QueryStub[], authUsers: { id: string; email: string; email_confirmed_at?: string | null }[]) {
  const queue = [...stubs];

  const buildChain = (table: string) => {
    const result = (() => {
      const idx = queue.findIndex((s) => s.table === table);
      if (idx === -1) return { data: null, error: null };
      const [stub] = queue.splice(idx, 1);
      return { data: stub.data, error: null };
    })();

    // Thenable chain — awaiting at any point yields `result`. Also exposes
    // every chain method as a no-op returning self, plus terminal .single /
    // .maybeSingle that resolve the same result.
    const chain: Record<string, unknown> = {};
    chain.select = vi.fn().mockReturnValue(chain);
    chain.eq = vi.fn().mockReturnValue(chain);
    chain.in = vi.fn().mockReturnValue(chain);
    chain.gte = vi.fn().mockReturnValue(chain);
    chain.lt = vi.fn().mockReturnValue(chain);
    chain.order = vi.fn().mockReturnValue(chain);
    chain.limit = vi.fn().mockReturnValue(chain);
    chain.update = vi.fn().mockReturnValue(chain);
    chain.single = vi.fn().mockResolvedValue(result);
    chain.maybeSingle = vi.fn().mockResolvedValue(result);
    chain.then = (resolve: (v: unknown) => unknown) => Promise.resolve(result).then(resolve);
    return chain;
  };

  return {
    from: vi.fn((table: string) => buildChain(table)),
    auth: {
      admin: {
        listUsers: vi.fn().mockResolvedValue({
          data: { users: authUsers.map((u) => ({ email_confirmed_at: '2026-01-01T00:00:00Z', ...u })) },
          error: null,
        }),
      },
    },
  };
}

const baseProfile = {
  id: 'user-1',
  display_name: 'Test',
  username: 'test',
  timezone: 'UTC',
  country_code: 'US',
  email_unsubscribe_token: null,
  last_reengagement_email_sent_at: null,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('getReengagementRecipients — any-game gate', () => {
  test('skips users who played any mode recently (player_engagement.last_played_at within window)', async () => {
    // GIVEN: user is daily-subscribed, hasn't played the daily lately,
    // BUT player_engagement.last_played_at shows recent activity in another mode
    const supa = makeSupabase(
      [
        { table: 'profiles', data: [baseProfile] },
        // No recent daily attempt (both live tables)
        { table: 'daily_word_hunt_attempts', data: null },
        { table: 'daily_word_wheel_attempts', data: null },
        // Recent activity in some other game mode → MUST cause skip
        {
          table: 'player_engagement',
          data: [{ player_id: 'user-1', last_played_at: new Date().toISOString() }],
        },
      ],
      [{ id: 'user-1', email: 'test@example.com' }],
    );
    mockGetSupabaseAdmin.mockReturnValue(supa);

    // WHEN
    const recipients = await getReengagementRecipients();

    // THEN
    expect(recipients).toEqual([]);
  });

  test('includes users with no recent activity in any mode', async () => {
    // GIVEN: subscribed, no recent daily, no recent any-game, but HAS a historical play
    const supa = makeSupabase(
      [
        { table: 'profiles', data: [baseProfile] },
        { table: 'daily_word_hunt_attempts', data: null }, // no recent daily (hunt)
        { table: 'daily_word_wheel_attempts', data: null }, // no recent daily (wheel)
        { table: 'player_engagement', data: null }, // no recent any-mode
        { table: 'daily_word_hunt_attempts', data: [{ player_id: 'user-1' }] }, // historical play exists (hunt)
      ],
      [{ id: 'user-1', email: 'test@example.com' }],
    );
    mockGetSupabaseAdmin.mockReturnValue(supa);

    const recipients = await getReengagementRecipients();

    expect(recipients).toHaveLength(1);
    expect(recipients[0].email).toBe('test@example.com');
  });

  test('leaves out an address that was never confirmed (GR row 346134)', async () => {
    const supa = makeSupabase(
      [
        { table: 'profiles', data: [baseProfile] },
        { table: 'daily_word_hunt_attempts', data: null },
        { table: 'daily_word_wheel_attempts', data: null },
        { table: 'player_engagement', data: null },
        { table: 'daily_word_hunt_attempts', data: [{ player_id: 'user-1' }] },
      ],
      [{ id: 'user-1', email: 'typo@studnets.example.edu', email_confirmed_at: null }],
    );
    mockGetSupabaseAdmin.mockReturnValue(supa);

    expect(await getReengagementRecipients()).toEqual([]);
  });

  test('includes users whose only daily play was Word Wheel (not Word Hunt)', async () => {
    // GIVEN: historical play exists ONLY in the wheel table → still eligible
    const supa = makeSupabase(
      [
        { table: 'profiles', data: [baseProfile] },
        { table: 'daily_word_hunt_attempts', data: null }, // no recent daily (hunt)
        { table: 'daily_word_wheel_attempts', data: null }, // no recent daily (wheel)
        { table: 'player_engagement', data: null }, // no recent any-mode
        { table: 'daily_word_hunt_attempts', data: null }, // no historical hunt
        { table: 'daily_word_wheel_attempts', data: [{ player_id: 'user-1' }] }, // historical wheel play
      ],
      [{ id: 'user-1', email: 'test@example.com' }],
    );
    mockGetSupabaseAdmin.mockReturnValue(supa);

    const recipients = await getReengagementRecipients();

    expect(recipients).toHaveLength(1);
  });

  test('skips users with no historical play at all (never-played sign-ups)', async () => {
    const supa = makeSupabase(
      [
        { table: 'profiles', data: [baseProfile] },
        { table: 'daily_word_hunt_attempts', data: null }, // no recent daily (hunt)
        { table: 'daily_word_wheel_attempts', data: null }, // no recent daily (wheel)
        { table: 'player_engagement', data: null }, // no recent any-mode
        { table: 'daily_word_hunt_attempts', data: null }, // no historical hunt
        { table: 'daily_word_wheel_attempts', data: null }, // no historical wheel
      ],
      [{ id: 'user-1', email: 'test@example.com' }],
    );
    mockGetSupabaseAdmin.mockReturnValue(supa);

    const recipients = await getReengagementRecipients();

    expect(recipients).toEqual([]);
  });

  test('runReengagementEmailBatch returns zero counts and sends nothing when no eligible recipients', async () => {
    const supa = makeSupabase([{ table: 'profiles', data: [] }], []);
    mockGetSupabaseAdmin.mockReturnValue(supa);

    const { runReengagementEmailBatch } = await import('@/lib/reengagementEmail');
    const result = await runReengagementEmailBatch();

    expect(result).toEqual({ sent: 0, failed: 0, total: 0 });
  });

  test('never queries the legacy (dead) daily_puzzle_attempts table', async () => {
    // Regression guard: the daily mode was reworked into Word Hunt + Word Wheel
    // and daily_puzzle_attempts went empty. Reading it starved the pool to 0.
    const supa = makeSupabase(
      [
        { table: 'profiles', data: [baseProfile] },
        { table: 'daily_word_hunt_attempts', data: null },
        { table: 'daily_word_wheel_attempts', data: null },
        { table: 'player_engagement', data: null },
        { table: 'daily_word_hunt_attempts', data: [{ player_id: 'user-1' }] },
      ],
      [{ id: 'user-1', email: 'test@example.com' }],
    );
    mockGetSupabaseAdmin.mockReturnValue(supa);

    await getReengagementRecipients();

    const queriedTables = (supa.from as Mock).mock.calls.map((c) => c[0]);
    expect(queriedTables).not.toContain('daily_puzzle_attempts');
    expect(queriedTables).toContain('daily_word_hunt_attempts');
  });
});
