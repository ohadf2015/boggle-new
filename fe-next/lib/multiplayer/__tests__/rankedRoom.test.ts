// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { isRankedRoom, rememberRankedRoom } from '../rankedRoom';

describe('rankedRoom', () => {
  beforeEach(() => sessionStorage.clear());

  it('knows only the matched room as ranked', () => {
    expect(isRankedRoom('ABC123')).toBe(false);
    rememberRankedRoom('ABC123');
    expect(isRankedRoom('ABC123')).toBe(true);
    expect(isRankedRoom('XYZ789')).toBe(false);
    expect(isRankedRoom(undefined)).toBe(false);
  });
});
