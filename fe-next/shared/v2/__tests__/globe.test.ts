import { describe, expect, it } from 'vitest';
import en from '../globe/data/en.json';
import he from '../globe/data/he.json';
import { TILES, TILE_COUNT, farthest, isPath, tileNear } from '../globe/grid';
import { Lexicon } from '../globe/lexicon';
import { sideAt } from '../globe/types';
import { MemoryTally } from '../rarest/crowd';
import { Room } from '../room';
import { GRAB_MS } from '../timing';
import type { Fx, Result, RoomView } from '../types';

const LOOK = { color: 0, hat: 0 };
const words = { en: new Lexicon(en.words), he: new Lexicon(he.words) };
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function setup(seed = 7, lang: 'en' | 'he' = 'en') {
  const rng = dice(seed);
  const room = new Room({ code: 'ABCD', now: 0, lang, clues: [], tally: new MemoryTally(), lexicon: words[lang], isWord: () => false, rng });
  let now = 0;
  const fx: Fx[] = [];
  const run = (ms: number) => { for (const end = now + ms; now < end; ) { room.tick((now += 100)); fx.push(...room.takeFx()); } };
  const me = room.join('k1', { name: 'Noa', look: LOOK }, now)!;
  const act = (a: Parameters<Room['act']>[1], who = me): Result => { const r = room.act(who, a, now); fx.push(...room.takeFx()); return r; };
  const view = (id = me): RoomView => room.view(id, now);
  const until = (name: string) => { for (let i = 0; i < 4000 && view().phase.name !== name; i++) run(100); return view(); };
  const start = (bots = 0) => {
    act({ t: 'game', game: 'globe' });
    act({ t: 'bots', n: bots });
    run(bots * 2000 + 100);
    act({ t: 'ready', on: true });
    return until('grab');
  };
  /** Some word that is on the globe right now, not all mine yet. */
  const word = (length = 3, id = me) => {
    const g = view(id).globe!;
    const side = g.sides.indexOf(id);
    for (let i = 0; i < 20_000; i++) {
      const p = words[lang].find(Math.floor(rng() * TILE_COUNT), [...g.letters], length, rng, (w, way) => w.length === length && way.every((k) => sideAt(g.own, k) !== side && k !== g.star));
      if (p) return p;
    }
    throw new Error('no word on the globe');
  };
  return { room, act, run, until, view, start, word, me, fx, rng, time: () => now };
}

describe('the globe', () => {
  it('has 162 tiles that touch 5 or 6 others, both ways', () => {
    expect(TILE_COUNT).toBe(162);
    expect(TILES.filter((t) => t.near.length === 5)).toHaveLength(12);
    TILES.forEach((t, i) => {
      expect(t.corners).toHaveLength(t.near.length);
      expect([5, 6]).toContain(t.near.length);
      for (const n of t.near) expect(TILES[n].near).toContain(i);
      expect(tileNear(t.at)).toBe(i);
    });
  });
  it('knows which way a finger can go', () => {
    const a = 0;
    const b = TILES[a].near[0];
    const far = TILES.findIndex((_, i) => i !== a && !TILES[a].near.includes(i));
    expect(isPath([a, b])).toBe(true);
    expect(isPath([a, far])).toBe(false);
    expect(isPath([a, b, a])).toBe(false);
    expect(isPath([9999])).toBe(false);
  });
  it('starts eight people well apart', () => {
    const homes: number[] = [];
    for (let i = 0; i < 8; i++) homes.push(farthest(homes, dice(i + 3)));
    const patches = homes.flatMap((h) => [h, ...TILES[h].near]);
    expect(new Set(patches).size).toBe(patches.length);
  });
  it.each(['en', 'he'] as const)('is full of everyday words in %s, also after hundreds of words were taken', (lang) => {
    const rng = dice(11);
    const letters = Array.from({ length: TILE_COUNT }, () => '');
    const lex = words[lang];
    const findable = () => TILES.filter((_, i) => lex.find(i, letters, 5, rng, () => true)).length;
    lex.fill(letters, rng);
    if (process.env.SHOW) console.log(lang, findable());
    expect(letters.every((c) => c.length === 1)).toBe(true);
    expect(findable()).toBeGreaterThan(110);
    for (let n = 0; n < 300; n++) {
      const p = lex.find(Math.floor(rng() * TILE_COUNT), letters, 5, rng, () => true);
      if (!p) continue;
      for (const i of p) letters[i] = '';
      lex.fill(letters, rng, 1500);
    }
    if (process.env.SHOW) console.log(lang, findable());
    expect(findable()).toBeGreaterThan(80);
  });
});

