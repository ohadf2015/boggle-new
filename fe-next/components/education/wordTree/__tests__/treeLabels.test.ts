import { describe, expect, it } from 'vitest';
import { wordsToNextLabel } from '../treeLabels';

const t = (key: string) => key;

describe('wordsToNextLabel', () => {
  it('uses the language plural form: Russian one / few / many', () => {
    expect(wordsToNextLabel(t as never, 'ru', 1, 'x')).toBe('wordTree.wordsToNextOne');
    expect(wordsToNextLabel(t as never, 'ru', 3, 'x')).toBe('wordTree.wordsToNextFew');
    expect(wordsToNextLabel(t as never, 'ru', 5, 'x')).toBe('wordTree.wordsToNext');
  });

  it('English and Hebrew: singular at 1, plural otherwise', () => {
    expect(wordsToNextLabel(t as never, 'en', 1, 'x')).toBe('wordTree.wordsToNextOne');
    expect(wordsToNextLabel(t as never, 'he', 2, 'x')).toBe('wordTree.wordsToNext');
    expect(wordsToNextLabel(t as never, 'ja', 1, 'x')).toBe('wordTree.wordsToNext');
  });
});
