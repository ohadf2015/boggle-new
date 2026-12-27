/** The rules of Classic. Everybody looks for words on the same board at once; what only you found counts again at the end. */
import { pointsFor, type BlastDeps } from '../blast/game';
import { restoreFinal } from '../letters';
import type { Persona } from '../personas';
import { no, type Game, type Player, type Step, type Table } from '../rules';
import { FIND_MS, ONLY_BEAT_MS, ONLY_LAST_MS, ONLY_LEAD_MS, RUSH_MS } from '../timing';
import type { Action, Award, PhaseView, Result } from '../types';
import { CELLS, NEAR, makeBoard, type Board, type Spot } from './board';
import type { ClassicBest, ClassicView, OnlyBeat } from './types';

export const LONGEST = 9;
const STREAK_MS = 9000;
const FIRST_HINT_MS = 1200;
const HINT_AFTER_MS = 13_000;
/** Nobody took the gold: it moves on by itself. */
const GOLD_MS = 20_000;
/** People get this long to reach new gold before any bot goes for it. */
const GOLD_HEADSTART_MS = 6000;

interface Find extends Spot { gain: number }
interface Side {
  id: string;
  bot: Persona | null;
  finds: Find[];
  streak: number;
  longest: number;
  lastAt: number;
  golds: number;
  nextAt: number;
  hint: number[] | null;
}

export class ClassicGame implements Game {
  readonly rounds = 1;
  readonly countdownMs = 4600;
  readonly dropIn = true;
  readonly board: Board;
  gold: number | null = null;
  private goldAt = 0;
  private readonly sides = new Map<string, Side>();
  /** Who has each word. */
  private readonly finders = new Map<string, Set<string>>();
  private reveal: ClassicView['reveal'] = null;
  /** Beats of the ending that are already paid. */
  private paid = 0;
  private ended: ClassicView['finale'] = null;

  constructor(private readonly deps: BlastDeps, private readonly table: Table) {
    this.board = makeBoard(deps.lexicon, table.rng);
    this.moveGold(0, []);
    for (const p of table.players()) this.joined(p);
  }

  joined(p: Player): void {
    if (!this.sides.has(p.id)) this.sides.set(p.id, { id: p.id, bot: p.bot, finds: [], streak: 0, longest: 0, lastAt: 0, golds: 0, nextAt: 0, hint: null });
  }
  missing(p: Player, left: boolean): void {
    if (!left) return;
    this.sides.delete(p.id);
    for (const all of this.finders.values()) all.delete(p.id);
  }

  next(after: PhaseView): Step | null {
    if (after.name === 'countdown') return { name: 'find', ms: FIND_MS, round: 1 };
    if (after.name === 'only') {
      this.pay(Infinity);
      return null;
    }
    this.reveal = this.compare();
    const { beats, missed } = this.reveal;
    if (!beats.length && !missed) return null;
    return { name: 'only', ms: ONLY_LEAD_MS + beats.length * ONLY_BEAT_MS + (missed ? ONLY_LAST_MS : 600), round: 1 };
  }

  /* ---------- time ---------- */

  tick(phase: PhaseView, now: number): void {
    const t = now - phase.startedAt;
    if (phase.name === 'only') return this.pay(t);
    if (phase.name !== 'find') return;
    if (t - this.goldAt > GOLD_MS) {
      this.moveGold(t, []);
      this.table.touch();
    }
    for (const s of this.sides.values()) {
      if (s.streak && t - s.lastAt > STREAK_MS) {
        s.streak = 0;
        this.table.touch();
      }
      if (s.bot) this.play(s, s.bot, t);
      else if (!s.hint && t >= s.nextAt && t - s.lastAt > (s.finds.length ? HINT_AFTER_MS : FIRST_HINT_MS)) {
        s.nextAt = t + 1000;
        s.hint = this.open(s).find((w) => w.word.length === 4)?.path ?? this.open(s)[0]?.path ?? null;
        this.table.touch();
      }
    }
  }

