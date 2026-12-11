// @vitest-environment happy-dom
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useBlastServerSync, BLAST_RESYNC_AFTER_MS } from '../useBlastServerSync';
import { BLAST_REGEN_CLEARED_BY, BLAST_RESYNC_CLEARED_BY, BLAST_SHUFFLE_WAIT_CLEARED_BY } from '@/shared/utils/blastServerSync';

describe('useBlastServerSync', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('asks the server for the board when a sent word is never acked (rejected, paused, rate-limited)', () => {
    const onRequestBoard = vi.fn();
    const { result } = renderHook(() => useBlastServerSync({ enabled: true, username: 'ana', onRequestBoard }));

    act(() => result.current.noteSubmit());
    act(() => { vi.advanceTimersByTime(BLAST_RESYNC_AFTER_MS + 1); });

    expect(onRequestBoard).toHaveBeenCalledTimes(1);
    expect(result.current.receive(BLAST_RESYNC_CLEARED_BY)).toBe(true);
  });

  it('keeps asking while the word stays unacked (a dropped resync reply must not strand the board)', () => {
    const onRequestBoard = vi.fn();
    const { result } = renderHook(() => useBlastServerSync({ enabled: true, username: 'ana', onRequestBoard }));

    act(() => result.current.noteSubmit());
    act(() => { vi.advanceTimersByTime(BLAST_RESYNC_AFTER_MS * 2 + 2); });

    expect(onRequestBoard).toHaveBeenCalledTimes(2);
  });

  it('asks at once when the server turns a word down, and only while a word is unacked', () => {
    const onRequestBoard = vi.fn();
    const { result } = renderHook(() => useBlastServerSync({ enabled: true, username: 'ana', onRequestBoard }));

    act(() => result.current.requestBoardNow());
    expect(onRequestBoard).not.toHaveBeenCalled();

    act(() => result.current.noteSubmit());
    act(() => result.current.requestBoardNow());
    expect(onRequestBoard).toHaveBeenCalledTimes(1);
    expect(result.current.receive(BLAST_RESYNC_CLEARED_BY)).toBe(true);
  });

  it('reports settled only once every sent word is acked', () => {
    const { result } = renderHook(() => useBlastServerSync({ enabled: true, username: 'ana', onRequestBoard: vi.fn() }));
    act(() => result.current.noteSubmit());
    expect(result.current.isSettled()).toBe(false);
    act(() => { result.current.receive('ana'); });
    expect(result.current.isSettled()).toBe(true);
  });

  it('does not ask when the word is acked in time', () => {
    const onRequestBoard = vi.fn();
    const { result } = renderHook(() => useBlastServerSync({ enabled: true, username: 'ana', onRequestBoard }));

    act(() => result.current.noteSubmit());
    expect(result.current.receive('ana')).toBe(true);
    act(() => { vi.advanceTimersByTime(BLAST_RESYNC_AFTER_MS * 2); });

    expect(onRequestBoard).not.toHaveBeenCalled();
  });

  it('applies every snapshot unchanged when disabled (solo / quick-play)', () => {
    const onRequestBoard = vi.fn();
    const { result } = renderHook(() => useBlastServerSync({ enabled: false, username: 'ana', onRequestBoard }));

    act(() => { result.current.noteSubmit(); result.current.noteSubmit(); });
    expect(result.current.receive('ana')).toBe(true);
    act(() => { vi.advanceTimersByTime(BLAST_RESYNC_AFTER_MS * 2); });
    expect(onRequestBoard).not.toHaveBeenCalled();
  });

  describe('Shuffle', () => {
    it('asks again when no fresh board comes back (rate-limited, inside the refresh window, lock held), and stops once one does', () => {
      const onRequestShuffle = vi.fn();
      const { result } = renderHook(() => useBlastServerSync({ enabled: true, username: 'ana', onRequestBoard: vi.fn(), onRequestShuffle, shuffleWanted: true }));

      act(() => result.current.requestShuffle());
      expect(onRequestShuffle).toHaveBeenCalledTimes(1);

      act(() => { result.current.receive(BLAST_RESYNC_CLEARED_BY); });
      act(() => { vi.advanceTimersByTime(BLAST_RESYNC_AFTER_MS + 1); });
      expect(onRequestShuffle).toHaveBeenCalledTimes(2);

      act(() => { result.current.receive(BLAST_REGEN_CLEARED_BY); });
      act(() => { vi.advanceTimersByTime(BLAST_RESYNC_AFTER_MS * 3); });
      expect(onRequestShuffle).toHaveBeenCalledTimes(2);
    });

    it('does not stack requests when Shuffle is tapped again while one is waiting', () => {
      const onRequestShuffle = vi.fn();
      const { result } = renderHook(() => useBlastServerSync({ enabled: true, username: 'ana', onRequestBoard: vi.fn(), onRequestShuffle, shuffleWanted: true }));
      act(() => { result.current.requestShuffle(); result.current.requestShuffle(); });
      expect(onRequestShuffle).toHaveBeenCalledTimes(1);
    });
  });

  describe('Shuffle loop', () => {
    const setup = (wanted: { v: boolean }) => {
      const onRequestShuffle = vi.fn();
      const hook = renderHook(({ w }) => useBlastServerSync({ enabled: true, username: 'ana', onRequestBoard: vi.fn(), onRequestShuffle, shuffleWanted: w }), { initialProps: { w: wanted.v } });
      return { onRequestShuffle, hook };
    };

    it('keeps asking on a slow beat after the quick asks run out, until a fresh board lands', () => {
      const { onRequestShuffle, hook } = setup({ v: true });
      act(() => hook.result.current.requestShuffle());
      act(() => { vi.advanceTimersByTime(BLAST_RESYNC_AFTER_MS * 5 + 10); });
      const afterQuick = onRequestShuffle.mock.calls.length;
      act(() => { vi.advanceTimersByTime(30_000); });
      expect(onRequestShuffle.mock.calls.length).toBeGreaterThan(afterQuick);
      act(() => { hook.result.current.receive(BLAST_REGEN_CLEARED_BY); });
      const atRegen = onRequestShuffle.mock.calls.length;
      act(() => { vi.advanceTimersByTime(30_000); });
      expect(onRequestShuffle.mock.calls.length).toBe(atRegen);
    });

    it('a reconnect board does not end the wait while the board is still stuck', () => {
      const { onRequestShuffle, hook } = setup({ v: true });
      act(() => hook.result.current.requestShuffle());
      act(() => { hook.result.current.receive('__server_reconnect__'); });
      act(() => { vi.advanceTimersByTime(BLAST_RESYNC_AFTER_MS + 1); });
      expect(onRequestShuffle).toHaveBeenCalledTimes(2);
    });

    it('stops asking once the board is live again, the round ends or the round pauses', () => {
      const { onRequestShuffle, hook } = setup({ v: true });
      act(() => hook.result.current.requestShuffle());
      hook.rerender({ w: false });
      act(() => { vi.advanceTimersByTime(60_000); });
      expect(onRequestShuffle).toHaveBeenCalledTimes(1);
    });

    it('a keep-waiting reply never snaps back words in flight, but repairs a drifted board when nothing is pending', () => {
      const { hook } = setup({ v: true });
      expect(hook.result.current.receive(BLAST_SHUFFLE_WAIT_CLEARED_BY)).toBe(true);
      act(() => hook.result.current.noteSubmit());
      let apply = true;
      act(() => { apply = hook.result.current.receive(BLAST_SHUFFLE_WAIT_CLEARED_BY); });
      expect(apply).toBe(false);
      expect(hook.result.current.isSettled()).toBe(false);
    });
  });
});
