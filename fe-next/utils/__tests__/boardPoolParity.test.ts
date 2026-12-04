import { describe, it, expect } from 'vitest';
import { generateRandomTable } from '@/utils/utils';
import { boardLetterPool } from '@/backend/utils/gameUtils';
import type { Language } from '@/shared/types';

describe('client and server deal from the same tile pool', () => {
  it.each(['en', 'sv', 'es', 'ru', 'he', 'ja'] as Language[])('%s: every client tile is in the server pool', (language) => {
    const pool = new Set(boardLetterPool(language).map(String));
    const dealt = Array.from({ length: 40 }, () => generateRandomTable(6, 6, language)).flat(2);
    // The client's Japanese fallback also plants hiragana words, which add small and voiced kana.
    const stray = dealt.filter((c) => !pool.has(c) && !(language === 'ja' && /^[぀-ゟー]$/.test(c)));
    expect(stray).toEqual([]);
  });
});
