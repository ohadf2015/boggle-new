/**
 * Analytics API Route Tests — /api/analytics/track
 *
 * Security focus: player identity (player_id + metadata.userId/username) must be
 * derived SERVER-SIDE from a verified bearer token, never trusted from the
 * client body. The admin game log renders these as real player attributions, so
 * a spoofable field = forged attribution + arbitrary-name injection into admin UI.
 *
 * NOTE: supertest does not drive Express 5 handlers in this backend vitest config
 * (see the describe.skip'd supertest route tests). We invoke the route handler
 * directly with mock req/res instead — exercises the exact same code path.
 *
 * TDD: tests written before the server-side hardening.
 */

import { vi } from 'vitest';

// ---- Capture the row handed to .insert() ----
let lastInsert: Record<string, unknown> | null = null;

const mockAuthGetUser = vi.fn();

vi.mock('../../modules/supabaseServer', () => ({
  getSupabase: vi.fn(() => ({
    auth: { getUser: mockAuthGetUser },
    from: vi.fn(() => ({
      insert: vi.fn((data: Record<string, unknown>) => {
        lastInsert = data;
        return {
          select: vi.fn(() => ({
            single: vi.fn(async () => ({ data: { id: 'evt-1' }, error: null })),
          })),
        };
      }),
    })),
  })),
  isSupabaseConfigured: vi.fn(() => true),
}));

const mockIsBlocked = vi.fn(async (_input: unknown) => null as unknown);
vi.mock('../../modules/blockListManager', () => ({
  isBlocked: (input: unknown) => mockIsBlocked(input),
}));

