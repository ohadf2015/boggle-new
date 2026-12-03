import { describe, it, expect } from 'vitest';
import { createGame, spawnEnemy } from '@/shared/td/engine';
import { strikeQuestion } from '../tdQuestion';
import { SAMPLE_WORDS } from '../sampleWords';

describe('strikeQuestion', () => {
  it('Given a warded enemy on the field, then the question asks about its ward and offers that word among three', () => {
    const s = createGame({ seed: 2, words: SAMPLE_WORDS.length });
    const e = spawnEnemy(s, 'brute', { dist: 200, route: 0 });
    e.ward = 4;
    const q = strikeQuestion(SAMPLE_WORDS, s, 0);
    expect(q.index).toBe(4);
    expect(q.answer).toBe(SAMPLE_WORDS[4]);
    expect(q.choices).toHaveLength(3);
    expect(q.choices).toContain(SAMPLE_WORDS[4]!.word);
  });

  it('Given many turns, then the right word lands in every slot', () => {
    const s = createGame({ seed: 2, words: SAMPLE_WORDS.length });
    const slots = new Set(Array.from({ length: 12 }, (_, turn) => {
      const q = strikeQuestion(SAMPLE_WORDS, s, turn);
      return q.choices.indexOf(q.answer.word);
    }));
    expect(slots.size).toBe(3);
  });
});
