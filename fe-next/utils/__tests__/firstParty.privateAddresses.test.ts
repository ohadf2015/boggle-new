// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn() } }));

import { initSessionTracking } from '../sessionTracking';
import { trackGrowthEvent } from '../growthTracking';

let sent: Array<{ url: string; body: string }>;
beforeEach(() => {
  sent = [];
  vi.stubGlobal('fetch', vi.fn(async (url: unknown, init?: { body?: unknown }) => {
    sent.push({ url: String(url), body: String(init?.body ?? '') });
    return new Response('{}');
  }));
});
afterEach(() => vi.unstubAllGlobals());

it('the guest session hides the room code in the previous address and keeps utm_source', async () => {
  vi.spyOn(document, 'referrer', 'get').mockReturnValue('https://www.lexiclash.live/en/multiplayer?pin=ABCD12&utm_source=mail');
  await initSessionTracking();
  const call = sent.find((s) => s.url.endsWith('/guest-session'))!;
  expect(JSON.parse(call.body).referrer).toBe('https://www.lexiclash.live/en/multiplayer?pin=hidden&utm_source=mail');
});

it('a growth event hides codes in addresses and keeps gameCode', async () => {
  trackGrowthEvent('room_joined_via_link', { from: '/en/join/ABCD12', gameCode: 'ABCD12' } as never);
  const find = () => sent.find((s) => s.body.includes('"event_type":"room_joined_via_link"'));
  await vi.waitFor(() => expect(find()).toBeTruthy());
  expect(JSON.parse(find()!.body).metadata).toMatchObject({ from: '/en/join/:token', gameCode: 'ABCD12' });
});
