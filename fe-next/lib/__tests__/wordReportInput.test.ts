import { describe, it, expect } from 'vitest';
import { normalizeReportedLanguage, normalizeReportedWord } from '../wordReportInput';

describe('normalizeReportedWord', () => {
  it('lowercases and trims plausible words in any script', () => {
    expect(normalizeReportedWord('  HELLO ')).toBe('hello');
    expect(normalizeReportedWord('שלום')).toBe('שלום');
    expect(normalizeReportedWord('ひらがな')).toBe('ひらがな');
    expect(normalizeReportedWord('привет')).toBe('привет');
    expect(normalizeReportedWord("don't")).toBe("don't");
    expect(normalizeReportedWord('well-known')).toBe('well-known');
  });

  it('rejects non-strings, empty, and oversized input', () => {
    expect(normalizeReportedWord(undefined)).toBeNull();
    expect(normalizeReportedWord(42)).toBeNull();
    expect(normalizeReportedWord({})).toBeNull();
    expect(normalizeReportedWord('   ')).toBeNull();
    expect(normalizeReportedWord('a'.repeat(33))).toBeNull();
    expect(normalizeReportedWord('a'.repeat(32))).toBe('a'.repeat(32));
  });

  it('rejects markup, whitespace, digits and control characters', () => {
    expect(normalizeReportedWord('<script>alert(1)</script>')).toBeNull();
    expect(normalizeReportedWord('two words')).toBeNull();
    expect(normalizeReportedWord('abc123')).toBeNull();
    expect(normalizeReportedWord('abc\u0000def')).toBeNull();
    expect(normalizeReportedWord('abc\ndef')).toBeNull();
  });
});

describe('normalizeReportedLanguage', () => {
  it('accepts shipped languages case-insensitively', () => {
    expect(normalizeReportedLanguage('en')).toBe('en');
    expect(normalizeReportedLanguage(' HE ')).toBe('he');
  });

  it('rejects unknown or non-string languages', () => {
    expect(normalizeReportedLanguage('xx')).toBeNull();
    expect(normalizeReportedLanguage('')).toBeNull();
    expect(normalizeReportedLanguage('en; drop table')).toBeNull();
    expect(normalizeReportedLanguage('x'.repeat(5000))).toBeNull();
    expect(normalizeReportedLanguage(null)).toBeNull();
  });
});
