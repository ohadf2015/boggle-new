/** The rules of World Clash. Everybody plays at once on one globe; whoever holds the most land at the end wins. */
import { COUNT_BEAT_MS, COUNT_LEAD_MS, COUNT_TAIL_MS, GRAB_MS, RUSH_MS } from '../timing';
import { restoreFinal, type IsWord } from '../letters';
import { no, type Game, type Player, type Step, type Table } from '../rules';
import type { Action, Award, PhaseView, Result } from '../types';
import { GlobeBots } from './bots';
import { TILES, TILE_COUNT, farthest, isPath } from './grid';
import type { Lexicon } from './lexicon';
import { sideCode, type GlobeCount, type GlobeView } from './types';

export const LONGEST = 9;
/** From this many letters on, a word splashes onto the land beside it. */
export const SPLASH_AT = 5;
/** Land closed in on all sides falls, up to this size. */
const POCKET = 5;
const FIRST_STAR_MS = 12_000;
const NEXT_STAR_MS = 17_000;
const GOLD_MS = 15_000;
const COMETS = 8;
/** What a star can hold. The first one is always the big splash, so people learn that stars are worth it. */
export const PRIZES = ['boom', 'comets', 'gold'] as const;
export type Prize = (typeof PRIZES)[number];
/** Losing this much land at once hurts enough for a payback. */
const GRUDGE_AT = 3;
export const GRUDGE_MS = 12_000;
const HINT_AFTER_MS = 11_000;
/** Somebody without a word yet is shown one almost at once. */
const FIRST_HINT_MS = 1200;

export interface GlobeDeps {
  lexicon: Lexicon;
  isWord: IsWord;
}

interface Side {
  id: string;
  land: number;
  words: string[];
  best: string;
  stolen: number;
  stars: number;
  /** Where they were last, for nudges and for bots. */
  at: number;
  /** When they last did something. */
  since: number;
  used: Set<string>;
  trace: number[];
  hint: number[] | null;
  /** Until then every word of theirs splashes. */
  goldUntil: number;
  /** Whom they may pay back, and until when. */
  grudge: { side: number; until: number } | null;
}

export class GlobeGame implements Game {
  readonly rounds = 1;
  readonly countdownMs = 4600;
  readonly dropIn = true;
  readonly letters: string[] = Array.from({ length: TILE_COUNT }, () => '');
  readonly own: number[] = Array.from({ length: TILE_COUNT }, () => -1);
  readonly sides: Side[] = [];
  star: number | null = null;
  /** When it landed, on the round's clock. */
  starAt = 0;
  private nextStar = FIRST_STAR_MS;
  private caught = 0;
  private startedAt = 0;
  private readonly bots: GlobeBots;
  private ended: GlobeView['finale'] = null;

  constructor(private readonly deps: GlobeDeps, private readonly table: Table) {
    deps.lexicon.fill(this.letters, table.rng);
    this.bots = new GlobeBots(this, deps.lexicon, table);
    for (const p of table.players()) this.settle(p);
    this.tally();
  }

  /* ---------- people ---------- */

  /** Give somebody a first patch of free land, as far from the others as it gets. */
  private settle(p: Player): Side {
    const home = farthest(this.sides.map((s) => s.at), this.table.rng, (i) => i !== this.star);
    const side: Side = { id: p.id, land: 0, words: [], best: '', stolen: 0, stars: 0, at: home, since: 0, used: new Set(), trace: [], hint: null, goldUntil: 0, grudge: null };
    const me = this.sides.push(side) - 1;
    for (const i of [home, ...TILES[home].near]) if (this.own[i] < 0) this.own[i] = me;
    return side;
  }

  joined(p: Player): void {
    if (!this.sides.some((s) => s.id === p.id)) this.settle(p);
    this.tally();
  }

  missing(p: Player, left: boolean): void {
    const me = this.sides.findIndex((s) => s.id === p.id);
    if (me < 0) return;
    this.setTrace(this.sides[me], []);
    // Land of somebody who left for good is free again; a lost connection keeps it.
    if (left) this.own.forEach((o, i) => { if (o === me) this.own[i] = -1; });
    this.tally();
  }

  sideOf(id: string): number {
    return this.sides.findIndex((s) => s.id === id);
  }

  /** Somebody has a finger on this tile right now. */
  isTouched(tile: number, by: number): boolean {
    return this.sides.some((s, i) => i !== by && s.trace.includes(tile));
  }

  /* ---------- time ---------- */

  next(after: PhaseView): Step | null {
    if (after.name === 'countdown') return { name: 'grab', ms: GRAB_MS, round: 1 };
    if (after.name !== 'grab') return null;
    for (const s of this.sides) s.trace = [];
    return { name: 'count', ms: COUNT_LEAD_MS + this.count().length * COUNT_BEAT_MS + COUNT_TAIL_MS, round: 1 };
  }

