// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest';
import { generateChallengeShareUrl } from './shareUtils';
import { parseRivalFromParams } from './rivalChallenge';
import type { WordHuntResult } from './types';

describe('generateChallengeShareUrl', () => {
  const mockResult: WordHuntResult = {
    language: 'en',
    puzzleNumber: 42,
    solved: true,
    attemptsUsed: 5,
    score: 250,
    displayName: 'Alice',
    timeSeconds: 120,
  };

  beforeEach(() => {
    // Mock window.location.origin
    Object.defineProperty(window, 'location', {
      value: {
        origin: 'https://lexiclash.live',
      },
      writable: true,
    });
  });

  it('should generate URL with sender score for challenge', () => {
    const url = generateChallengeShareUrl(mockResult, mockResult.displayName, mockResult.score);

    expect(url).toContain('whName=Alice');
    expect(url).toContain('whScore=250');
    expect(url).toContain('whPuzzle=42');
    expect(url).toContain('/en/daily');
    expect(url).not.toContain('whId');
    expect(url).not.toContain('whEmoji');
  });

  it('should encode URL params correctly', () => {
    const result = { ...mockResult, displayName: 'Alice & Bob' };
    const url = generateChallengeShareUrl(result, result.displayName, result.score);

    // Should handle special characters
    expect(url).toContain('whName=');
    expect(url).toContain('/en/daily');
  });

  it('should include streak param if provided', () => {
    const url = generateChallengeShareUrl(mockResult, mockResult.displayName, mockResult.score, 7);

    expect(url).toContain('whStreak=7');
  });

  it('should handle zero score', () => {
    const url = generateChallengeShareUrl(mockResult, mockResult.displayName, 0);

    expect(url).toContain('whScore=0');
  });

  it('should respect siteUrl override', () => {
    const url = generateChallengeShareUrl(
      mockResult,
      mockResult.displayName,
      mockResult.score,
      undefined,
      'https://example.com'
    );

    expect(url).toContain('https://example.com');
  });

  it('carries a signed-in sender id so the receiver sees their avatar', () => {
    const url = generateChallengeShareUrl(mockResult, 'Alice', 250, undefined, undefined, 'user-1');
    const params = Object.fromEntries(new URL(url).searchParams.entries());
    expect(parseRivalFromParams(params, 42)).toEqual({ name: 'Alice', score: 250, puzzleNumber: 42, playerId: 'user-1' });
  });
});
