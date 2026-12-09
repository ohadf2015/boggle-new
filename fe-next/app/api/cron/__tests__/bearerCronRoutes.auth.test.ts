import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/backend/redis/locking', () => ({
  withCronLock: vi.fn(async () => ({ status: 'skipped' })),
}));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));

import { GET as calculateBotDifficulty } from '../calculate-bot-difficulty/route';
import { GET as instagramPost } from '../instagram-post/route';
import { GET as seasonReset } from '../season-reset/route';
import { GET as selectDailyWords } from '../select-daily-words/route';
import { GET as weeklyLeagueReset } from '../weekly-league-reset/route';

const SECRET = 'cron-secret-123';
const routes = [
  { name: 'calculate-bot-difficulty', GET: calculateBotDifficulty },
  { name: 'instagram-post', GET: instagramPost },
  { name: 'season-reset', GET: seasonReset },
  { name: 'select-daily-words', GET: selectDailyWords },
  { name: 'weekly-league-reset', GET: weeklyLeagueReset },
];

const req = (headers: Record<string, string> = {}) =>
  new NextRequest('http://t/api/cron/x', { headers });

describe.each(routes)('cron auth: $name', ({ GET }) => {
  const original = process.env.CRON_SECRET;
  beforeEach(() => {
    process.env.CRON_SECRET = SECRET;
  });
  afterEach(() => {
    process.env.CRON_SECRET = original;
  });

  it('given no header, then 401 Unauthorized', async () => {
    const res = await GET(req());
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'Unauthorized' });
  });

  it('given a wrong secret of the same length, then 401', async () => {
    const res = await GET(req({ authorization: `Bearer ${'x'.repeat(SECRET.length)}` }));
    expect(res.status).toBe(401);
  });

  it('given a secret of a different length, then 401', async () => {
    const res = await GET(req({ authorization: `Bearer ${SECRET}x` }));
    expect(res.status).toBe(401);
  });

  it('given CRON_SECRET is unset, then even "Bearer undefined" is 401', async () => {
    delete process.env.CRON_SECRET;
    const res = await GET(req({ authorization: 'Bearer undefined' }));
    expect(res.status).toBe(401);
  });

  it('given the right Bearer secret, then it gets past the gate', async () => {
    const res = await GET(req({ authorization: `Bearer ${SECRET}` }));
    expect(res.status).not.toBe(401);
  });
});
