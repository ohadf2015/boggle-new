/**
 * CookieConsent — reduce height on mobile (390x844) without changing consent logic.
 *
 * UX audit 2026-09-14 (lexiclash.live): the compact bar measured ~350px and covered
 * PLAY NOW + the lower grid. Height reduction goals:
 * - Remove line-clamp on message to ensure policy link is always visible (informed consent)
 * - Reduce padding/gap on mobile
 * - Level all three buttons (Accept, Decline, Customize) to equal visual weight (border-3, text-sm)
 *
 * This test asserts the visual compaction changes without touching consent state machine.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
vi.mock('@/lib/consent/consentAskMoment', () => ({ useConsentAskTrigger: () => 'browsing' }));
import CookieConsent from '../CookieConsent';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en' }),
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
vi.mock('@/components/CrazyGamesSDK', () => ({
  useCrazyGames: () => ({ isOnCrazyGamesPlatform: false }),
}));

vi.stubGlobal('requestIdleCallback', (cb: () => void) => {
  cb();
  return 1;
});
vi.stubGlobal('cancelIdleCallback', () => {});

describe('CookieConsent — compact height reduction', () => {
  it('does NOT clamp message so policy link remains visible for informed consent', () => {
    render(<CookieConsent />);
    // Find the message by looking for the learn more link's parent paragraph
    const learnMoreLink = screen.getByRole('link', { name: 'cookieConsent.learnMoreShort' });
    const message = learnMoreLink.closest('p');
    expect(message).not.toHaveClass('line-clamp-1');
    expect(message).not.toHaveClass('line-clamp-2');
  });

  it('levels Decline button to Accept weight (border-3, text-sm)', () => {
    render(<CookieConsent />);
    const decline = screen.getByRole('button', { name: 'cookieConsent.decline' });
    expect(decline).toHaveClass('border-3');
    expect(decline).toHaveClass('text-sm');
  });

  it('shows Customize as a quiet link next to the policy, not a third button', () => {
    render(<CookieConsent />);
    const customize = screen.getByRole('button', { name: 'cookieConsent.customize' });
    expect(customize.className).not.toMatch(/border-3/);
    expect(customize.closest('p')).toBe(screen.getByRole('link', { name: 'cookieConsent.learnMoreShort' }).closest('p'));
  });

  it('keeps the mascot on every screen size, small on phones', () => {
    render(<CookieConsent />);
    const mascot = screen.getByAltText('cookieConsent.mascotAlt');
    expect(mascot).not.toHaveClass('hidden');
    expect(mascot).toHaveClass('h-8', 'w-8', 'sm:h-10', 'sm:w-10');
  });

  it('gives Accept and Decline equal visual weight (fill, border-3, shadow, text-sm)', () => {
    render(<CookieConsent />);
    for (const name of ['cookieConsent.accept', 'cookieConsent.decline']) {
      const btn = screen.getByRole('button', { name });
      expect(btn).toHaveClass('border-3', 'text-sm', 'shadow-hard-sm', 'text-neo-black');
      expect(btn.className).toMatch(/\bbg-neo-(cyan|cream)\b/);
    }
    expect(screen.getByRole('button', { name: 'cookieConsent.accept' })).toHaveClass('bg-neo-cyan');
  });
});
