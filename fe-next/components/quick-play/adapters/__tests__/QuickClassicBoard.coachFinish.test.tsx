/**
 * Coached first round (landing / onboarding ?coach=1).
 *
 * Live: the clock sits at 0:45 until a word lands, and the planted-word hint
 * waits 10s. PostHog (Dec 1–4): 24 of 37 coach starters never completed;
 * median leave was 6.5s, before the hint. Non-coach classic completes 97%
 * of rounds because the clock ends them.
 */
import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useRoundHint } from '@/components/game/roundHint';
import { QuickClassicBoard } from '../QuickClassicBoard';
import type { QuickRoundConfig } from '../../types';

const trackGameEnd = vi.fn();
vi.mock('@/utils/growthTracking', async (orig) => ({
  ...(await orig<typeof import('@/utils/growthTracking')>()),
  trackGameEnd: (...a: unknown[]) => trackGameEnd(...a),
}));

const coreOptions: Array<{ onWordAccepted?: (e: unknown) => void; settings?: { coachHoldCapSec?: number } }> = [];
const boardProps: Array<{ coachHintPath?: Array<{ row: number; col: number }> }> = [];

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, string>) => (p?.word ? `${k}:${p.word}` : k), dir: 'ltr' }),
}));

vi.mock('@/components/singleplayer/game/hooks/useSinglePlayerCore', () => ({
  useSinglePlayerCore: (opts: { onWordAccepted?: (e: unknown) => void; settings?: { coachHoldCapSec?: number } }) => {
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
    trackGameEnd.mockClear();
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

  it('still finishes when no word lands, so the round cannot sit forever', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<QuickClassicBoard config={config} onDone={onDone} onQuit={vi.fn()} />);
    expect(onDone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(8000);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone.mock.calls[0][0]).toMatchObject({ mode: 'classic', wordsFound: 0, score: 0 });
    vi.useRealTimers();
  });

  it('does not hold the coach clock (a frozen 0:45 is why first-timers leave)', () => {
    render(<QuickClassicBoard config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    expect(coreOptions[0].settings?.coachHoldCapSec).toBe(0);
  });

  it('reports the coached round as a finished game, so the first game is counted', () => {
    render(<QuickClassicBoard config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    coreOptions[0].onWordAccepted?.({ word: 'cat', points: 3, multiplier: 1, validCount: 1 });
    expect(trackGameEnd).toHaveBeenCalledTimes(1);
    expect(trackGameEnd).toHaveBeenCalledWith('singleplayer', 3, 1, true, expect.any(Number), expect.objectContaining({ subMode: 'challenge', isWinner: true }));
  });

  it('reports an uncoached first round that ends on the named word', () => {
    render(<QuickClassicBoard config={{ ...config, coach: false }} onDone={vi.fn()} onQuit={vi.fn()} />);
    coreOptions[0].onWordAccepted?.({ word: 'cat', points: 3, multiplier: 1, validCount: 1 });
    expect(trackGameEnd).toHaveBeenCalledTimes(1);
    expect(trackGameEnd.mock.calls[0].slice(0, 4)).toEqual(['singleplayer', 3, 1, true]);
  });

  it('does not count a coached round that ended by itself with no word', () => {
    vi.useFakeTimers();
    try {
      const onDone = vi.fn();
      render(<QuickClassicBoard config={config} onDone={onDone} onQuit={vi.fn()} />);
      act(() => { vi.advanceTimersByTime(60_000); });
      expect(onDone).toHaveBeenCalledTimes(1);
      expect(trackGameEnd).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
});
