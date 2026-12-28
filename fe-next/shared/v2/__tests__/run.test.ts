import { describe, expect, it } from 'vitest';
import en from '../globe/data/en.json';
import he from '../globe/data/he.json';
import { Lexicon } from '../globe/lexicon';
import { MemoryTally } from '../rarest/crowd';
import { Room } from '../room';
import { NEAR } from '../blast/tower';
import { IDLE_MS, WAVES, starsFor } from '../blast/run';
import type { Fx, Result } from '../types';

const words = { en: new Lexicon(en.words), he: new Lexicon(he.words) };
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function setup(seed: number, lang: 'en' | 'he' = 'en') {
  const rng = dice(seed);
  let now = 0;
  const room = new Room({ code: 'ABCD', now, lang, clues: [], tally: new MemoryTally(), lexicon: words[lang], isWord: () => false, rng });
  const me = room.join('k1', { name: 'Noa', look: { color: 0, hat: 0 } }, now)!;
  const fx: Fx[] = [];
  const act = (a: Parameters<Room['act']>[1]): Result => { const r = room.act(me, a, now); fx.push(...room.takeFx()); return r; };
  const run = (ms: number) => { for (const end = now + ms; now < end; ) { room.tick((now += 100)); fx.push(...room.takeFx()); } };
  act({ t: 'game', game: 'run' });
  act({ t: 'bots', n: 0 });
  run(500);
  act({ t: 'ready', on: true });
  while (room.view(me, now).phase.name !== 'blast') run(100);
  const state = () => room.view(me, now).blast!;
  /** Pop the longest word of up to `most` letters among a few looks around, like a person of that skill. */
  const tried = new Set<string>();
  const pop = (most: number, looks: number) => {
    const b = state();
    let best: number[] | null = null;
    for (let i = 0; i < looks; i++) {
      const p = words[lang].find(Math.floor(rng() * b.ids.length), [...b.letters], b.run!.tricks.includes('long') ? Math.max(4, most) : most, rng, (w) => w.length >= (b.run!.tricks.includes('long') ? 4 : 3) && !tried.has(w), NEAR);
      if (p && p.length > (best?.length ?? 0)) best = p;
    }
    if (best) tried.add(best.map((k) => b.letters[k]).join(''));
    return best && act({ t: 'pop', ids: best.map((k) => b.ids[k]) });
  };
  const play = (most: number, looks: number) => {
    for (let i = 0; i < 400 && room.view(me, now).phase.name === 'blast'; i++) {
      const r = state().run!;
      if (r.offer) (tried.clear(), act({ t: 'charm', i: Math.floor(rng() * r.offer.length) }));
      else pop(most, looks);
      run(300);
    }
    return room.view(me, now);
  };
  return { room, act, run, time: () => now, state, pop, play, fx, me };
}

