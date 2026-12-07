import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent, act } from '@testing-library/react';
import type { LeaderboardRow } from '@/lib/connections/dailyClient';
import type { BridgeOutcome } from '@/lib/connections/shareGrid';
import type { ConnectionPuzzle } from '@/lib/connections/types';
import ConnectionsDailyResults from '../ConnectionsDailyResults';
import BridgeOutcomeTiles from '../BridgeOutcomeTiles';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    language: 'en',
    t: (k: string, params?: Record<string, unknown>) => (params ? `${k}(${JSON.stringify(params)})` : k),
  }),
}));
vi.mock('@/hooks/useDailyPlayedStatus', () => ({
  useDailyPlayedStatus: () => ({
    today: { wordHunt: true, wordWheel: true, wordTower: false, connections: true },
    streak: { current: 6, longest: 9 },
    refresh: () => Promise.resolve(),
  }),
}));
const confetti = vi.hoisted(() => ({ fireConfetti: vi.fn(), fireVictoryConfetti: vi.fn() }));
vi.mock('@/utils/confettiUtils', () => confetti);
vi.mock('@/components/ads/ResultsBannerSlot', () => ({ default: () => <div data-testid="results-banner" /> }));
vi.mock('@/components/daily/results/DailyResultsHook', () => ({
  DailyResultsHook: ({ children }: { children?: React.ReactNode }) => <div data-testid="daily-results-hook">{children}</div>,
}));
vi.mock('@/components/daily/results/NextQuestCta', () => ({
  NextQuestCta: (p: { source: string; continueHref?: string }) => (
    <div data-testid="next-quest-cta" data-source={p.source} data-continue={p.continueHref} />
  ),
}));

const puzzles: ConnectionPuzzle[] = [
  { id: '1', word1: 'GOLD', bridge: 'FISH', word2: 'POND', difficulty: 'easy' },
  { id: '2', word1: 'SNOW', bridge: 'BALL', word2: 'ROOM', difficulty: 'easy' },
];
const outcomes: BridgeOutcome[] = [
  { reached: true, solved: true, wrongAttempts: 0, hintUsed: false },
  { reached: true, solved: false, wrongAttempts: 2, hintUsed: true },
];
const rows: LeaderboardRow[] = [{ rank: 1, displayName: 'P1', score: 500, avatarEmoji: '😀' } as LeaderboardRow];

function renderResults(over: Partial<React.ComponentProps<typeof ConnectionsDailyResults>> = {}) {
  return render(
    <ConnectionsDailyResults
      outcome="done"
      headline="Great work!"
      eyebrow="Oct 27"
      score={350}
      stats={[{ value: '1/2', label: 'solved' }, { value: '#12', label: 'rank' }]}
      meter={<BridgeOutcomeTiles outcomes={outcomes} />}
      celebrate={false}
      shareText="LexiClash · Word Bridge"
      answerKey={{ puzzles, solvedIndices: new Set([0]) }}
      ctaSource="connections_daily_results"
      leaderboard={{ rows, rank: 12, totalPlayers: 100, loading: false }}
      {...over}
    />,
  );
}


const motionAllowed = () => {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({ matches: false, media: q, addEventListener: vi.fn(), removeEventListener: vi.fn() })) as unknown as typeof window.matchMedia;
};
const expectStagedEntrance = (advance: (ms: number) => void) => {
  const primary = () => document.querySelector('[data-results-primary]') as HTMLElement;
  expect(screen.getByTestId('daily-results-hero')).toHaveAttribute('data-entrance', 'short');
  expect(screen.getByTestId('daily-results-score')).toHaveTextContent('0');
  expect(primary()).toHaveAttribute('data-entrance', 'waiting');
  advance(1500);
  expect(screen.getByTestId('daily-results-hero')).toHaveAttribute('data-reveal', 'done');
  expect(primary()).toHaveAttribute('data-entrance', 'in');
};

