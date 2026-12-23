import { describe, expect, it } from 'vitest';
import en from '../rarest/data/en.json';
import he from '../rarest/data/he.json';
import { buildReveal } from '../rarest/reveal';
import { crowdFor, rarityPoints, ESTIMATE_WEIGHT, MemoryTally } from '../rarest/crowd';
import { judge, normalizeAnswer, spelled } from '../rarest/words';
import { PERSONAS } from '../personas';
import { planBot } from '../rarest/bots';
import { pickClues } from '../rarest/game';
import type { ClueData, ClueFile } from '../rarest/types';

const EN = (en as unknown as ClueFile).clues;
const HE = (he as unknown as ClueFile).clues;
const find = (list: ClueData[], id: string) => list.find((c) => c.id === id)!;
const never = () => false;

describe('judging an answer', () => {
  const animal = find(EN, 'animal');
  it('takes plurals and capitals as the same animal', () => {
    expect(judge('Dogs', animal, 'en', never)).toEqual({ ok: true, word: 'dog' });
    expect(judge('FOXES', animal, 'en', never)).toEqual({ ok: true, word: 'fox' });
    expect(judge('guppies', animal, 'en', never)).toEqual({ ok: true, word: 'guppy' });
  });
  it('explains a no', () => {
    expect(judge('table', animal, 'en', never)).toEqual({ ok: false, why: 'unknown' });
    const cat = find(EN, 'contains-cat');
    expect(judge('dog', cat, 'en', never)).toEqual({ ok: false, why: 'no-fit' });
    expect(judge('cat', cat, 'en', never)).toEqual({ ok: false, why: 'is-clue' });
    expect(judge('scatty', cat, 'en', never)).toEqual({ ok: false, why: 'unknown' });
    expect(judge('scatty', cat, 'en', (w) => w === 'scatty')).toEqual({ ok: true, word: 'scatty' });
  });
  it('is not fooled by words that live on every object', () => {
    expect(judge('constructor', animal, 'en', never).ok).toBe(false);
  });
  it('handles Hebrew final letters, spaces and the leading ה', () => {
    expect(normalizeAnswer('חתולים')).toBe('חתולימ');
    const country = find(HE, 'country');
    const v = judge('דרום אפריקה', country, 'he', never);
    expect(v).toMatchObject({ ok: true });
    if (v.ok) expect(spelled(v.word, country)).toBe('דרום אפריקה');
    expect(judge('הכלב', find(HE, 'animal'), 'he', never)).toMatchObject({ ok: true, word: 'כלב' });
    expect(spelled(normalizeAnswer('סין'), country)).toBe('סין');
  });
});

describe('the crowd', () => {
  it('every clue describes about 1,000 people and never more', () => {
    for (const c of [...EN, ...HE]) {
      const sum = Object.values(c.crowd).reduce((a, b) => a + b, 0);
      expect(sum, c.id).toBeGreaterThan(900);
      expect(sum, c.id).toBeLessThanOrEqual(1000);
      expect(Object.keys(c.crowd).every((w) => w === normalizeAnswer(w)), c.id).toBe(true);
    }
  });
  it('moves from the estimate to what players really say', () => {
    const c = find(EN, 'animal');
    const tally = new MemoryTally();
    const guess = crowdFor(c, tally.get('k')).count('axolotl');
    for (let i = 0; i < ESTIMATE_WEIGHT; i++) tally.add('k', 'axolotl');
    const mixed = crowdFor(c, tally.get('k'));
    expect(mixed.real).toBe(ESTIMATE_WEIGHT);
    expect(guess).toBeLessThan(5);
    expect(mixed.count('axolotl')).toBeGreaterThan(490);
    expect(mixed.count('dog')).toBeLessThan(crowdFor(c, new Map()).count('dog'));
  });
  it('pays more the rarer the word', () => {
    expect(rarityPoints(0)).toBe(100);
    expect(rarityPoints(999)).toBe(1);
    expect(rarityPoints(3)).toBeGreaterThan(rarityPoints(30));
  });
});

describe('the reveal', () => {
  const c = find(EN, 'animal');
  const crowd = crowdFor(c, new Map());
  const show = (words: string[], double = false) => buildReveal(c, crowd, words.map((word, i) => ({ seat: `s${i}`, word })), double);

  it('drops players from the most common word to the rarest', () => {
    const r = show(['axolotl', 'dog', 'horse']);
    const drops = r.beats.filter((b) => b.k === 'out' || b.k === 'last');
    expect(drops.map((b) => 'word' in b && b.word)).toEqual(['dog', 'horse', 'axolotl']);
    expect(r.rows.find((x) => x.best)?.seat).toBe('s0');
  });
  it('only ever counts down, in order, and ends on the last word', () => {
    for (const words of [['axolotl', 'dog', 'horse', 'cat', 'newt', 'lion', 'bear', 'eel'], ['dog'], ['yak', 'yak'], ['', '']]) {
      const r = show(words);
      for (let i = 1; i < r.beats.length; i++) {
        expect(r.beats[i].at).toBeGreaterThan(r.beats[i - 1].at);
        expect(r.beats[i].left).toBeLessThanOrEqual(r.beats[i - 1].left);
      }
      expect(r.length).toBeLessThan(24_000);
    }
  });
  it('halves a shared word and takes away its bonus', () => {
    const r = show(['newt', 'newt', 'dog']);
    expect(r.rows[0]).toMatchObject({ snap: true, best: false });
    expect(r.rows[0].points).toBe(Math.round(rarityPoints(crowd.count('newt')) / 2));
  });
  it('doubles the last round and pays nothing for silence', () => {
    expect(show(['newt', 'dog'], true).rows[0].points).toBe(show(['newt', 'dog']).rows[0].points * 2);
    expect(show(['', 'dog']).rows[0].points).toBe(0);
  });
});

describe('bots', () => {
  const crowd = crowdFor(find(EN, 'animal'), new Map());
  const average = (skill: number) => {
    let sum = 0;
    let seed = 3;
    const rng = () => ((seed = (seed * 48271) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 400; i++) sum += rarityPoints(crowd.count(planBot({ ...PERSONAS[0], skill, blank: 0 }, crowd, 25_000, rng).word));
    return sum / 400;
  };
  it('differ in skill the way their numbers say', () => {
    const [low, mid, high] = [average(0.2), average(0.55), average(0.95)];
    expect(low).toBeLessThan(mid);
    expect(mid).toBeLessThan(high);
    expect(high).toBeLessThan(97);
  });
  it('always answer inside the round, letter by letter', () => {
    for (const p of PERSONAS) {
      for (let i = 0; i < 60; i++) {
        const plan = planBot({ ...p, blank: 0 }, crowd, 25_000, Math.random);
        expect(plan.lockAt).toBeLessThan(25_000);
        expect(plan.lockAt).toBeGreaterThan(1000);
        for (let k = 1; k < plan.typing.length; k++) expect(plan.typing[k].at).toBeGreaterThan(plan.typing[k - 1].at);
      }
    }
  });
});

describe('choosing clues', () => {
  it('never repeats a clue and prefers ones not just played', () => {
    const first = pickClues(EN, new Set(), Math.random);
    expect(new Set(first.map((c) => c.id)).size).toBe(5);
    expect(first.map((c) => c.kind)).toEqual(['list', 'rule', 'list', 'rule', 'list']);
    const recent = new Set(first.map((c) => c.id));
    expect(pickClues(EN, recent, Math.random).some((c) => recent.has(c.id))).toBe(false);
  });
});
