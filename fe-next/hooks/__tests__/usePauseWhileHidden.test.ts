// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePauseWhileHidden } from '../usePauseWhileHidden';

function setHidden(hidden: boolean) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') });
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('usePauseWhileHidden', () => {
  afterEach(() => setHidden(false));

  it('Given a running round, when the tab hides the clock pauses, and it resumes when the player comes back', () => {
    const setPaused = vi.fn();
    renderHook(() => usePauseWhileHidden({ active: true, isPaused: false, setPaused }));
    act(() => setHidden(true));
    expect(setPaused).toHaveBeenLastCalledWith(true);
    act(() => setHidden(false));
    expect(setPaused).toHaveBeenLastCalledWith(false);
  });

  it('does not resume a round the player paused themselves', () => {
    const setPaused = vi.fn();
    renderHook(() => usePauseWhileHidden({ active: true, isPaused: true, setPaused }));
    act(() => setHidden(true));
    act(() => setHidden(false));
    expect(setPaused).not.toHaveBeenCalled();
  });

  it('does nothing when no round is running', () => {
    const setPaused = vi.fn();
    renderHook(() => usePauseWhileHidden({ active: false, isPaused: false, setPaused }));
    act(() => setHidden(true));
    expect(setPaused).not.toHaveBeenCalled();
  });
});
