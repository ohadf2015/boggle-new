import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import posthog from '@/lib/analytics/lazyPosthog';

vi.mock('@/lib/analytics/lazyPosthog', () => ({
  __esModule: true,
  default: {
    init: vi.fn(),
    capture: vi.fn(),
    register: vi.fn(),
    register_once: vi.fn(),
    opt_in_capturing: vi.fn(),
    opt_out_capturing: vi.fn(),
    has_opted_out_capturing: vi.fn().mockReturnValue(true),
    onFeatureFlags: vi.fn(),
  },
}));
vi.mock('@/utils/cookieConsent', () => ({ hasConsent: () => false, onConsentChange: () => () => {} }));

let mockPath = '/en/daily';
vi.mock('next/navigation', () => ({
  usePathname: () => mockPath,
  useSearchParams: () => new URLSearchParams(),
}));

import { PostHogProvider, _resetPostHogInit } from '../PostHogProvider';

const ph = posthog as unknown as Record<string, ReturnType<typeof vi.fn>>;

describe('PostHog surface super-property', () => {
  beforeEach(() => {
    // Init is idle-deferred on every route; fire the idle callback
    // synchronously so init-dependent captures land in the same tick.
    window.requestIdleCallback = ((cb: IdleRequestCallback) => { cb({ didTimeout: false, timeRemaining: () => 50 }); return 1; }) as typeof window.requestIdleCallback;
    vi.clearAllMocks();
    _resetPostHogInit();
    process.env.NEXT_PUBLIC_POSTHOG_KEY = 'test-key';
  });

  it.each([
    ['/he/student/quick-play', 'edu'],
    ['/en/teacher', 'edu'],
    ['/en/education', 'edu'],
    ['/en/daily', 'game'],
    ['/en', 'game'],
  ])('tags the %s pageview as %s', (p, surface) => {
    mockPath = p;
    render(<PostHogProvider><div /></PostHogProvider>);
    expect(ph.register).toHaveBeenCalledWith({ surface });
  });

  describe('on a page a sign-in returns to', () => {
    const mount = (address: string) => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
      window.history.replaceState(null, '', address);
      return render(<PostHogProvider><div /></PostHogProvider>);
    };
    afterEach(() => { vi.useRealTimers(); window.history.replaceState(null, '', '/'); });

    it.each([
      '/en/auth/callback?code=0b7f1c52-6f0e-4c1c-9a53-3f1f7c1c2d11&next=%2Fen',
      '/en/teacher?code=0b7f1c52-6f0e-4c1c-9a53-3f1f7c1c2d11',
      '/en/auth/callback#access_token=SECRET&refresh_token=SECRET',
    ])('starts once %s has lost its sign-in value', (address) => {
      mount(address);
      vi.advanceTimersByTime(12_000);
      expect(ph.init).not.toHaveBeenCalled();
      window.history.replaceState(null, '', '/en/education');
      vi.advanceTimersByTime(500);
      expect(ph.init).toHaveBeenCalledTimes(1);
    });

    it('starts with a cleaned address when the sign-in never finishes', () => {
      let seen = '';
      ph.init.mockImplementationOnce(() => { seen = window.location.href; });
      mount('/en/auth/callback?code=0b7f1c52-6f0e-4c1c-9a53-3f1f7c1c2d11#access_token=SECRET&refresh_token=SECRET');
      vi.advanceTimersByTime(30_000);
      expect(ph.init).toHaveBeenCalledTimes(1);
      expect(seen).toMatch(/code=hidden#access_token=hidden&refresh_token=hidden$/);
    });

    it.each(['/en/join?code=ABC234', '/en/multiplayer?room=ABC234', '/en/auth/callback?error=access_denied&error_code=otp_expired'])('starts at once on %s and leaves the address alone', (address) => {
      mount(address);
      expect(ph.init).toHaveBeenCalledTimes(1);
      expect(window.location.pathname + window.location.search).toBe(address);
    });
  });

  it('switches the label when the visitor moves between products', () => {
    mockPath = '/en/daily';
    const { rerender } = render(<PostHogProvider><div /></PostHogProvider>);
    mockPath = '/en/student';
    rerender(<PostHogProvider><div /></PostHogProvider>);
    const lastSurface = ph.register.mock.calls.findLastIndex((c) => 'surface' in (c[0] as object));
    const pageview = ph.capture.mock.calls.findLastIndex((c) => c[0] === '$pageview');
    expect(ph.register.mock.calls[lastSurface][0]).toEqual({ surface: 'edu' });
    expect(pageview).toBeGreaterThanOrEqual(0);
    expect(ph.register.mock.invocationCallOrder[lastSurface]).toBeLessThan(ph.capture.mock.invocationCallOrder[pageview]);
  });
});