describe('a game of World Clash', () => {
  it('gives everybody a patch, then land for every word, with new letters under it', () => {
    const r = setup();
    const v = r.start();
    expect(v.game).toBe('globe');
    expect(v.seats[0].score).toBeGreaterThanOrEqual(6);
    const path = r.word(3);
    const spelled = path.map((i) => v.globe!.letters[i]).join('');
    expect(r.act({ t: 'trace', path })).toEqual({ ok: true, word: true });
    expect(r.act({ t: 'trace', path: path.slice(0, 2) })).toEqual({ ok: true, word: false });
    expect(r.act({ t: 'swipe', path })).toEqual({ ok: true });
    const after = r.view().globe!;
    for (const i of path) expect(sideAt(after.own, i)).toBe(0);
    expect(r.view().seats[0].score).toBeGreaterThanOrEqual(v.seats[0].score + 3);
    expect(after.letters).not.toMatch(/\s/);
    const claim = r.fx.find((f) => f.k === 'claim');
    expect(claim).toMatchObject({ word: spelled, path, stole: 0 });
    // The same word somewhere else does not count twice.
    const again = r.act({ t: 'swipe', path });
    expect(again.ok && path.map((i) => after.letters[i]).join('') === spelled).toBe(false);
  });

  it('refuses gaps, short words and words nobody knows', () => {
    const r = setup();
    const g = r.start().globe!;
    const far = TILES.findIndex((_, i) => i !== 0 && !TILES[0].near.includes(i));
    expect(r.act({ t: 'swipe', path: [0, far, 5] })).toEqual({ ok: false, why: 'bad-request' });
    expect(r.act({ t: 'swipe', path: [0, TILES[0].near[0]] })).toEqual({ ok: false, why: 'too-short' });
    const junk = TILES.flatMap((t, i) => t.near.flatMap((a) => TILES[a].near.filter((b) => b !== i).map((b) => [i, a, b]))).find((p) => !words.en.has(p.map((k) => g.letters[k]).join('')))!;
    expect(r.act({ t: 'swipe', path: junk })).toEqual({ ok: false, why: 'unknown' });
  });

  it('splashes for five letters or more', () => {
    const r = setup();
    r.start();
    r.act({ t: 'swipe', path: r.word(5) });
    const claim = r.fx.find((f) => f.k === 'claim')!;
    expect(claim).toMatchObject({ k: 'claim' });
    if (claim.k === 'claim') expect(claim.more.length).toBeGreaterThan(1);
  });

  it('drops a star that takes everything around it', () => {
    const r = setup();
    r.start();
    r.run(13_000);
    const { star, letters, own } = r.view().globe!;
    expect(star).not.toBeNull();
    let path: number[] | null = null;
    for (const from of [star!, ...TILES[star!].near, ...TILES[star!].near.flatMap((i) => TILES[i].near)]) path ??= words.en.find(from, [...letters], 5, r.rng, (_, p) => p.includes(star!));
    if (!path) return;
    const before = [...own].filter((c) => c === '0').length;
    r.act({ t: 'swipe', path });
    expect(r.view().globe!.star).toBeNull();
    expect(r.view().seats[0].score - before).toBeGreaterThan(8);
  });

  it('shows a word to somebody who is stuck, and only to them', () => {
    const r = setup();
    const other = r.room.join('k2', { name: 'Dan', look: LOOK }, r.time())!;
    r.act({ t: 'ready', on: true }, other);
    r.start();
    r.run(12_000);
    const mine = r.view().globe!.hint!;
    expect(words.en.has(mine.map((i) => r.view().globe!.letters[i]).join(''))).toBe(true);
    r.act({ t: 'swipe', path: r.word(3, other) }, other);
    expect(r.view(other).globe!.hint).toBeNull();
  });

  it('lets a latecomer in at once and frees the land of somebody who left', () => {
    const r = setup();
    r.start();
    r.run(5000);
    const late = r.room.join('k2', { name: 'Late', look: LOOK }, r.time())!;
    const seat = r.view().seats.find((s) => s.id === late)!;
    expect(seat.waiting).toBe(false);
    expect(seat.score).toBeGreaterThanOrEqual(6);
    expect(r.act({ t: 'swipe', path: r.word(3, late) }, late).ok).toBe(true);
    r.room.leave(late, r.time());
    expect(r.view().globe!.own).not.toContain('1');
  });

  it('runs to a count, a finale and a rematch of either game', () => {
    const r = setup();
    r.start(3);
    const v = r.until('count');
    const rows = v.globe!.count!;
    expect(rows).toHaveLength(4);
    expect(rows.map((c) => c.land)).toEqual([...rows.map((c) => c.land)].sort((a, b) => a - b));
    const end = r.until('finale');
    expect(end.globe!.finale!.order[0]).toBe(rows[3].seat);
    expect(end.globe!.finale!.awards.map((a) => a.kind)).toContain('longest');
    expect(r.act({ t: 'game', game: 'rarest' }).ok).toBe(true);
    expect(r.view()).toMatchObject({ game: 'globe', next: 'rarest' });
    r.act({ t: 'game', game: 'globe' });
    r.act({ t: 'ready', on: true });
    expect(r.until('grab').seats.every((s) => s.score < 9)).toBe(true);
  });
});

