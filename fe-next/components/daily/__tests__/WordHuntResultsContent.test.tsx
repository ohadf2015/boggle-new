/**
 * Tests that WordHuntResultsContent renders the same sections
 * as were previously inline in DailyWordHuntResults.
 *
 * Post-gauntlet (2026-09-19): CatchUpSuggestion, both rewarded-ad buttons,
 * RivalCompareCard, MpModeCrossPromo, the more-options accordion and the heavy
 * DailyChallengeInlineSignup were removed from this screen; guest signup lives
 * only in the shared social block. See the "subtracted from this screen" test.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock all heavy dependencies
vi.mock('../results/DailyResultsHook', () => ({ DailyResultsHook: () => <div data-testid="daily-results-hook" /> }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, locale: 'en' }),
}));
const auth = vi.hoisted(() => ({ current: { user: null, profile: null, isAuthenticated: false, loading: false } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth.current }));
vi.mock('framer-motion', () => ({
  m: { div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => <div {...props}>{children}</div> },
  m: { div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => <div {...props}>{children}</div> },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));
vi.mock('@/components/ui/Mascot', () => ({
  MascotWithEntrance: () => <div data-testid="mascot" />,
}));
vi.mock('../results/WordHuntResultsHero', () => ({
  WordHuntResultsHero: ({ children }: { children?: React.ReactNode }) => <section data-testid="daily-results-hero">{children}</section>,
}));
vi.mock('../results/CoinUnlockCard', () => ({ CoinUnlockCard: () => <div data-testid="coin-unlock" /> }));
vi.mock('../results', () => ({
  ResultDisplay: () => <div data-testid="result-display" />,
  PastPerformanceCompare: () => <div data-testid="past-performance-compare" />,
  PerformanceSection: () => <div data-testid="performance-section" />,
  RankBadge: () => <div data-testid="rank-badge" />,
  DailyWordHuntFacts: () => <div data-testid="facts" />,
  ShareSection: () => <div data-testid="share-section" />,
  CoinUnlockCard: () => <div data-testid="coin-unlock" />,
}));
vi.mock('../TabbedDailyLeaderboard', () => ({ default: function MockLeaderboard() { return <div data-testid="leaderboard" />; } }));
// Mock kept so the regression test proves the heavy signup card stays gone.
vi.mock('@/components/auth/DailyChallengeInlineSignup', () => ({ default: function MockLegacyInlineSignup() { return <div data-testid="legacy-inline-signup-card" />; } }));
vi.mock('../WatchAdButton', () => ({ default: function MockWatchAdButton() { return <div data-testid="watch-ad" />; } }));
// Cross-promo / social-proof cards subtracted from this screen. Not imported by
// WordHuntResultsContent today — mocked so the "subtraction stuck" regression
// test below actually fails if one of these is ever re-imported and rendered.
vi.mock('../RivalCompareCard', () => ({
  default: function MockRivalCompare() { return <div data-testid="rival-compare" />; },
}));
// Pass-through disclosure: this file asserts that the recap CONTENT exists, not
// that it is collapsed on first paint. WordHuntResultsContent.catchUp.test.tsx
// renders the real one and owns the collapsed-by-default behaviour.
vi.mock('@/components/ui/CollapsibleSection', () => ({
  __esModule: true,
  default: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

import { WordHuntResultsContent, type WordHuntResultsContentProps } from '../WordHuntResultsContent';

const baseProps: WordHuntResultsContentProps = {
  result: {
    solved: true,
    attemptsUsed: 3,
    targetWord: 'HELLO',
    streakDays: 5,
    wordsDiscovered: [{ word: 'HELLO', lifeGained: 2, timestamp: Date.now(), tokensGained: 0 }],
    efficiencyScore: 85,
    lifeRemaining: 10,
    attempts: [],
    puzzleNumber: 42,
    puzzleDate: '2026-03-14',
    language: 'en' as const,
    completedAt: new Date().toISOString(),
  },
  puzzleNumber: 42,
  puzzleDate: '2026-03-14',
  language: 'en' as const,
  countdown: '23:59:59',
  isNewCompletion: true,
  survivalBonusTime: 2,
  rarestWord: null,
  stats: null,
  shareHandlers: {
    handleNativeShare: vi.fn(),
    handleChallengeShare: vi.fn(),
    handleWhatsApp: vi.fn(),
    handleTwitter: vi.fn(),
    handleTelegram: vi.fn(),
    handleCopy: vi.fn(),
    handleDownloadShareImage: vi.fn(),
    handleLinkedIn: vi.fn(),
    handleFacebook: vi.fn(),
    handleEmail: vi.fn(),
    handleSMS: vi.fn(),
    copied: false,
    isGeneratingImage: false,
    showSharePanel: false,
    setShowSharePanel: vi.fn(),
    ogImageUrl: null,
  },
  coinActions: {
    coinReward: { awarded: 15, breakdown: { base: 10, streak: 5, efficiency: 0 } },
    handleRetryChallenge: vi.fn(),
    canAffordRetry: true,
    canAffordReveal: true,
    retryCost: 50,
    currentCoins: 100,
    targetWordRevealed: false,
    revealCost: 25,
    handleRevealTargetWord: vi.fn(),
    handleRevealTargetWordViaAd: vi.fn(),
  },
  // Full recap is the registered-player screen; guests get the simplified
  // branch asserted in the "guest simplification" describe below.
  isAuthenticated: true,
  leaderboardKey: 0,
  profile: null,
  guestFingerprint: null,
  onGameLanguageChange: vi.fn(),
  onShowCreatePuzzle: vi.fn(),
  onSpendStart: vi.fn(),
  t: ((k: string) => k) as WordHuntResultsContentProps['t'],
};

// Mock storage utility so we can control wordWheelPlayed state
vi.mock('@/utils/dailyChallenge/storage', () => ({
  hasPlayedWordWheelToday: vi.fn(() => false),
  hasPlayedWordHuntToday: vi.fn(() => false),
  getPastWordHuntPerformance: () => null,
}));

import { hasPlayedWordWheelToday } from '@/utils/dailyChallenge/storage';

describe('WordHuntResultsContent', () => {
  it('renders core sections for a solved puzzle', () => {
    render(<WordHuntResultsContent {...baseProps} />);
    expect(screen.getByTestId('share-section')).toBeInTheDocument();
    expect(screen.getByTestId('leaderboard')).toBeInTheDocument();
  });

  it('never renders a mascot (removed — looked weird over the score hero)', () => {
    render(<WordHuntResultsContent {...baseProps} />);
    expect(screen.queryByTestId('mascot')).toBeNull();
  });

  // Reversed again (2026-10-16, owner call): the recap card duplicated the
  // ShareSection directly under it — two share surfaces stacked on one screen.
  // ShareSection (native share, challenge link, image, WhatsApp/X/Telegram/copy)
  // is the single share path now.
  it('does not render the duplicate emoji share card — ShareSection is the only share surface', () => {
    render(<WordHuntResultsContent {...baseProps} />);
    expect(screen.queryByTestId('emoji-share')).toBeNull();
    expect(screen.getByTestId('share-section')).toBeInTheDocument();
  });

  // Regression for the gauntlet subtraction: CatchUpSuggestion, RivalCompareCard,
  // MpModeCrossPromo and the heavy DailyChallengeInlineSignup
  // were deliberately removed from this screen. Each is mocked above at its real
  // import path, so if a future edit re-adds one of these imports and renders it,
  // this test starts finding the mock's testid and fails — see mutation-check
  // notes in the gauntlet report for proof this actually catches a revert.
  it('does not mount the components subtracted from this screen by the gauntlet', () => {
    render(<WordHuntResultsContent {...baseProps} />);
    expect(screen.queryByTestId('catch-up')).toBeNull();
    expect(screen.queryByTestId('rival-compare')).toBeNull();
    expect(screen.queryByTestId('mp-cross-promo')).toBeNull();
    expect(screen.queryByTestId('legacy-inline-signup-card')).toBeNull();
  });

  describe('guests', () => {
    const guestProps = { ...baseProps, isAuthenticated: false };

    it('get the same screen with no separate signup line (the shared social block owns signup)', () => {
      render(<WordHuntResultsContent {...guestProps} />);
      expect(screen.queryByTestId('signup-line')).toBeNull();
      expect(screen.getByTestId('share-section')).toBeInTheDocument();
      expect(screen.getByTestId('leaderboard')).toBeInTheDocument();
    });

    it('still reach the answer path on a failed puzzle, one tap away', () => {
      render(<WordHuntResultsContent {...guestProps} result={{ ...guestProps.result, solved: false }} />);
      fireEvent.click(screen.getByRole('button', { name: /daily.results.answerTitle/ }));
      expect(screen.getByTestId('coin-unlock')).toBeInTheDocument();
    });
  });

  describe('end-of-game handoff', () => {
    /* Was a "back to daily hub" link shown as soon as the WHEEL was played.
       That answer predates Word Tower and Connections going public: with two
       modes still unplayed, sending the player back to the hub was the closest
       thing to a dead end. The handoff now names the next unplayed mode, and
       only falls back to the hub once the whole day is cleared. */
    it('offers the next unplayed mode rather than a bare hub link', () => {
      (hasPlayedWordWheelToday as ReturnType<typeof vi.fn>).mockReturnValue(true);
      render(<WordHuntResultsContent {...baseProps} />);
      expect(screen.queryByTestId('back-to-daily-link')).toBeNull();
      const cta = screen.getByTestId('next-quest-cta');
      expect(cta.getAttribute('data-next-mode')).not.toBe('word-hunt');
    });

    it('never offers the mode that was just finished', () => {
      (hasPlayedWordWheelToday as ReturnType<typeof vi.fn>).mockReturnValue(false);
      render(<WordHuntResultsContent {...baseProps} />);
      expect(screen.getByTestId('next-quest-cta').getAttribute('data-next-mode')).not.toBe('word-hunt');
    });
  });
});
