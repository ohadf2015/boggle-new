import { describe, expect, it } from 'vitest';
import en from '../globe/data/en.json';
import { GlobeGame, PRIZES } from '../globe/game';
import { Lexicon } from '../globe/lexicon';
import { TILES } from '../globe/grid';
import { GRAB_MS } from '../timing';
import type { Player, Table } from '../rules';
import type { Fx } from '../types';

const lexicon = new Lexicon(en.words);
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
function setup(seed: number) {
  const fx: Fx[] = [];
  const people: Player[] = ['a', 'b'].map((id) => ({ id, bot: null, connected: true, score: 0 }));
  const rng = dice(seed);
  const table: Table = { lang: 'en', rng, players: () => people, fx: (f) => fx.push(f), typing: () => {}, touch: () => {}, endBy: () => {} };
  const game = new GlobeGame({ lexicon, isWord: () => false }, table);
  const word = (n: number, ok: (p: number[]) => boolean) => {
    for (let i = 0; i < 30_000; i++) {
      const p = lexicon.find(Math.floor(rng() * TILES.length), game.letters, n, rng, (w, path) => w.length === n && ok(path));
      if (p) return p;
    }
    throw new Error('no such word');
  };
  const catchStar = (t: number) => {
    const path = word(3, () => true);
    game.star = path[1];
    expect(game.claim(game.sides[0], path, t)).toEqual({ ok: true });
    return fx.filter((f) => f.k === 'claim').at(-1) as Extract<Fx, { k: 'claim' }>;
  };
  return { game, fx, word, catchStar };
}

describe('surprises on the globe', () => {
  it('starts with the big splash, then every star can hold something else', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 30; seed++) {
      const s = setup(seed * 31);
      expect(s.catchStar(1000).prize).toBe('boom');
      seen.add(s.catchStar(20_000).prize!);
    }
    expect([...seen].sort()).toEqual([...PRIZES].sort());
  });
  it('comets take land anywhere, the leader of the others first', () => {
    for (let seed = 1; seed < 60; seed++) {
      const s = setup(seed * 17);
      s.catchStar(1000);
      for (let i = 0; i < 60; i++) if (s.game.own[i] < 0) s.game.own[i] = 1;
      const before = s.game.own.filter((o) => o === 1).length;
      const c = s.catchStar(20_000);
      if (c.prize !== 'comets') continue;
      expect(c.stole).toBeGreaterThanOrEqual(6);
      expect(s.game.own.filter((o) => o === 1).length).toBeLessThan(before);
      return;
    }
    throw new Error('never saw comets');
  });
  it('gold makes short words splash for a while', () => {
    for (let seed = 1; seed < 60; seed++) {
      const s = setup(seed * 13);
      s.catchStar(1000);
      if (s.catchStar(20_000).prize !== 'gold') continue;
      const gain = (t: number) => { const p = s.word(3, (w) => w.every((i) => s.game.own[i] < 0 && TILES[i].near.every((k) => s.game.own[k] < 0))); s.game.claim(s.game.sides[0], p, t); return (s.fx.at(-1) as Extract<Fx, { k: 'claim' }>).gain; };
      expect(gain(25_000)).toBeGreaterThan(3);
      expect(gain(60_000)).toBe(3);
      return;
    }
    throw new Error('never saw gold');
  });
  it('lets every word splash in the last 20 seconds, for everybody', () => {
    const s = setup(5);
    const p = s.word(3, (w) => w.every((i) => s.game.own[i] < 0 && TILES[i].near.every((k) => s.game.own[k] < 0)));
    s.game.claim(s.game.sides[1], p, GRAB_MS - 10_000);
    expect((s.fx.at(-1) as Extract<Fx, { k: 'claim' }>).gain).toBeGreaterThan(3);
  });
});
