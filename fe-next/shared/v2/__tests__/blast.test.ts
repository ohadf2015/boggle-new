import { describe, expect, it } from 'vitest';
import en from '../globe/data/en.json';
import he from '../globe/data/he.json';
import { Lexicon } from '../globe/lexicon';
import { MemoryTally } from '../rarest/crowd';
import { Room } from '../room';
import { Tower, CELLS, NEAR, ROWS } from '../blast/tower';
import { MAX_STONES, pointsFor } from '../blast/game';
import { HOT_POINTS } from '../blast/hot';
import type { Fx, Result, RoomView } from '../types';

const words = { en: new Lexicon(en.words), he: new Lexicon(he.words) };
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const LOOK = { color: 0, hat: 0 };
type Pop = Extract<Fx, { k: 'pop' }>;

describe('a tower', () => {
  it.each(['en', 'he'] as const)('always has a word to find in %s, after hundreds of pops', (lang) => {
    const rng = dice(3);
    const t = new Tower(words[lang], rng);
    for (let n = 0; n < 300; n++) {
      const path = t.find(5, rng, (w) => w.length > 3);
      expect(path, `pop ${n}`).not.toBeNull();
      t.pop(new Set(path!));
      if (n % 9 === 0) t.pelt(2);
    }
    expect(t.cells).toHaveLength(CELLS);
  });
  it('lets blocks fall: what stays keeps its id and its order', () => {
    const t = new Tower(words.en, dice(5));
    const col = t.cells.slice(0, ROWS).map((c) => c.id);
    t.pop(new Set([1, 2]));
    const now = t.cells.slice(0, ROWS).map((c) => c.id);
    expect(now.slice(0, ROWS - 2)).toEqual([col[0], ...col.slice(3)]);
    expect(new Set(t.cells.map((c) => c.id)).size).toBe(CELLS);
  });
  it('drops stones on top, never too many, and breaks them from beside', () => {
    const t = new Tower(words.en, dice(8));
    t.pelt(50);
    const all = Array.from({ length: 30 }, () => { t.pop(new Set([t.cells.findIndex((c) => c.kind !== 'stone')])); return t.stones; });
    expect(Math.max(...all)).toBeLessThanOrEqual(MAX_STONES);
    expect(Math.max(...all)).toBeGreaterThan(0);
    const s = t.cells.findIndex((c) => c.kind === 'stone');
    if (s >= 0) expect(t.blast([NEAR[s].find((n) => Math.abs(n - s) === 1 || Math.abs(n - s) === ROWS)!])).toContain(s);
  });
});

function setup(seed = 7, bots = 0) {
  const rng = dice(seed);
  let now = 0;
  const room = new Room({ code: 'ABCD', now: 0, lang: 'en', clues: [], tally: new MemoryTally(), lexicon: words.en, isWord: () => false, rng });
  const fx: Fx[] = [];
  const run = (ms: number) => { for (const end = now + ms; now < end; ) { room.tick((now += 100)); fx.push(...room.takeFx()); } };
  const me = room.join('k1', { name: 'Noa', look: LOOK }, now)!;
  const act = (a: Parameters<Room['act']>[1], who = me): Result => { const r = room.act(who, a, now); fx.push(...room.takeFx()); return r; };
  const view = (id = me): RoomView => room.view(id, now);
  const until = (name: string) => { for (let i = 0; i < 4000 && view().phase.name !== name; i++) run(100); return view(); };
  act({ t: 'game', game: 'blast' });
  act({ t: 'bots', n: bots });
  run(bots * 2000 + 100);
  const start = () => { act({ t: 'ready', on: true }); return until('blast'); };
  /** Ids of a word on this player's tower. */
  const word = (n: number, id = me) => {
    const b = view(id).blast!;
    for (let i = 0; i < 4000; i++) {
      const p = words.en.find(Math.floor(rng() * CELLS), [...b.letters], n, rng, (w) => w.length === n, NEAR);
      if (p) return p.map((k) => b.ids[k]);
    }
    return null;
  };
  return { room, act, run, until, view, start, word, me, fx, now: () => now };
}

