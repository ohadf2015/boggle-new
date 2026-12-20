import { describe, it, expect } from 'vitest';
import { cardAskAfterClassGame } from '../accessTrialCheckout';
import { postGameKeepProCopy, showPostGameKeepPro } from '../postGameKeepProCopy';

const END = '2027-01-03T12:00:00.000Z';
const NOW = Date.parse('2026-12-20T12:00:00.000Z');

describe('cardAskAfterClassGame', () => {
  it('opens the keep-Pro ask early for a teacher who ran a real class game', () => {
    expect(cardAskAfterClassGame('too_early', true)).toBe('ending_soon');
  });

  it('leaves every other timing alone', () => {
    expect(cardAskAfterClassGame('too_early', false)).toBe('too_early');
    expect(cardAskAfterClassGame('too_early', null)).toBe('too_early');
    expect(cardAskAfterClassGame('access_ended', true)).toBe('access_ended');
    expect(cardAskAfterClassGame('no_access_window', true)).toBe('no_access_window');
  });
});

describe('postGameKeepProCopy', () => {
  it.each(['en', 'he', 'es', 'sv', 'ja', 'ru'])('%s names the price and the first charge day, with no raw placeholder', (locale) => {
    const copy = postGameKeepProCopy(locale, END);
    expect(copy.body).toContain('$9');
    for (const text of [copy.title, copy.body, copy.cta, copy.year]) expect(text).not.toMatch(/\{\w+\}/);
  });

  it('Hebrew reads right to left', () => {
    expect(postGameKeepProCopy('he', END).dir).toBe('rtl');
    expect(postGameKeepProCopy('en', END).dir).toBeUndefined();
  });

  it('falls back to English for an unknown locale', () => {
    expect(postGameKeepProCopy('fr', END).cta).toBe('Keep Pro');
  });
});

describe('showPostGameKeepPro', () => {
  const base = { known: true, hasPro: false, trialUsed: false, accessTrialExpires: END, students: 5, minStudents: 2, practice: false, nowMs: NOW };

  it('shows for a free teacher in a live window after a real class game', () => {
    expect(showPostGameKeepPro(base)).toBe(true);
  });

  it('hides when the window ended, the trial was used, or the round was not a real class game', () => {
    expect(showPostGameKeepPro({ ...base, nowMs: Date.parse(END) + 1 })).toBe(false);
    expect(showPostGameKeepPro({ ...base, trialUsed: true })).toBe(false);
    expect(showPostGameKeepPro({ ...base, students: 1 })).toBe(false);
    expect(showPostGameKeepPro({ ...base, practice: true })).toBe(false);
    expect(showPostGameKeepPro({ ...base, hasPro: true })).toBe(false);
    expect(showPostGameKeepPro({ ...base, known: false })).toBe(false);
  });
});
