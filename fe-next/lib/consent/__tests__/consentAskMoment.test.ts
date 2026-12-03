import { describe, it, expect } from 'vitest';
import { consentAskTrigger, BROWSING_ASK_VISIBLE_MS } from '../consentAskMoment';

describe('consentAskTrigger', () => {
  it('waits on a first page view with no finished game', () => {
    expect(consentAskTrigger({ gamesCompleted: 0, pageViews: 1, visibleMs: 5_000 })).toBeNull();
  });

  it('asks once a game has been finished', () => {
    expect(consentAskTrigger({ gamesCompleted: 1, pageViews: 1, visibleMs: 0 })).toBe('game_completed');
  });

  it('asks a reader who never plays on their second page', () => {
    expect(consentAskTrigger({ gamesCompleted: 0, pageViews: 2, visibleMs: 0 })).toBe('browsing');
  });

  it('asks a reader who stays on one page long enough', () => {
    expect(consentAskTrigger({ gamesCompleted: 0, pageViews: 1, visibleMs: BROWSING_ASK_VISIBLE_MS })).toBe('browsing');
    expect(consentAskTrigger({ gamesCompleted: 0, pageViews: 1, visibleMs: BROWSING_ASK_VISIBLE_MS - 1 })).toBeNull();
  });

  it('names the finished game when both moments hold', () => {
    expect(consentAskTrigger({ gamesCompleted: 3, pageViews: 4, visibleMs: 90_000 })).toBe('game_completed');
  });
});
