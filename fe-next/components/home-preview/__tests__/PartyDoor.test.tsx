import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import PartyDoor from '../PartyDoor';
import { he } from '@/components/v2/strings/he';
import { HomePreview } from '../HomePreview';

const auth = vi.hoisted(() => ({ isAdmin: false }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'he', dir: 'rtl' }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null, profile: null, loading: false, isAdmin: auth.isAdmin }) }));
vi.mock('@/hooks/useReducedMotion', () => ({ default: () => true }));
vi.mock('@/utils/profileStorage', () => ({ getOrCreateStoredCustomAvatar: () => null }));
vi.mock('@/utils/onboardingStorage', () => ({ hasSupabaseSession: () => false }));
vi.mock('@/utils/accountAvatarCache', () => ({ readLastAccountAvatar: () => null }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn(), trackLandingCtaClick: vi.fn() }));
vi.mock('@/hooks/useDailyPlayedStatus', () => ({ useDailyPlayedStatus: () => ({ today: {}, loading: false }) }));
vi.mock('@/hooks/useStreakView', () => ({ useStreakView: () => ({ current: 0, loading: false, playedToday: false, atRisk: false, freezeSaved: null }) }));
vi.mock('../EventHero', () => ({ EventHero: () => null }));
vi.mock('../HolidayArcadeCard', () => ({ HolidayArcadeCard: () => null }));
vi.mock('../ModeRail', () => ({ ModeRail: () => null }));
vi.mock('../MoreGames', () => ({ MoreGames: () => null }));
vi.mock('../AllGames', () => ({ AllGames: () => null }));
vi.mock('../ClassroomStrip', () => ({ ClassroomStrip: () => null }));
vi.mock('@/components/streak/StreakSavedToast', () => ({ StreakSavedToast: () => null }));
vi.mock('@/components/streak/StreakMilestoneCheer', () => ({ StreakMilestoneCheer: () => null }));
vi.mock('@/components/landing/fresh/FreshAdSlot', () => ({ FreshAdSlot: () => null }));
vi.mock('@/components/education/HomeEducationCardConnected', () => ({ HomeEducationCardConnected: () => null }));
vi.mock('next/dynamic', () => ({ default: () => PartyDoorStub }));
function PartyDoorStub() { return <div data-testid="door" />; }

describe('the way in to v2', () => {
  beforeEach(() => { auth.isAdmin = false; });

  it('opens v2 in the page language and names every game', async () => {
    render(<PartyDoor lang="he" t={(k) => k} />);
    expect(await screen.findByText(Object.values(he.games).join(' · '))).toBeInTheDocument();
    expect(screen.getByTestId('hp-party-door')).toHaveAttribute('href', '/he/v2');
  });

  it('is on the home page for admins and for nobody else', () => {
    const { unmount } = render(<HomePreview />);
    expect(screen.queryByTestId('door')).toBeNull();
    unmount();
    auth.isAdmin = true;
    render(<HomePreview />);
    expect(screen.getByTestId('door')).toBeInTheDocument();
  });
});