  tick(phase: PhaseView, now: number): void {
    if (phase.name !== 'grab') return;
    const t = now - phase.startedAt;
    this.startedAt = phase.startedAt;
    for (const s of this.sides) if (s.grudge && t >= s.grudge.until) { s.grudge = null; this.table.touch(); }
    if (this.star === null && t >= this.nextStar && t < GRAB_MS - 8000) this.dropStar(t);
    this.bots.tick(t);
    for (const p of this.table.players()) {
      const s = this.sides[this.sideOf(p.id)];
      if (p.bot || !s) continue;
      const stale = s.hint && !this.deps.lexicon.has(this.spell(s.hint));
      if (stale || (!s.hint && t - s.since > (s.words.length ? HINT_AFTER_MS : FIRST_HINT_MS))) {
        s.hint = this.hintFor(s);
        s.since = t;
        this.table.touch();
      }
    }
  }

  private dropStar(t: number): void {
    this.starAt = t;
    const free = TILES.map((_, i) => i).filter((i) => !this.isTouched(i, -1));
    this.star = free[Math.floor(this.table.rng() * free.length)] ?? null;
    this.table.touch();
  }

  private hintFor(s: Side): number[] | null {
    const { rng } = this.table;
    const me = this.sides.indexOf(s);
    const close = [s.at, ...TILES[s.at].near];
    // The first one starts at home, where a newcomer is looking.
    const around = s.words.length ? [...close, ...close.flatMap((i) => TILES[i].near)] : close;
    for (let n = 0; n < 25; n++) {
      const path = this.deps.lexicon.find(around[Math.floor(rng() * around.length)], this.letters, 4, rng, (w, p) => !s.used.has(w) && p.some((i) => this.own[i] !== me));
      if (path) return path;
    }
    return null;
  }

  /* ---------- words ---------- */

  act(p: Player, a: Action, phase: PhaseView, now: number): Result {
    if (phase.name !== 'grab') return no('not-now');
    const side = this.sides[this.sideOf(p.id)];
    if (!side) return no('not-now');
    if (a.t === 'trace') {
      if (a.path.length > LONGEST || !isPath(a.path)) return no('bad-request');
      this.setTrace(side, a.path);
      const word = this.spell(a.path);
      return { ok: true, word: word.length >= 3 && !side.used.has(word) && this.isWord(word) };
    }
    if (a.t !== 'swipe') return no('bad-request');
    const result = this.claim(side, a.path, now - phase.startedAt);
    this.setTrace(side, []);
    return result;
  }

  spell(path: readonly number[]): string {
    return path.map((i) => this.letters[i]).join('');
  }

  private isWord(word: string): boolean {
    return this.deps.lexicon.has(word) || this.deps.isWord(word, this.table.lang);
  }

  setTrace(side: Side, path: number[]): void {
    if (!path.length && !side.trace.length) return;
    side.trace = path;
    this.table.fx({ k: 'trace', id: side.id, path });
  }

  /** Take the land under a word. `t` is ms into the game. */
  claim(side: Side, path: number[], t: number): Result {
    if (path.length > LONGEST || !isPath(path)) return no('bad-request');
    const word = this.spell(path);
    if (word.length < 3) return no('too-short');
    if (side.used.has(word)) return no('used');
    if (!this.isWord(word)) return no('unknown');

    const me = this.sides.indexOf(side);
    const star = this.star !== null && path.includes(this.star);
    const more = new Set<number>();
    const prize = star ? this.openStar() : undefined;
    if (prize === 'boom') for (const i of TILES[this.star!].near) for (const k of [i, ...TILES[i].near]) more.add(k);
    if (prize === 'comets') for (const i of this.comets(me, path)) more.add(i);
    if (prize === 'gold') side.goldUntil = t + GOLD_MS;
    const paid = side.grudge && t < side.grudge.until && path.some((i) => this.own[i] === side.grudge!.side) ? side.grudge.side : null;
    if (paid !== null) side.grudge = null;
    if (paid !== null || path.length >= SPLASH_AT || t < side.goldUntil || t >= GRAB_MS - RUSH_MS) for (const i of path) for (const k of TILES[i].near) if (TILES[k].near.filter((n) => path.includes(n)).length > 1) more.add(k);
    const before = this.own.map((o) => o);
    for (const i of [...path, ...more]) this.own[i] = me;
    for (const i of this.pockets(me)) {
      more.add(i);
      this.own[i] = me;
    }
    const got = before.flatMap((o, i) => (o !== me && this.own[i] === me ? [i] : []));
    const stole = got.filter((i) => before[i] >= 0).length;

    // Payback is one hit back, not an endless feud.
    if (paid === null) this.sides.forEach((s, o) => { if (o !== me && got.filter((i) => before[i] === o).length >= GRUDGE_AT) s.grudge = { side: me, until: t + GRUDGE_MS }; });

    // The letters of the word are used up: new ones flip in, so nobody can take it back with the same word.
    for (const i of path) this.letters[i] = '';
    this.deps.lexicon.fill(this.letters, this.table.rng, 1500);
    if (star) {
      this.star = null;
      this.nextStar = t + NEXT_STAR_MS;
      side.stars++;
    }
    const spoken = restoreFinal(word);
    side.used.add(word);
    side.words.push(spoken);
    if (spoken.length > side.best.length) side.best = spoken;
    side.stolen += stole;
    side.at = path[path.length - 1];
    side.since = t;
    side.hint = null;
    this.tally();
    this.table.fx({ k: 'claim', id: side.id, word: spoken, path, more: got.filter((i) => !path.includes(i)), stole, gain: got.length, star, prize, payback: paid === null ? undefined : this.sides[paid].id });
    return { ok: true };
  }

