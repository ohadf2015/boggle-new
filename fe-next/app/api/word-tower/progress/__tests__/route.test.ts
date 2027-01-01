import { NextRequest } from 'next/server';
import { expect, it, vi } from 'vitest';

const upsert = vi.hoisted(() => vi.fn(async () => ({ error: null })));
vi.mock('@/lib/apiRateLimit', () => ({ checkApiRateLimit: () => ({ success: true }) }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: async () => ({ id: 'me' }) }));
vi.mock('@/lib/email', () => ({ getSupabaseAdmin: () => ({ from: () => ({ upsert }) }) }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));

import { POST } from '../route';

it.each([[250, 250], [1e9, 10_000]])('a height of %s is stored as %s', async (heightM, stored) => {
  const state = {
    version: 1, anchorLetter: 'a', combo: 0, scramblesLeft: 0, bombCharge: 0, heightM, floorsCount: 1,
    longestWord: '', floors: [], usedWords: [],
  };
  const body = JSON.stringify({ heightM, floors: 1, longestCombo: 0, state });
  expect((await POST(new NextRequest('http://t/api/word-tower/progress', { method: 'POST', body }))).status).toBe(200);
  expect(upsert).toHaveBeenLastCalledWith(
    expect.objectContaining({ best_height_m: stored, current_height_m: stored }),
    expect.anything(),
  );
});