describe('a game of Blast Arena', () => {
  it('pops a word, pays for it and fills up again', () => {
    const r = setup();
    const v = r.start();
    expect(v.game).toBe('blast');
    expect(v.blast!.ids).toHaveLength(CELLS);
    const ids = r.word(4)!;
    expect(r.act({ t: 'feel', ids })).toEqual({ ok: true, word: true });
    expect(r.act({ t: 'pop', ids })).toEqual({ ok: true });
    const after = r.view().blast!;
    expect(after.ids.some((i) => ids.includes(i))).toBe(false);
    expect(r.view().seats[0].score).toBeGreaterThanOrEqual(pointsFor(4));
    expect(r.fx.filter((f) => f.k === 'pop')).toHaveLength(1);
    // The very same blocks are gone, so they cannot be popped twice.
    expect(r.act({ t: 'pop', ids })).toEqual({ ok: false, why: 'late' });
  });
  it('refuses blocks that do not touch, repeats, stones and short words', () => {
    const r = setup();
    const b = r.start().blast!;
    expect(r.act({ t: 'pop', ids: [b.ids[0], b.ids[CELLS - 1], b.ids[1]] })).toEqual({ ok: false, why: 'bad-request' });
    expect(r.act({ t: 'pop', ids: [b.ids[0], b.ids[1], b.ids[0]] })).toEqual({ ok: false, why: 'bad-request' });
    expect(r.act({ t: 'pop', ids: [b.ids[0], b.ids[1]] })).toEqual({ ok: false, why: 'too-short' });
  });
  it('throws stones at the leader for a long word', () => {
    for (let seed = 1; seed < 40; seed++) {
      const r = setup(seed * 7);
      const other = r.room.join('k2', { name: 'Dan', look: LOOK }, r.now())!;
      r.act({ t: 'ready', on: true }, other);
      r.start();
      const ids = r.word(5);
      if (!ids) continue;
      r.act({ t: 'pop', ids });
      const pop = r.fx.findLast((f) => f.k === 'pop') as Pop;
      expect(pop).toMatchObject({ hit: other, stones: 1 });
      return;
    }
    throw new Error('no long word anywhere');
  });
  it('gives a streak to quick words and drops it after a pause', () => {
    const r = setup();
    r.start();
    r.act({ t: 'pop', ids: r.word(3)! });
    r.act({ t: 'pop', ids: r.word(3)! });
    expect(r.view().blast!.streak).toBe(2);
    r.run(12_000);
    expect(r.view().blast!.streak).toBe(0);
  });
  it('surprises: bombs and gifts turn up and do something', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 20; seed++) {
      const r = setup(seed * 19);
      r.start();
      for (let n = 0; n < 40 && r.view().phase.name === 'blast'; n++) {
        const b = r.view().blast!;
        const spot = [...b.kinds].findIndex((k) => k === 'g' || k === 'b');
        let ids = r.word(3);
        for (let i = 0; spot >= 0 && i < 30; i++) {
          const p = words.en.find(NEAR[spot][i % NEAR[spot].length], [...b.letters], 4, dice(i + 2), (_, w) => w.includes(spot), NEAR);
          if (p) { ids = p.map((k) => b.ids[k]); break; }
        }
        if (ids) r.act({ t: 'pop', ids });
        r.run(600);
      }
      for (const f of r.fx) if (f.k === 'pop') { if (f.prize) seen.add(f.prize); if (f.bomb) seen.add('bomb'); }
    }
    expect([...seen].sort()).toEqual(['bomb', 'double', 'storm', 'sweep', 'take']);
  });
  it('bots play a fair game, and it ends in a finale with awards and a rematch', () => {
    const r = setup(33, 4);
    r.start();
    const v = r.until('finale');
    const scores = v.seats.filter((s) => s.bot).map((s) => s.score);
    expect(Math.min(...scores)).toBeGreaterThan(20);
    expect(Math.max(...scores)).toBeLessThan(260 + 4 * HOT_POINTS);
    expect(v.blast!.finale!.order).toHaveLength(5);
    expect(v.blast!.finale!.awards.length).toBeGreaterThan(1);
    r.act({ t: 'game', game: 'rarest' });
    expect(r.view().next).toBe('rarest');
  });
  it('shows a newcomer a word at once, and again only after a long pause', () => {
    const r = setup();
    r.start();
    r.run(1500);
    const { hint } = r.view().blast!;
    expect(r.act({ t: 'pop', ids: hint! })).toEqual({ ok: true });
    r.run(8000);
    expect(r.view().blast!.hint).toBeNull();
    r.run(4000);
    expect(r.act({ t: 'pop', ids: r.view().blast!.hint! })).toEqual({ ok: true });
  });
  it('shows everybody the best word they left standing', () => {
    const r = setup(5, 2);
    r.start();
    const { best } = r.until('finale').blast!.finale!;
    for (const b of Object.values(best)) expect(words.en.has(b.missed)).toBe(true);
  });
  it('lets a latecomer in at once', () => {
    const r = setup();
    r.start();
    r.run(3000);
    const late = r.room.join('k9', { name: 'Late', look: LOOK }, r.now())!;
    expect(r.view().seats.find((s) => s.id === late)!.waiting).toBe(false);
    expect(r.view(late).blast!.ids).toHaveLength(CELLS);
  });
});