  private openStar(): Prize {
    return this.caught++ === 0 ? 'boom' : PRIZES[Math.floor(this.table.rng() * PRIZES.length)];
  }

  /** Where comets fall: on whoever else holds the most, or on free land. */
  private comets(me: number, path: number[]): number[] {
    const rival = this.sides.map((_, i) => ({ i, land: i === me ? -1 : this.own.filter((o) => o === i).length })).sort((a, b) => b.land - a.land)[0];
    const spots = (of: number) => this.own.flatMap((o, i) => (o === of && !path.includes(i) ? [i] : []));
    const pool = rival && rival.land > COMETS ? spots(rival.i) : spots(-1);
    return Array.from({ length: Math.min(COMETS, pool.length) }, () => pool.splice(Math.floor(this.table.rng() * pool.length), 1)[0]);
  }

  /** Small spots of other land with mine all around. */
  private pockets(me: number): number[] {
    const out: number[] = [];
    const seen = new Set<number>();
    this.own.forEach((o, i) => {
      if (o === me || seen.has(i)) return;
      const spot = [i];
      seen.add(i);
      for (let k = 0; k < spot.length; k++) {
        for (const n of TILES[spot[k]].near) {
          if (this.own[n] === me || seen.has(n)) continue;
          seen.add(n);
          spot.push(n);
        }
      }
      if (spot.length <= POCKET) out.push(...spot);
    });
    return out;
  }

  private tally(): void {
    for (const s of this.sides) s.land = 0;
    for (const o of this.own) if (o >= 0) this.sides[o].land++;
    for (const p of this.table.players()) p.score = this.sides[this.sideOf(p.id)]?.land ?? 0;
    this.table.touch();
  }

  /* ---------- the end ---------- */

  private count(): GlobeCount[] {
    // The same order as the results, turned around, so a draw comes out the same way in both.
    return [...this.table.players()]
      .sort((a, b) => b.score - a.score)
      .reverse()
      .flatMap((p) => {
        const s = this.sides[this.sideOf(p.id)];
        return s ? [{ seat: s.id, land: s.land, words: s.words.length, best: s.best }] : [];
      });
  }

  finish(order: string[]): void {
    const here = this.sides.filter((s) => order.includes(s.id));
    const top = (value: (s: Side) => number) => [...here].sort((a, b) => value(b) - value(a))[0];
    const awards: Award[] = [];
    const long = top((s) => s.best.length);
    if (long?.best) awards.push({ kind: 'longest', seat: long.id, word: long.best });
    const thief = top((s) => s.stolen);
    if (thief?.stolen) awards.push({ kind: 'thief', seat: thief.id, n: thief.stolen });
    const stars = top((s) => s.stars);
    if (stars?.stars) awards.push({ kind: 'stars', seat: stars.id, n: stars.stars });
    const busy = top((s) => s.words.length);
    if (busy?.words.length) awards.push({ kind: 'busy', seat: busy.id, n: busy.words.length });
    this.ended = { order, awards, best: Object.fromEntries(this.count().map((c) => [c.seat, { ...c, stolen: here.find((s) => s.id === c.seat)!.stolen }])) };
  }

  locked(): boolean {
    return false;
  }

  view(id: string, { name }: PhaseView): { globe: GlobeView } {
    const side = this.sides[this.sideOf(id)];
    return {
      globe: {
        letters: this.letters.join(''),
        own: this.own.map(sideCode).join(''),
        sides: this.sides.map((s) => s.id),
        star: this.star,
        hint: name === 'grab' ? side?.hint ?? null : null,
        grudge: name === 'grab' && side?.grudge ? { seat: this.sides[side.grudge.side].id, until: this.startedAt + side.grudge.until } : null,
        count: name === 'count' ? this.count() : null,
        finale: name === 'finale' ? this.ended : null,
      },
    };
  }
}
