/** Back mid-round is blocked by the engine's guard, so this board must show the question it waits on. */
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { QuickClassicBoard } from '../QuickClassicBoard';
import type { QuickRoundConfig } from '../../types';

const confirmQuit = vi.fn();
let showQuitConfirm = false;
let boardProps: { onExitRoom?: () => void } = {};

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, dir: 'ltr' }),
}));

vi.mock('@/components/singleplayer/game/hooks/useSinglePlayerCore', () => ({
  useSinglePlayerCore: () => ({
    grid: [['A', 'B'], ['C', 'D']],
    score: 10,
    foundWords: [],
    awaitingStart: false,
    timer: { remainingTime: 40 },
    combo: { comboLevelRef: { current: 0 } },
    showQuitConfirm,
    setShowQuitConfirm: vi.fn(),
    quitConfirmMessage: 'lose it',
    confirmQuit,
  }),
}));

vi.mock('@/components/game/InGameScreen', () => ({
  __esModule: true,
  default: (props: typeof boardProps) => {
    boardProps = props;
    return null;
  },
}));

const config = {
  mode: 'classic', seed: 's-quit', language: 'en', durationSec: 60,
  grid: [['A', 'B'], ['C', 'D']], totalWords: 20, perfectScore: 200,
} as QuickRoundConfig;

const renderBoard = () => render(<QuickClassicBoard config={config} onDone={vi.fn()} onQuit={vi.fn()} />);

describe('QuickClassicBoard — leaving the round', () => {
  beforeEach(() => {
    confirmQuit.mockClear();
    showQuitConfirm = false;
  });

  it('asks before leaving when Back was blocked, and leaves on confirm', () => {
    showQuitConfirm = true;
    renderBoard();
    expect(screen.getByText('lose it')).toBeInTheDocument();
    fireEvent.click(screen.getByText('common.quit'));
    expect(confirmQuit).toHaveBeenCalledTimes(1);
  });

  it('shows no question during normal play', () => {
    renderBoard();
    expect(screen.queryByText('lose it')).toBeNull();
  });

  it('the exit button disarms the guard before it leaves', () => {
    renderBoard();
    boardProps.onExitRoom?.();
    expect(confirmQuit).toHaveBeenCalledTimes(1);
  });
});
