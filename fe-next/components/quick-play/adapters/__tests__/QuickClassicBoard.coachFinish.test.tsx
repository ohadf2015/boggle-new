/**
 * Coached first round (landing / onboarding ?coach=1).
 *
 * Live: the clock sits at 0:45 until a word lands, and the planted-word hint
 * waits 10s. PostHog (Dec 1–4): 24 of 37 coach starters never completed;
 * median leave was 6.5s, before the hint. Non-coach classic completes 97%
 * of rounds because the clock ends them.
 */
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useRoundHint } from '@/components/game/roundHint';
import { QuickClassicBoard } from '../QuickClassicBoard';
import type { QuickRoundConfig } from '../../types';

type CoreOptions = {
  onWordAccepted?: (e: unknown) => void;
  onGameEnd?: (r: unknown) => void;
  settings?: { coachHoldCapSec?: number };
};
const coreOptions: CoreOptions[] = [];
const boardProps: Array<{ coachHintPath?: Array<{ row: number; col: number }> }> = [];

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, string>) => (p?.word ? `${k}:${p.word}` : k), dir: 'ltr' }),
}));

vi.mock('@/components/singleplayer/game/hooks/useSinglePlayerCore', () => ({
  useSinglePlayerCore: (opts: CoreOptions) => {
    coreOptions.push(opts);
    return {
      grid: [['C', 'A', 'T'], ['X', 'Y', 'Z'], ['P', 'Q', 'R']],
      score: 0,
      foundWords: [],
      isPaused: false,
      isGameOver: false,
      awaitingStart: false,
      handleStart: vi.fn(),
      timer: { remainingTime: 45 },
      combo: { comboLevelRef: { current: 0 } },
      fireRoundActive: false,
      fireRoundRemaining: 0,
      earthquakeState: null,
      handleWordSubmit: vi.fn(),
    };
  },
}));

vi.mock('@/components/game/InGameScreen', () => ({
  __esModule: true,
  default: function InGameScreenMock(props: { coachHintPath?: Array<{ row: number; col: number }> }) {
    boardProps.push(props);
    return <div data-testid="in-game-screen">{useRoundHint()}</div>;
  },
}));

const config = {
  mode: 'classic',
  seed: 'coach-seed',
  language: 'en',
  durationSec: 60,
  grid: [['C', 'A', 'T'], ['X', 'Y', 'Z'], ['P', 'Q', 'R']],
  totalWords: 8,
  perfectScore: 40,
  coach: true,
  hintWord: 'CAT',
} as QuickRoundConfig;

describe('QuickClassicBoard — coached first round can finish', () => {
  beforeEach(() => {
    coreOptions.length = 0;
    boardProps.length = 0;
  });

  it('names the planted word on the first paint, not after the player has left', () => {
    render(<QuickClassicBoard config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    expect(screen.getByTestId('in-game-screen')).toHaveTextContent('quickLoop.coach.hint');
  });

  it('highlights that word on the board so the swipe is the next move', () => {
    render(<QuickClassicBoard config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    expect(boardProps.at(-1)?.coachHintPath).toEqual([
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
    ]);
  });

  it('finishes on the first real word instead of holding a frozen clock', () => {
    const onDone = vi.fn();
    render(<QuickClassicBoard config={config} onDone={onDone} onQuit={vi.fn()} />);
    coreOptions[0].onWordAccepted?.({ word: 'cat', points: 3, multiplier: 1, validCount: 1 });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone.mock.calls[0][0]).toMatchObject({ mode: 'classic', wordsFound: 1, score: 3 });
  });

  it('with no word yet, only the clock ends the round: a player still reading the board keeps it', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<QuickClassicBoard config={config} onDone={onDone} onQuit={vi.fn()} />);
    vi.advanceTimersByTime(40000);
    expect(onDone).not.toHaveBeenCalled();
    coreOptions[0].onGameEnd?.({ playerScore: 0, playerWords: [] });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone.mock.calls[0][0]).toMatchObject({ mode: 'classic', wordsFound: 0, score: 0 });
    vi.useRealTimers();
  });

  it('does not hold the coach clock (a frozen 0:45 is why first-timers leave)', () => {
    render(<QuickClassicBoard config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    expect(coreOptions[0].settings?.coachHoldCapSec).toBe(0);
  });
});
