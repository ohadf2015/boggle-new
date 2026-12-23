// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const signedOut = { auth: { getUser: async () => ({ data: { user: null }, error: null }) } };
vi.mock('@/utils/supabase/server', () => ({ createClient: async () => signedOut }));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => signedOut }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: async () => null }));
vi.mock('@/lib/education/classroomGameLookup', () => ({ lookupLiveClassroomGame: async () => null }));
vi.mock('@/backend/modules/guestTracker', () => ({
  getOrCreateGuestSession: vi.fn(), updateGuestSession: vi.fn(), getGuestSession: vi.fn(), linkGuestSessionToUser: vi.fn(),
}));

/** Two classes of 40 behind one school address. */
const STUDENTS = 80;
type Handler = (request: NextRequest) => Promise<Response> | Response;

const ROUTES: Array<[string, number, string, () => Promise<Handler>]> = [
  ['live game lookup', 2, 'GET', async () => (await import('@/app/api/education/classroom/live-game/route')).GET],
  ['practice lessons', 2, 'GET', async () => (await import('@/app/api/education/practice/lessons/route')).GET],
  ['practice start', 2, 'POST', async () => (await import('@/app/api/education/practice/route')).POST],
  ['practice progress', 2, 'PATCH', async () => (await import('@/app/api/education/practice/route')).PATCH],
  ['practice points', 2, 'POST', async () => (await import('@/app/api/education/record-xp/route')).POST],
  ['word memory', 2, 'GET', async () => (await import('@/app/api/education/word-memory/route')).GET],
  ['guest visit', 3, 'POST', async () => (await import('@/app/api/analytics/guest-session/route')).POST],
];

describe('what one school address may ask for in a minute', () => {
  let address = 0;
  beforeEach(() => { address++; });

  it.each(ROUTES)('%s: two classes at once are served, a flood is not', async (_name, times, method, load) => {
    const handler = await load();
    const ask = async () => (await handler(new NextRequest('https://example.com/api', {
      method, headers: { 'x-real-ip': `198.51.100.${address}` }, ...(method === 'GET' ? {} : { body: '{}' }),
    }))).status;

    const statuses: number[] = [];
    for (let i = 0; i < STUDENTS * times; i++) statuses.push(await ask());
    expect(statuses.filter((s) => s === 429)).toHaveLength(0);

    for (let i = 0; i < STUDENTS * times; i++) statuses.push(await ask());
    expect(statuses.at(-1)).toBe(429);
  });
});
