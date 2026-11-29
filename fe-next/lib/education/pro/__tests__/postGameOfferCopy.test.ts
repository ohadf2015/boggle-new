import { describe, expect, it } from 'vitest';
import { genuineMissedWords, postGameOfferCopy } from '../postGameOfferCopy';
import { resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';

describe('genuineMissedWords', () => {
  it('keeps order, drops blanks, and does not invent extras', () => {
    expect(genuineMissedWords(['  rhythm  ', '', 'believe', 'rhythm', 'library'])).toEqual([
      'rhythm',
      'believe',
      'library',
    ]);
    expect(genuineMissedWords([])).toEqual([]);
  });
});

describe('postGameOfferCopy', () => {
  it('falls back to the generic benefit copy when no missed words are given', () => {
    const generic = resultsTrialCopy('en');
    const copy = postGameOfferCopy('en', []);
    expect(copy.title).toBe(generic.title);
    expect(copy.body).toBe(generic.body);
    expect(copy.body).not.toMatch(/\d+/);
  });

  it('names one or two real missed words and never adds a third', () => {
    const one = postGameOfferCopy('en', ['rhythm']);
    expect(one.title).toBe('This class missed “rhythm”');
    expect(one.title).not.toContain('believe');
    expect(one.body).toContain('Teacher Pro');
    expect(one.body).not.toContain('rhythm');

    const two = postGameOfferCopy('en', ['rhythm', 'believe']);
    expect(two.title).toBe('This class missed “rhythm” and “believe”');
    expect(two.title + two.body).not.toContain('library');
  });

  it('uses the real count for three or more words and only names the first two', () => {
    const copy = postGameOfferCopy('en', ['rhythm', 'believe', 'library', 'necessary']);
    expect(copy.title).toBe('This class missed 4 words');
    expect(copy.body).toContain('“rhythm”');
    expect(copy.body).toContain('“believe”');
    expect(copy.body).not.toContain('library');
    expect(copy.body).not.toContain('necessary');
    expect(copy.title + copy.body).not.toContain('5');
  });

  it('localizes Hebrew, including RTL, and still uses the real words', () => {
    const copy = postGameOfferCopy('he', ['rhythm', 'believe', 'library']);
    expect(copy.dir).toBe('rtl');
    expect(copy.title).toBe('הכיתה הזו פספסה 3 מילים');
    expect(copy.body).toContain('rhythm');
    expect(copy.body).toContain('believe');
    expect(copy.body).toContain('\u2066');
    expect(copy.body).toContain('\u2069');
    expect(copy.body).not.toContain('library');
  });

  it.each(['en', 'he', 'es', 'sv', 'ja', 'ru'] as const)('keeps a hero alt and dismiss label in %s', (locale) => {
    const copy = postGameOfferCopy(locale, ['cat']);
    expect(copy.heroAlt.length).toBeGreaterThan(8);
    expect(copy.dismiss.length).toBeGreaterThan(1);
    expect(copy.title).toContain('cat');
  });
});
