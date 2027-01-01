import { describe, it, expect, vi, beforeEach, beforeAll } from 'vitest';

/**
 * Tests for POST /api/feedback — in-app "Report a Bug" submissions.
 * Multi-channel delivery (Supabase + Telegram + email); succeeds if ANY lands.
 */

// next/server
vi.mock('next/server', () => ({
  NextRequest: vi.fn(),
  NextResponse: {
    json: vi.fn((data: Record<string, unknown>, init?: { status?: number }) => ({
      json: async () => data,
      status: init?.status || 200,
      headers: new Map(),
    })),
  },
}));

// Supabase admin client
const mockInsert = vi.fn();
const mockSelect = vi.fn();
const mockEq = vi.fn();
const mockSingle = vi.fn();
const mockSelectCount = vi.fn();
const mockEqUser = vi.fn();
const mockEqReward = vi.fn();
const mockGte = vi.fn();
const mockRpc = vi.fn();

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === 'profiles') {
        return { select: mockSelect };
      }
      if (table === 'feedback_reports') {
        return { insert: mockInsert, select: mockSelectCount };
      }
      return { insert: mockInsert };
    },
    rpc: mockRpc,
  }),
}));

// Telegram helper
const mockSendTelegram = vi.fn();
vi.mock('@/lib/telegram', () => ({
  sendTelegramMessage: (...args: unknown[]) => mockSendTelegram(...args),
  escapeTelegramMarkdownV2: (s?: string) =>
    !s ? '' : String(s).replace(/[_*[\]()~`>#+=|{}.!-]/g, '\\$&'),
  isTelegramConfigured: () => true,
}));

// Resend email
const mockEmailSend = vi.hoisted(() => vi.fn());
vi.mock('resend', () => ({
  // Must be a real constructor: route.ts does `new Resend(...)` at module scope.
  Resend: class {
    emails = { send: mockEmailSend };
  },
}));

// Rate limiter — allow by default
const mockCheckRateLimit = vi.fn();
vi.mock('@/lib/apiRateLimit', () => ({
  checkApiRateLimit: (...args: unknown[]) => mockCheckRateLimit(...args),
  rateLimitResponse: () => ({ json: async () => ({ error: 'rate limited' }), status: 429 }),
  addRateLimitHeaders: (res: unknown) => res,
}));

vi.mock('@/utils/logger', () => ({
  default: { log: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/lib/email', () => ({
  withTimeout: (p: Promise<unknown>) => p,
  EMAIL_COLORS: {},
}));

const claims = vi.hoisted(() => ({ kept: new Map<string, string>(), up: false }));
vi.mock('@/backend/redis/connection', () => ({
  getSharedRedisClient: () => (claims.up ? {
    set: async (key: string) => (claims.kept.has(key) ? null : (claims.kept.set(key, '1'), 'OK')),
    del: async (key: string) => (claims.kept.delete(key) ? 1 : 0),
    get: async () => null,
    incrby: async (_key: string, by: number) => by,
    expire: async () => 1,
  } : null),
}));

const mockGetAuthedUser = vi.hoisted(() => vi.fn());
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: mockGetAuthedUser }));

import { POST } from '../route';

beforeAll(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key';
  process.env.RESEND_API_KEY = 'test-resend';
  process.env.RESEND_FROM_EMAIL = 'LexiClash <daily@lexiclash.live>';
});

function makeRequest(body: Record<string, unknown>) {
  return {
    json: async () => body,
    headers: { get: (n: string) => (n === 'x-forwarded-for' ? '127.0.0.1' : null) },
  } as unknown as Parameters<typeof POST>[0];
}

const validBody = {
  message: 'The wheel froze when I dragged the last letter on the results screen',
  page: '/en/multiplayer',
  userAgent: 'Mozilla/5.0 (iPhone)',
  userId: '11111111-2222-3333-4444-555555555555',
  locale: 'en',
  viewport: '390x844',
  appVersion: '0.1.0',
};

describe('POST /api/feedback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAuthedUser.mockResolvedValue({ id: validBody.userId });
    mockCheckRateLimit.mockReturnValue({ success: true, remaining: 4, resetAt: Date.now() });
    mockInsert.mockResolvedValue({ error: null });
    mockSelect.mockReturnValue({ eq: mockEq });
    mockEq.mockReturnValue({ single: mockSingle });
    mockSingle.mockResolvedValue({ data: null, error: null });
    mockSelectCount.mockReturnValue({ eq: mockEqUser });
    mockEqUser.mockReturnValue({ eq: mockEqReward });
    mockEqReward.mockReturnValue({ gte: mockGte });
    mockGte.mockResolvedValue({ count: 0, error: null });
    mockRpc.mockResolvedValue({ data: [{}], error: null });
    mockSendTelegram.mockResolvedValue(true);
    mockEmailSend.mockResolvedValue({ error: null });
  });

  it('rejects an empty / too-short message with 400 and stores nothing', async () => {
    const res = await POST(makeRequest({ message: 'broke' }));
    expect(res.status).toBe(400);
    expect(mockInsert).not.toHaveBeenCalled();
    expect(mockSendTelegram).not.toHaveBeenCalled();
  });

  it('stores a valid report and notifies Telegram', async () => {
    const res = await POST(makeRequest(validBody));
    const json = await res.json();

    expect(json.success).toBe(true);
    expect(mockInsert).toHaveBeenCalledTimes(1);
    const inserted = mockInsert.mock.calls[0][0];
    expect(inserted.message).toContain('wheel froze');
    expect(inserted.page).toBe('/en/multiplayer');
    expect(inserted.user_id).toBe(validBody.userId);
    expect(inserted.locale).toBe('en');

    expect(mockSendTelegram).toHaveBeenCalledTimes(1);
    const tgText = mockSendTelegram.mock.calls[0][0] as string;
    expect(tgText).toContain('wheel froze');
    // page is escaped MarkdownV2 — the slash chars get backslash-escaped
    expect(tgText).toContain('multiplayer');
  });

  it('still succeeds when the DB insert fails but Telegram lands', async () => {
    mockInsert.mockResolvedValue({ error: { message: 'db down' } });
    const res = await POST(makeRequest(validBody));
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(mockSendTelegram).toHaveBeenCalled();
  });

  it('returns 500 when every delivery channel fails', async () => {
    mockInsert.mockResolvedValue({ error: { message: 'db down' } });
    mockSendTelegram.mockResolvedValue(false);
    mockEmailSend.mockResolvedValue({ error: { message: 'email down' } });
    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(500);
  });

  it('honors the rate limiter', async () => {
    mockCheckRateLimit.mockReturnValue({ success: false, remaining: 0, resetAt: Date.now() });
    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(429);
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it('accepts an anonymous report (no userId/email)', async () => {
    const { userId, ...anon } = validBody;
    void userId;
    const res = await POST(makeRequest(anon));
    const json = await res.json();
    expect(json.success).toBe(true);
    const inserted = mockInsert.mock.calls[0][0];
    expect(inserted.user_id ?? null).toBeNull();
  });

  // === CHANGE 1: Username lookup & storage ===
  it('looks up and stores the username from profiles for authenticated reporters', async () => {
    mockSingle.mockResolvedValue({
      data: { username: 'alice_wonder' },
      error: null,
    });

    const res = await POST(makeRequest(validBody));
    const json = await res.json();

    expect(json.success).toBe(true);
    expect(mockSelect).toHaveBeenCalledWith('username');
    expect(mockEq).toHaveBeenCalledWith('id', validBody.userId);
    const inserted = mockInsert.mock.calls[0][0];
    expect(inserted.username).toBe('alice_wonder');
  });

  it('stores null username when profiles lookup returns no data', async () => {
    mockSingle.mockResolvedValue({
      data: null,
      error: null,
    });

    const res = await POST(makeRequest(validBody));
    const json = await res.json();

    expect(json.success).toBe(true);
    const inserted = mockInsert.mock.calls[0][0];
    expect(inserted.username).toBeNull();
  });

  // === CHANGE 2: Reward granted & XP/coins ===
  it('grants XP + coins to authenticated reporter on first report of the day', async () => {
    mockSingle.mockResolvedValue({
      data: { username: 'bob_builder' },
      error: null,
    });
    mockGte.mockResolvedValue({
      count: 0,
      error: null,
    });

    const res = await POST(makeRequest(validBody));
    const json = await res.json();

    expect(json.success).toBe(true);
    expect(json.rewarded).toBe(true);
    const inserted = mockInsert.mock.calls[0][0];
    expect(inserted.reward_granted).toBe(true);
    expect(mockRpc).toHaveBeenCalledWith('increment_player_xp', expect.any(Object));
  });

  it('rewards one of several reports sent at the same moment', async () => {
    claims.up = true;
    mockSingle.mockResolvedValue({ data: { username: 'fay' }, error: null });
    mockGte.mockResolvedValue({ count: 0, error: null });
    const answers = await Promise.all(Array.from({ length: 5 }, () => POST(makeRequest(validBody)).then((r) => r.json())));
    claims.up = false;
    expect(answers.every((a) => a.success)).toBe(true);
    expect(answers.filter((a) => a.rewarded)).toHaveLength(1);
    expect(mockRpc.mock.calls.filter((c) => c[0] === 'increment_player_xp')).toHaveLength(1);
  });

  it('given the reward XP crosses a level, when reported, then the response carries levelUp', async () => {
    mockSingle.mockResolvedValue({ data: { username: 'dana' }, error: null });
    mockGte.mockResolvedValue({ count: 0, error: null });
    mockRpc.mockResolvedValue({ data: [{ xp_granted: 50, new_total_xp: 280, new_level: 2 }], error: null });
    const json = await (await POST(makeRequest(validBody))).json();
    expect(json.levelUp).toEqual({ oldLevel: 1, newLevel: 2 });
  });

  it('given the XP grant errors, when reported, then the report still succeeds with levelUp null', async () => {
    mockSingle.mockResolvedValue({ data: { username: 'eve' }, error: null });
    mockGte.mockResolvedValue({ count: 0, error: null });
    mockRpc.mockResolvedValue({ data: null, error: { message: 'boom' } });
    const json = await (await POST(makeRequest(validBody))).json();
    expect(json.success).toBe(true);
    expect(json.levelUp).toBeNull();
  });

  it('does not grant reward on second report same UTC day', async () => {
    mockSingle.mockResolvedValue({
      data: { username: 'charlie_day' },
      error: null,
    });
    // Already rewarded today
    mockGte.mockResolvedValue({
      count: 1,
      error: null,
    });

    const res = await POST(makeRequest(validBody));
    const json = await res.json();

    expect(json.success).toBe(true);
    expect(json.rewarded).toBe(false);
    const inserted = mockInsert.mock.calls[0][0];
    expect(inserted.reward_granted).toBe(false);
  });

  it.each([
    ['no session', () => mockGetAuthedUser.mockResolvedValue(null)],
    ['a failed session lookup', () => mockGetAuthedUser.mockRejectedValue(new Error('auth down'))],
  ])('files the report without an owner or reward on %s', async (_name, arrange) => {
    arrange();
    const json = await (await POST(makeRequest(validBody))).json();
    expect(json).toMatchObject({ success: true, rewarded: false });
    expect(mockInsert.mock.calls[0][0].user_id).toBeNull();
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it('files the report under the session user, not the id in the body', async () => {
    mockGetAuthedUser.mockResolvedValue({ id: 'session-user' });
    await POST(makeRequest(validBody));
    expect(mockInsert.mock.calls[0][0].user_id).toBe('session-user');
  });

  it('does not attempt reward for anonymous reports', async () => {
    const { userId, ...anon } = validBody;
    void userId;
    const res = await POST(makeRequest(anon));
    const json = await res.json();

    expect(json.success).toBe(true);
    expect(json.rewarded).toBe(false);
  });
});

describe('POST /api/feedback — a note answering an in-app question', () => {
  const context = { prompt: 'rating_followup', surface: 'mp_round', answer: 'bad', gameMode: 'blast', role: 'player' };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAuthedUser.mockResolvedValue({ id: validBody.userId });
    mockCheckRateLimit.mockReturnValue({ success: true, remaining: 4, resetAt: Date.now() });
    mockInsert.mockResolvedValue({ error: null });
    mockSelect.mockReturnValue({ eq: mockEq });
    mockEq.mockReturnValue({ single: mockSingle });
    mockSingle.mockResolvedValue({ data: null, error: null });
    mockSelectCount.mockReturnValue({ eq: mockEqUser });
    mockEqUser.mockReturnValue({ eq: mockEqReward });
    mockEqReward.mockReturnValue({ gte: mockGte });
    mockGte.mockResolvedValue({ count: 0, error: null });
    mockRpc.mockResolvedValue({ data: [{}], error: null });
    mockSendTelegram.mockResolvedValue(true);
    mockEmailSend.mockResolvedValue({ error: null });
  });

  it('accepts a short note, stores its context and tells the owner which question it answers', async () => {
    const res = await POST(makeRequest({ ...validBody, message: 'too fast', type: 'general', context }));
    const json = await res.json();
    expect(json.success).toBe(true);
    const inserted = mockInsert.mock.calls[0][0];
    expect(inserted.type).toBe('general');
    expect(inserted.metadata.context).toEqual(context);
    const tgText = mockSendTelegram.mock.calls[0][0] as string;
    expect(tgText).toContain('Asked');
    expect(tgText).toContain('blast');
  });

  it('never rewards a prompted note, even on the first of the day', async () => {
    const res = await POST(makeRequest({ ...validBody, message: 'loved the wheel', context }));
    const json = await res.json();
    expect(json.rewarded).toBe(false);
    expect(mockInsert.mock.calls[0][0].reward_granted).toBe(false);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it('treats a malformed context as a plain report (10-character minimum, no context stored)', async () => {
    const short = await POST(makeRequest({ ...validBody, message: 'too fast', context: { prompt: 'hack', surface: 'x' } }));
    expect(short.status).toBe(400);
    const res = await POST(makeRequest({ ...validBody, context: { ...context, surface: 'DROP TABLE' } }));
    expect((await res.json()).success).toBe(true);
    expect(mockInsert.mock.calls[0][0].metadata).not.toHaveProperty('context');
  });

  it('masks the page address in the stored row, Telegram and the email, and leaves the message alone', async () => {
    const message = 'My link /en/join/WORDS7 does not open the room';
    // The email client is made when the route loads, before beforeAll sets its key.
    vi.resetModules();
    const { POST: post } = await import('../route');
    await post(makeRequest({ ...validBody, message, page: '/en/join/SECRET', url: 'https://www.lexiclash.live/en/multiplayer?room=SECRET&utm_source=mail' }));
    const row = mockInsert.mock.calls[0][0];
    expect(row.page).toBe('/en/join/:token');
    expect(row.metadata.url).toBe('https://www.lexiclash.live/en/multiplayer?room=hidden&utm_source=mail');
    expect(row.message).toBe(message);
    const sent = JSON.stringify([mockInsert.mock.calls, mockSendTelegram.mock.calls, mockEmailSend.mock.calls]);
    expect(mockSendTelegram).toHaveBeenCalled();
    expect(mockEmailSend).toHaveBeenCalled();
    expect(sent).not.toContain('SECRET');
  });
});
