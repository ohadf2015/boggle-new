import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { wordTree } from '@/lib/education/wordTree/wordTree';
import { useTreeGrowth } from '../useTreeGrowth';

const flowers = (n: number) => wordTree(Array.from({ length: n }, () => ({ strength: 'flower' as const, storedStrength: 'flower' as const, due: false })));
const KEY = 'lexiclash.wordTree.seen.u1';

describe('useTreeGrowth', () => {
  beforeEach(() => localStorage.clear());

  it('first visit: shows the tree as it is and remembers it at show time', () => {
    const { result } = renderHook(() => useTreeGrowth('u1', flowers(5)));
    expect(result.current).toMatchObject({ gained: 0, stageUp: false });
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ points: 15, stageIndex: 1 });
  });

  it('grew since last visit: animates from the old points and fires the stage-up once', () => {
    localStorage.setItem(KEY, JSON.stringify({ points: 15, stageIndex: 1 }));
    const { result, rerender } = renderHook(() => useTreeGrowth('u1', flowers(12)));
    expect(result.current).toMatchObject({ gained: 21, fromPoints: 15, stageUp: true });
    act(() => result.current.dismissStageUp());
    expect(result.current.stageUp).toBe(false);
    rerender();
    expect(result.current.stageUp).toBe(false);
    const again = renderHook(() => useTreeGrowth('u1', flowers(12)));
    expect(again.result.current).toMatchObject({ gained: 0, stageUp: false });
  });

  it('a quest end measures growth against the tree before the quest', () => {
    localStorage.setItem(KEY, JSON.stringify({ points: 36, stageIndex: 2 }));
    const { result } = renderHook(() => useTreeGrowth('u1', flowers(14), flowers(12)));
    expect(result.current).toMatchObject({ gained: 6, fromPoints: 36, stageUp: false });
  });

  it('a first-ever quest that crosses a stage still celebrates it (no marker yet: the quest start is the baseline)', () => {
    const { result } = renderHook(() => useTreeGrowth('u1', flowers(12), flowers(9)));
    expect(result.current).toMatchObject({ gained: 9, fromPoints: 27, stageUp: true });
  });

  it('remembers the highest stage ever reached: a tree that wilts and regrows does not celebrate that stage again', () => {
    localStorage.setItem(KEY, JSON.stringify({ points: 36, stageIndex: 2 }));
    const wilted = renderHook(() => useTreeGrowth('u1', flowers(8)));
    expect(wilted.result.current.stageUp).toBe(false);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ points: 24, stageIndex: 2 });
    const regrown = renderHook(() => useTreeGrowth('u1', flowers(12)));
    expect(regrown.result.current).toMatchObject({ gained: 12, stageUp: false });
  });

  it('works without storage (blocked or throwing localStorage)', () => {
    const spy = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const { result } = renderHook(() => useTreeGrowth('u1', flowers(12)));
    expect(result.current).toMatchObject({ ready: true, gained: 0, stageUp: false });
    spy.mockRestore();
  });

  it('waits for the tree (null while the memory loads) and for a signed-in student', () => {
    const { result } = renderHook(() => useTreeGrowth('u1', null));
    expect(result.current.ready).toBe(false);
    expect(localStorage.getItem(KEY)).toBeNull();
  });
});
