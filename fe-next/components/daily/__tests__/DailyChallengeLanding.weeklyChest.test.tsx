/**
 * DailyChallengeLanding weekly-chest wiring
 * Asserts chest slot renders for authed users and is absent for guests.
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock auth — must declare before importing landing
const mockUseAuth = vi.fn();
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, isRTL: false, language: 'en', dir: 'ltr' }),
  LanguageProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/utils/dailyChallenge/storage', () => ({
  hasPlayedToday: vi.fn(() => false),
  getWordHuntStatusToday: vi.fn(() => null),
  hasPlayedWordWheelToday: vi.fn(() => false),
}));

vi.mock('@/utils/guestManager', async (orig) => ({ ...(await orig<object>()),
  getGuestFingerprint: vi.fn(() => 'fp'),
}));

vi.mock('@/hooks/useDailyChallengeStatus', () => ({
  useDailyChallengeStatus: () => ({
    loading: false,
    hasPlayed: false,
    hasSolved: false,
    currentStreak: 0,
    refresh: vi.fn(),
  }),
}));

// Stub heavy/animated children
const playedStatus = vi.hoisted(() => ({ hasPlayedBefore: true }));
vi.mock('@/hooks/useDailyPlayedStatus', () => ({
  useDailyPlayedStatus: () => ({
    loading: false,
    hasPlayedBefore: playedStatus.hasPlayedBefore,
    today: { wordHunt: false, wordWheel: false, wordTower: false, connections: false },
    streak: { current: 2, longest: 2 },
    allCompletedDates: ['2026-10-29'],
    freezeCount: 0,
    fromServer: true,
    refresh: vi.fn(),
  }),
}));
vi.mock('@/components/daily/WeeklyChestCard', () => ({
  __esModule: true,
  default: () => <div data-testid="weekly-chest-card-stub" />,
}));
vi.mock('@/components/daily/WeeklyChestModal', () => ({
  __esModule: true,
  default: () => <div data-testid="weekly-chest-modal-stub" />,
}));
vi.mock('@/components/daily/DailyInsightStack', () => ({
  __esModule: true,
  default: () => <div data-testid="insight-stack-stub" />,
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/en/daily',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('framer-motion', () => ({
  __esModule: true,
  m: new Proxy({}, {
    get: (_t: unknown, prop: string) => {
      return ({ children, ...rest }: React.PropsWithChildren<Record<string, unknown>>) =>
        React.createElement(prop, rest, children);
    },
  }),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useReducedMotion: () => false,
}));

import { DailyChallengeLanding } from '../DailyChallengeLanding';
import { hasPlayedWordWheelToday } from '@/utils/dailyChallenge/storage';

const props = {
  onSelectWordHunt: vi.fn(),
  onSelectWordWheel: vi.fn(),
  currentLanguage: 'en' as const,
};

describe('DailyChallengeLanding weekly chest wiring', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    playedStatus.hasPlayedBefore = true;
  });

  it('renders chest slot when user is authed', async () => {
    mockUseAuth.mockReturnValue({ user: { id: 'u1' } });
    render(<DailyChallengeLanding {...props} />);
    expect(screen.getByTestId('weekly-chest-slot')).toBeTruthy();
    expect(await screen.findByTestId('weekly-chest-card-stub')).toBeTruthy();
  });

  it('given a signed-in player who has never finished a daily, then no chest yet', () => {
    playedStatus.hasPlayedBefore = false;
    mockUseAuth.mockReturnValue({ user: { id: 'u1' } });
    render(<DailyChallengeLanding {...props} />);
    expect(screen.queryByTestId('weekly-chest-slot')).toBeNull();
  });

  it('does not render chest slot for guest', () => {
    mockUseAuth.mockReturnValue({ user: null });
    render(<DailyChallengeLanding {...props} />);
    expect(screen.queryByTestId('weekly-chest-slot')).toBeNull();
  });

  it('leaves post-game insights to the results screens, not the hub', () => {
    mockUseAuth.mockReturnValue({ user: { id: 'u1' } });
    vi.mocked(hasPlayedWordWheelToday).mockReturnValue(true);
    render(<DailyChallengeLanding {...props} />);
    expect(screen.queryByTestId('insight-stack-stub')).toBeNull();
  });
});
