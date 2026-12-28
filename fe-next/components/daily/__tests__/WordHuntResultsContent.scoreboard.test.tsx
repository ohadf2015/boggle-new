import React from 'react';
import { render, screen, within, fireEvent } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
const auth = vi.hoisted(() => ({ current: { user: null, profile: null, isAuthenticated: true, loading: false } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth.current }));
vi.mock('framer-motion', () => ({
  m: { div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => <div {...props}>{children}</div> },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));
const heroProps = vi.hoisted(() => ({ last: null as null | Record<string, unknown> }));
vi.mock('../results/WordHuntResultsHero', () => ({
  WordHuntResultsHero: ({ children, ...p }: { children?: React.ReactNode }) => {
    heroProps.last = p;
    return <section data-testid="daily-results-hero">{children}</section>;
  },
}));
vi.mock('../results/NextQuestCta', () => ({ NextQuestCta: () => <button type="button" data-testid="next-quest-cta">next</button> }));
vi.mock('../results/DailyGuestAsk', () => ({
  useDailyGuestAskDue: () => !auth.current.isAuthenticated,
  DailyGuestAsk: ({ counted, onIntent }: { counted: boolean; onIntent: () => void }) => <button type="button" data-testid="guest-ask" data-counted={counted} onClick={onIntent}>sign up</button>,
}));
vi.mock('../results/DailyResultsHook', () => ({ DailyResultsHook: () => <button type="button" data-testid="daily-results-hook">sign in</button> }));
vi.mock('../TabbedDailyLeaderboard', () => ({ default: () => <div data-testid="leaderboard" /> }));
vi.mock('../holiday/HolidayDailyResults', () => ({ default: () => null }));
vi.mock('../DailyInsightStack', () => ({ default: () => <div data-testid="insight-stack" /> }));
vi.mock('@/components/results/WordHuntTipBadge', () => ({ default: () => null }));
vi.mock('../results', async (orig) => ({
  ...(await orig<typeof import('../results')>()),
  ResultDisplay: () => <div data-testid="result-display" />,
  PerformanceSection: () => <div data-testid="performance-section" />,
  StatsSection: () => <div data-testid="stats-section" />,
  AttemptHistory: () => <div data-testid="attempt-history" />,
  DailyWordHuntFacts: () => null,
}));
const pending = vi.hoisted(() => vi.fn());
vi.mock('@/utils/dailyChallenge', async (orig) => ({ ...(await orig<object>()), getPastWordHuntPerformance: () => null, setPendingDailyResult: pending }));
const today = vi.hoisted(() => ({ value: '2026-03-14' }));
vi.mock('@/utils/dailyChallenge/dateUtils', async (orig) => ({ ...(await orig<object>()), getDailyChallengeDate: () => today.value }));
vi.mock('@/utils/platform', async (orig) => ({ ...(await orig<object>()), isNative: () => false }));

import { WordHuntResultsContent, type WordHuntResultsContentProps } from '../WordHuntResultsContent';

const share = {
  handleNativeShare: vi.fn(), handleChallengeShare: vi.fn(), handleWhatsApp: vi.fn(), handleTwitter: vi.fn(), handleTelegram: vi.fn(),
  handleCopy: vi.fn(), handleDownloadShareImage: vi.fn(), handleLinkedIn: vi.fn(), handleFacebook: vi.fn(), handleEmail: vi.fn(),
  handleSMS: vi.fn(), copied: false, isGeneratingImage: false, showSharePanel: false, setShowSharePanel: vi.fn(), ogImageUrl: null,
};

function props(over: Partial<WordHuntResultsContentProps> = {}, solved = true): WordHuntResultsContentProps {
  return {
    result: {
      solved, attemptsUsed: 3, targetWord: 'HELLO', streakDays: 5, attempts: [], puzzleNumber: 42, puzzleDate: '2026-03-14',
      language: 'en', completedAt: '2026-03-14T10:00:00Z', efficiencyScore: 85,
      wordsDiscovered: [{ word: 'HELLO', lifeGained: 2, timestamp: 1, tokensGained: 0 }], lifeRemaining: 10,
    },
    puzzleNumber: 42, puzzleDate: '2026-03-14', language: 'en', countdown: '23:59:59', isNewCompletion: false,
    survivalBonusTime: 0, rarestWord: null,
    stats: { totalPlayers: 50, yourStats: { rank: 5 } } as unknown as WordHuntResultsContentProps['stats'],
    shareHandlers: share,
    coinActions: {
      coinReward: null, handleRetryChallenge: vi.fn(), canAffordRetry: true, canAffordReveal: true, retryCost: 50, currentCoins: 100,
      targetWordRevealed: false, revealCost: 25, handleRevealTargetWord: vi.fn(), handleRevealTargetWordViaAd: vi.fn(),
    },
    retryable: true,
    isAuthenticated: true, leaderboardKey: 0, profile: null, guestFingerprint: null,
    onShowCreatePuzzle: vi.fn(), onSpendStart: vi.fn(),
    t: ((k: string) => k) as WordHuntResultsContentProps['t'],
    ...over,
  };
}

const groups = () => [...document.querySelectorAll('[data-scoreboard-group]')].map((g) => g.getAttribute('data-scoreboard-group'));

describe('WordHuntResultsContent scoreboard', () => {
  it('Given a solved puzzle, Then it is hero, one next step, hook, board — the rest folded', () => {
    render(<WordHuntResultsContent {...props()} />);
    expect(groups()).toEqual(['hero', 'rivals', 'primary', 'hook', 'board']);
    expect(document.querySelectorAll('[data-results-primary]')).toHaveLength(1);
    expect(screen.queryByTestId('result-display')).not.toBeInTheDocument();
    expect(screen.queryByTestId('stats-section')).not.toBeInTheDocument();
  });

  it('Given an archive catch-up play, Then no rivals card waits on today\'s board', () => {
    today.value = '2026-03-20';
    render(<WordHuntResultsContent {...props()} />);
    expect(groups()).toEqual(['hero', 'primary', 'hook', 'board']);
    today.value = '2026-03-14';
  });

  it('Given a guest, Then the one signup ask sits right under the next step', () => {
    auth.current = { ...auth.current, isAuthenticated: false };
    render(<WordHuntResultsContent {...props({ isAuthenticated: false })} />);
    expect(groups()).toEqual(['hero', 'primary', 'guest-ask', 'rivals', 'hook', 'board']);
    expect(screen.queryByText('daily.results.signup.shortPrompt')).not.toBeInTheDocument();
    auth.current = { ...auth.current, isAuthenticated: true };
  });

  it('Given a guest, When they tap signup under the next step, Then the result is kept for the signup to carry over', () => {
    auth.current = { ...auth.current, isAuthenticated: false };
    pending.mockClear();
    render(<WordHuntResultsContent {...props({ isAuthenticated: false })} />);
    expect(pending).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId('guest-ask'));
    expect(pending).toHaveBeenCalledWith(expect.objectContaining({ puzzleNumber: 42, puzzleDate: '2026-03-14', language: 'en' }));
    auth.current = { ...auth.current, isAuthenticated: true };
  });

  it('Given a signed-in player, Then no signup ask shows and no pending result is stored', () => {
    pending.mockClear();
    render(<WordHuntResultsContent {...props()} />);
    expect(screen.queryByTestId('guest-ask')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('daily-results-hook'));
    expect(pending).not.toHaveBeenCalled();
  });

  it('Given a record saved before survival fields existed, Then the scoreboard and every fold still render', () => {
    const old = { solved: true, attemptsUsed: 2, targetWord: 'HELLO', streakDays: 1, puzzleNumber: 42, puzzleDate: '2026-03-14', language: 'en' } as unknown as WordHuntResultsContentProps['result'];
    render(<WordHuntResultsContent {...props({ result: old, stats: null as unknown as WordHuntResultsContentProps['stats'] })} />);
    expect(groups()).toEqual(['hero', 'rivals', 'primary', 'hook', 'board']);
    expect(heroProps.last?.rank).toEqual({ position: null, total: undefined });
    for (const b of within(screen.getByTestId('scoreboard-folds')).getAllByRole('button')) fireEvent.click(b);
    expect(screen.getByTestId('result-display')).toBeInTheDocument();
  });

  it('Given today\'s stats, Then the hero gets the place among today\'s players', () => {
    render(<WordHuntResultsContent {...props()} />);
    expect(heroProps.last?.rank).toEqual({ position: 5, total: 50 });
  });

  it('Given the answer fold, When opened, Then the answer card mounts', () => {
    render(<WordHuntResultsContent {...props()} />);
    fireEvent.click(within(screen.getByTestId('scoreboard-folds')).getByRole('button', { name: /daily.results.answerTitle/ }));
    expect(screen.getByTestId('result-display')).toBeInTheDocument();
  });

  it('Given a failed puzzle, Then retry is not in the hero but one tap away in its own fold', () => {
    render(<WordHuntResultsContent {...props({}, false)} />);
    const hero = screen.getByTestId('daily-results-hero');
    expect(within(hero).queryByText('wordHunt.results.retry')).not.toBeInTheDocument();
    fireEvent.click(within(screen.getByTestId('scoreboard-folds')).getByRole('button', { name: /wordHunt.results.retry/ }));
    expect(screen.getAllByText(/wordHunt.results.retry/).length).toBeGreaterThan(0);
  });
});
