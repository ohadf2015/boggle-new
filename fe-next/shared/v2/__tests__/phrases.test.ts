import { describe, expect, it } from 'vitest';
import en from '../rarest/data/en.json';
import he from '../rarest/data/he.json';
import { judge, spelled } from '../rarest/words';
import type { ClueFile } from '../rarest/types';

const clue = (lang: 'en' | 'he', id: string) => ((lang === 'en' ? en : he) as unknown as ClueFile).clues.find((c) => c.id === id)!;
const never = () => false;
/** What the screen shows for an answer, or why it was refused. */
const say = (lang: 'en' | 'he', id: string, raw: string, isWord: (w: string) => boolean = never) => {
  const c = clue(lang, id);
  const v = judge(raw, c, lang, isWord);
  return v.ok ? spelled(v.word, c) : v.why;
};

describe('answers of more than one word', () => {
  it('knows everyday two and three word answers, however they are typed', () => {
    expect(say('en', 'animal', 'polar bear')).toBe('polar bear');
    expect(say('en', 'animal', 'Polar-Bears')).toBe('polar bear');
    expect(say('en', 'animal', 'polarbear')).toBe('polar bear');
    expect(say('en', 'animal', 'a praying mantis')).toBe('praying mantis');
    expect(say('en', 'sport', 'table tennis')).toBe('table tennis');
    expect(say('en', 'job', 'fire fighter')).toBe('firefighter');
    expect(say('en', 'country', 'the united states')).toBe('united states');
  });
  it('takes the plural of the first word too', () => {
    expect(say('en', 'job', 'attorneys general')).toBe('unknown');
    expect(say('en', 'animal', 'birds of prey')).toBe('bird of prey');
  });
  it('takes Hebrew phrases with and without ה on either word', () => {
    expect(say('he', 'animal', 'דוב קוטב')).toBe('דוב קוטב');
    expect(say('he', 'animal', 'דוב הקוטב')).toBe('דוב קוטב');
    expect(say('he', 'body', 'בית השחי')).toBe('בית שחי');
    expect(say('he', 'job', 'עורכת דין')).toBe('עורכת דין');
  });
  it('fits listed phrases to a letter clue, but never two words that merely stand side by side', () => {
    const anyWord = () => true;
    expect(say('en', 'contains-cat', 'cat food')).toBe('cat food');
    expect(say('en', 'contains-cat', 'cat table', anyWord)).toBe('unknown');
    expect(say('en', 'contains-cat', 'dog food', anyWord)).toBe('no-fit');
    expect(say('en', 'contains-cat', 'scatter', anyWord)).toBe('scatter');
  });
  it('has clues where the good answers are phrases', () => {
    for (const lang of ['en', 'he'] as const) {
      const lists = ((lang === 'en' ? en : he) as unknown as ClueFile).clues.filter((c) => c.kind === 'list');
      const phrases = lists.map((c) => Object.values(c.show).filter((s) => s.includes(' ')).length);
      expect(phrases.reduce((a, b) => a + b, 0), lang).toBeGreaterThan(300);
      expect(lists.length, lang).toBeGreaterThanOrEqual(14);
    }
  });
});
