import { describe, expect, it } from 'vitest';
import en from '../globe/data/en.json';
import { GlobeGame } from '../globe/game';
import { TILES } from '../globe/grid';
import { Lexicon } from '../globe/lexicon';
import { NEAR, CELLS } from '../blast/tower';
import { MemoryTally } from '../rarest/crowd';
import { Room } from '../room';
import type { Player, Table } from '../rules';
import type { Fx, RoomView } from '../types';

const lexicon = new Lexicon(en.words);
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const LOOK = { color: 0, hat: 0 };

function arena(seed = 7, bots = 0, people = 2) {
  const rng = dice(seed);
  let now = 0;
  const fx: Fx[] = [];
  const room = new Room({ code: 'ABCD', now: 0, lang: 'en', clues: [], tally: new MemoryTally(), lexicon, isWord: () => false, rng });
  const run = (ms: number) => { for (const end = now + ms; now < end; ) { room.tick((now += 100)); fx.push(...room.takeFx()); } };
  const ids = Array.from({ length: people }, (_, i) => room.join(`k${i}`, { name: `P${i}`, look: LOOK }, now)!);
  const act = (who: string, a: Parameters<Room['act']>[1]) => { const r = room.act(who, a, now); fx.push(...room.takeFx()); return r; };
  const view = (id = ids[0]): RoomView => room.view(id, now);
  const until = (ok: () => boolean, most = 2000) => { for (let i = 0; i < most && !ok(); i++) run(100); return ok(); };
  const start = (game: 'blast' | 'run' = 'blast') => {
    act(ids[0], { t: 'game', game });
    act(ids[0], { t: 'bots', n: bots });
    run(bots * 2000 + 100);
    for (const id of ids) act(id, { t: 'ready', on: true });
    until(() => view().phase.name === 'blast');
  };
  const pop = (id: string) => {
    const b = view(id).blast!;
    for (let i = 0; i < 4000; i++) {
      const p = lexicon.find(Math.floor(rng() * CELLS), [...b.letters], 3, rng, () => true, NEAR);
      if (p && act(id, { t: 'pop', ids: p.map((k) => b.ids[k]) }).ok) return true;
    }
    return false;
  };
  const hot = () => view().blast!.hot;
  return { ids, act, view, until, start, pop, hot, run, fx, room };
}

describe('the hot bomb of Blast Arena', () => {
  it('lands on somebody, who throws it at the one they pick by popping a word', () => {
    const r = arena(7, 0, 3);
    r.start();
    expect(r.until(() => !!r.hot(), 400)).toBe(true);
    const holder = r.hot()!.seat;
    const target = r.ids.filter((i) => i !== holder)[1];
    expect(r.act(holder, { t: 'aim', seat: target })).toEqual({ ok: true });
    expect(r.act(target, { t: 'aim', seat: holder })).toEqual({ ok: false, why: 'not-now' });
    expect(r.act(holder, { t: 'aim', seat: holder })).toEqual({ ok: false, why: 'bad-request' });
    expect(r.pop(holder)).toBe(true);
    // Whoever gets it aims back at once.
    expect(r.hot()).toMatchObject({ seat: target, aim: holder });
    expect(r.fx).toContainEqual({ k: 'bomb', what: 'pass', id: target, from: holder });
  });
  it('blows up on whoever holds it: stones, soot, and points for the thrower', () => {
    const r = arena(9);
    r.start();
    r.until(() => !!r.hot(), 400);
    const thrower = r.hot()!.seat;
    r.pop(thrower);
    const victim = r.hot()!.seat;
    const before = r.view().seats.find((s) => s.id === thrower)!.score;
    expect(r.until(() => !r.hot(), 250)).toBe(true);
    expect(r.view().blast!.sooty).toBe(victim);
    expect(r.view(victim).blast!.coming).toBeGreaterThan(0);
    expect(r.view().seats.find((s) => s.id === thrower)!.score).toBeGreaterThan(before);
    expect(r.until(() => r.view().blast!.sooty === null, 120)).toBe(true);
  });
  it('goes to somebody else when its holder leaves, and never lands on a lone player or in a run', () => {
    const r = arena(11, 0, 3);
    r.start();
    r.until(() => !!r.hot(), 400);
    const gone = r.hot()!.seat;
    r.room.leave(gone, 0);
    const left = r.ids.filter((i) => i !== gone);
    r.run(200);
    expect(r.view(left[0]).blast!.hot === null || left.includes(r.view(left[0]).blast!.hot!.seat)).toBe(true);
    const alone = arena(5, 0, 1);
    alone.start();
    expect(alone.until(() => !!alone.hot(), 700)).toBe(false);
    const runner = arena(5, 2, 1);
    runner.start('run');
    expect(runner.until(() => !!runner.hot(), 700)).toBe(false);
  });
  it('happens about twice a game among bots, moves around, and does not decide who wins', () => {
    let landed = 0, passed = 0, blown = 0, points = 0, scored = 0;
    const games = 16;
    for (let g = 0; g < games; g++) {
      const r = arena(100 + g * 13, 4, 1);
      r.start();
      r.until(() => r.view().phase.name === 'finale');
      const bombs = r.fx.flatMap((f) => (f.k === 'bomb' ? [f] : []));
      landed += bombs.filter((f) => f.what === 'land').length;
      passed += bombs.filter((f) => f.what === 'pass').length;
      blown += bombs.filter((f) => f.what === 'blow').length;
      points += bombs.reduce((n, f) => n + (f.gain ?? 0), 0);
      scored += r.view().seats.reduce((n, s) => n + s.score, 0);
    }
    expect(landed / games).toBeGreaterThanOrEqual(2);
    expect(landed / games).toBeLessThanOrEqual(4);
    expect(blown).toBe(landed);
    expect(passed / landed).toBeGreaterThan(1);
    expect(points / scored).toBeLessThan(0.08);
  });
});

