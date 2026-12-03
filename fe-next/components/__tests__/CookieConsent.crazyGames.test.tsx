/**
 * CookieConsent — CrazyGames iframe gating.
 *
 * CG portal users must NOT see our cookie banner: CrazyGames serves its own
 * platform-level consent UI before the iframe loads. Showing a second banner
 * inside the iframe violates the embed UX expectation and clutters the
 * first frame on the production CG entry path (MP lobby).
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
vi.mock('@/lib/consent/consentAskMoment', () => ({ useConsentAskTrigger: () => 'browsing' }));
import CookieConsent from '../CookieConsent';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string) => key,
    language: 'en',
  }),
}));

vi.mock('@/hooks/useFocusTrap', () => ({
  useFocusTrap: () => {},
}));

vi.mock('@/utils/cookieConsent', () => ({
  hasConsentDecision: () => false,
  getConsentState: () => ({ analytics: false, advertising: false, timestamp: 0 }),
  acceptAll: vi.fn(),
  declineAll: vi.fn(),
  setConsentState: vi.fn(),
  resetConsent: vi.fn(),
  onConsentChange: () => () => {},
}));

let mockIsOnCrazyGamesPlatform = false;
vi.mock('@/components/CrazyGamesSDK', () => ({
  useCrazyGames: () => ({ isOnCrazyGamesPlatform: mockIsOnCrazyGamesPlatform }),
}));

// The consent modal defers its initial mount to an idle slice (post-LCP perf
// fix). These tests assert behavior, not timing — run the idle callback
// synchronously.
vi.stubGlobal('requestIdleCallback', (cb: () => void) => {
  cb();
  return 1;
});
vi.stubGlobal('cancelIdleCallback', () => {});

describe('CookieConsent — CrazyGames gating', () => {
  beforeEach(() => {
    mockIsOnCrazyGamesPlatform = false;
  });

  it('renders the consent dialog on the standard web flow', () => {
    render(<CookieConsent />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('renders nothing when running inside the CrazyGames iframe', () => {
    mockIsOnCrazyGamesPlatform = true;
    render(<CookieConsent />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