  /** Everyday words this player has not found, most common first. */
  private open(s: Side): Spot[] {
    return this.board.words.filter((w) => !this.finders.get(w.word)?.has(s.id));
  }

  private play(s: Side, p: Persona, t: number): void {
    const { rng } = this.table;
    const pause = () => (6600 + p.pace * 130) * (0.6 + rng() * 0.9);
    if (!s.nextAt) s.nextAt = 1400 + pause() * 0.6;
    if (t < s.nextAt) return;
    s.nextAt = t + pause();
    const most = 3 + (rng() < 0.35 + p.skill * 0.5 ? 1 : 0) + (rng() < p.skill * 0.4 ? 1 : 0) + (rng() < p.skill * 0.12 ? 2 : 0);
    const words = this.open(s).filter((w) => w.word.length <= most);
    const shiny = t - this.goldAt > GOLD_HEADSTART_MS && rng() < 0.16 ? words.filter((w) => w.path.includes(this.gold!)) : [];
    const long = words.filter((w) => w.word.length === most);
    const from = shiny.length ? shiny : long.length ? long : words;
    const pick = from[Math.floor(rng() ** 1.5 * from.length)];
    if (pick) this.claim(s, pick, t);
  }

  /** The gold goes where everyday words run, and never stays on the word that took it. */
  private moveGold(t: number, off: readonly number[]): void {
    const busy = new Array<number>(CELLS).fill(0);
    for (const w of this.board.words) for (const i of w.path) busy[i]++;
    const spots = busy.flatMap((n, i) => (n >= 3 && i !== this.gold && !off.includes(i) ? [i] : []));
    const from = spots.length ? spots : busy.map((_, i) => i).filter((i) => i !== this.gold && !off.includes(i));
    this.gold = from[Math.floor(this.table.rng() * from.length)];
    this.goldAt = t;
  }

  /* ---------- words ---------- */

  act(p: Player, a: Action, phase: PhaseView, now: number): Result {
    if (phase.name !== 'find') return no('not-now');
    if (a.t !== 'feel' && a.t !== 'pop') return no('bad-request');
    const side = this.sides.get(p.id);
    if (!side) return no('not-now');
    const path = a.ids;
    if (path.length > LONGEST || path.some((i, k) => i >= CELLS || path.indexOf(i) !== k || (k > 0 && !NEAR[path[k - 1]].includes(i)))) return no('bad-request');
    const word = path.map((i) => this.board.letters[i]).join('');
    const used = !!this.finders.get(word)?.has(p.id);
    if (a.t === 'feel') return { ok: true, word: word.length >= 3 && !used && this.isWord(word) };
    if (word.length < 3) return no('too-short');
    if (used) return no('used');
    if (!this.isWord(word)) return no('unknown');
    this.claim(side, { word, path }, now - phase.startedAt);
    return { ok: true };
  }

  private isWord(word: string): boolean {
    return this.deps.lexicon.has(word) || this.deps.isWord(word, this.table.lang);
  }

  /** Write down a checked word. `t` is ms into the game. */
  private claim(s: Side, { word, path }: Spot, t: number): void {
    const gold = this.gold !== null && path.includes(this.gold);
    s.streak = s.streak && t - s.lastAt <= STREAK_MS ? s.streak + 1 : 1;
    s.longest = Math.max(s.longest, s.streak);
    s.lastAt = t;
    s.hint = null;
    const gain = (pointsFor(word.length) + Math.min(5, s.streak - 1)) * (gold ? 2 : 1) * (t >= FIND_MS - RUSH_MS ? 2 : 1);
    s.finds.push({ word, path, gain });
    if (!this.finders.has(word)) this.finders.set(word, new Set());
    this.finders.get(word)!.add(s.id);
    if (gold) {
      s.golds++;
      this.moveGold(t, path);
    }
    this.score(s.id, gain);
    this.table.fx({ k: 'find', id: s.id, n: word.length, gain, streak: s.streak, gold });
    this.table.touch();
  }

  private score(id: string, n: number): void {
    const player = this.table.players().find((p) => p.id === id);
    if (player) player.score += n;
  }

  /* ---------- the end ---------- */