describe('payback in World Clash', () => {
  function globe(seed: number) {
    const fx: Fx[] = [];
    const people: Player[] = ['a', 'b'].map((id) => ({ id, bot: null, connected: true, score: 0 }));
    const rng = dice(seed);
    const table: Table = { lang: 'en', rng, players: () => people, fx: (f) => fx.push(f), typing: () => {}, touch: () => {}, endBy: () => {} };
    const game = new GlobeGame({ lexicon, isWord: () => false }, table);
    const word = (n: number, ok: (p: number[]) => boolean) => {
      for (let i = 0; i < 60_000; i++) {
        const p = lexicon.find(Math.floor(rng() * TILES.length), game.letters, n, rng, (w, path) => w.length === n && ok(path));
        if (p) return p;
      }
      throw new Error('no such word');
    };
    const grudge = (id: string, t: number) => game.view(id, { name: 'grab', startedAt: 0, endsAt: null, round: 1, rounds: 1 }).globe.grudge && t;
    const last = () => fx.filter((f) => f.k === 'claim').at(-1) as Extract<Fx, { k: 'claim' }>;
    return { game, word, grudge, last };
  }
  it('marks whoever took my land, and hitting them back in time takes more', () => {
    const { game, word, grudge, last } = globe(31);
    const [a, b] = game.sides;
    game.own.fill(0);
    game.claim(b, word(4, () => true), 1000);
    expect(grudge('a', 1000)).toBeTruthy();
    expect(grudge('b', 1000)).toBeFalsy();
    game.own.fill(1);
    const path = word(3, () => true);
    game.claim(a, path, 5000);
    expect(last().payback).toBe('b');
    expect(last().gain).toBeGreaterThan(path.length);
    expect(grudge('a', 5000)).toBeFalsy();
    // Payback is one hit, not an endless feud.
    expect(grudge('b', 5000)).toBeFalsy();
  });
  it('cools down after a while', () => {
    const { game, word, last } = globe(47);
    const [a, b] = game.sides;
    game.own.fill(0);
    game.claim(b, word(4, () => true), 1000);
    game.own.fill(1);
    game.claim(a, word(3, () => true), 20_000);
    expect(last().payback).toBeUndefined();
  });
});

describe('the last laugh', () => {
  const finale = (bots = 0) => {
    const r = arena(13, bots, 2);
    r.start();
    if (!bots) r.pop(r.ids[0]);
    r.until(() => r.view().phase.name === 'finale');
    return r;
  };
  it('lets the last one pick a prank for the winner, once', () => {
    const r = finale();
    const p = r.view().prank!;
    expect(p.kind).toBeNull();
    expect(p.by).not.toBe(p.on);
    expect(r.act(p.on, { t: 'prank', kind: 'pie' })).toEqual({ ok: false, why: 'not-now' });
    expect(r.act(p.by, { t: 'prank', kind: 'pie' })).toEqual({ ok: true });
    expect(r.view().prank).toMatchObject({ kind: 'pie' });
    expect(r.act(p.by, { t: 'prank', kind: 'duck' })).toEqual({ ok: false, why: 'not-now' });
    expect(r.fx).toContainEqual({ k: 'prank', id: p.by, on: p.on, kind: 'pie' });
  });
  it('picks by itself when nobody does, and is gone with the next game', () => {
    const r = finale();
    r.run(12_000);
    expect(r.view().prank!.kind).not.toBeNull();
    for (const id of r.ids) r.act(id, { t: 'ready', on: true });
    r.until(() => r.view().phase.name === 'countdown');
    expect(r.view().prank).toBeNull();
  });
  it('needs a winner and somebody else', () => {
    const r = arena(13, 0, 1);
    r.start();
    r.pop(r.ids[0]);
    r.until(() => r.view().phase.name === 'finale');
    expect(r.view().prank).toBeNull();
  });
});
