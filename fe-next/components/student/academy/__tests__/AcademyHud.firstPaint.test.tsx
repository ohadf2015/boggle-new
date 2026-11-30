import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, act } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, f?: unknown, p?: Record<string, number>) => (p ? `${p.xp}/${p.need}` : k), language: 'en', dir: 'ltr' }),
}));
vi.mock('@/lib/education/motion/useEduReducedMotion', () => ({ useEduReducedMotion: () => false }));
vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _f, priority: _p, unoptimized: _u, ...p }: Record<string, unknown>) => React.createElement('img', p as never),
}));
vi.mock('@/components/Avatar', () => ({ default: () => <span /> }));

import { AcademyHud } from '../AcademyHud';

const props = { name: 'Maya', streak: 3, isGuest: false, onSignOut: () => {}, reducedMotion: false };

describe('<AcademyHud> first paint', () => {
  it('Given a student arriving with 32 stars and 905 XP, When the hub first paints, Then the real numbers show, not a count up from zero', () => {
    render(<AcademyHud {...props} userId="first-paint-u1" totalXp={905} stars={32} />);
    expect(screen.getByTestId('academy-hud-tray').textContent).toContain('32');
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).not.toBe('0');
    expect(screen.getByRole('banner').textContent).not.toMatch(/\b0\/\d+/);
  });

  it('Given the same student gains stars while watching, When they change, Then the new total counts up from the old one', () => {
    vi.useFakeTimers();
    const { rerender } = render(<AcademyHud {...props} userId="first-paint-u2" totalXp={905} stars={32} />);
    rerender(<AcademyHud {...props} userId="first-paint-u2" totalXp={905} stars={40} />);
    expect(screen.getByTestId('academy-hud-tray').textContent).toContain('32');
    act(() => { vi.advanceTimersByTime(3000); });
    vi.useRealTimers();
    expect(screen.getByTestId('academy-hud-tray').textContent).toContain('40');
  });
});
