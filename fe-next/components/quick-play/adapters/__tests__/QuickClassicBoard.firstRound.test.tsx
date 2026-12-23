/**
 * Uncoached first round (hintWord set, coach off). The coached path is covered
 * by QuickClassicBoard.coachFinish.test.tsx and must keep its own clock.
 */
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useRoundHint } from '@/components/game/roundHint';
import { QuickClassicBoard } from '../QuickClassicBoard';
import type { QuickRoundConfig } from '../../types';

const coreOptions: Array<{ onWordAccepted?: (e: unknown) => void; settings?: { coachHoldCapSec?: number; timerSeconds?: number } }> = [];
const boardProps: Array<{ coachHintPath?: Array<{ row: number; col: number }> }> = [];

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, string>) => (p?.word ? `${k}:${p.word}` : k), dir: 'ltr' }),
}));

vi.mock('@/components/singleplayer/game/hooks/useSinglePlayerCore', () => ({
  useSinglePlayerCore: (opts: { onWordAccepted?: (e: unknown) => void; settings?: { coachHoldCapSec?: number; timerSeconds?: number } }) => {
    coreOptions.push(opts);
    return {
      grid: [['C', 'A', 'T'], ['X', 'Y', 'Z'], ['P', 'Q', 'R']],
      score: 0,
      foundWords: [],
      isPaused: false,
      isGameOver: false,
      awaitingStart: false,
      handleStart: vi.fn(),
      timer: { remainingTime: 8 },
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
  seed: 'plain-seed',
  language: 'en',
  durationSec: 8,
  grid: [['C', 'A', 'T'], ['X', 'Y', 'Z'], ['P', 'Q', 'R']],
  totalWords: 8,
  perfectScore: 40,
  hintWord: 'CAT',
} as QuickRoundConfig;

describe('QuickClassicBoard — uncoached first round shows the move', () => {
  beforeEach(() => {
    coreOptions.length = 0;
    boardProps.length = 0;
  });

  it('names the starter word on the first paint', () => {
    render(<QuickClassicBoard config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    expect(screen.getByTestId('in-game-screen')).toHaveTextContent('quickLoop.coach.hint');
  });

  it('highlights that word so the swipe is the next move', () => {
    render(<QuickClassicBoard config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    expect(boardProps.at(-1)?.coachHintPath).toEqual([
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
    ]);
  });

  it('finishes on the first real word instead of waiting out the clock', () => {
    const onDone = vi.fn();
    render(<QuickClassicBoard config={config} onDone={onDone} onQuit={vi.fn()} />);
    coreOptions[0].onWordAccepted?.({ word: 'cat', points: 3, multiplier: 1, validCount: 1 });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone.mock.calls[0][0]).toMatchObject({ mode: 'classic', wordsFound: 1, score: 3 });
  });

  it('does not take the coach clock path', () => {
    render(<QuickClassicBoard config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    expect(coreOptions[0].settings?.coachHoldCapSec).toBeUndefined();
  });
});