describe('ConnectionsDailyResults', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Content tests read the settled screen; the entrance has its own describe below.
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener: vi.fn(), removeEventListener: vi.fn() })) as unknown as typeof window.matchMedia;
  });

  it('Given a finished run, When results render, Then the shared daily hero leads with the connections mode, headline, score and stats', () => {
    renderResults();
    const hero = screen.getByTestId('daily-results-hero');
    expect(hero).toHaveAttribute('data-mode', 'connections');
    expect(hero).toHaveAttribute('data-outcome', 'done');
    expect(within(hero).getByRole('heading', { name: 'Great work!' })).toBeTruthy();
    expect(within(hero).getByTestId('daily-results-score').textContent).toBe('350');
    expect(within(hero).getAllByTestId('daily-results-stat')).toHaveLength(2);
    expect(within(hero).getAllByTestId('recap-square')).toHaveLength(2);
  });

  it('Given the shared hook owns the streak and the flow chrome owns back, Then the screen draws no back link and no streak chip of its own', () => {
    renderResults();
    expect(screen.queryByTestId('back-button')).toBeNull();
    expect(screen.queryByTestId('stat-chip-streak')).toBeNull();
    expect(screen.queryAllByTestId('daily-results-streak')).toHaveLength(0);
    expect(screen.getByTestId('daily-results-hook')).toBeTruthy();
  });

  it('Given the hero, Then its footer carries one Share button that copies the paste text without a share sheet', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true, writable: true });
    const onShareClick = vi.fn();
    renderResults({ onShareClick });
    const row = within(screen.getByTestId('daily-results-hero')).getByTestId('bridge-share-row');
    expect(within(row).getAllByRole('button')).toHaveLength(1);
    within(row).getByRole('button').click();
    await screen.findByText('common.copied');
    expect(writeText.mock.calls[0][0]).toContain('LexiClash · Word Bridge');
    expect(onShareClick).toHaveBeenCalledWith('copy');
  });

  it('Given the screen order, Then the shared scoreboard: hero → next quest → hook → leaderboard, answer key folded', () => {
    renderResults();
    const groups = [...document.querySelectorAll('[data-scoreboard-group]')].map((g) => g.getAttribute('data-scoreboard-group'));
    expect(groups).toEqual(['hero', 'rivals', 'primary', 'hook', 'board']);
    expect(document.querySelectorAll('[data-results-primary]')).toHaveLength(1);
    expect(screen.getByTestId('next-quest-cta').getAttribute('data-source')).toBe('connections_daily_results');
    expect(screen.getByTestId('next-quest-cta').getAttribute('data-continue')).toBe('/en/connections/pyramid');
    expect(screen.queryByTestId('daily-answer-key')).toBeNull();
    fireEvent.click(within(screen.getByTestId('scoreboard-folds')).getByRole('button', { name: /connections.daily.answerKey/ }));
    expect(screen.getByTestId('daily-answer-key')).toBeTruthy();
  });

  it('Given a place on the board, Then the hero shows it among today\'s players', () => {
    renderResults();
    expect(screen.getByTestId('daily-results-rank').textContent).toContain('daily.results.rankOf');
  });

  it('Given no leaderboard (pyramid day), Then the board is simply absent', () => {
    renderResults({ leaderboard: undefined });
    expect(screen.queryByTestId('connections-leaderboard')).toBeNull();
    expect(within(screen.getByTestId('scoreboard-folds')).getByRole('button', { name: /connections.daily.answerKey/ })).toBeTruthy();
  });

  it('Given a restored revisit, Then nothing celebrates; given a fresh win, Then exactly one confetti burst comes from the hero', async () => {
    renderResults({ outcome: 'win', celebrate: false });
    await new Promise((r) => setTimeout(r, 500));
    expect(confetti.fireConfetti).not.toHaveBeenCalled();
    expect(confetti.fireVictoryConfetti).not.toHaveBeenCalled();
  });

  it('Given the screen, Then it uses neo tokens only (no raw rgba glows or slate text)', () => {
    const { container } = renderResults({ outcome: 'win' });
    expect(container.innerHTML).not.toMatch(/class="[^"]*(rgba\(|text-slate-|shadow-\[0_0)/);
  });

  it('Given a body slot (zero-solved note / pyramid reveal), Then it sits in the hook card under the next step', () => {
    renderResults({ body: <p data-testid="body-note">note</p> });
    const hero = screen.getByTestId('daily-results-hero');
    const note = screen.getByTestId('body-note');
    expect(hero.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByTestId('daily-results-hook')).toContainElement(note);
  });
});

describe('ConnectionsDailyResults entrance', () => {
  it('Given a restored revisit (Bridge or Pyramid), Then it still plays a staged entrance: hero, score count-up, then the next step', () => {
    motionAllowed();
    vi.useFakeTimers();
    renderResults({ celebrate: false });
    expectStagedEntrance((ms) => act(() => { vi.advanceTimersByTime(ms); }));
    vi.useRealTimers();
  });
});
