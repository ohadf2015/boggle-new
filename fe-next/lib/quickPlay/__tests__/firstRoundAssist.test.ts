/**
 * Uncoached first rounds leave in ~4s (PostHog Dec 3–10: median bail 4s on
 * classic/wheel, clock completion at 60–120s). The assist names one short
 * word and shortens the clock so the round can finish. Coach seeds already
 * have their own hint and must not be rewritten.
 */
import { describe, expect, it } from 'vitest';
import {
  FIRST_ROUND_NO_WORD_FINISH_SEC,
  isFirstRoundAssist,
  starterHintWord,
  withFirstRoundAssist,
} from '../firstRoundAssist';

describe('starterHintWord', () => {
  it('picks the shortest swipeable word, not a long one', () => {
    expect(starterHintWord(['elephant', 'cat', 'wet', 'tone'], { mode: 'classic' })).toBe('cat');
  });

  it('does not spoil a word-hunt target', () => {
    expect(starterHintWord(['cat', 'tone', 'wet'], { mode: 'word-hunt', targetWord: 'CAT' })).toBe('wet');
  });

  it('is undefined when the only word is the hunt target', () => {
    expect(starterHintWord(['cat'], { mode: 'word-hunt', targetWord: 'cat' })).toBeUndefined();
  });

  it('falls back to a longer word when nothing is 3–5 letters', () => {
    expect(starterHintWord(['elephant', 'captain'], { mode: 'blast' })).toBe('captain');
  });
});

describe('withFirstRoundAssist', () => {
  const full = {
    coach: false,
    hintWord: 'wet',
    durationSec: 60,
    ghosts: [{ name: 'Ada' }],
  };

  it('shortens the clock and drops the race for an uncoached hinted round', () => {
    expect(isFirstRoundAssist(full)).toBe(true);
    expect(withFirstRoundAssist(full)).toEqual({
      coach: false,
      hintWord: 'wet',
      durationSec: FIRST_ROUND_NO_WORD_FINISH_SEC,
      ghosts: [],
    });
  });

  it('does not touch a coached round (that path already finishes on its own)', () => {
    const coach = { ...full, coach: true, durationSec: 45 };
    expect(isFirstRoundAssist(coach)).toBe(false);
    expect(withFirstRoundAssist(coach)).toBe(coach);
  });

  it('does not touch a round with no starter word', () => {
    const plain = { durationSec: 120, ghosts: [{ name: 'Ada' }] };
    expect(withFirstRoundAssist(plain)).toBe(plain);
  });
});
