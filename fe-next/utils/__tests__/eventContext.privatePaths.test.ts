// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

vi.mock('@/utils/cookieConsent', () => ({ hasConsent: () => true, onConsentChange: () => () => {} }));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn() } }));
vi.hoisted(() => { process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID = 'G-TEST'; });

import { trackEvent } from '@/components/GoogleAnalytics';
import { attribution, cleanAttribution } from '../eventContext';
import { trackGrowthEvent } from '../growthTracking';

const LANDING = 'lexiclash_landing_ctx';
const goTo = (path: string) => { (window as unknown as { happyDOM: { setURL: (u: string) => void } }).happyDOM.setURL(`https://www.lexiclash.live${path}`); };
const gtag = vi.fn();
const gr = vi.fn();
const sent = vi.fn();

beforeEach(() => {
  sessionStorage.clear();
  vi.clearAllMocks();
  Object.assign(window, { gtag, gr: { capture: gr } });
  vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: { body?: string }) => { sent(init?.body); return { ok: true }; }));
});
afterEach(() => { vi.unstubAllGlobals(); });

it('a visit that starts on a join page never sends its code, there or on a later page', async () => {
  goTo('/en/join/SECRET');
  trackGrowthEvent('signup_prompt_shown', {});
  goTo('/en/education');
  trackGrowthEvent('signup_prompt_shown', {});

  const params = gtag.mock.calls.map((c) => c[2]);
  expect(params[0]).toMatchObject({ page: '/en/join/:token', landing_page: '/en/join/:token' });
  expect(params.at(-1)).toMatchObject({ page: '/en/education', landing_page: '/en/join/:token' });
  await vi.waitFor(() => expect(sent).toHaveBeenCalledTimes(params.length));
  expect(JSON.stringify([gtag.mock.calls, gr.mock.calls, sent.mock.calls, sessionStorage.getItem(LANDING)])).not.toContain('SECRET');
});

it('a landing page stored before the fix is hidden when read back', () => {
  sessionStorage.setItem(LANDING, JSON.stringify({ landing_page: '/en/join/SECRET', utm_source: 'mail' }));
  goTo('/en/education');
  trackGrowthEvent('signup_prompt_shown', {});
  expect(gtag.mock.calls[0][2]).toMatchObject({ page: '/en/education', landing_page: '/en/join/:token', utm_source: 'mail' });
  expect(attribution()).toMatchObject({ landing_page: '/en/join/:token' });
});

it('the server hides what an older client still sends', () => {
  expect(cleanAttribution({ page: '/en/join/SECRET', landing_page: '/he/report/SECRET', utm_source: 'mail' }))
    .toEqual({ page: '/en/join/:token', landing_page: '/he/report/:token', utm_source: 'mail' });
});

it('any other address in a Google event is hidden too', () => {
  trackEvent('x', { href: '/en/multiplayer?room=SECRET', n: 1 });
  expect(gtag).toHaveBeenCalledWith('event', 'x', { href: '/en/multiplayer?room=hidden', n: 1 });
});
