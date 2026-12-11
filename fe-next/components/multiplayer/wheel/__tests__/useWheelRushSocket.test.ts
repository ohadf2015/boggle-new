// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { Socket } from 'socket.io-client';
import { useWheelRushSocket, WHEEL_RESULT_TIMEOUT_MS } from '../useWheelRushSocket';

type Handler = (...args: unknown[]) => void;

function makeSocket() {
  const handlers = new Map<string, Set<Handler>>();
  const socket = {
    on: vi.fn((event: string, cb: Handler) => {
      if (!handlers.has(event)) handlers.set(event, new Set());
      handlers.get(event)!.add(cb);
      return socket;
    }),
    off: vi.fn((event: string, cb: Handler) => {
      handlers.get(event)?.delete(cb);
      return socket;
    }),
    emit: vi.fn(),
    listeners: (event: string) => handlers.get(event)?.size ?? 0,
    fire: (event: string, ...args: unknown[]) => { handlers.get(event)?.forEach(cb => cb(...args)); },
  };
  return socket as unknown as Socket & { fire: (e: string, ...a: unknown[]) => void; listeners: (e: string) => number; emit: ReturnType<typeof vi.fn> };
}

const PUZZLE = { centerLetter: 'A', outerLetters: ['C', 'T', 'R', 'E', 'S', 'N'], allLetters: ['A', 'C', 'T', 'R', 'E', 'S', 'N'] };
const OTHER = { centerLetter: 'O', outerLetters: ['P', 'L', 'M', 'I', 'D', 'U'], allLetters: ['O', 'P', 'L', 'M', 'I', 'D', 'U'] };

const emitted = (socket: ReturnType<typeof makeSocket>, event: string) =>
  socket.emit.mock.calls.filter(([e]) => e === event);

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('useWheelRushSocket', () => {
  it('asks for the round state on mount and loads the puzzle from wheelRushInit', () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    expect(emitted(socket, 'requestWheelRushState')).toHaveLength(1);
    expect(result.current.puzzle).toBeNull();
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, startedAt: 1000, myWords: ['CAT'] }));
    expect(result.current.puzzle).toEqual(PUZZLE);
    expect(result.current.startedAt).toBe(1000);
    expect(result.current.myWords).toEqual(['CAT']);
    expect(result.current.epoch).toBe(1);
  });

  it('retries once when the server is not ready, then reports a load failure', () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => { vi.advanceTimersByTime(4000); });
    expect(emitted(socket, 'requestWheelRushState')).toHaveLength(2);
    expect(result.current.loadTimedOut).toBe(false);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(result.current.loadTimedOut).toBe(true);
  });

  it('does not re-ask once the round has loaded', () => {
    const socket = makeSocket();
    renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE }));
    act(() => { vi.advanceTimersByTime(10_000); });
    expect(emitted(socket, 'requestWheelRushState')).toHaveLength(1);
  });

  it('re-asks for the state after a reconnect', () => {
    const socket = makeSocket();
    renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE }));
    act(() => socket.fire('connect'));
    expect(emitted(socket, 'requestWheelRushState')).toHaveLength(2);
  });

  it('submits a word and resolves with the server verdict and its points', async () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE }));
    let verdict: Promise<boolean | null>;
    act(() => { verdict = result.current.submitWord('CANE'); });
    expect(socket.emit).toHaveBeenCalledWith('submitWheelWord', { word: 'CANE' });
    act(() => socket.fire('wheelWordResult', { word: 'CANE', accepted: true, kind: 'locked', score: 9 }));
    await expect(verdict!).resolves.toBe(true);
    expect(result.current.pointsFor('CANE')).toBe(9);
    expect(result.current.myWords).toEqual(['CANE']);
  });

  it('resolves false for a word the server rejects, and null for a pause notice', async () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE }));
    let a: Promise<boolean | null>;
    let b: Promise<boolean | null>;
    act(() => { a = result.current.submitWord('ACRE'); b = result.current.submitWord('CARE'); });
    act(() => {
      socket.fire('wheelWordResult', { word: 'ACRE', accepted: false, error: 'not-a-word' });
      socket.fire('wheelWordResult', { word: 'CARE', accepted: false, error: 'paused' });
    });
    await expect(a!).resolves.toBe(false);
    await expect(b!).resolves.toBeNull();
  });

  it('matches a Hebrew result whose final letters the server normalized', async () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE }));
    let verdict: Promise<boolean | null>;
    act(() => { verdict = result.current.submitWord('שלום'); });
    act(() => socket.fire('wheelWordResult', { word: 'שלומ', accepted: true, score: 4 }));
    await expect(verdict!).resolves.toBe(true);
    expect(result.current.pointsFor('שלום')).toBe(4);
  });

  it('gives up on a lost result (null = could not check) so the wheel never hangs', async () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE }));
    let verdict: Promise<boolean | null>;
    act(() => { verdict = result.current.submitWord('CANE'); });
    act(() => { vi.advanceTimersByTime(WHEEL_RESULT_TIMEOUT_MS); });
    await expect(verdict!).resolves.toBeNull();
  });

  it('a rate-limit ping settles every pending word as unchecked', async () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE }));
    let verdict: Promise<boolean | null>;
    act(() => { verdict = result.current.submitWord('CANE'); });
    act(() => socket.fire('rateLimited', { code: 'RATE_LIMITED' }));
    await expect(verdict!).resolves.toBeNull();
  });

  it('a duplicate accept never lists a word twice', () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, myWords: ['CANE'] }));
    act(() => socket.fire('wheelWordResult', { word: 'CANE', accepted: true, score: 2 }));
    expect(result.current.myWords).toEqual(['CANE']);
  });

  it('a reconnect snapshot with nothing new keeps the same epoch (no remount mid-round)', () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, myWords: ['CANE'] }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, myWords: ['CANE'] }));
    expect(result.current.epoch).toBe(1);
  });

  it('a snapshot holding words this client missed, or a new puzzle, starts a new epoch', () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, myWords: ['CANE'] }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, myWords: ['CANE', 'ACRE'] }));
    expect(result.current.epoch).toBe(2);
    expect(result.current.myWords).toEqual(['CANE', 'ACRE']);
    act(() => socket.fire('wheelRushInit', { puzzle: OTHER, myWords: [] }));
    expect(result.current.epoch).toBe(3);
    expect(result.current.myWords).toEqual([]);
  });

  it('surfaces other players’ finds as live activity, never the word itself, and skips my own', () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useWheelRushSocket({ socket, username: 'alice' }));
    act(() => socket.fire('wheelWordFound', { word: 'CANE', by: 'alice', firstFinder: true }));
    expect(result.current.lastFind).toBeNull();
    act(() => socket.fire('wheelWordFound', { word: 'CANTERS', by: 'bob', firstFinder: true }));
    expect(result.current.lastFind).toMatchObject({ by: 'bob', length: 7, firstFinder: true });
    expect(JSON.stringify(result.current.lastFind)).not.toContain('CANTERS');
  });

  it('binds its listeners once across re-renders and removes them on unmount', () => {
    const socket = makeSocket();
    const { rerender, unmount } = renderHook(({ u }) => useWheelRushSocket({ socket, username: u }), { initialProps: { u: 'alice' } });
    rerender({ u: 'alice2' });
    expect(socket.on.mock.calls.filter(([e]) => e === 'wheelWordResult')).toHaveLength(1);
    unmount();
    expect(socket.listeners('wheelWordResult')).toBe(0);
    expect(socket.listeners('wheelRushInit')).toBe(0);
    expect(socket.listeners('connect')).toBe(0);
  });
});
