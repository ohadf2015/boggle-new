import { describe, it, expect } from 'vitest';
import { filterToDictionary } from '../aiWordList';
import { loadWordChecker } from '@/lib/server/dictionarySet';
import type { Language } from '@/lib/supabase/education/types';

async function keptWords(language: Language, words: string[]): Promise<string[]> {
  const isWord = await loadWordChecker(language);
  if (!isWord) throw new Error(`no dictionary for ${language}`);
  return filterToDictionary(words.map((word) => ({ word, definition: '' })), language, isWord, 50).kept.map((e) => e.word);
}

describe('filterToDictionary against the game dictionaries', () => {
  it('Given real and made-up English words, When filtered, Then only the real ones stay', async () => {
    expect(await keptWords('en', ['Ocean', 'glarbix'])).toEqual(['ocean']);
  });

  it('Given an accented Spanish word, When filtered, Then it stays with its accent', async () => {
    expect(await keptWords('es', ['canción', 'xqzlorp'])).toEqual(['canción']);
  });

  it('Given a Hebrew word with niqqud and a final letter, When filtered, Then it stays without niqqud', async () => {
    expect(await keptWords('he', ['שָׁלוֹם'])).toEqual(['שלום']);
  });

  it('Given a hiragana word and a kanji word, When filtered, Then only the hiragana one stays', async () => {
    const kept = await keptWords('ja', ['さくら', '桜']);
    expect(kept).toEqual(['さくら']);
  });
});
