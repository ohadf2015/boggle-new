import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Fx, RoomView } from '@/shared/v2/types';
import { Shouts } from '../hud/Globe';
import type { RoomApi } from '../useRoom';

const seat = (id: string, name: string) => ({ id, name, look: { color: 0, hat: 0 }, score: 0 });
const view = (rev: number) => ({ game: 'blast', you: 'a', seats: [seat('a', 'Noa'), seat('b', 'Tom')], phase: { name: 'blast', endsAt: null }, rev }) as unknown as RoomView;
const pop = (gain: number) => ({ k: 'pop', id: 'a', ids: [1, 2, 3], more: [], word: 'cat', gain, stones: 0 }) as unknown as Fx;

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('big words over the game', () => {
  it('shows every one of them, and takes them away, while the room keeps changing', () => {
    vi.useFakeTimers();
    let hear!: (f: Fx[], me: string) => void;
    const subscribe = vi.fn((fn: typeof hear) => { hear = fn; return () => {}; });
    const room = { onFx: subscribe, clock: () => 0 } as unknown as RoomApi;
    const { rerender } = render(<Shouts view={view(0)} room={room} />);
    for (const gain of [6, 15]) {
      act(() => hear([pop(gain)], 'a'));
      rerender(<Shouts view={view(gain)} room={room} />);
      act(() => vi.advanceTimersByTime(200));
      expect(screen.getByText(`+${gain}`)).toBeTruthy();
    }
    expect(subscribe).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.queryByText(/^\+/)).toBeNull();
  });

  it('shows one at a time over a tower, so a throw stays readable', () => {
    vi.useFakeTimers();
    let hear!: (f: Fx[], me: string) => void;
    const room = { onFx: (fn: typeof hear) => { hear = fn; return () => {}; }, clock: () => 0 } as unknown as RoomApi;
    const { container } = render(<Shouts view={view(0)} room={room} />);
    act(() => { hear([pop(6)], 'a'); vi.advanceTimersByTime(150); hear([{ k: 'bomb', what: 'pass', id: 'a', from: 'b' } as unknown as Fx], 'a'); });
    expect(container.querySelectorAll('p')).toHaveLength(1);
  });

  it('lets a Hebrew shout end on its own side', () => {
    vi.useFakeTimers();
    let hear!: (f: Fx[], me: string) => void;
    const room = { onFx: (fn: typeof hear) => { hear = fn; return () => {}; }, clock: () => 0 } as unknown as RoomApi;
    const { container } = render(<Shouts view={view(0)} room={room} />);
    act(() => { hear([pop(6)], 'a'); vi.advanceTimersByTime(150); });
    expect(container.querySelector('b')?.getAttribute('dir')).toBe('auto');
  });
});
