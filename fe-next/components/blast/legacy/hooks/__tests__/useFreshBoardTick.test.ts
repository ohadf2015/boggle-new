// @vitest-environment happy-dom
import { renderHook } from '@testing-library/react';
import { useFreshBoardTick } from '../useFreshBoardTick';

describe('useFreshBoardTick', () => {
  it('ticks once each time a spent board is replaced', () => {
    const { result, rerender } = renderHook(({ spent }) => useFreshBoardTick(true, spent), { initialProps: { spent: false } });
    expect(result.current).toBe(0);
    rerender({ spent: true });
    expect(result.current).toBe(0);
    rerender({ spent: false });
    expect(result.current).toBe(1);
    rerender({ spent: false });
    expect(result.current).toBe(1);
    rerender({ spent: true });
    rerender({ spent: false });
    expect(result.current).toBe(2);
  });

  it('stays still when disabled (solo)', () => {
    const { result, rerender } = renderHook(({ spent }) => useFreshBoardTick(false, spent), { initialProps: { spent: true } });
    rerender({ spent: false });
    expect(result.current).toBe(0);
  });
});
