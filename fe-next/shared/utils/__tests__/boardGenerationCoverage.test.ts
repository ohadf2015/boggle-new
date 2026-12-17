import { describe, expect, it } from 'vitest';
import { generateTableWithEmbeddedWords, isWordOnBoard } from '@/shared/utils/boardGeneration';
import { SPANISH_LETTER_POOL } from '@/shared/constants/spanishLetters';
import { ENGLISH_LETTER_POOL } from '@/shared/constants/englishLetters';
import { boardSeedWord } from '@/shared/utils/wordNormalization';

// A real teacher's list (Dec 16): a tax course with a few very long terms and many short ones.
const TAX_LIST = ['TRIBUTARIO', 'TARIFA', 'Sujetos', 'Exigibilidad', 'contribuyente', 'Exención', 'Compensación', 'Prescripción', 'SENAE', 'SRI', 'PREDIAL', 'MULTA', 'DEUDA', 'FACTURA', 'coactiva', 'ADMINISTRACION', 'BASE', 'IVA'];

function averagePlaced(words: string[], language: 'es' | 'en', pool: string[], deals: number): number {
  const seeds = words.map((w) => boardSeedWord(w, language));
  let total = 0;
  for (let i = 0; i < deals; i++) {
    const grid = generateTableWithEmbeddedWords(6, 6, pool, words, language);
    total += seeds.filter((w) => isWordOnBoard(w, grid, language)).length;
  }
  return total / deals;
}

describe('generateTableWithEmbeddedWords lesson-word coverage', () => {
  it('given a list with a few very long words, when dealt, then the board still carries most of the short ones', () => {
    // Longest-first alone filled the 6x6 board with the 13- and 14-letter terms and averaged ~4.5 of 18 words.
    expect(averagePlaced(TAX_LIST, 'es', SPANISH_LETTER_POOL, 40)).toBeGreaterThanOrEqual(7);
  });

  it('given a short list that fits, when dealt, then every word is on the board', () => {
    const words = ['cat', 'dog', 'sun', 'tree', 'bird'];
    for (let i = 0; i < 20; i++) {
      const grid = generateTableWithEmbeddedWords(6, 6, ENGLISH_LETTER_POOL, words, 'en');
      for (const w of words) expect(isWordOnBoard(w.toUpperCase(), grid, 'en')).toBe(true);
    }
  });
});
