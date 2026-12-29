/** The hub with Blast 3D in Word Hunt's place: what counts as played, and what the other languages see. */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DailyChallengeLanding } from '../DailyChallengeLanding';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { markDaily } from '@/components/v2/dailyMark';
import { getDailyChallengeDate } from '@/utils/dailyChallenge/dateUtils';
import type { Language } from '@/types';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/en/daily',
  useSearchParams: () => new URLSearchParams(''),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'u1' }, canSeeInWorkModes: false }),
}));

const local = { wheel: false, connections: false, tower: false };
vi.mock('@/utils/dailyChallenge/storage', () => ({
  hasPlayedWordHuntToday: vi.fn(() => false),
  hasPlayedWordWheelToday: vi.fn(() => local.wheel),
}));
vi.mock('@/lib/connections/dailyClient', () => ({
  hasPlayedConnectionsToday: vi.fn(() => local.connections),
}));
vi.mock('@/lib/wordTower/dailyBest', () => ({
  dailyBestKey: () => 'k',
  isDailyTowerPlayed: vi.fn(() => local.tower),
}));

const huntStatus = { loading: false, hasPlayed: false, hasSolved: null as boolean | null, refresh: vi.fn() };
vi.mock('@/hooks/useDailyChallengeStatus', () => ({
  useDailyChallengeStatus: () => huntStatus,
}));

const played = {
  loading: false,
  today: { wordHunt: false, wordWheel: false, wordTower: false, connections: false },
  streak: { current: 6, longest: 6 },
  allCompletedDates: [],
  freezeCount: 0,
  fromServer: true,
  refresh: vi.fn(),
};
vi.mock('@/hooks/useDailyPlayedStatus', () => ({
  useDailyPlayedStatus: () => played,
}));

vi.mock('@/hooks/useStreakView', () => ({
  useStreakView: () => ({
    loading: false, isGuest: false, current: 6, playedToday: false, atRisk: false, freezes: 0,
    week: [], milestone: null, freezeSaved: null, refresh: vi.fn(),
  }),
}));
vi.mock('@/hooks/useTiltEffect', () => ({
  useTiltEffect: () => ({
    ref: { current: null },
    style: {},
    handlers: { onMouseEnter: vi.fn(), onMouseLeave: vi.fn(), onMouseMove: vi.fn() },
  }),
}));
vi.mock('@/hooks/useDevicePerformance', () => ({
  useDevicePerformance: () => ({ enableComplexAnimations: false, prefersReducedMotion: true }),
}));

// Heavy, network-bound siblings that are not under test here.
vi.mock('../landing/LeaderboardTeaser', () => ({ LeaderboardTeaser: () => null }));
vi.mock('../WeeklyChestCard', () => ({ default: () => null }));
vi.mock('../WeeklyChestModal', () => ({ default: () => null }));
vi.mock('../streak/PersistentStreakDisplay', () => ({ PersistentStreakDisplay: () => null }));

const onHunt = vi.fn();
const renderHub = (lang: Language = 'en', party3d = true) =>
  render(
    <LanguageProvider initialLanguage={lang}>
      <DailyChallengeLanding onSelectWordHunt={onHunt} onSelectWordWheel={vi.fn()} currentLanguage={lang} party3d={party3d} />
    </LanguageProvider>,
  );
const place = () => document.querySelector('[data-stop="word-hunt"]') as HTMLElement;
const inMore = () => screen.queryByTestId('daily-beta3d')?.querySelector('a[href$="/daily/word-hunt"]') ?? null;

describe('the daily hub with Blast 3D', () => {
  beforeEach(() => {
    localStorage.clear();
    push.mockClear();
    onHunt.mockClear();
    Object.assign(local, { wheel: true, connections: false, tower: false });
    Object.assign(huntStatus, { loading: false, hasPlayed: false, hasSolved: null });
    played.today = { wordHunt: false, wordWheel: true, wordTower: false, connections: false };
  });

  it('is the next game after Word Wheel, tagged as new, and opens by its own link', () => {
    renderHub();
    expect(place().textContent).toContain('Blast 3D');
    expect(place().textContent).toMatch(/new/i);
    fireEvent.click(place().querySelector('button')!);
    expect(push).toHaveBeenCalledWith('/en/daily/blast-3d');
    expect(onHunt).not.toHaveBeenCalled();
  });

  it('keeps Word Hunt one tap away under "more games"', () => {
    renderHub();
    expect(inMore()?.getAttribute('href')).toBe('/en/daily/word-hunt');
  });

  it('is done on this phone right after the run, before the server says so', () => {
    markDaily(getDailyChallengeDate(), 'run');
    renderHub();
    expect(place().dataset.state).toBe('done');
    expect(place().textContent).not.toMatch(/new/i);
  });

  it('counts a Word Hunt that was solved today', () => {
    Object.assign(huntStatus, { hasPlayed: true, hasSolved: true });
    renderHub();
    expect(place().dataset.state).toBe('done');
  });

  it('is still open after a failed Word Hunt, so the streak can be kept', () => {
    Object.assign(huntStatus, { hasPlayed: true, hasSolved: false });
    played.today.wordHunt = true;
    renderHub();
    expect(place().dataset.state).toBe('next');
  });

  it.each([['ja', true], ['en', false]] as const)('is Word Hunt in %s with the 3D games open: %s', (lang, party3d) => {
    renderHub(lang, party3d);
    expect(place().textContent).not.toContain('3D');
    expect(inMore()).toBeNull();
  });
});
