import { describe, it, expect, vi, beforeEach } from 'vitest';

type Row = Record<string, unknown>;

const fx = vi.hoisted(() => ({
  getUser: vi.fn(),
  tables: {} as Record<string, Row[]>,
  queries: [] as { table: string; filters: string[] }[],
}));

/** A tiny PostgREST stand-in: eq / gt / in / or / order / limit over in-memory rows. */
function fakeAdmin() {
  const from = (table: string) => {
    const filters: string[] = [];
    const preds: Array<(r: Row) => boolean> = [];
    let sorts: Array<[string, boolean]> = [];
    let max = Infinity;
    fx.queries.push({ table, filters });
    const run = () => {
      let rows = (fx.tables[table] ?? []).filter((r) => preds.every((p) => p(r)));
      if (sorts.length) {
        rows = [...rows].sort((a, b) => {
          for (const [k, asc] of sorts) {
            const x = a[k] as never;
            const y = b[k] as never;
            if (x !== y) return (x < y ? -1 : 1) * (asc ? 1 : -1);
          }
          return 0;
        });
      }
      return { data: rows.slice(0, max), error: null };
    };
    const q = {
      select: () => q,
      eq: (k: string, v: unknown) => { filters.push(`eq:${k}=${String(v)}`); preds.push((r) => r[k] === v); return q; },
      gt: (k: string, v: number) => { filters.push(`gt:${k}`); preds.push((r) => Number(r[k]) > v); return q; },
      in: (k: string, v: unknown[]) => { filters.push(`in:${k}`); preds.push((r) => v.includes(r[k])); return q; },
      or: (expr: string) => {
        filters.push(`or:${expr}`);
        const parts = expr.split(',').map((p) => p.split('.'));
        preds.push((r) => parts.some(([k, , v]) => String(r[k]) === v));
        return q;
      },
      order: (k: string, o: { ascending: boolean }) => { sorts = [...sorts, [k, o.ascending]]; return q; },
      limit: (n: number) => { max = n; return q; },
      then: (res: (v: unknown) => unknown, rej?: (e: unknown) => unknown) => Promise.resolve(run()).then(res, rej),
    };
    return q;
  };
  return { from };
}

vi.mock('@/lib/apiRateLimit', () => ({ checkApiRateLimit: vi.fn(() => ({ success: true })) }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: (...a: unknown[]) => fx.getUser(...a) }));
vi.mock('@/lib/admin/server', () => ({ getSupabaseAdmin: () => fakeAdmin() }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));

import { resetArcadeBoardCacheForTests } from '@/lib/holidays/arcade/board.server';
import * as board from '../leaderboard/route';

const qs = 'holiday=christmas&localDate=2026-12-15&locale=en';
const get = (extra: string) => board.GET(new Request(`http://x/api/holiday/arcade/leaderboard?${qs}&${extra}`) as never);

const round = (user_id: string, score: number, played_on = '2026-12-15', finished_at = `${played_on}T09:00:00Z`, game = 'splat') =>
  ({ user_id, score, game, event_key: 'christmas-2026', played_on, finished_at });
const profile = (id: string, display_name: string | null, extra: Row = {}) =>
  ({ id, display_name, username: null, avatar_config: null, chosen_title: null, current_level: 1, is_test_account: false, is_banned: false, ...extra });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-15T10:00:00Z'));
  resetArcadeBoardCacheForTests();
  fx.queries.length = 0;
  fx.getUser.mockReset().mockResolvedValue(null);
  fx.tables = {
    holiday_arcade_rounds: [
      round('dana', 640),
      round('me', 300),
      round('me', 420, '2026-12-14'),
      round('guest', 380),
      round('qa', 990),
      round('old', 700, '2026-12-14'),
      round('other-game', 999, '2026-12-15', '2026-12-15T09:00:00Z', 'dash'),
    ],
    profiles: [
      profile('dana', 'Dana'),
      profile('me', 'Ohad', { chosen_title: 'Snow Boss' }),
      profile('guest', 'Sneaky Potato'),
      profile('qa', 'QA bot', { is_test_account: true }),
      profile('old', 'Yael'),
    ],
    friends: [
      { user_id: 'me', friend_id: 'dana', status: 'accepted' },
      { user_id: 'guest', friend_id: 'me', status: 'pending' },
    ],
  };
});

describe('holiday arcade leaderboard route', () => {
  it('Given only handlers are exported, then the route file is deployable', () => {
    expect(Object.keys(board)).toEqual(['GET']);
  });

  it('Given a guest, when the season board loads, then real players rank by their best with test accounts and other games left out', async () => {
    const res = await get('game=splat');
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.scope).toBe('season');
    expect(body.entries.map((e: { id: string; score: number; rank: number }) => [e.rank, e.id, e.score])).toEqual([
      [1, 'old', 700], [2, 'dana', 640], [3, 'me', 420], [4, 'guest', 380],
    ]);
    expect(body.players).toBe(4);
    expect(body.you).toBeNull();
  });

  it('Given a player who never chose a name, then the board sends no name so it shows them as a guest', async () => {
    const body = await (await get('game=splat')).json();
    const guest = body.entries.find((e: { id: string }) => e.id === 'guest');
    expect(guest.name).toBeNull();
    expect(body.entries.find((e: { id: string }) => e.id === 'me')).toMatchObject({ name: 'Ohad', title: 'Snow Boss' });
  });

  it('Given a signed-in player, then they get their place and how far the player above them is', async () => {
    fx.getUser.mockResolvedValue({ id: 'me' });
    const body = await (await get('game=splat')).json();
    expect(body.you).toEqual({ rank: 3, score: 420, ahead: { name: 'Dana', score: 640 } });
  });

  it('Given the today scope, then only rounds from the player\'s own date count', async () => {
    fx.getUser.mockResolvedValue({ id: 'me' });
    const body = await (await get('game=splat&scope=today')).json();
    expect(body.entries.map((e: { id: string }) => e.id)).toEqual(['dana', 'guest', 'me']);
    expect(body.you).toMatchObject({ rank: 3, score: 300, ahead: { name: null, score: 380 } });
  });

  it('Given the friends scope, then only accepted friends and the player rank, and a guest gets an empty board', async () => {
    fx.getUser.mockResolvedValue({ id: 'me' });
    const body = await (await get('game=splat&scope=friends')).json();
    expect(body.entries.map((e: { id: string }) => e.id)).toEqual(['dana', 'me']);
    expect(body.you.rank).toBe(2);

    fx.getUser.mockResolvedValue(null);
    const guest = await (await get('game=splat&scope=friends')).json();
    expect(guest).toMatchObject({ entries: [], players: 0, you: null });
  });

  it('Given a game from the other holiday, then the board is refused', async () => {
    const res = await get('game=latke');
    expect(res.status).toBe(400);
  });

  it('Given two loads within seconds, then the scores are read once', async () => {
    await get('game=splat');
    await get('game=splat');
    expect(fx.queries.filter((q) => q.table === 'holiday_arcade_rounds')).toHaveLength(1);
  });
});
