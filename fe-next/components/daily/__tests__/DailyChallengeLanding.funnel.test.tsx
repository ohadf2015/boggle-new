import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DailyChallengeLanding } from '../DailyChallengeLanding';
import { trackGrowthEvent } from '@/utils/growthTracking';

const search = vi.hoisted(() => ({ value: '' }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/en/daily',
  useSearchParams: () => new URLSearchParams(search.value),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, params?: Record<string, unknown>) => (params ? `${key}:${JSON.stringify(params)}` : key),
    language: 'en',
  }),
}));

const auth = vi.hoisted(() => ({ value: { user: null as { id: string } | null } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth.value }));

vi.mock('@/utils/dailyChallenge/storage', () => ({ hasPlayedWordWheelToday: vi.fn(() => false) }));
vi.mock('@/lib/connections/dailyClient', () => ({ hasPlayedConnectionsToday: vi.fn(() => false) }));
vi.mock('@/lib/wordTower/dailyBest', () => ({ dailyBestKey: () => 'k', isDailyTowerPlayed: vi.fn(() => false) }));

const huntStatus = vi.hoisted(() => ({ loading: false, hasPlayed: false, hasSolved: null as boolean | null, refresh: vi.fn() }));
vi.mock('@/hooks/useDailyChallengeStatus', () => ({ useDailyChallengeStatus: () => huntStatus }));

const played = vi.hoisted(() => ({
  value: {
    loading: false,
    hasPlayedBefore: false,
    today: { wordHunt: false, wordWheel: false, wordTower: false, connections: false },
    streak: { current: 0, longest: 0 },
    allCompletedDates: [] as string[],
    freezeCount: 0,
    fromServer: false,
    refresh: vi.fn(),
  },
}));
vi.mock('@/hooks/useDailyPlayedStatus', () => ({ useDailyPlayedStatus: () => played.value }));

vi.mock('@/hooks/useTiltEffect', () => ({
  useTiltEffect: () => ({ ref: { current: null }, style: {}, handlers: { onMouseEnter: vi.fn(), onMouseLeave: vi.fn(), onMouseMove: vi.fn() } }),
}));
vi.mock('@/hooks/useDevicePerformance', () => ({
  useDevicePerformance: () => ({ enableComplexAnimations: false, prefersReducedMotion: true }),
}));
vi.mock('../landing/LeaderboardTeaser', () => ({ LeaderboardTeaser: () => null }));
vi.mock('../WeeklyChestCard', () => ({ default: () => <div data-testid="weekly-chest-card" /> }));
vi.mock('../WeeklyChestModal', () => ({ default: () => null }));
vi.mock('../streak/PersistentStreakDisplay', () => ({ PersistentStreakDisplay: () => null }));
vi.mock('../ScoreGauntletBanner', () => ({
  ScoreGauntletBanner: ({ challengerName }: { challengerName: string | null }) =>
    challengerName ? <div data-testid="score-gauntlet-banner">{challengerName}</div> : null,
}));

vi.mock('@/utils/growthTracking', async (orig) => ({ ...(await orig<object>()), trackGrowthEvent: vi.fn() }));

const renderHub = () =>
  render(<DailyChallengeLanding onSelectWordHunt={vi.fn()} onSelectWordWheel={vi.fn()} currentLanguage="en" />);

describe('DailyChallengeLanding — hub funnel events', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(trackGrowthEvent).mockClear();
    played.value = { ...played.value, loading: false, today: { wordHunt: false, wordWheel: true, wordTower: false, connections: false } };
  });

  it('Given the played status resolves, When the hub shows, Then daily_hub_viewed fires once with progress', () => {
    const { rerender } = renderHub();
    rerender(<DailyChallengeLanding onSelectWordHunt={vi.fn()} onSelectWordWheel={vi.fn()} currentLanguage="en" />);
    const views = vi.mocked(trackGrowthEvent).mock.calls.filter(([name]) => name === 'daily_hub_viewed');
    expect(views).toHaveLength(1);
    expect(views[0][1]).toMatchObject({ completed: 1, day_cleared: false });
  });

  it('Given the played status is loading, When the hub shows, Then no view fires yet', () => {
    played.value = { ...played.value, loading: true };
    renderHub();
    expect(trackGrowthEvent).not.toHaveBeenCalledWith('daily_hub_viewed', expect.anything());
  });

  it('Given the hub, When a mode stop is tapped, Then daily_mode_selected names the mode', () => {
    renderHub();
    fireEvent.click(screen.getByTestId('quest-card-word-hunt'));
    expect(trackGrowthEvent).toHaveBeenCalledWith('daily_mode_selected', expect.objectContaining({ mode: 'word-hunt', played: false }));
  });
});
