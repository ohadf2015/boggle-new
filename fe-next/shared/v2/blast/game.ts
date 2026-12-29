/** The rules of Blast Arena. Everybody pops words on their own tower at once; most points win. */
import { restoreFinal, type IsWord } from '../letters';
import type { Lexicon } from '../globe/lexicon';
import type { Persona } from '../personas';
import { no, type Game, type Player, type Step, type Table } from '../rules';
import { BLAST_MS, RUSH_MS } from '../timing';
import type { Action, Award, PhaseView, Result } from '../types';
import { HotBomb } from './hot';
import { MAX_STONES, NEAR, ROWS, Tower, type Kind } from './tower';
import type { BlastPrize, BlastView } from './types';

export { MAX_STONES };
export const LONGEST = 9;
/** From this many letters on, a word throws stones and brings a bomb. */
export const THROW_AT = 5;
const STREAK_MS = 9000;
const FIRST_HINT_MS = 1200;
const HINT_AFTER_MS = 11_000;
const STORM = 3;
/** Taken from whoever leads. */
const TAKE = 0.1;
const CODE: Record<Kind, string> = { plain: '.', bomb: 'b', gift: 'g', gem: 'd', stone: 's' };

/** 3, 6, 10, 15, 21: one long word beats two short ones. */
export const pointsFor = (letters: number): number => ((letters - 1) * letters) / 2;

export interface BlastDeps {
  lexicon: Lexicon;
  isWord: IsWord;
  /** Blast Run: how many waves there are, when it is not all of them. */
  waves?: number;
}

export interface Side {
  id: string;
  bot: Persona | null;
  tower: Tower;
  words: number;
  best: string;
  top: number;
  blocks: number;
  thrown: number;
  streak: number;
  longest: number;
  lastAt: number;
  doubleUntil: number;
  used: Set<string>;
  nextAt: number;
  hint: number[] | null;
  /** A bot that already knows it holds the bomb. */
  hurried: boolean;
}

export class BlastGame implements Game {
  protected readonly prizes: readonly BlastPrize[] = ['storm', 'double', 'sweep', 'take'];
  /** From here on everything counts double. */
  protected readonly rushAt: number = BLAST_MS - RUSH_MS;
  protected readonly ms: number = BLAST_MS;
  /** How long a double from a gift lasts. */
  protected readonly doubleMs: number = 12_000;
  readonly rounds = 1;
  readonly countdownMs = 4600;
  readonly dropIn = true;
  protected readonly sides = new Map<string, Side>();
  protected ended: BlastView['finale'] = null;
  protected startedAt = 0;
  /** Passing a bomb about needs others on the same clock, so a run has none. */
  protected readonly hot: HotBomb | null;

  constructor(protected readonly deps: BlastDeps, protected readonly table: Table) {
    this.hot = this.bombed ? new HotBomb(table, (id, n) => this.sides.get(id)?.tower.pelt(n)) : null;
    for (const p of table.players()) this.joined(p);
  }

  protected get bombed(): boolean {
    return true;
  }

  joined(p: Player): void {
    if (this.sides.has(p.id)) return;
    const used = new Set<string>();
    this.sides.set(p.id, {
      id: p.id, bot: p.bot, tower: new Tower(this.deps.lexicon, this.table.rng, (w) => !used.has(w)), words: 0, best: '', top: 0, blocks: 0, thrown: 0,
      streak: 0, longest: 0, lastAt: 0, doubleUntil: 0, used, nextAt: 0, hint: null, hurried: false,
    });
  }
  missing(p: Player, left: boolean): void {
    if (left) this.sides.delete(p.id);
  }

  next(after: PhaseView): Step | null {
    return after.name === 'countdown' ? { name: 'blast', ms: this.ms, round: 1 } : null;
  }

  feats(id: string): { words: number; longest: number } {
    const used = [...(this.sides.get(id)?.used ?? [])];
    return { words: used.length, longest: used.reduce((n, w) => Math.max(n, w.length), 0) };
  }

  /* ---------- time ---------- */

  tick(phase: PhaseView, now: number): void {
    if (phase.name !== 'blast') return;
    this.startedAt = phase.startedAt;
    const t = now - phase.startedAt;
    this.hot?.tick(t);
    for (const s of this.sides.values()) {
      if (s.streak && t - s.lastAt > STREAK_MS) {
        s.streak = 0;
        this.table.touch();
      }
      if (!this.mayPlay(s)) continue;
      if (s.bot) this.play(s, s.bot, t);
      else if (!s.hint && t >= s.nextAt && t - s.lastAt > (s.words ? HINT_AFTER_MS : FIRST_HINT_MS)) {
        s.nextAt = t + 1000;
        s.hint = s.tower.find(4, Math.random, (w) => !s.used.has(w) && !this.refuses(s, w))?.map((i) => s.tower.cells[i].id) ?? null;
        this.table.touch();
      }
    }
  }

