import { describe, expect, it } from 'vitest';
import { CELLS, NEAR, SIDE, makeBoard, turned } from '../classic/board';
import { pointsFor } from '../blast/game';
import en from '../globe/data/en.json';
import he from '../globe/data/he.json';
import { Lexicon } from '../globe/lexicon';
import { normalizeAnswer } from '../letters';
import { MemoryTally } from '../rarest/crowd';
import { Room } from '../room';
import { FIND_MS, RUSH_MS } from '../timing';
import type { Fx, Result, RoomView } from '../types';

const words = { en: new Lexicon(en.words), he: new Lexicon(he.words) };
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const LOOK = { color: 0, hat: 0 };

describe('the board', () => {
  it.each(['en', 'he'] as const)('is full of everyday words in %s, long ones too', (lang) => {
    const rng = dice(4);
    for (let n = 0; n < 25; n++) {
      const b = makeBoard(words[lang], rng);
      expect(b.letters.every((c) => c.length === 1)).toBe(true);
      expect(b.words.length).toBeGreaterThan(40);
      expect(b.words.some((w) => w.word.length >= 5)).toBe(true);
      for (const { word, path } of b.words) {
        expect(path.map((i) => b.letters[i]).join('')).toBe(word);
        expect(new Set(path).size).toBe(path.length);
        path.slice(1).forEach((i, k) => expect(NEAR[path[k]]).toContain(i));
      }
    }
  });
  it('keeps every neighbour a neighbour when it turns, and is back after four turns', () => {
    const near = (a: { c: number; r: number }, b: { c: number; r: number }) => Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)) === 1;
    for (let q = 0; q < 4; q++) {
      expect(new Set(Array.from({ length: CELLS }, (_, i) => { const p = turned(i, q); return p.c * SIDE + p.r; })).size).toBe(CELLS);
      for (let i = 0; i < CELLS; i++) for (const n of NEAR[i]) expect(near(turned(i, q), turned(n, q))).toBe(true);
    }
    expect(turned(7, 4)).toEqual(turned(7, 0));
    expect(turned(7, -1)).toEqual(turned(7, 3));
  });
});

function setup({ seed = 7, bots = 0, lang = 'en' as 'en' | 'he' } = {}) {
  let now = 0;
  const room = new Room({ code: 'ABCD', now: 0, lang, clues: [], tally: new MemoryTally(), lexicon: words[lang], isWord: () => false, rng: dice(seed) });
  const fx: Fx[] = [];
  const run = (ms: number) => { for (const end = now + ms; now < end; ) { room.tick((now += 100)); fx.push(...room.takeFx()); } };
  const me = room.join('k1', { name: 'Noa', look: LOOK }, now)!;
  const act = (a: Parameters<Room['act']>[1], who = me): Result => { const r = room.act(who, a, now); fx.push(...room.takeFx()); return r; };
  const view = (id = me): RoomView => room.view(id, now);
  const score = (id: string) => view().seats.find((s) => s.id === id)!.score;
  const until = (name: string) => { for (let i = 0; i < 4000 && view().phase.name !== name; i++) run(100); return view(); };
  act({ t: 'game', game: 'classic' });
  act({ t: 'bots', n: bots });
  run(bots * 2000 + 100);
  const start = () => { for (const s of view().seats) if (!s.bot) act({ t: 'ready', on: true }, s.id); return until('find'); };
  /** Everyday words on the board, away from the gold unless it is wanted. */
  const open = (gold = false) => words[lang].all([...view().classic!.letters], NEAR).filter((w) => w.path.includes(view().classic!.gold!) === gold);
  const join = (key: string) => room.join(key, { name: key, look: LOOK }, now)!;
  return { room, act, run, until, view, score, start, open, join, me, fx };
}

