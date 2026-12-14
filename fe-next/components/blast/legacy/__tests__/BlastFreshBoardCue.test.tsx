import { render, screen, act } from '@testing-library/react';
import { createRef } from 'react';
import { BlastFreshBoardCue, FRESH_BOARD_CUE_MS } from '../BlastFreshBoardCue';

vi.mock('@/hooks/usePrefersReducedMotion', () => ({ usePrefersReducedMotion: () => false }));

const t = (key: string) => (key === 'blast.freshBoard' ? 'Fresh board!' : undefined);

describe('BlastFreshBoardCue', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('shows nothing before the first swap', () => {
    const ref = createRef<HTMLDivElement>();
    render(<BlastFreshBoardCue tick={0} boardRef={ref} t={t} />);
    expect(screen.queryByTestId('blast-fresh-board-cue')).toBeNull();
  });

  it('bounces the new board in and says so, then gets out of the way', () => {
    const board = document.createElement('div');
    const animate = vi.fn();
    (board as unknown as { animate: typeof animate }).animate = animate;
    const ref = { current: board };
    const { rerender } = render(<BlastFreshBoardCue tick={0} boardRef={ref} t={t} />);
    rerender(<BlastFreshBoardCue tick={1} boardRef={ref} t={t} />);
    expect(screen.getByTestId('blast-fresh-board-cue')).toHaveTextContent('Fresh board!');
    expect(animate).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(FRESH_BOARD_CUE_MS + 10); });
    expect(screen.queryByTestId('blast-fresh-board-cue')).toBeNull();
  });
});
