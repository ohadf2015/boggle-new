import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryTally } from '@/shared/v2/rarest/crowd';
import { dialLocal } from '../link/localLink';
import type { Dial, LinkEvents } from '../link/link';
import { useRoom } from '../useRoom';

const globe = { source: '', words: 'cat dog sun tea ten net rat' };
const DIAL = dialLocal({ clues: { en: [], he: [] }, globe: { en: globe, he: globe }, tally: new MemoryTally(), isWord: () => false });
const START = { code: '', lang: 'en', names: ['Noa'] } as const;

it('keeps the same clock while the room changes, so nothing that listens starts over', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const { result, unmount } = renderHook(() => useRoom(DIAL, START));
  await act(() => vi.advanceTimersByTimeAsync(500));
  const { clock, view } = result.current;
  await act(() => result.current.act({ t: 'game', game: 'globe' }));
  await act(() => vi.advanceTimersByTimeAsync(500));
  expect(result.current.view).not.toBe(view);
  expect(result.current.clock).toBe(clock);
  unmount();
  vi.useRealTimers();
});

it('opens my own room on the game the link asked for, and leaves a room I was invited to alone', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const mine = renderHook(() => useRoom(DIAL, { ...START, game: 'blast' }));
  await act(() => vi.advanceTimersByTimeAsync(500));
  expect(mine.result.current.view!.next).toBe('blast');
  await act(() => mine.result.current.act({ t: 'game', game: 'globe' }));
  await act(() => vi.advanceTimersByTimeAsync(500));
  await act(() => mine.result.current.goTo(mine.result.current.view!.code));
  await act(() => vi.advanceTimersByTimeAsync(500));
  expect(mine.result.current.view!.next).toBe('globe');
  mine.unmount();
  window.history.replaceState(null, '', '/');
  vi.useRealTimers();
});

/** A line that answers what the test says. */
function fakeDial(answer: () => Promise<unknown>) {
  const calls = { dialled: 0, on: null as LinkEvents | null };
  const dial = ((_d: string, on: LinkEvents) => {
    calls.dialled++;
    calls.on = on;
    return { hello: answer, act: async () => ({ ok: false, why: 'gone' }), leave: () => {}, close: () => {} };
  }) as Dial;
  return { dial, calls };
}

describe('when the server does not answer as hoped', () => {
  beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }); });
  afterEach(() => { vi.useRealTimers(); });

  it('stops saying "loading" when nothing answers, and tries again on request', async () => {
    const { dial, calls } = fakeDial(() => new Promise(() => {}));
    const { result, unmount } = renderHook(() => useRoom(dial, START));
    act(() => calls.on!.down());
    expect(result.current.status).toBe('joining');
    await act(() => vi.advanceTimersByTimeAsync(13_000));
    expect(result.current.status).toBe('stuck');
    act(() => result.current.retry());
    expect(result.current.status).toBe('joining');
    expect(calls.dialled).toBe(2);
    unmount();
  });

  it('tells a busy server from a full room', async () => {
    const { dial, calls } = fakeDial(async () => ({ ok: false, why: 'busy' }));
    const { result, unmount } = renderHook(() => useRoom(dial, START));
    await act(async () => calls.on!.up());
    expect(result.current.status).toBe('busy');
    unmount();
  });

  it('keeps me in my room when the code I typed is full', async () => {
    const hub = dialLocal({ clues: { en: [], he: [] }, globe: { en: globe, he: globe }, tally: new MemoryTally(), isWord: () => false });
    const dial: Dial = (d, on) => {
      const link = hub(d, on);
      return { ...link, hello: (r) => (r.code === 'FULL' ? Promise.resolve({ ok: false, why: 'full' }) : link.hello(r)) };
    };
    const { result, unmount } = renderHook(() => useRoom(dial, START));
    await act(() => vi.advanceTimersByTimeAsync(300));
    const mine = result.current.view!.code;
    await act(async () => { expect(await result.current.goTo('FULL')).toEqual({ ok: false, why: 'full' }); });
    expect(result.current.status).toBe('in');
    expect(result.current.view!.code).toBe(mine);
    unmount();
  });
});