  /** Is it their turn to pop at all? */
  protected mayPlay(_s: Side): boolean {
    return true;
  }

  private play(s: Side, p: Persona, t: number): void {
    const { rng } = this.table;
    const pause = () => (4600 + p.pace * 250) * (0.65 + rng() * 0.8);
    if (!s.nextAt) s.nextAt = 1200 + pause() * 0.6;
    // A bomb in the lap makes anybody hurry.
    if (!!this.hot?.holds(s.id) !== s.hurried) {
      s.hurried = !s.hurried;
      if (s.hurried) s.nextAt = Math.min(s.nextAt, t + 1500 + p.pace * 130 + rng() * 1500);
    }
    if (t < s.nextAt) return;
    s.nextAt = t + pause();
    const most = 3 + (rng() < 0.3 + p.skill * 0.5 ? 1 : 0) + (rng() < p.skill * 0.25 ? 1 : 0);
    const path = s.tower.find(most, rng, (w) => !s.used.has(w) && !this.refuses(s, w));
    if (path) this.claim(s, path, t);
  }

  /* ---------- words ---------- */

  act(p: Player, a: Action, phase: PhaseView, now: number): Result {
    if (phase.name !== 'blast') return no('not-now');
    if (a.t === 'aim') {
      const why = this.hot ? this.hot.aim(p.id, a.seat) : 'not-now';
      return why ? no(why) : { ok: true };
    }
    if (a.t !== 'feel' && a.t !== 'pop') return no('bad-request');
    const side = this.sides.get(p.id);
    if (!side || !this.mayPlay(side)) return no('not-now');
    this.startedAt = phase.startedAt;
    const { cells } = side.tower;
    const path = a.ids.map((id) => cells.findIndex((c) => c.id === id));
    // The tower moved under the finger: not a cheat, just too slow.
    if (path.includes(-1)) return no('late');
    if (path.length > LONGEST || path.some((i, k) => path.indexOf(i) !== k || cells[i].kind === 'stone' || (k > 0 && !NEAR[path[k - 1]].includes(i)))) return no('bad-request');
    const word = path.map((i) => cells[i].ch).join('');
    if (a.t === 'feel') return { ok: true, word: word.length >= 3 && !side.used.has(word) && !this.refuses(side, word) && this.isWord(word) };
    if (word.length < 3) return no('too-short');
    const why = this.refuses(side, word);
    if (why) return no(why);
    if (side.used.has(word)) return no('used');
    if (!this.isWord(word)) return no('unknown');
    this.claim(side, path, now - phase.startedAt);
    return { ok: true };
  }

  /** A reason to turn down a good word. */
  protected refuses(_s: Side, _word: string): 'longer' | null {
    return null;
  }

  /** Points for a word and what went along with it, before any doubling. */
  protected worth(s: Side, word: string, _kinds: readonly Kind[], more: readonly Kind[]): number {
    return pointsFor(word.length) + more.length + Math.min(8, (s.streak - 1) * 2);
  }

  private isWord(word: string): boolean {
    return this.deps.lexicon.has(word) || this.deps.isWord(word, this.table.lang);
  }

