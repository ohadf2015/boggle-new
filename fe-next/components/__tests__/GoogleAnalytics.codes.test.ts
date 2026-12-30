import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.resetModules(); });

it('Google events carry no room or class code', async () => {
  vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST');
  vi.doMock('@/utils/cookieConsent', () => ({ hasConsent: () => true, onConsentChange: () => () => {} }));
  const gtag = vi.fn();
  vi.stubGlobal('window', { gtag, location: { hostname: 'www.lexiclash.live' } });
  const { trackEvent, gameEvents } = await import('../GoogleAnalytics');
  trackEvent('room_joined_via_link', { gameCode: 'SECRET', to_code: 'SECRET', isGuest: true });
  gameEvents.roomCreate('SECRET', 'en');
  expect(gtag.mock.calls).toEqual([
    ['event', 'room_joined_via_link', { isGuest: true }],
    ['event', 'room_create', { language: 'en' }],
  ]);
});
