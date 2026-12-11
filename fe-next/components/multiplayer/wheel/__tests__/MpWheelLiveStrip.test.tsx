import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, within } from '@testing-library/react';
import { MpWheelLiveStrip } from '../MpWheelLiveStrip';

vi.mock('@/components/Avatar', () => ({ __esModule: true, default: () => <span data-testid="avatar" /> }));

const t = (k: string, p?: Record<string, string | number>) => (p ? `${k}:${JSON.stringify(p)}` : k);
const board = [
  { username: 'alice', score: 30 },
  { username: 'bob', score: 50 },
  { username: 'carol', score: 10 },
  { username: 'dan', score: 5 },
  { username: 'eve', score: 1 },
];
const base = { leaderboard: board, username: 'alice', fogActive: false, fogEndsAt: 0, lastFind: null, t };

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('MpWheelLiveStrip', () => {
  it('shows the room live, best first, with me marked', () => {
    render(<MpWheelLiveStrip {...base} />);
    const chips = screen.getAllByTestId(/^mp-wheel-player-/);
    expect(chips.map(c => c.dataset.testid)).toEqual(['mp-wheel-player-bob', 'mp-wheel-player-alice', 'mp-wheel-player-carol']);
    expect(screen.getByTestId('mp-wheel-player-alice')).toHaveAttribute('data-me', 'true');
    expect(within(screen.getByTestId('mp-wheel-player-bob')).getByText('50')).toBeInTheDocument();
    expect(screen.getByTestId('mp-wheel-more')).toHaveTextContent('+2');
  });

  it('keeps me on the strip when I am outside the top three', () => {
    render(<MpWheelLiveStrip {...base} username="eve" />);
    expect(screen.getByTestId('mp-wheel-player-eve')).toBeInTheDocument();
    expect(screen.getAllByTestId(/^mp-wheel-player-/)).toHaveLength(3);
  });

  it('masks opponent scores and says so during the fog', () => {
    render(<MpWheelLiveStrip {...base} fogActive fogEndsAt={10_000} />);
    expect(screen.getByText('wheel.rush.fogActive')).toBeInTheDocument();
    expect(within(screen.getByTestId('mp-wheel-player-bob')).queryByText('50')).toBeNull();
    expect(within(screen.getByTestId('mp-wheel-player-alice')).getByText('30')).toBeInTheDocument();
  });

  it('announces another player’s find with its length as blank tiles, then lets it go', () => {
    const { rerender } = render(<MpWheelLiveStrip {...base} />);
    rerender(<MpWheelLiveStrip {...base} lastFind={{ id: 1, by: 'bob', length: 5, firstFinder: true }} />);
    const toast = screen.getByTestId('mp-wheel-find');
    expect(toast).toHaveTextContent('wheel.rush.liveFindFirst:{"name":"bob"}');
    expect(within(toast).getAllByTestId('mp-wheel-find-tile')).toHaveLength(5);
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.queryByTestId('mp-wheel-find')).toBeNull();
  });
});
