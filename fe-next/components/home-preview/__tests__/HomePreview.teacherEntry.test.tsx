import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { HomePreview } from '../HomePreview';

const moreGamesProps = vi.fn();

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }),
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, profile: null, loading: false }),
}));
vi.mock('@/hooks/useReducedMotion', () => ({ default: () => true }));
vi.mock('@/hooks/useAccountStreak', () => ({ useAccountStreak: () => ({ streak: 0, loading: false, freezes: 0 }) }));
vi.mock('@/utils/profileStorage', () => ({ getOrCreateStoredCustomAvatar: () => null }));
vi.mock('@/utils/onboardingStorage', () => ({ hasSupabaseSession: () => false }));
vi.mock('@/utils/accountAvatarCache', () => ({ readLastAccountAvatar: () => null }));
vi.mock('../EventHero', () => ({
  EventHero: ({ top }: { top?: React.ReactNode }) => (
    <div data-testid="slot-hero">
      <div data-testid="hero-top">{top}</div>
    </div>
  ),
}));
vi.mock('../ClassroomStrip', () => ({ ClassroomStrip: () => <div data-testid="slot-classroom" /> }));
vi.mock('@/components/daily/WeeklyThemeCard', () => ({ WeeklyThemeCard: () => <div data-testid="slot-weekly" /> }));
vi.mock('@/components/landing/fresh/FreshAdSlot', () => ({ FreshAdSlot: () => <div data-testid="slot-ad" /> }));
vi.mock('@/components/education/HomeEducationCardConnected', () => ({
  HomeEducationCardConnected: ({ slot }: { slot?: string }) => <div data-testid={`slot-edu-${slot}`} />,
}));
vi.mock('../MoreGames', () => ({
  MoreGames: (props: Record<string, unknown>) => {
    moreGamesProps(props);
    return <div data-testid="slot-games" />;
  },
}));

describe('HomePreview — teacher class entry', () => {
  it('Given the live home, then the teacher class slot rides the top of the play hero, not a band above it that pushes the slide off screen', () => {
    render(<HomePreview />);
    const order = Array.from(document.querySelectorAll('[data-testid^="slot-"]')).map((el) => el.getAttribute('data-testid'));
    expect(order[0]).toBe('slot-hero');
    expect(document.querySelector('[data-testid="hero-top"] [data-testid="slot-edu-top"]')).not.toBeNull();
  });
});
