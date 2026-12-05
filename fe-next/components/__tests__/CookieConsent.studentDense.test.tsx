import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
vi.mock('@/lib/consent/consentAskMoment', () => ({ useConsentAskTrigger: () => 'browsing' }));

const { path } = vi.hoisted(() => ({ path: { value: '/en/join/ABC123' as string | null } }));
vi.mock('next/navigation', () => ({ usePathname: () => path.value }));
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
vi.mock('@/components/CrazyGamesSDK', () => ({ useCrazyGames: () => ({ isOnCrazyGamesPlatform: false }) }));
vi.stubGlobal('requestIdleCallback', (cb: () => void) => { cb(); return 1; });
vi.stubGlobal('cancelIdleCallback', () => {});

import CookieConsent from '../CookieConsent';

describe('CookieConsent on student pages', () => {
  it.each(['/en/join/ABC123', '/he/student', '/es/student/lessons/1'])('Given %s, Then the bar is the dense one-row variant', (p) => {
    path.value = p;
    render(<CookieConsent />);
    const bar = document.querySelector('[data-cookie-consent]') as HTMLElement;
    expect(bar).toHaveAttribute('data-density', 'dense');
    expect(screen.getByText(/eduStudent.cookie.message/)).toBeInTheDocument();
  });

  it('still offers accept, customize and decline at equal weight, and the policy link', () => {
    path.value = '/en/join';
    render(<CookieConsent />);
    const names = ['cookieConsent.accept', 'cookieConsent.decline'];
    for (const name of names) {
      const btn = screen.getByRole('button', { name });
      expect(btn).toHaveClass('border-3');
      expect(btn).toHaveClass('text-sm');
      expect(btn).toHaveClass('min-w-0');
    }
    expect(screen.getByRole('button', { name: 'cookieConsent.customize' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'cookieConsent.learnMoreShort' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'cookieConsent.accept' }).parentElement).toHaveClass('grid-cols-2');
  });

  it('keeps the regular bar everywhere else', () => {
    path.value = '/en/multiplayer';
    render(<CookieConsent />);
    expect(document.querySelector('[data-cookie-consent]')).toHaveAttribute('data-density', 'regular');
    expect(screen.getByText(/cookieConsent.oneLine.browsing/)).toBeInTheDocument();
  });
});

describe('CookieConsent on teacher paid-path pages', () => {
  it.each(['/en/teacher/upgrade', '/he/education/access', '/es/teacher/upgrade/thanks'])(
    'Given %s, Then the bar is dense but keeps teacher cookie copy',
    (pathname) => {
      path.value = pathname;
      render(<CookieConsent />);
      const bar = document.querySelector('[data-cookie-consent]') as HTMLElement;
      expect(bar).toHaveAttribute('data-density', 'dense');
      expect(screen.queryByText(/eduStudent.cookie.message/)).toBeNull();
      expect(screen.getByText(/eg2Fix.cookie.adFreeMessage|cookieConsent.oneLine.browsing/)).toBeInTheDocument();
    },
  );

  it.each(['/en/teacher', '/en/education', '/en/education/for-schools'])(
    'Given %s, Then the bar stays the regular variant',
    (pathname) => {
      path.value = pathname;
      render(<CookieConsent />);
      expect(document.querySelector('[data-cookie-consent]')).toHaveAttribute('data-density', 'regular');
    },
  );
});
