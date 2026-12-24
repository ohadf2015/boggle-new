/**
 * PostHogProvider Tests
 *
 * Verifies consent gating, opt-in/out, and rendering.
 */

import { render, act } from '@testing-library/react';
// PostHogProvider now talks to the lazy proxy (@/lib/analytics/lazyPosthog),
// whose own load/buffer mechanics are covered by lazyPosthog.test.ts. Here we
// mock the proxy seam so the provider's consent/init logic asserts synchronously
// — the proxy forwards init/opt_in/opt_out to these spies.
import posthog from '@/lib/analytics/lazyPosthog';

vi.mock('@/lib/analytics/lazyPosthog', () => ({
  __esModule: true,
  default: {
    init: vi.fn(),
    capture: vi.fn(),
    identify: vi.fn(),
    reset: vi.fn(),
    opt_in_capturing: vi.fn(),
    opt_out_capturing: vi.fn(),
    set_config: vi.fn(),
    has_opted_out_capturing: vi.fn().mockReturnValue(true),
    onFeatureFlags: vi.fn(),
  },
}));

const mockOnConsentChangeCallbacks: Array<(s: { analytics: boolean }) => void> = [];
let mockHasConsentValue = false;

vi.mock('@/utils/cookieConsent', () => ({
  hasConsent: () => mockHasConsentValue,
  onConsentChange: (cb: (s: { analytics: boolean }) => void) => {
    mockOnConsentChangeCallbacks.push(cb);
    return () => {
      const idx = mockOnConsentChangeCallbacks.indexOf(cb);
      if (idx >= 0) mockOnConsentChangeCallbacks.splice(idx, 1);
    };
  },
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/en/play',
  useSearchParams: () => new URLSearchParams(),
}));

import { PostHogProvider, _resetPostHogInit } from '../PostHogProvider';

const ph = posthog as unknown as Record<string, ReturnType<typeof vi.fn>>;

// Init is idle-deferred on every route; fire the idle callback synchronously
// so the consent/init assertions below stay in the same tick.
const realRIC = window.requestIdleCallback;
const realCancelRIC = window.cancelIdleCallback;