describe('Blast Run', () => {
  it('has no rush: nothing happens while nobody plays, and a word costs one move', () => {
    const r = setup(3);
    r.run(60_000);
    expect(r.state().run).toMatchObject({ wave: 1, got: 0, moves: 7, hearts: 2, state: 'on' });
    r.pop(4, 20);
    expect(r.state().run!.moves).toBe(6);
    expect(r.state().run!.got).toBeGreaterThan(0);
  });
  it('offers three charms after a wave, takes one, and waits for that choice', () => {
    const r = setup(9);
    for (let i = 0; i < 20 && !r.state().run!.offer; i++) r.pop(5, 30);
    const { offer } = r.state().run!;
    expect(new Set(offer).size).toBe(3);
    const [a, b, c] = r.state().ids;
    expect(r.act({ t: 'pop', ids: [a, b, c] })).toEqual({ ok: false, why: 'not-now' });
    expect(r.act({ t: 'charm', i: 1 })).toEqual({ ok: true });
    expect(r.state().run).toMatchObject({ wave: 2, got: 0, offer: null });
    expect(r.act({ t: 'charm', i: 1 }).ok).toBe(false);
    expect([...r.state().kinds].filter((k) => k === 'd').length).toBeGreaterThan(4);
  });
  it('gives stars and points for the moves that are left over', () => {
    const r = setup(9);
    for (let i = 0; i < 20 && !r.state().run!.offer; i++) r.pop(5, 30);
    const run = r.state().run!;
    const popped = r.fx.reduce((n, f) => n + (f.k === 'pop' ? f.gain : 0), 0);
    expect(run.moves).toBeGreaterThan(0);
    expect(run.spare).toBe(run.moves * 10);
    expect(r.room.view(r.me, r.time()).seats[0].score).toBe(popped + run.spare);
    expect(run.stars).toEqual([starsFor(run.moves, false)]);
    r.act({ t: 'charm', i: 0 });
    expect(r.state().run).toMatchObject({ spare: 0, stars: run.stars });
  });
  it('counts three stars down to one, and one after a heart was spent', () => {
    expect([5, 3, 2, 1, 0].map((n) => starsFor(n, false))).toEqual([3, 3, 2, 2, 1]);
    expect(starsFor(6, true)).toBe(1);
  });
  it('has one star count for every wave behind me, and all of them after a win', () => {
    for (let seed = 1; seed < 60; seed++) {
      const v = setup(seed).play(6, 14);
      const run = v.blast!.run!;
      expect(run.stars).toHaveLength(run.state === 'won' ? run.waves : run.wave - 1);
      if (run.state === 'won') return;
    }
    throw new Error('nobody won');
  });
  it('ends without a friend who walked away, and not without one who is still thinking', () => {
    const r = setup(5);
    const friend = r.room.join('k2', { name: 'Dan', look: { color: 1, hat: 0 } }, r.time())!;
    for (let i = 0; i < 400 && r.state().run!.state === 'on'; i++) {
      if (r.state().run!.offer) r.act({ t: 'charm', i: 0 });
      else r.pop(3, 1);
      r.run(20);
    }
    expect(r.state().run!.state).not.toBe('on');
    // Still feeling for a word: nobody takes the tower away.
    for (let i = 0; i < 6; i++) {
      r.run(30_000);
      const [a, b] = r.room.view(friend, r.time()).blast!.ids;
      r.room.act(friend, { t: 'feel', ids: [a, b] }, r.time());
    }
    expect(r.room.view(friend, r.time()).phase.name).toBe('blast');
    r.run(IDLE_MS + 3000);
    expect(r.room.view(friend, r.time()).phase.name).toBe('finale');
  });
  it('waits for me when my own connection drops', () => {
    const r = setup(3);
    r.pop(4, 20);
    const { got } = r.state().run!;
    r.room.gone(r.me, r.time());
    r.run(20_000);
    expect(r.room.join('k1', { name: 'Noa', look: { color: 0, hat: 0 } }, r.time())).toBe(r.me);
    r.run(3000);
    expect(r.room.view(r.me, r.time()).phase.name).toBe('blast');
    expect(r.state().run!.got).toBe(got);
  });
  it('keeps the run of a friend whose connection drops after somebody finished', () => {
    const r = setup(5);
    const look = { color: 1, hat: 0 };
    const friend = r.room.join('k2', { name: 'Dan', look }, r.time())!;
    for (let i = 0; i < 400 && r.state().run!.state === 'on'; i++) {
      if (r.state().run!.offer) r.act({ t: 'charm', i: 0 });
      else r.pop(3, 1);
      r.run(20);
    }
    const [a, b] = r.room.view(friend, r.time()).blast!.ids;
    r.room.act(friend, { t: 'feel', ids: [a, b] }, r.time());
    r.room.gone(friend, r.time());
    r.run(5000);
    expect(r.room.join('k2', { name: 'Dan', look }, r.time())).toBe(friend);
    expect(r.room.view(friend, r.time()).phase.name).toBe('blast');
    // Gone for good: the others wait a minute, not for ever.
    r.room.gone(friend, r.time());
    r.run(IDLE_MS + 5000);
    expect(r.room.view(r.me, r.time()).phase.name).toBe('finale');
  });
  it('is fair: a beginner sees a boss, a fair one gets far, and winning stays rare', () => {
    // Waves reached, sorted; one more than there are waves means won.
    const reach = (most: number, looks: number, lang: 'en' | 'he' = 'en') => Array.from({ length: 24 }, (_, i) => {
      const v = setup(100 + i * 31, lang).play(most, looks);
      expect(v.phase.name).toBe('finale');
      return v.blast!.finale!.best[v.you].wave! + (v.blast!.run!.state === 'won' ? 1 : 0);
    }).sort((x, y) => x - y);
    const mid = (a: number[]) => a[a.length >> 1];
    const seen = { beginner: reach(4, 2), fair: reach(5, 6), hebrew: reach(5, 6, 'he'), expert: reach(6, 14) };
    expect(mid(seen.beginner), JSON.stringify(seen)).toBeGreaterThanOrEqual(3);
    expect(mid(seen.beginner)).toBeLessThanOrEqual(6);
    for (const k of ['fair', 'hebrew'] as const) expect(mid(seen[k]), JSON.stringify(seen)).toBeGreaterThanOrEqual(6);
    expect(mid(seen.expert), JSON.stringify(seen)).toBeGreaterThan(mid(seen.fair) - 1);
    for (const k of ['fair', 'hebrew'] as const) expect(seen[k].filter((w) => w > WAVES.length).length, JSON.stringify(seen)).toBeLessThan(10);
    expect(seen.beginner.every((w) => w <= WAVES.length)).toBe(true);
  });
});