describe('a game of Classic', () => {
  it('gives everybody the same letters, and pays for a word once', () => {
    const r = setup();
    const dan = r.join('dan');
    r.start();
    expect(r.view(dan).classic!.letters).toBe(r.view().classic!.letters);
    const [w] = r.open().filter((x) => x.word.length === 4);
    expect(r.act({ t: 'feel', ids: w.path })).toEqual({ ok: true, word: true });
    expect(r.act({ t: 'pop', ids: w.path })).toEqual({ ok: true });
    expect(r.score(r.me)).toBe(pointsFor(4));
    expect(r.act({ t: 'feel', ids: w.path })).toEqual({ ok: true, word: false });
    expect(r.act({ t: 'pop', ids: w.path })).toEqual({ ok: false, why: 'used' });
    // The same word is still there for somebody else.
    expect(r.act({ t: 'pop', ids: w.path }, dan)).toEqual({ ok: true });
  });
  it('refuses letters that do not touch, repeats, places off the board and short words', () => {
    const r = setup();
    r.start();
    for (const ids of [[0, CELLS - 1, 1], [0, 1, 0], [0, 1, 400]]) expect(r.act({ t: 'pop', ids })).toEqual({ ok: false, why: 'bad-request' });
    expect(r.act({ t: 'pop', ids: [0, 1] })).toEqual({ ok: false, why: 'too-short' });
  });
  it('doubles a word through the gold, and moves the gold somewhere else', () => {
    const r = setup();
    r.start();
    const { gold } = r.view().classic!;
    const [w] = r.open(true);
    r.act({ t: 'pop', ids: w.path });
    expect(r.score(r.me)).toBe(pointsFor(w.word.length) * 2);
    expect(r.fx.findLast((f) => f.k === 'find')).toMatchObject({ gold: true, n: w.word.length });
    expect(r.view().classic!.gold).not.toBe(gold);
    expect(w.path).not.toContain(r.view().classic!.gold);
  });
  it('moves gold that nobody takes', () => {
    const r = setup();
    const { gold } = r.start().classic!;
    r.run(21_000);
    expect(r.view().classic!.gold).not.toBe(gold);
  });
  it('counts double in the last stretch', () => {
    const r = setup();
    r.start();
    r.run(FIND_MS - RUSH_MS + 500);
    const [w] = r.open();
    r.act({ t: 'pop', ids: w.path });
    expect(r.score(r.me)).toBe(pointsFor(w.word.length) * 2);
  });
  it('never tells the others which word somebody found', () => {
    const r = setup();
    const dan = r.join('dan');
    r.start();
    const w = r.open().find((x) => x.word.length === 5)!;
    r.act({ t: 'pop', ids: w.path });
    expect(JSON.stringify([r.fx, r.view(dan).classic!.found])).not.toContain(w.word);
    expect(r.view().classic!.found[0]).toMatchObject({ only: true });
  });
  it('says so as soon as a word is not mine alone any more', () => {
    const r = setup();
    const dan = r.join('dan');
    r.start();
    const [w] = r.open();
    r.act({ t: 'pop', ids: w.path });
    r.act({ t: 'pop', ids: w.path }, dan);
    expect(r.view().classic!.found[0].only).toBe(false);
  });
  it('ends with the words only one player found, which count again, and one nobody found', () => {
    const r = setup();
    const dan = r.join('dan');
    r.start();
    const [both, mine, more] = r.open().filter((w) => w.word.length === 4);
    const his = r.open().find((w) => w.word.length === 3)!;
    for (const w of [both, mine, more]) r.act({ t: 'pop', ids: w.path });
    for (const w of [both, his]) r.act({ t: 'pop', ids: w.path }, dan);
    const v = r.until('only');
    const [a, b] = [r.score(r.me), r.score(dan)];
    const { beats, missed } = v.classic!.reveal!;
    expect(beats.map((x) => [x.seat, x.n, x.bonus])).toEqual([[dan, 1, 3], [r.me, 2, 12]]);
    expect(normalizeAnswer(missed!.word).length).toBeGreaterThanOrEqual(5);
    r.run(beats[0].at + 150);
    expect([r.score(r.me), r.score(dan)]).toEqual([a, b + 3]);
    const end = r.until('finale');
    expect([r.score(r.me), r.score(dan)]).toEqual([a + 12, b + 3]);
    expect(end.classic!.finale!.order[0]).toBe(r.me);
    expect(end.classic!.finale!.best[r.me]).toMatchObject({ only: true, words: 3 });
    expect(end.classic!.finale!.awards.map((x) => x.kind)).toContain('only');
  });
  it('has nothing to compare for somebody who plays alone', () => {
    const r = setup();
    r.start();
    r.act({ t: 'pop', ids: r.open()[0].path });
    expect(r.until('only').classic!.reveal!.beats).toEqual([]);
    const before = r.score(r.me);
    const end = r.until('finale').classic!.finale!;
    expect(r.score(r.me)).toBe(before);
    expect(end.best[r.me].only).toBe(false);
    expect(end.awards.map((a) => a.kind)).not.toContain('only');
  });
  it('lets a friend in while it runs, and forgets the words of one who leaves', () => {
    const r = setup();
    r.start();
    r.run(5000);
    const dan = r.join('dan');
    expect(r.view().seats.find((s) => s.id === dan)!.waiting).toBe(false);
    const [w] = r.open();
    r.act({ t: 'pop', ids: w.path });
    r.act({ t: 'pop', ids: w.path }, dan);
    r.room.leave(dan, 0);
    expect(r.view().classic!.found[0].only).toBe(true);
  });
  it('shows a newcomer a word, and hides it once they found one', () => {
    const r = setup();
    r.start();
    r.run(1600);
    const { hint, letters } = r.view().classic!;
    expect(words.en.has(hint!.map((i) => letters[i]).join(''))).toBe(true);
    r.act({ t: 'pop', ids: hint! });
    expect(r.view().classic!.hint).toBeNull();
  });
  it.each(['en', 'he'] as const)('has bots that play a fair game in %s and end on a podium', (lang) => {
    const r = setup({ bots: 5, lang });
    r.start();
    const end = r.until('finale');
    const bots = end.seats.filter((s) => s.bot);
    expect(bots).toHaveLength(5);
    for (const b of bots) {
      expect(b.score).toBeGreaterThan(40);
      expect(b.score).toBeLessThan(400);
    }
  });
});
