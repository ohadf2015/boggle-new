import { render, screen } from '@testing-library/react';
import { BlastTile } from '../BlastTile';
import { BOARD_SWEEP_EFFECT } from '../utils/blastBoardSweep';

const reduced = vi.hoisted(() => ({ value: false }));
vi.mock('@/hooks/usePrefersReducedMotion', () => ({ usePrefersReducedMotion: () => reduced.value }));

const baseProps = {
  letter: 'A',
  type: 'standard' as const,
  phase: 'idle' as const,
  isSelected: false,
  isCleared: false,
  onClick: vi.fn(),
};

describe('BlastTile board send-off', () => {
  beforeEach(() => { reduced.value = false; });

  it('hops away after its ripple delay, tilting the way its column leans', () => {
    render(<BlastTile {...baseProps} col={3} activationEffect={BOARD_SWEEP_EFFECT} sweepDelayMs={110} />);
    const tile = screen.getByRole('button');
    expect(tile.className).toContain('blast-tile-farewell');
    expect(tile.style.getPropertyValue('--farewell-delay')).toBe('110ms');
    expect(tile.style.getPropertyValue('--farewell-rot')).toBe('-9deg');
  });

  it('just fades out with reduced motion', () => {
    reduced.value = true;
    render(<BlastTile {...baseProps} col={0} activationEffect={BOARD_SWEEP_EFFECT} sweepDelayMs={0} />);
    const tile = screen.getByRole('button');
    expect(tile.className).toContain('blast-tile-farewell-still');
    expect(tile.className).not.toMatch(/blast-tile-farewell(\s|$)/);
  });

  it('a normal tile carries no send-off class', () => {
    render(<BlastTile {...baseProps} col={0} />);
    expect(screen.getByRole('button').className).not.toContain('farewell');
  });
});
