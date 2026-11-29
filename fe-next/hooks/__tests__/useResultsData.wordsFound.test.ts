// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useResultsData } from '../useResultsData';

const word = (w: string, over: Record<string, unknown> = {}) => ({ word: w, score: 4, validated: true, isDuplicate: false, ...over });

describe('useResultsData words found count', () => {
  it('Given a shared-board mode where scored words come back flagged as shared, counts every word that scored', () => {
    const { result } = renderHook(() =>
      useResultsData({
        finalScores: [
          {
            username: 'ana',
            score: 30,
            allWords: [word('cat', { isDuplicate: true }), word('dog', { isDuplicate: true }), word('xyz', { validated: false, score: 0 })],
          },
        ] as never,
        username: 'ana',
        gameDuration: 90,
        gameMode: 'blast',
      }),
    );
    expect(result.current.sortedScores[0].wordsFoundCount).toBe(2);
  });

  it('Given classic, a duplicate that scored nothing is not counted', () => {
    const { result } = renderHook(() =>
      useResultsData({
        finalScores: [
          { username: 'ana', score: 4, allWords: [word('cat'), word('dog', { isDuplicate: true, score: 0 })] },
        ] as never,
        username: 'ana',
        gameDuration: 90,
        gameMode: 'classic',
      }),
    );
    expect(result.current.sortedScores[0].wordsFoundCount).toBe(1);
  });
});
