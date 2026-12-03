import { vi, describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import type { ConsentAskTrigger } from '@/lib/consent/consentAskMoment';

const mocks = vi.hoisted(() => ({
  trigger: null as ConsentAskTrigger | null,
  pathname: '/en',
  mirror: vi.fn(),
}));

vi.mock('@/lib/consent/consentAskMoment', () => ({
  useConsentAskTrigger: () => mocks.trigger,
}));
vi.mock('@/utils/growthRadarMirror', () => ({ mirrorGrowthEvent: mocks.mirror }));
vi.mock('next/navigation', () => ({ usePathname: () => mocks.pathname }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en' }),
}));
vi.mock('@/components/CrazyGamesSDK', () => ({
  useCrazyGames: () => ({ isOnCrazyGamesPlatform: false }),
}));
vi.mock('@/lib/inGameSurface', () => ({ useInGameSurface: () => false }));
vi.mock('@/lib/overlayQuietZone', () => ({ useOverlayQuietZone: () => false }));

vi.stubGlobal('requestIdleCallback', (cb: () => void) => {
  cb();
  return 1;
});
vi.stubGlobal('cancelIdleCallback', () => {});

import CookieConsent, { ManageCookiesButton } from '../CookieConsent';

function buttons() {
  return {
    accept: screen.getByRole('button', { name: 'cookieConsent.accept' }),
    decline: screen.getByRole('button', { name: 'cookieConsent.decline' }),
  };
}

describe('CookieConsent — asks at a good moment', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    mocks.trigger = null;
    mocks.pathname = '/en';
    mocks.mirror.mockClear();
  });

  it('stays hidden on arrival before the visitor has played or browsed', () => {
    render(<CookieConsent />);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(mocks.mirror).not.toHaveBeenCalled();
  });

  it('appears after the first finished game with after-game copy, and counts the showing', () => {
    mocks.trigger = 'game_completed';
    render(<CookieConsent />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('cookieConsent.oneLine.afterGame', { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'cookieConsent.mascotAlt' })).toBeInTheDocument();
    expect(mocks.mirror).toHaveBeenCalledTimes(1);
    expect(mocks.mirror).toHaveBeenCalledWith('consent_banner_shown', { trigger: 'game_completed', variant: 'regular' });
  });

  it('uses the reading copy for visitors who browse without playing', () => {
    mocks.trigger = 'browsing';
    render(<CookieConsent />);
    expect(screen.getByText('cookieConsent.oneLine.browsing', { exact: false })).toBeInTheDocument();
  });

  it('gives Accept and Decline the same weight', () => {
    mocks.trigger = 'game_completed';
    render(<CookieConsent />);
    const { accept, decline } = buttons();
    const weight = (el: HTMLElement) =>
      el.className.split(/\s+/).filter((c) => /^(border-3|shadow-hard-sm|min-h-|text-sm|font-bold|rounded-neo|px-|py-|flex-1)/.test(c)).sort();
    expect(weight(accept)).toEqual(weight(decline));
    expect(accept.className).toMatch(/\bbg-neo-/);
    expect(decline.className).toMatch(/\bbg-neo-/);
    const customize = screen.getByRole('button', { name: 'cookieConsent.customize' });
    expect(customize.className).not.toMatch(/border-3/);
  });

  it('decline stores only the choice, closes, and counts the decline', () => {
    mocks.trigger = 'game_completed';
    render(<CookieConsent />);
    act(() => fireEvent.click(buttons().decline));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))).toEqual(['cookie-consent-v2']);
    expect(JSON.parse(localStorage.getItem('cookie-consent-v2')!)).toMatchObject({ analytics: false, advertising: false });
    expect(mocks.mirror).toHaveBeenCalledWith('consent_declined', { trigger: 'game_completed', variant: 'regular' });
  });

  it('accept remembers the choice and counts the accept', () => {
    mocks.trigger = 'game_completed';
    render(<CookieConsent />);
    act(() => fireEvent.click(buttons().accept));
    expect(JSON.parse(localStorage.getItem('cookie-consent-v2')!)).toMatchObject({ analytics: true, advertising: true });
    expect(mocks.mirror).toHaveBeenCalledWith('consent_accepted', { trigger: 'game_completed', variant: 'regular' });
  });

  it('does not ask again once a choice is remembered', () => {
    localStorage.setItem('cookie-consent-v2', JSON.stringify({ essential: true, analytics: false, advertising: false, timestamp: 1 }));
    mocks.trigger = 'game_completed';
    render(<CookieConsent />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Manage cookies reopens the banner at once, whatever the moment', () => {
    localStorage.setItem('cookie-consent-v2', JSON.stringify({ essential: true, analytics: true, advertising: true, timestamp: 1 }));
    render(
      <>
        <CookieConsent />
        <ManageCookiesButton />
      </>,
    );
    act(() => fireEvent.click(screen.getByRole('button', { name: 'cookieConsent.manageCookies' })));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(mocks.mirror).toHaveBeenCalledWith('consent_banner_shown', { trigger: 'settings', variant: 'regular' });
  });
});