describe('PostHogProvider', () => {
  beforeEach(() => {
    window.requestIdleCallback = ((cb: IdleRequestCallback) => { cb({ didTimeout: false, timeRemaining: () => 50 }); return 1; }) as typeof window.requestIdleCallback;
    window.cancelIdleCallback = (() => {}) as typeof window.cancelIdleCallback;
    vi.clearAllMocks();
    mockHasConsentValue = false;
    mockOnConsentChangeCallbacks.length = 0;
    ph.has_opted_out_capturing.mockReturnValue(true);
    _resetPostHogInit();
    process.env.NEXT_PUBLIC_POSTHOG_KEY = 'test-key';
    process.env.NEXT_PUBLIC_POSTHOG_HOST = 'https://us.i.posthog.com';
  });

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
    window.requestIdleCallback = realRIC;
    window.cancelIdleCallback = realCancelRIC;
  });

  it('defers init to idle time so posthog-js eval leaves the first-interaction window', () => {
    const idleCbs: Array<() => void> = [];
    window.requestIdleCallback = ((cb: IdleRequestCallback) => { idleCbs.push(() => cb({ didTimeout: false, timeRemaining: () => 50 })); return 1; }) as typeof window.requestIdleCallback;

    render(<PostHogProvider><div>child</div></PostHogProvider>);
    expect(ph.init).not.toHaveBeenCalled();

    act(() => idleCbs.forEach((cb) => cb()));
    expect(ph.init).toHaveBeenCalledWith('test-key', expect.objectContaining({ capture_pageview: false }));
  });

  it('initializes PostHog with consent-gated capturing (opt-out by default)', () => {
    render(<PostHogProvider><div>child</div></PostHogProvider>);

    expect(ph.init).toHaveBeenCalledWith('test-key', expect.objectContaining({
      api_host: 'https://us.i.posthog.com',
      opt_out_capturing_by_default: true,
      cookieless_mode: 'on_reject',
      capture_pageview: false,
      capture_pageleave: true,
      surveys: false,
      disable_surveys: true,
      enable_heatmaps: false,
      session_recording: expect.objectContaining({ maskTextSelector: '.rr-mask', blockSelector: '[data-gr-block]' }),
    }));
  });

  /**
   * Under `cookieless_mode: 'on_reject'`, posthog-js captures only when consent
   * is explicitly denied or granted — `is_capturing()` is
   * `isExplicitlyOptedOut() || isOptedIn()`, and an undecided visitor is
   * neither. These two cases are what keeps the banner-ignoring majority in the
   * funnel (cookielessly) without re-resetting the instance for past decliners.
   */
  function runLoaded(consentStatus: 'granted' | 'denied' | 'pending') {
    render(<PostHogProvider><div>child</div></PostHogProvider>);
    const config = ph.init.mock.calls[0][1] as {
      loaded: (ph: unknown) => void;
    };
    const instance = {
      opt_in_capturing: vi.fn(),
      opt_out_capturing: vi.fn(),
      capture: vi.fn(),
      get_explicit_consent_status: vi.fn().mockReturnValue(consentStatus),
    };
    config.loaded(instance);
    return instance;
  }

  it('opts an undecided visitor out, starting cookieless capture', () => {
    const instance = runLoaded('pending');

    expect(instance.opt_out_capturing).toHaveBeenCalled();
    expect(instance.opt_in_capturing).not.toHaveBeenCalled();
  });

  it('leaves an already-declined visitor alone (no repeat reset)', () => {
    const instance = runLoaded('denied');

    expect(instance.opt_out_capturing).not.toHaveBeenCalled();
  });

  it('opts in a visitor whose stored consent already grants analytics', () => {
    mockHasConsentValue = true;
    const instance = runLoaded('granted');

    expect(instance.opt_in_capturing).toHaveBeenCalled();
    expect(instance.opt_out_capturing).not.toHaveBeenCalled();
  });

  it.each(['pending', 'denied', 'granted'] as const)('captures the landing pageview once loaded (%s consent)', (status) => {
    mockHasConsentValue = status === 'granted';
    const instance = runLoaded(status);

    expect(instance.capture).toHaveBeenCalledTimes(1);
    expect(instance.capture).toHaveBeenCalledWith('$pageview', { $current_url: window.location.href.split('#')[0] });
  });

  it('sends route pageviews with an absolute URL, once per path', () => {
    const { rerender } = render(<PostHogProvider><div>child</div></PostHogProvider>);
    rerender(<PostHogProvider><div>child</div></PostHogProvider>);
    rerender(<PostHogProvider><div>child</div></PostHogProvider>);

    const pageviews = ph.capture.mock.calls.filter(([event]) => event === '$pageview');
    expect(pageviews).toEqual([['$pageview', { $current_url: `${window.location.origin}/en/play` }]]);
  });

  it('subscribes to consent changes', () => {
    render(<PostHogProvider><div>child</div></PostHogProvider>);

    expect(mockOnConsentChangeCallbacks).toHaveLength(1);
  });

  it('opts in when consent changes to granted', () => {
    render(<PostHogProvider><div>child</div></PostHogProvider>);

    act(() => {
      mockOnConsentChangeCallbacks[0]?.({ analytics: true });
    });

    expect(ph.opt_in_capturing).toHaveBeenCalled();
    expect(ph.set_config).toHaveBeenCalledWith({ enable_heatmaps: true });
  });

  it('opts out when consent is revoked', () => {
    render(<PostHogProvider><div>child</div></PostHogProvider>);

    act(() => {
      mockOnConsentChangeCallbacks[0]?.({ analytics: false });
    });

    expect(ph.opt_out_capturing).toHaveBeenCalled();
    expect(ph.set_config).toHaveBeenCalledWith({ enable_heatmaps: false });
  });

  it('does not initialize when NEXT_PUBLIC_POSTHOG_KEY is missing', () => {
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
    render(<PostHogProvider><div>child</div></PostHogProvider>);

    expect(ph.init).not.toHaveBeenCalled();
  });

  it('renders children', () => {
    const { getByText } = render(
      <PostHogProvider><div>test child</div></PostHogProvider>
    );
    expect(getByText('test child')).toBeInTheDocument();
  });
});