vi.mock('../../utils/logger', () => ({
  default: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

import analyticsRouter from '../analytics';

type RouteHandler = (req: unknown, res: unknown) => Promise<void> | void;

// Pull the POST /track handler straight off the router's layer stack.
const trackHandler: RouteHandler = (() => {
  const layer = (analyticsRouter as unknown as {
    stack: Array<{ route?: { path: string; stack: Array<{ handle: RouteHandler }> } }>;
  }).stack.find((l) => l.route?.path === '/track');
  if (!layer?.route) throw new Error('POST /track route not found on analytics router');
  return layer.route.stack[layer.route.stack.length - 1].handle;
})();

interface CallResult {
  status: number | null;
  body: Record<string, unknown> | null;
}

async function callTrack(opts: {
  body?: Record<string, unknown>;
  headers?: Record<string, string>;
}): Promise<CallResult> {
  const result: CallResult = { status: null, body: null };
  const res = {
    headersSent: false,
    status(code: number) {
      result.status = code;
      this.headersSent = true;
      return this;
    },
    json(payload: Record<string, unknown>) {
      result.body = payload;
      return this;
    },
  };
  const req = {
    body: opts.body ?? {},
    headers: { 'user-agent': 'test-agent', ...(opts.headers ?? {}) },
  };
  await trackHandler(req, res);
  return result;
}

const insertedMeta = (): Record<string, unknown> =>
  (lastInsert?.metadata ?? {}) as Record<string, unknown>;

beforeEach(() => {
  lastInsert = null;
  mockAuthGetUser.mockReset();
  mockIsBlocked.mockReset();
  mockIsBlocked.mockResolvedValue(null);
});

describe('POST /api/analytics/track — identity is server-derived', () => {
  it('IGNORES a client-supplied player_id when there is no auth token (guest)', async () => {
    const r = await callTrack({ body: { event_type: 'game_completed', player_id: 'victim-uuid', session_id: 's1' } });

    expect(r.status).toBe(200);
    expect(lastInsert).not.toBeNull();
    expect(lastInsert!.player_id).toBeNull();
    expect(mockAuthGetUser).not.toHaveBeenCalled(); // no header → no needless round-trip
  });

  it('derives player_id from the VERIFIED token, ignoring the spoofed body value', async () => {
    mockAuthGetUser.mockResolvedValue({ data: { user: { id: 'real-uid' } }, error: null });

    await callTrack({
      body: { event_type: 'game_completed', player_id: 'victim-uuid' },
      headers: { authorization: 'Bearer good-token' },
    });

    expect(mockAuthGetUser).toHaveBeenCalledWith('good-token');
    expect(lastInsert!.player_id).toBe('real-uid');
  });

  it('falls back to guest (null) when the token is invalid, ignoring body player_id', async () => {
    mockAuthGetUser.mockResolvedValue({ data: { user: null }, error: { message: 'bad jwt' } });

    await callTrack({
      body: { event_type: 'game_completed', player_id: 'victim-uuid' },
      headers: { authorization: 'Bearer forged' },
    });

    expect(lastInsert!.player_id).toBeNull();
  });

  it('strips client-supplied metadata.userId / username (anti name-injection)', async () => {
    await callTrack({
      body: {
        event_type: 'game_completed',
        player_id: 'victim-uuid',
        metadata: { userId: 'victim-uuid', username: '<b>EvilName</b>', gameMode: 'classic' },
      },
    });

    const m = insertedMeta();
    expect(m.username).toBeUndefined();
    expect(m.userId).toBeNull();
    expect(m.gameMode).toBe('classic'); // non-identity metadata is preserved
  });

  it('sets metadata.userId from the verified token for authed users', async () => {
    mockAuthGetUser.mockResolvedValue({ data: { user: { id: 'real-uid' } }, error: null });

    await callTrack({
      body: { event_type: 'game_completed', metadata: { username: 'spoof', gameMode: 'blast' } },
      headers: { authorization: 'Bearer good-token' },
    });

    const m = insertedMeta();
    expect(m.userId).toBe('real-uid');
    expect(m.username).toBeUndefined();
    expect(m.gameMode).toBe('blast');
  });

  it('still records guest events with guest_name preserved', async () => {
    const r = await callTrack({ body: { event_type: 'guest_join', guest_name: 'Bob', session_id: 'g1' } });

    expect(r.body).toEqual({ success: true, event_id: 'evt-1' });
    expect(lastInsert!.player_id).toBeNull();
    expect(insertedMeta().guest_name).toBe('Bob');
  });

  it('rejects a missing event_type with 400', async () => {
    const r = await callTrack({ body: { session_id: 's1' } });
    expect(r.status).toBe(400);
    expect(lastInsert).toBeNull();
  });
});

describe('POST /api/analytics/track — admin blocklist', () => {
  it('drops events from a blocked guest session without inserting', async () => {
    // Given an admin blocked this guest session from the games log
    mockIsBlocked.mockResolvedValue({ blockType: 'guest_session', value: 'blocked-sess', reason: null });
    // When that session keeps sending events
    const r = await callTrack({ body: { event_type: 'game_started', session_id: 'blocked-sess' } });
    // Then nothing is written, and the client still sees a plain success
    expect(lastInsert).toBeNull();
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ success: true });
    expect(mockIsBlocked).toHaveBeenCalledWith(expect.objectContaining({ guestSessionId: 'blocked-sess' }));
  });

  it('records events from a session that is not blocked', async () => {
    const r = await callTrack({ body: { event_type: 'game_started', session_id: 'ok-sess' } });
    expect(r.body).toEqual({ success: true, event_id: 'evt-1' });
    expect(lastInsert!.session_id).toBe('ok-sess');
  });
});

describe('POST /api/analytics/track — automated traffic is tagged, not dropped', () => {
  it('stamps metadata.is_automated for a HeadlessChrome user agent', async () => {
    await callTrack({
      body: { event_type: 'game_started', session_id: 's1', metadata: { gameMode: 'classic' } },
      headers: { 'user-agent': 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/147.0.0.0 Safari/537.36' },
    });

    expect(lastInsert).not.toBeNull();
    expect(insertedMeta().is_automated).toBe(true);
    expect(insertedMeta().gameMode).toBe('classic');
  });

  it('stamps metadata.is_automated for a phone user agent on a Meta address (a shared-link check)', async () => {
    await callTrack({
      body: { event_type: 'room_joined_via_link', session_id: 's1', metadata: { gameCode: '7RXYYB' } },
      headers: {
        'x-real-ip': '31.13.115.11',
        'user-agent': 'Mozilla/5.0 (Linux; Android 12; SM-G986U1; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/159.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/591.1.0.72.94;]',
      },
    });

    expect(insertedMeta().is_automated).toBe(true);
    expect(insertedMeta().gameCode).toBe('7RXYYB');
  });

  it('leaves is_automated off for a player inside the Facebook app on their own network', async () => {
    await callTrack({
      body: { event_type: 'room_joined_via_link', session_id: 's1' },
      headers: {
        'x-real-ip': '99.228.120.253',
        'user-agent': 'Mozilla/5.0 (Linux; Android 10; K; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/159.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/591.1.0.72.94;]',
      },
    });

    expect(insertedMeta().is_automated).toBeUndefined();
  });

  it('leaves is_automated off for a real browser', async () => {
    await callTrack({
      body: { event_type: 'game_started', session_id: 's1' },
      headers: { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' },
    });

    expect(insertedMeta().is_automated).toBeUndefined();
  });

  it('ignores a client-sent is_automated flag', async () => {
    await callTrack({
      body: { event_type: 'game_started', session_id: 's1', metadata: { is_automated: true } },
      headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36' },
    });

    expect(insertedMeta().is_automated).toBeUndefined();
  });
});

describe('POST /api/analytics/track — addresses', () => {
  it('stores no room or class code from an address, and keeps utm_source and gameCode', async () => {
    await callTrack({
      body: {
        event_type: 'x', utm_source: 'mail', referrer: 'https://www.lexiclash.live/en/join/ABCD12',
        metadata: { path: '/en/join/ABCD12', search: '?room=ABCD12&utm_source=mail', gameCode: 'ABCD12' },
      },
    });
    expect(lastInsert).toMatchObject({
      utm_source: 'mail', referrer: 'https://www.lexiclash.live/en/join/:token',
      metadata: { path: '/en/join/:token', search: '?room=hidden&utm_source=mail', gameCode: 'ABCD12' },
    });
  });
});
