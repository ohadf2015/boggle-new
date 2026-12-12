/**
 * /es/multiplayer close (`button.absolute[aria-label="Cerrar"]`) was a
 * Growth Radar slow click: median 6032ms. React flushes onClick setState
 * before paint, so dismissNudge's analytics plus the results-tree re-render
 * ran inside the click. The sheet must hide, and the handler must return,
 * before that work runs.
 */
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key }),
}));

vi.mock('@/utils/ThemeContext', () => ({
  useTheme: () => ({ theme: 'dark' }),
}));

vi.mock('@/utils/growthTracking', () => ({
  trackGrowthEvent: vi.fn(),
}));

vi.mock('../auth/hooks/useOAuthSignIn', () => ({
  useOAuthSignIn: () => ({ signIn: vi.fn(), loadingProvider: null, error: null }),
}));

vi.mock('../auth/GsiClientPreloader', () => ({
  GsiClientPreloader: () => <div data-testid="gsi-client-preload" />,
  default: () => <div data-testid="gsi-client-preload" />,
}));

vi.mock('../auth/shared', () => ({
  OAuthButtonGroup: () => <button data-testid="oauth-group">Sign in</button>,
}));

vi.mock('framer-motion', () => ({
  m: {
    div: React.forwardRef(function MotionDiv({ children, ...props }: any, ref: any) {
      return <div ref={ref} {...props}>{children}</div>;
    }),
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import { MultiplayerSignupSheet } from '../auth/MultiplayerSignupSheet';

const stats = {
  mpGamesThisSession: 2,
  totalWords: 12,
  totalScore: 40,
  totalGames: 2,
};

describe('MultiplayerSignupSheet close yields past paint', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('hides the sheet before a blocking onClose runs', () => {
    const order: string[] = [];
    const onClose = vi.fn(() => {
      order.push('close');
    });

    render(<MultiplayerSignupSheet isOpen onClose={onClose} stats={stats} />);
    const closeBtn = screen.getByRole('button', { name: 'common.close' });
    fireEvent.click(closeBtn);

    const sheet = document.querySelector('[data-testid="mp-signup-sheet"]') as HTMLElement | null;
    expect(sheet).toBeTruthy();
    expect(sheet!.style.display).toBe('none');
    expect(onClose).not.toHaveBeenCalled();
    expect(order).toEqual([]);

    act(() => {
      vi.runAllTimers();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(order).toEqual(['close']);
  });
});
