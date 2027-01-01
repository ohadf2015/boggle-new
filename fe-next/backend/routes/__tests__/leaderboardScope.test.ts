import express from 'express';
import request from 'supertest';
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ tables: {} as Record<string, unknown[]>, cached: vi.fn(async () => {}), error: null as unknown }));
vi.mock('../../modules/supabaseServer', () => ({
  isSupabaseConfigured: () => true,
  getSupabase: () => ({
    rpc: async (name: string) => ({
      data: name === 'get_leaderboard'
        ? [{ player_id: 'a', username: 'Anna' }, { player_id: 'b', username: 'Ben' }, { player_id: 'c', username: 'Cara' }]
        : [{ player_id: 'b', username: 'Ben', rank_position: 2 }],
      error: null,
    }),
    auth: { getUser: async () => ({ data: { user: { id: 'b' } }, error: null }) },
    from: (table: string) => ({ select: () => ({ in: async () => ({ data: h.tables[table] ?? [], error: h.error }) }) }),
  }),
}));
vi.mock('../../redisClient', () => ({
  getCachedLeaderboardTop100: async () => null,
  cacheLeaderboardTop100: h.cached,
  getCachedUserRank: async () => ({ player_id: 'b', username: 'Ben' }),
  cacheUserRank: async () => {},
}));
vi.mock('../../../lib/auth/getAuthedUser', () => ({ cookieAccessToken: async () => null }));
vi.mock('../../utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() } }));

import router from '../leaderboard';

const app = express();
app.use('/', router);

beforeEach(() => {
  h.tables = { classroom_memberships: [{ student_id: 'b' }], parental_consents: [{ user_id: 'c' }] };
  h.error = null;
});

const ids = (res: { body: { data: { player_id: string }[] } }) => res.body.data.map((r) => r.player_id);

it('lists the same players as the signed-out profile view', async () => {
  const res = await request(app).get('/');
  expect(ids(res)).toEqual(['a']);
  expect(res.body.data[0].rank_position).toBe(1);
  expect(h.cached).toHaveBeenCalledWith([expect.anything(), expect.anything(), expect.anything()]);
});

it('lists everyone for a signed-in player', async () => {
  const res = await request(app).get('/').set('Authorization', 'Bearer t');
  expect(ids(res)).toEqual(['a', 'b', 'c']);
  expect(res.headers['cache-control']).toContain('private');
  expect((await request(app).get('/rank/b').set('Authorization', 'Bearer t')).status).toBe(200);
});

it('has no rank page for a hidden player', async () => {
  expect((await request(app).get('/rank/b')).status).toBe(404);
});

it('answers with an error, not the full list, when the lookup fails', async () => {
  h.error = { message: 'down' };
  expect((await request(app).get('/')).status).toBe(500);
});
