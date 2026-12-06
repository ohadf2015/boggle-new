import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useStuckCoachBoardPath } from '../useStuckCoachBoardPath';

const GRID = [
  ['T', 'I', 'X'],
  ['Q', 'Z', 'M'],
  ['Q', 'Q', 'E'],
];

describe('useStuckCoachBoardPath', () => {
  it('Given the coach is up with a word on the board, Then it returns that word\'s cells in order', () => {
    const { result } = renderHook(() => useStuckCoachBoardPath({ visible: true, exampleWord: 'time' }, GRID, 'en'));
    expect(result.current).toEqual([{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 1, col: 2 }, { row: 2, col: 2 }]);
  });

  it('Given the coach is hidden, Then nothing is lit', () => {
    const { result } = renderHook(() => useStuckCoachBoardPath({ visible: false, exampleWord: 'time' }, GRID, 'en'));
    expect(result.current).toBeUndefined();
  });

  it('Given a word that is not on the board, Then nothing is lit', () => {
    const { result } = renderHook(() => useStuckCoachBoardPath({ visible: true, exampleWord: 'zebra' }, GRID, 'en'));
    expect(result.current).toBeUndefined();
  });
});
