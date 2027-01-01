import { NextRequest } from 'next/server';
import { expect, it, vi } from 'vitest';

const { upsert, before } = vi.hoisted(() => ({
  upsert: vi.fn(async () => ({ error: null })),
  before: { row: null as { best_height_m: number; best_floors: number } | null },
}));
vi.mock('@/lib/apiRateLimit', () => ({ checkApiRateLimit: () => ({ success: true }) }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: async () => ({ id: 'me' }) }));
vi.mock('@/lib/email', () => ({ getSupabaseAdmin: () => ({ from: () => ({ upsert, select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: before.row, error: null }) }) }) }) }) }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));

import { POST } from '../route';

async function save(heightM: number, floors = 1) {
  const state = {
    version: 1, anchorLetter: 'a', combo: 0, scramblesLeft: 0, bombCharge: 0, heightM, floorsCount: 1,
    longestWord: '', floors: [], usedWords: [],
  };
  const body = JSON.stringify({ heightM, floors, longestCombo: 0, state });
  expect((await POST(new NextRequest('http://t/api/word-tower/progress', { method: 'POST', body }))).status).toBe(200);
}

it.each([
  ['an ordinary climb', 0, 250, 250],
  ['a climb far past one save', 0, 1e9, 3_000],
  ['the next save of that climb', 3_000, 4_500, 4_500],
  ['a record at the cap', 9_500, 1e9, 10_000],
])('%s', async (_name, best, heightM, stored) => {
  before.row = { best_height_m: best, best_floors: 0 };
  await save(heightM);
  expect(upsert).toHaveBeenLastCalledWith(expect.objectContaining({ best_height_m: stored }), expect.anything());
});

it('limits floors the same way, also on a first save', async () => {
  before.row = null;
  await save(10, 1e8);
  expect(upsert).toHaveBeenLastCalledWith(expect.objectContaining({ best_floors: 1_000 }), expect.anything());
});
