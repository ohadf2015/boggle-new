/**
 * Declining must be as easy as accepting: Accept and Decline share one shape,
 * fill and shadow. Customize stays one tap away as a link beside the policy.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
vi.mock('@/lib/consent/consentAskMoment', () => ({ useConsentAskTrigger: () => 'browsing' }));

const mocks = {
  hasConsentDecision: false,
  isOnCrazyGamesPlatform: false,
};

vi.mock('@/utils/cookieConsent', () => ({
  hasConsentDecision: () => mocks.hasConsentDecision,
  getConsentState: () => ({ analytics: false, advertising: false, timestamp: 0 }),
  acceptAll: vi.fn(),
  declineAll: vi.fn(),
  setConsentState: vi.fn(),
  resetConsent: vi.fn(),
  onConsentChange: () => () => {},
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'cookieConsent.title': 'Care for a cookie?',
        'cookieConsent.message': 'We use cookies for analytics',
        'cookieConsent.learnMore': 'Learn more',
        'cookieConsent.accept': 'Accept All',
        'cookieConsent.decline': 'Decline',
        'cookieConsent.customize': 'Customize',
        'cookieConsent.learnMoreShort': 'Cookie policy',
      };
      return translations[key] || key;
    },
    language: 'en',
  }),
}));

vi.mock('@/components/CrazyGamesSDK', () => ({
  useCrazyGames: () => ({ isOnCrazyGamesPlatform: false }),
}));

vi.mock('@/lib/inGameSurface', () => ({
  useInGameSurface: () => false,
}));

vi.mock('@/lib/overlayQuietZone', () => ({
  useOverlayQuietZone: () => false,
}));

vi.stubGlobal('requestIdleCallback', (cb: () => void) => {
  cb();
  return 1;
});
vi.stubGlobal('cancelIdleCallback', () => {});

import CookieConsent from '../CookieConsent';

describe('CookieConsent — button parity', () => {
  beforeEach(() => {
    mocks.hasConsentDecision = false;
    vi.clearAllMocks();
  });

  it('Accept and Decline share border, text size, fill and shadow', () => {
    render(<CookieConsent />);
    const weight = (btn: HTMLElement) =>
      Array.from(btn.classList).filter((cls) => /^(border-\d+|text-(xs|sm|base|lg)|shadow-hard-sm|min-h-.*|px-.*|py-.*)$/.test(cls)).sort();
    const accept = screen.getByText('Accept All');
    const decline = screen.getByText('Decline');
    expect(weight(accept)).toEqual(weight(decline));
    expect(weight(accept)).toEqual(expect.arrayContaining(['border-3', 'text-sm', 'shadow-hard-sm']));
    expect(accept.className).toMatch(/\bbg-neo-/);
    expect(decline.className).toMatch(/\bbg-neo-/);
  });
});
