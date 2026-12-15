import { describe, it, expect } from 'vitest';
import { parseRivalFromParams } from './rivalChallenge';

describe('parseRivalFromParams', () => {
  it('should parse an old link that still carries an emoji', () => {
    const result = parseRivalFromParams({
      whName: 'Alice',
      whEmoji: '🎯',
      whScore: '250',
      whPuzzle: '42',
    }, 42);

    expect(result).toEqual({
      name: 'Alice',
      score: 250,
      puzzleNumber: 42,
    });
  });

  it('should return null for missing required params', () => {
    const result = parseRivalFromParams({
      whName: 'Alice',
      // whScore missing
      whPuzzle: '42',
    }, 42);

    expect(result).toBeNull();
  });

  it('should return null when puzzle number is stale (not today)', () => {
    const result = parseRivalFromParams({
      whName: 'Alice',
      whScore: '250',
      whPuzzle: '41', // yesterday's puzzle
    }, 42); // today's puzzle

    expect(result).toBeNull();
  });

  it('should handle non-numeric score gracefully', () => {
    const result = parseRivalFromParams({
      whName: 'Alice',
      whScore: 'invalid',
      whPuzzle: '42',
    }, 42);

    expect(result).toBeNull();
  });

  it('should handle non-numeric puzzle number gracefully', () => {
    const result = parseRivalFromParams({
      whName: 'Alice',
      whScore: '250',
      whPuzzle: 'invalid',
    }, 42);

    expect(result).toBeNull();
  });

  it('should handle empty name as valid', () => {
    const result = parseRivalFromParams({
      whName: '',
      whScore: '250',
      whPuzzle: '42',
    }, 42);

    expect(result).toEqual({
      name: '',
      score: 250,
      puzzleNumber: 42,
    });
  });

  it('should handle zero score', () => {
    const result = parseRivalFromParams({
      whName: 'Alice',
      whScore: '0',
      whPuzzle: '42',
    }, 42);

    expect(result).toEqual({
      name: 'Alice',
      score: 0,
      puzzleNumber: 42,
    });
  });
});
