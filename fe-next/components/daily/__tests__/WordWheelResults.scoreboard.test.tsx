import React from 'react';
import { render, screen, within, fireEvent, act } from '@testing-library/react';
import WordWheelResults from '../WordWheelResults';

vi.mock('framer-motion', () => ({
  m: new Proxy({}, { get: () => ({ children, ...props }: React.ComponentProps<'div'>) => <div {...props}>{children}</div> }),
  animate: () => ({ stop: () => {} }),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock('../TabbedDailyLeaderboard', () => ({
  __esModule: true,
  default: function LeaderboardStub({ onCurrentUserRankChange, onParticipantCountChange }: { onCurrentUserRankChange?: (r: number) => void; onParticipantCountChange?: (n: number) => void }) {
    React.useEffect(() => { onCurrentUserRankChange?.(3); onParticipantCountChange?.(80); }, [onCurrentUserRankChange, onParticipantCountChange]);
    return <div data-testid="leaderboard-stub" />;
  },
}));
vi.mock('@/contexts/SoundEffectsContext', () => ({ useSoundEffects: () => ({ playSound: vi.fn() }) }));
vi.mock('@/components/CrazyGamesSDK', () => ({ useCrazyGames: () => ({ submitLeaderboardScore: vi.fn() }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string, fb?: string | Record<string, unknown>, p?: Record<string, unknown>) => {
      const s = typeof fb === 'string' ? fb : k;
      const params = (typeof fb === 'object' ? fb : p) ?? {};
      return s.replace(/\{(\w+)\}/g, (_, n) => String(params[n] ?? ''));
    },
    language: 'en',
  }),
}));
vi.mock('@/hooks/usePracticeFlag', () => ({ usePracticeFlag: () => false }));
vi.mock('@/hooks/useIsGuest', () => ({ useIsGuest: () => false }));
vi.mock('../DailyInsightStack', () => ({ __esModule: true, default: () => <div data-testid="insight-stack" /> }));

const renderWheel = () =>
  render(
    <WordWheelResults
      result={{ score: 40, wordsFound: ['ABC', 'DEFGH'], timeSeconds: 120 }}
      puzzleNumber={42}
      puzzleDate="2026-05-18"
      language="en"
      hasPlayedWordHunt
      isAuthenticated
    />,
  );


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

describe('WordWheelResults scoreboard', () => {
  it('Given a finished wheel, Then it uses the shared scoreboard: hero, one next step, hook, board', () => {
    renderWheel();
    const groups = [...document.querySelectorAll('[data-scoreboard-group]')].map((g) => g.getAttribute('data-scoreboard-group'));
    expect(groups).toEqual(['hero', 'rivals', 'primary', 'hook', 'board']);
    expect(document.querySelectorAll('[data-results-primary]')).toHaveLength(1);
  });

  it('Given the board reports a place, Then the hero shows it among today\'s players', () => {
    renderWheel();
    expect(screen.getByTestId('daily-results-rank')).toHaveTextContent('#3 of 80 today');
  });

  it('Given the long tail, Then the word list and promos stay folded and unmounted until opened', () => {
    renderWheel();
    expect(screen.queryByTestId('insight-stack')).not.toBeInTheDocument();
    const folds = screen.getByTestId('scoreboard-folds');
    fireEvent.click(within(folds).getByRole('button', { name: /wordWheel.foundWords/ }));
    expect(within(folds).getByText(/DEFGH/)).toBeInTheDocument();
  });

});

describe('WordWheelResults entrance', () => {
  it('Given a revisit (already played), Then it still plays a staged entrance: hero, score count-up, then the next step', () => {
    motionAllowed();
    vi.useFakeTimers();
    render(<WordWheelResults result={{ score: 40, wordsFound: ['ABC', 'DEFGH'], timeSeconds: 120 }} puzzleNumber={42} puzzleDate="2026-05-18" language="en" hasPlayedWordHunt isAuthenticated alreadyPlayed />);
    expectStagedEntrance((ms) => act(() => { vi.advanceTimersByTime(ms); }));
    vi.useRealTimers();
  });
});
