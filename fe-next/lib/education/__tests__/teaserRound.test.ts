import { describe, expect, it } from 'vitest';
import { LANDING_DEMO_LOCALES, landingDemoBoard } from '../landingDemoBoards';
import { findWordOnBoard } from '../eslCefrDemo';
import { TEASER_ROUND_SECONDS, nextTeaserPath, teaserRanking, teaserWordAt, teaserWordCanGrow } from '../teaserRound';

describe('the sample class round', () => {
  it('can be won in every language, and lost by doing nothing', () => {
    for (const locale of LANDING_DEMO_LOCALES) {
      const { targets } = landingDemoBoard(locale);
      expect(teaserRanking(TEASER_ROUND_SECONDS, targets)[0].id).toBe('you');
      expect(teaserRanking(TEASER_ROUND_SECONDS, [])[3].id).toBe('you');
    }
  });

  it('puts the teacher first on a tie', () => {
    expect(teaserRanking(0, [])[0]).toEqual({ id: 'you', score: 0 });
  });

  it('finds each target once, in tap order, in every language', () => {
    for (const locale of LANDING_DEMO_LOCALES) {
      const { letters, targets } = landingDemoBoard(locale);
      for (const word of targets) {
        const path = findWordOnBoard(letters, word)!.reduce<number[]>((p, i) => nextTeaserPath(p, i), []);
        expect(teaserWordAt(locale, path, [])).toBe(word);
        expect(teaserWordAt(locale, path, [word])).toBeNull();
      }
    }
  });

  it('extends to a neighbour, steps back, and starts again far away', () => {
    expect(nextTeaserPath([0], 1)).toEqual([0, 1]);
    expect(nextTeaserPath([0, 1], 1)).toEqual([0]);
    expect(nextTeaserPath([0, 1], 0)).toEqual([0]);
    expect(nextTeaserPath([0, 1], 15)).toEqual([15]);
    expect(nextTeaserPath([0, 1, 5], 0)).toEqual([0, 1, 5]);
  });

  it('knows a word that can still grow', () => {
    expect(teaserWordCanGrow('en', 'CAT', [])).toBe(true);
    expect(teaserWordCanGrow('en', 'CAT', ['CATS'])).toBe(false);
  });
});
