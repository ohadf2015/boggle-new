import { cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RoomView } from '@/shared/v2/types';

const log = vi.hoisted(() => ({ start: vi.fn(), end: vi.fn(), event: vi.fn() }));
vi.mock('@/utils/growthTracking', () => ({ trackGameStart: log.start, trackGameEnd: log.end, trackGrowthEvent: log.event }));

import { Rate } from '../hud/Rate';
import { usePlayLog } from '../playLog';

const seat = (id: string, score: number, bot = false) => ({ id, score, bot, connected: true });
const view = (phase: string, startedAt: number, score = 0): RoomView =>
  ({ code: 'WXYZ', you: 's1', game: 'blast', next: 'blast', lang: 'en', phase: { name: phase, startedAt }, seats: [seat('s1', score), seat('s2', 5, true), seat('s3', 0)] }) as unknown as RoomView;

beforeEach(() => { localStorage.clear(); Object.values(log).forEach((f) => f.mockClear()); });
afterEach(cleanup);

describe('what we count', () => {
  const play = (first: RoomView | null) => renderHook(({ v }) => usePlayLog(v), { initialProps: { v: first } });

  it('counts a start when play begins, not in the lobby, and one end with the result', () => {
    const h = play(view('lobby', 0));
    h.rerender({ v: view('countdown', 1000) });
    expect(log.start).not.toHaveBeenCalled();
    h.rerender({ v: view('blast', 4000) });
    h.rerender({ v: view('blast', 4000, 9) });
    expect(log.start).toHaveBeenCalledTimes(1);
    expect(log.start).toHaveBeenCalledWith('party3d', expect.objectContaining({ party_game: 'blast', people: 2, bots: 1, isMultiplayer: true }));
    h.rerender({ v: view('finale', 64_000, 9) });
    h.rerender({ v: view('finale', 64_000, 9) });
    expect(log.end).toHaveBeenCalledTimes(1);
    expect(log.end).toHaveBeenCalledWith('party3d', 9, 0, true, 60, expect.objectContaining({ party_game: 'blast', isWinner: true, place: 1, roundId: 'WXYZ:4000' }));
    h.rerender({ v: view('blast', 90_000) });
    expect(log.start).toHaveBeenCalledTimes(2);
  });

  it('says how far a run got, and with how many stars', () => {
    const run = (phase: string, wave: number, stars: number[]) => ({ ...view(phase, phase === 'blast' ? 4000 : 90_000, 80), game: 'run', blast: { run: { wave, waves: 6, stars, state: 'lost' } } }) as unknown as RoomView;
    const h = play(run('blast', 1, []));
    h.rerender({ v: run('finale', 3, [3, 2]) });
    expect(log.end).toHaveBeenCalledWith('party3d', 80, 0, true, 86, expect.objectContaining({ party_game: 'run', wave: 3, waves: 6, stars: 5, won: false }));
  });

  it('counts leaving in the middle as leaving, and leaving from the results as nothing', () => {
    const h = play(view('blast', 4000, 3));
    h.unmount();
    expect(log.end).toHaveBeenCalledWith('party3d', 3, 0, false, expect.any(Number), expect.objectContaining({ party_game: 'blast' }));
    log.end.mockClear();
    play(view('finale', 9000)).unmount();
    expect(log.end).not.toHaveBeenCalled();
  });
});

describe('how was it?', () => {
  it('takes one tap, says thanks, and does not ask about that game again for a while', () => {
    const { unmount } = render(<Rate game="blast" />);
    fireEvent.click(screen.getByRole('button', { name: 'Loved it' }));
    expect(log.event).toHaveBeenCalledWith('game_feedback', expect.objectContaining({ surface: 'party3d', gameMode: 'blast', rating: 'great', ratingValue: 3 }));
    expect(screen.getByRole('status').textContent).toMatch(/Thanks/);
    unmount();
    const again = render(<Rate game="blast" />);
    expect(again.container.textContent).toBe('');
    again.unmount();
    render(<Rate game="globe" />);
    expect(screen.getByRole('button', { name: 'Loved it' })).toBeTruthy();
  });
});