  /** Pop a checked word. `t` is ms into the game. */
  protected claim(s: Side, path: number[], t: number): void {
    const { tower } = s;
    const { rng } = this.table;
    const ids = path.map((i) => tower.cells[i].id);
    const word = path.map((i) => tower.cells[i].ch).join('');
    const kinds = path.map((i) => tower.cells[i].kind);
    const prize = kinds.includes('gift') ? this.prizes[Math.floor(rng() * this.prizes.length)] : undefined;
    const more = new Set(tower.blast(path));
    if (prize === 'sweep') tower.cells.forEach((c, i) => { if (!path.includes(i) && (c.kind === 'stone' || path.some((k) => k % ROWS === i % ROWS))) more.add(i); });
    if (prize === 'double') s.doubleUntil = t + this.doubleMs;

    s.streak = s.streak && t - s.lastAt <= STREAK_MS ? s.streak + 1 : 1;
    s.longest = Math.max(s.longest, s.streak);
    s.lastAt = t;
    s.hint = null;
    const twice = t < s.doubleUntil || t >= this.rushAt ? 2 : 1;
    const gain = this.worth(s, word, kinds, [...more].map((i) => tower.cells[i].kind)) * twice;
    const spoken = restoreFinal(word);
    s.used.add(word);
    s.words++;
    s.blocks += path.length + more.size;
    if (gain > s.top) {
      s.top = gain;
      s.best = spoken;
    }

    const player = this.table.players().find((p) => p.id === s.id);
    if (player) player.score += gain;
    const bomb = [...more].some((i) => tower.cells[i].kind !== 'stone') && kinds.includes('bomb');
    const moreIds = [...more].map((i) => tower.cells[i].id);
    if (word.length >= THROW_AT) tower.earnBomb();
    tower.pop(new Set([...path, ...more]));
    const { hit, stones } = this.strike(s, word, prize);
    this.table.fx({ k: 'pop', id: s.id, word: spoken, ids, more: moreIds, gain, streak: s.streak, bomb, prize, hit, stones });
    this.hot?.throwBy(s.id, t);
    this.after(s, gain, t);
    this.table.touch();
  }

  /** Something more to do once a word is paid for. */
  protected after(_s: Side, _gain: number, _t: number): void {}

  /** What the others feel of it. */
  protected strike(s: Side, word: string, prize?: BlastPrize): { hit?: string; stones: number } {
    const target = word.length >= THROW_AT ? this.leader(s) : undefined;
    const stones = target ? word.length - THROW_AT + 1 : 0;
    target?.tower.pelt(stones);
    if (prize === 'storm') for (const o of this.sides.values()) if (o !== s) o.tower.pelt(STORM);
    s.thrown += stones + (prize === 'storm' ? STORM * (this.sides.size - 1) : 0);
    if (prize === 'take') {
      const first = this.table.players().find((p) => p.id === this.leader(s)?.id);
      const mine = this.table.players().find((p) => p.id === s.id);
      const loot = Math.round((first?.score ?? 0) * TAKE);
      if (first && mine) {
        first.score -= loot;
        mine.score += loot;
      }
    }
    return { hit: target?.id ?? (prize === 'take' ? this.leader(s)?.id : undefined), stones };
  }

  /** Whoever else has the most points. */
  private leader(me: Side): Side | undefined {
    const top = this.table.players().filter((p) => p.id !== me.id && this.sides.has(p.id)).sort((a, b) => b.score - a.score)[0];
    return top && this.sides.get(top.id);
  }

  /* ---------- the end ---------- */

  finish(order: string[]): void {
    const here = [...this.sides.values()].filter((s) => order.includes(s.id));
    const awards: Award[] = [];
    const top = (value: (s: Side) => number) => [...here].sort((a, b) => value(b) - value(a))[0];
    const give = (kind: Award['kind'], value: (s: Side) => number, more: (s: Side) => Partial<Award>) => {
      const s = top(value);
      if (s && value(s) > 0) awards.push({ kind, seat: s.id, ...more(s) });
    };
    give('bigpop', (s) => s.top, (s) => ({ word: s.best }));
    give('stones', (s) => s.thrown, (s) => ({ n: s.thrown }));
    give('streak', (s) => (s.longest > 1 ? s.longest : 0), (s) => ({ n: s.longest }));
    give('busy', (s) => s.words, (s) => ({ n: s.words }));
    this.ended = { order, awards, best: Object.fromEntries(here.map((s) => [s.id, { word: s.best, points: s.top, words: s.words, blocks: s.blocks, missed: restoreFinal(s.tower.best((w) => !s.used.has(w))) }])) };
  }

  locked(): boolean {
    return false;
  }

  view(id: string, { name }: PhaseView): { blast: BlastView } {
    const s = this.sides.get(id);
    const cells = s?.tower.cells ?? [];
    return {
      blast: {
        ids: cells.map((c) => c.id),
        letters: cells.map((c) => c.ch).join(''),
        kinds: cells.map((c) => CODE[c.kind]).join(''),
        hint: name === 'blast' ? s?.hint ?? null : null,
        streak: s?.streak ?? 0,
        doubleUntil: s?.doubleUntil ? this.startedAt + s.doubleUntil : 0,
        coming: s?.tower.coming ?? 0,
        hot: name === 'blast' ? this.hot?.view ?? null : null,
        sooty: name === 'blast' ? this.hot?.sooty ?? null : null,
        run: null,
        finale: name === 'finale' ? this.ended : null,
      },
    };
  }
}