  private only(s: Side): Find[] {
    return s.finds.filter((f) => this.finders.get(f.word)!.size === 1);
  }
  /** Longest first; of two alike, the one they found first. */
  private longest<T extends Spot>(list: readonly T[]): T | undefined {
    return list.reduce<T | undefined>((a, b) => (a && a.word.length >= b.word.length ? a : b), undefined);
  }

  /** Least first, so the biggest jump comes last. Alone at the table there is nobody to compare with. */
  private compare(): NonNullable<ClassicView['reveal']> {
    const beats = this.sides.size < 2 ? [] : [...this.sides.values()].flatMap((s): Omit<OnlyBeat, 'at'>[] => {
      const all = this.only(s);
      const best = this.longest(all);
      return best ? [{ seat: s.id, word: restoreFinal(best.word), path: best.path, n: all.length, bonus: all.reduce((sum, f) => sum + pointsFor(f.word.length), 0) }] : [];
    }).sort((a, b) => a.bonus - b.bonus);
    const lost = this.longest(this.board.words.filter((w) => !this.finders.get(w.word)?.size));
    return {
      beats: beats.map((b, i) => ({ at: ONLY_LEAD_MS + i * ONLY_BEAT_MS, ...b })),
      missed: lost ? { at: ONLY_LEAD_MS + beats.length * ONLY_BEAT_MS, word: restoreFinal(lost.word), path: lost.path } : null,
    };
  }

  /** Points come in with the beat that shows them. */
  private pay(t: number): void {
    const { beats } = this.reveal ?? { beats: [] };
    while (this.paid < beats.length && beats[this.paid].at <= t) {
      const b = beats[this.paid++];
      this.score(b.seat, b.bonus);
      this.table.touch();
    }
  }

  finish(order: string[]): void {
    const here = [...this.sides.values()].filter((s) => order.includes(s.id));
    const awards: Award[] = [];
    const give = (kind: Award['kind'], value: (s: Side) => number, more: (s: Side) => Partial<Award>) => {
      const s = [...here].sort((a, b) => value(b) - value(a))[0];
      if (s && value(s) > 0) awards.push({ kind, seat: s.id, ...more(s) });
    };
    if (here.length > 1) give('only', (s) => this.only(s).length, (s) => ({ n: this.only(s).length }));
    give('longest', (s) => this.longest(s.finds)?.word.length ?? 0, (s) => ({ word: restoreFinal(this.longest(s.finds)!.word) }));
    give('golds', (s) => s.golds, (s) => ({ n: s.golds }));
    give('streak', (s) => (s.longest > 1 ? s.longest : 0), (s) => ({ n: s.longest }));
    give('busy', (s) => s.finds.length, (s) => ({ n: s.finds.length }));
    this.ended = { order, awards, best: Object.fromEntries(here.map((s) => [s.id, this.bestOf(s)])) };
  }

  private bestOf(s: Side): ClassicBest {
    const mine = this.sides.size > 1 ? this.longest(this.only(s)) : undefined;
    const best = mine ?? this.longest(s.finds);
    return { word: restoreFinal(best?.word ?? ''), path: best?.path ?? [], only: !!mine, words: s.finds.length, missed: restoreFinal(this.longest(this.open(s))?.word ?? '') };
  }

  locked(): boolean {
    return false;
  }

  view(id: string, { name }: PhaseView): { classic: ClassicView } {
    const s = this.sides.get(id);
    return {
      classic: {
        // Nobody reads ahead while the dice still roll.
        letters: name === 'countdown' ? '' : this.board.letters.join(''),
        gold: name === 'find' ? this.gold : null,
        found: [...(s?.finds ?? [])].reverse().map((f) => ({ word: restoreFinal(f.word), gain: f.gain, only: this.finders.get(f.word)!.size === 1 })),
        streak: s?.streak ?? 0,
        hint: name === 'find' ? s?.hint ?? null : null,
        reveal: name === 'only' ? this.reveal : null,
        finale: name === 'finale' ? this.ended : null,
      },
    };
  }
}
