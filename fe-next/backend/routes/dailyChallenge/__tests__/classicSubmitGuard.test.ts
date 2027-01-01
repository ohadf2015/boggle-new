import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => {
  const writes: Record<string, unknown>[] = [];
  const builder: Record<string, unknown> = {};
  const chain = () => builder;
  Object.assign(builder, {
    select: chain, eq: chain, not: chain, lt: chain,
    insert: (row: Record<string, unknown>) => { writes.push(row); return builder; },
    update: (row: Record<string, unknown>) => { writes.push(row); return builder; },
    single: async () => ({ data: null, error: null }),
    maybeSingle: async () => ({ data: { id: 'row-1', score: 900 }, error: null }),
  });
  const getUser = vi.fn();
  return { writes, getUser, supabase: { from: () => builder, auth: { getUser } } };
});
vi.mock('../../../modules/supabaseServer', () => ({ isSupabaseConfigured: () => true, getSupabase: () => h.supabase }));
vi.mock('../../../modules/weeklyQuestManager', () => ({ updateQuestProgress: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../../utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() } }));

import router from '../../dailyChallenge';

const app = express();
app.use(express.json());
app.use('/', router);

const body = (over: Record<string, unknown> = {}) => ({
  puzzleDate: '2026-11-05', puzzleNumber: 9, language: 'en', playerId: 'player-a', score: 500, ...over,
});

beforeEach(() => {
  h.writes.length = 0;
  h.getUser.mockReset().mockResolvedValue({ data: { user: { id: 'player-a' } }, error: null });
});

describe('POST /submit (classic)', () => {
  it('needs a session for a playerId', async () => {
    expect((await request(app).post('/submit').send(body())).status).toBe(401);
    expect(h.writes).toEqual([]);
  });

  it('needs the session to match the playerId', async () => {
    const res = await request(app).post('/submit').set('Authorization', 'Bearer t').send(body({ playerId: 'player-b' }));
    expect(res.status).toBe(401);
    expect(h.writes).toEqual([]);
  });

  it.each([-1, 1e9, '500'])('refuses score %s', async (score) => {
    expect((await request(app).post('/submit').send(body({ score }))).status).toBe(400);
  });

  it('accepts the signed-in player and a guest', async () => {
    expect((await request(app).post('/submit').set('Authorization', 'Bearer t').send(body())).status).toBe(200);
    expect((await request(app).post('/submit').send(body({ playerId: undefined, guestFingerprint: 'fp' }))).status).toBe(200);
    expect(h.writes).toHaveLength(2);
  });
});