describe('bots on the globe', () => {
  it('keep taking land all game, take turns ahead, and leave enough for a person', () => {
    const firsts = new Set<string>();
    for (let seed = 1; seed <= 6; seed++) {
      const r = setup(seed * 101, seed % 2 ? 'en' : 'he');
      r.start(3);
      r.run(GRAB_MS - 3000);
      const seats = r.view().seats.filter((s) => s.bot);
      const claims = r.fx.filter((f) => f.k === 'claim');
      if (process.env.SHOW) console.log(seed, r.view().seats.map((s) => `${s.name} ${s.score}`).join(', '), 'claims', claims.length, 'letters', (claims.reduce((n, f) => n + (f.k === 'claim' ? f.path.length : 0), 0) / claims.length).toFixed(1), 'gain', (claims.reduce((n, f) => n + (f.k === 'claim' ? f.gain : 0), 0) / claims.length).toFixed(1));
      expect(claims.length).toBeGreaterThan(20);
      expect(claims.length).toBeLessThan(80);
      expect(Math.max(...seats.map((s) => s.score))).toBeLessThan(130);
      firsts.add([...seats].sort((a, b) => b.score - a.score)[0].name);
    }
    expect(firsts.size).toBeGreaterThan(1);
  });

  it('leave a new star to people first, and never take two', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const r = setup(seed * 77);
      r.start(5);
      const caught: Record<string, number> = {};
      let up = -1;
      for (let n = 0; r.view().phase.name === 'grab'; n++) {
        const before = r.fx.length;
        r.run(100);
        for (const f of r.fx.slice(before)) {
          if (f.k !== 'claim' || !f.star) continue;
          expect(n - up).toBeGreaterThan(65);
          caught[f.id] = (caught[f.id] ?? 0) + 1;
        }
        if (r.view().globe?.star == null) up = -1;
        else if (up < 0) up = n;
      }
      expect(Math.max(0, ...Object.values(caught))).toBeLessThan(2);
    }
  });
});

describe('coming in late', () => {
  it('gets free land only, so leaving and coming back takes nothing from the others', () => {
    const g = setup();
    g.start();
    const land = () => g.view().seats.find((s) => s.id === g.me)!.score;
    const mine = land();
    expect(mine).toBe(7);
    for (let i = 0; i < 60; i++) g.room.leave(g.room.join(`x${i}`, { name: 'X', look: LOOK }, g.time())!, g.time());
    expect(land()).toBe(mine);
  });
});
