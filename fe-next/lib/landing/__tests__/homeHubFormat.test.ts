import { describe, it, expect } from 'vitest';
import { formatLiveShort } from '../homeHubFormat';

describe('formatLiveShort', () => {
  it('leaves sub-1000 counts as plain integers', () => {
    expect(formatLiveShort(0)).toBe('0');
    expect(formatLiveShort(7)).toBe('7');
    expect(formatLiveShort(980)).toBe('980');
    expect(formatLiveShort(999)).toBe('999');
  });

  it('compacts thousands with one decimal, trimming a trailing .0', () => {
    expect(formatLiveShort(1000)).toBe('1k');
    expect(formatLiveShort(1240)).toBe('1.2k');
    expect(formatLiveShort(12000)).toBe('12k');
    expect(formatLiveShort(12500)).toBe('12.5k');
  });

  it('is defensive against negative / non-finite input', () => {
    expect(formatLiveShort(-5)).toBe('0');
    expect(formatLiveShort(Number.NaN)).toBe('0');
    expect(formatLiveShort(Number.POSITIVE_INFINITY)).toBe('0');
  });
});

