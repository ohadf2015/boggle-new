import { describe, it, expect } from 'vitest';
import { limitCombiningMarks, MAX_COMBINING_MARKS_PER_CHAR } from '../namePattern';

describe('limitCombiningMarks', () => {
  it('leaves ordinary names untouched', () => {
    expect(limitCombiningMarks('Maya')).toBe('Maya');
    expect(limitCombiningMarks('נועה')).toBe('נועה');
  });

  it('keeps decomposed accents and script vowel marks', () => {
    const nfd = 'André';
    expect(limitCombiningMarks(nfd)).toBe(nfd);
    const thai = 'สวัสดี';
    expect(limitCombiningMarks(thai)).toBe(thai);
    const hebrewPointed = 'שָׁלוֹם';
    expect(limitCombiningMarks(hebrewPointed)).toBe(hebrewPointed);
  });

  // Given a name that stacks dozens of marks on one letter (renders as a tall column of glyphs),
  // when it is cleaned for display, then each base letter keeps at most the allowed marks.
  it('caps a stack of combining marks on one base character', () => {
    const zalgo = 'A' + '̀́̂̃̄̅̆̇̈̉'.repeat(5) + 'B';
    const out = limitCombiningMarks(zalgo);
    expect(out).toBe('A' + zalgo.slice(1, 1 + MAX_COMBINING_MARKS_PER_CHAR) + 'B');
    expect(Array.from(out).length).toBe(2 + MAX_COMBINING_MARKS_PER_CHAR);
  });

  it('caps stacks on every letter independently', () => {
    const marks = '̀'.repeat(20);
    const out = limitCombiningMarks(`a${marks}b${marks}`);
    expect(out).toBe(`a${'̀'.repeat(MAX_COMBINING_MARKS_PER_CHAR)}b${'̀'.repeat(MAX_COMBINING_MARKS_PER_CHAR)}`);
  });

  it('drops marks with no base letter', () => {
    expect(limitCombiningMarks('̀́')).toBe('');
  });
});
