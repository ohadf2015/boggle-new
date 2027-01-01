import { describe, expect, it } from 'vitest';
import { CELLS, NEAR } from '../classic/board';
import en from '../globe/data/en.json';
import he from '../globe/data/he.json';
import { Lexicon } from '../globe/lexicon';
import type { HuntGame } from '../hunt/game';
import { LENGTHS, secrets } from '../hunt/secrets';
import { makeSite } from '../hunt/site';
import { normalizeAnswer } from '../letters';
import { MemoryTally } from '../rarest/crowd';
import { Room } from '../room';
import { DIG_MS, HUNT_MS, LAST_CALL_MS, potAt } from '../timing';
import type { Fx, Result, RoomView } from '../types';

const words = { en: new Lexicon(en.words), he: new Lexicon(he.words) };
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const LOOK = { color: 0, hat: 0 };

describe('the dig site', () => {
  it.each(['en', 'he'] as const)('hides one secret in %s that runs one way, under letters other words can reach', (lang) => {
    const rng = dice(3);
    for (const n of LENGTHS[lang]) {
      const all = secrets(lang, n);
      expect(all.length).toBeGreaterThan(20);
      expect(all.every((w) => w.length === n && normalizeAnswer(w) === w)).toBe(true);
      for (let k = 0; k < 6; k++) {
        const s = makeSite(words[lang], all[Math.floor(rng() * all.length)], rng);
        expect(s.secret.path.map((i) => s.letters[i]).join('')).toBe(s.secret.word);
        s.secret.path.slice(1).forEach((i, at) => expect(NEAR[s.secret.path[at]]).toContain(i));
        expect(new Set(s.secret.path).size).toBe(n);
        expect(s.words.length).toBeGreaterThan(20);
        expect(s.words.some((w) => w.word === s.secret.word)).toBe(false);
        for (const i of s.secret.path) expect(s.words.some((w) => w.path.includes(i))).toBe(true);
      }
    }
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
  const hunt = (id = me) => view(id).hunt!;
  const score = (id: string) => view().seats.find((s) => s.id === id)!.score;
  const until = (name: string) => { for (let i = 0; i < 4000 && view().phase.name !== name; i++) run(100); return view(); };
  act({ t: 'game', game: 'hunt' });
  act({ t: 'bots', n: bots });
  run(bots * 2000 + 100);
  const start = () => { for (const s of view().seats) if (!s.bot) act({ t: 'ready', on: true }, s.id); return until('hunt'); };
  /** What only the room knows. */
  const site = () => (room as unknown as { game: HuntGame }).game.site;
  const dig = (path: readonly number[], who = me) => act({ t: 'pop', ids: [...path] }, who);
  const join = (key: string) => room.join(key, { name: key, look: LOOK }, now)!;
  return { room, act, dig, run, until, view, hunt, score, start, site, join, me, fx };
}

describe('a game of Word Hunt', () => {
  it('covers the board while it counts down, and never says how long the secret is before it starts', () => {
    const r = setup();
    r.act({ t: 'ready', on: true });
    r.until('countdown');
    expect(r.hunt()).toMatchObject({ letters: '', dug: '', slots: [] });
    r.until('hunt');
    expect(r.hunt().letters).toHaveLength(CELLS);
    expect(r.hunt().slots).toEqual(['', '', '', '', '']);
  });
  it('turns the letters of a word gold when they belong to the secret, and pays for each new one', () => {
    const r = setup();
    r.start();
    const { secret, words: all } = r.site();
    const w = all.find((x) => x.path.some((i) => secret.path.includes(i)) && x.path.some((i) => !secret.path.includes(i)))!;
    const hot = w.path.filter((i) => secret.path.includes(i));
    expect(r.act({ t: 'feel', ids: w.path })).toEqual({ ok: true, word: true });
    expect(r.dig(w.path)).toEqual({ ok: true });
    expect(r.score(r.me)).toBe(w.word.length - 2 + hot.length * 4);
    const { dug, slots } = r.hunt();
    for (const i of w.path) expect(dug[i]).toBe(hot.includes(i) ? 'h' : 'c');
    expect(slots.map((c, k) => (c ? secret.path[k] : -1)).filter((i) => i >= 0).sort()).toEqual([...hot].sort());
    expect(r.dig(w.path)).toEqual({ ok: false, why: 'used' });
  });
  it('keeps what I dug up to myself: the others only see how many gold letters I have', () => {
    const r = setup();
    const dan = r.join('dan');
    r.start();
    const { secret, words: all } = r.site();
    const w = all.find((x) => x.path.some((i) => secret.path.includes(i)))!;
    r.dig(w.path);
    expect(r.hunt(dan).dug).toBe('.'.repeat(CELLS));
    expect(r.hunt(dan).slots.join('')).toBe('');
    expect(r.view(dan).seats.find((s) => s.id === r.me)!.typing).toBe(w.path.filter((i) => secret.path.includes(i)).length);
    expect(JSON.stringify([r.fx, r.view(dan)])).not.toContain(secret.word);
  });
  it('pays the pot to the first and half of it to the next, and gives the others a last call', () => {
    const r = setup();
    const [dan, lea] = [r.join('dan'), r.join('lea')];
    r.start();
    r.run(10_000);
    const { secret } = r.site();
    expect(r.dig(secret.path)).toEqual({ ok: true });
    expect(r.hunt().mine).toEqual({ gain: r.score(r.me), first: true });
    expect(Math.abs(r.score(r.me) - potAt(10_000))).toBeLessThanOrEqual(1);
    expect(r.view(dan).seats.find((s) => s.id === r.me)!.locked).toBe(true);
    expect(r.hunt(dan)).toMatchObject({ first: r.me, mine: null });
    // I am done for this round.
    expect(r.dig(r.site().words[0].path)).toEqual({ ok: false, why: 'not-now' });
    r.run(3000);
    r.dig(secret.path, dan);
    expect(Math.abs(r.score(dan) - potAt(13_000) / 2)).toBeLessThanOrEqual(1);
    expect(r.view().phase.name).toBe('hunt');
    r.run(LAST_CALL_MS);
    const { reveal } = r.hunt(lea);
    expect(r.view().phase.name).toBe('dig');
    expect(normalizeAnswer(reveal!.word)).toBe(secret.word);
    expect(reveal!.finders.map((f) => f.seat)).toEqual([r.me, dan]);
  });
  it('does not wait once everybody has it', () => {
    const r = setup();
    r.start();
    r.dig(r.site().secret.path);
    r.run(1200);
    expect(r.view().phase.name).toBe('dig');
  });
  it('sends fireflies to people who are stuck, and always leaves two letters', () => {
    const r = setup();
    r.start();
    r.run(HUNT_MS - 1000);
    const { flies, slots } = r.hunt();
    expect(flies).toHaveLength(3);
    expect(flies.every((i) => r.site().secret.path.includes(i))).toBe(true);
    expect(slots.filter(Boolean)).toHaveLength(3);
    // Letters nobody earned pay nothing.
    expect(r.score(r.me)).toBe(0);
  });
  it.each([['en', [5, 6, 7]], ['he', [4, 5, 6]]] as const)('plays three rounds with longer and longer secrets in %s, and starts each one clean', (lang, lengths) => {
    const r = setup({ lang });
    r.start();
    for (const [k, n] of lengths.entries()) {
      expect(r.view().phase).toMatchObject({ name: 'hunt', round: k + 1, rounds: 3 });
      expect(r.hunt()).toMatchObject({ mine: null, first: null, flies: [], words: 0, dug: '.'.repeat(CELLS) });
      expect(r.hunt().slots).toHaveLength(n);
      if (k < 2) { r.dig(r.site().secret.path); r.until('dig'); r.run(DIG_MS + 100); }
    }
    const last = r.site().secret.word;
    const { finale } = r.until('finale').hunt!;
    expect(finale!.order).toEqual([r.me]);
    expect(finale!.best[r.me]).toMatchObject({ finds: 2 });
    expect(normalizeAnswer(finale!.best[r.me].missed)).toBe(last);
    expect(finale!.awards.find((a) => a.kind === 'finds')).toMatchObject({ seat: r.me, n: 2 });
  });
  it('shows a newcomer in the middle of a round what the fireflies showed the others', () => {
    const r = setup();
    r.start();
    r.run(15_000);
    const eve = r.join('eve');
    expect(r.hunt(eve).slots.filter(Boolean)).toHaveLength(1);
    expect(r.dig(r.site().words[0].path, eve)).toEqual({ ok: true });
  });
  it('gives a person a head start on the secret, and has bots who find some of them', () => {
    let found = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const r = setup({ seed, bots: 3 });
      r.start();
      for (let k = 0; k < 3; k++) {
        const { finders } = r.until('dig').hunt!.reveal!;
        found += finders.length;
        for (const f of finders) expect(f.ms).toBeGreaterThan(15_000);
        r.run(DIG_MS + 100);
      }
    }
    expect(found).toBeGreaterThan(12);
    expect(found).toBeLessThan(66);
  });
  it('refuses letters that do not touch and words nobody knows', () => {
    const r = setup();
    r.start();
    expect(r.dig([0, CELLS - 1, 1])).toEqual({ ok: false, why: 'bad-request' });
    expect(r.dig([0, 1])).toEqual({ ok: false, why: 'too-short' });
  });
});
