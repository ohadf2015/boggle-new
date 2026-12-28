/**
 * Blast Run: the tower without a clock. Reach a rising number of points in a few
 * moves, take one of three charms that bend the scoring, and meet a boss on every
 * third wave. Alone, or side by side with everybody in the room.
 */
import { no, type Player } from '../rules';
import { RUN_MS } from '../timing';
import type { Action, PhaseView, Result } from '../types';
import { BlastGame, pointsFor, type Side } from './game';
import type { Kind } from './tower';
import { CHARMS, type BlastPrize, type BlastView, type BossTrick, type Charm, type RunView, type WaveKind } from './types';

export const HEARTS = 2;
/** Nobody waits longer than this for somebody who put the phone away. */
export const IDLE_MS = 60_000;
const MOVES = 7;
const BOSS_MOVES = 9;
/** A boss throws two stones after every third word. */
const BOSS_EVERY = 3;
const VOWELS = new Set([...'aeiouאהוי']);

interface Wave { kind: WaveKind; target: number; tricks: BossTrick[] }
/** Each first wave after a boss is easier than the boss was: a breather. */
export const WAVES: readonly Wave[] = [
  { kind: 'warm', target: 35, tricks: [] },
  { kind: 'gems', target: 60, tricks: [] },
  { kind: 'boss', target: 105, tricks: ['stones'] },
  { kind: 'bombs', target: 150, tricks: [] },
  { kind: 'stones', target: 235, tricks: [] },
  { kind: 'boss', target: 420, tricks: ['long'] },
  { kind: 'gems', target: 600, tricks: [] },
  { kind: 'bombs', target: 950, tricks: [] },
  { kind: 'boss', target: 1800, tricks: ['stones', 'long'] },
];

/** Every move left over is worth this much, so a clever word beats a safe one. */
const SPARE = 10;
export const starsFor = (left: number, hurt: boolean): number => (hurt || left < 1 ? 1 : left < 3 ? 2 : 3);

interface Run {
  wave: number;
  got: number;
  moves: number;
  hearts: number;
  charms: Charm[];
  offer: Charm[] | null;
  state: RunView['state'];
  words: number;
  last: string;
  stars: number[];
  spare: number;
  /** This wave already cost a heart. */
  hurt: boolean;
  /** The last sign of life. */
  at: number;
}

export class RunGame extends BlastGame {
  protected override readonly prizes: readonly BlastPrize[] = ['double', 'sweep'];
  protected override readonly rushAt = Infinity;
  protected override readonly ms = RUN_MS;
  /** Without a clock, a double is for the word that found it. */
  protected override readonly doubleMs = 1;
  protected override get bombed(): boolean {
    return false;
  }
  private readonly runs = new Map<string, Run>();
  private get waves(): number {
    return this.deps.waves ?? WAVES.length;
  }

  private run(s: { id: string }): Run {
    let run = this.runs.get(s.id);
    if (!run) {
      this.runs.set(s.id, (run = { wave: 0, got: 0, moves: MOVES, hearts: HEARTS, charms: [], offer: null, state: 'on', words: 0, last: '', stars: [], spare: 0, hurt: false, at: this.startedAt }));
    }
    return run;
  }

  protected override mayPlay(s: Side): boolean {
    const run = this.run(s);
    // A bot looks at the charms like anybody else, and takes one.
    if (s.bot && run.offer) this.take(s, Math.floor(this.table.rng() * run.offer.length));
    return run.state === 'on' && !run.offer;
  }

  protected override refuses(s: Side, word: string): 'longer' | null {
    return word.length < 4 && WAVES[this.run(s).wave].tricks.includes('long') ? 'longer' : null;
  }

  protected override worth(s: Side, word: string, kinds: readonly Kind[], more: readonly Kind[]): number {
    const run = this.run(s);
    const has = (c: Charm) => run.charms.includes(c);
    const all = [...kinds, ...more];
    const count = (k: Kind) => all.filter((x) => x === k).length;
    let n = pointsFor(word.length) + more.length + count('gem') * (has('jeweler') ? 10 : 5);
    if (has('miner')) n += count('stone') * 5;
    if (has('vowels')) n += [...word].filter((c) => VOWELS.has(c)).length * 3;
    if (has('short') && word.length === 3) n += 7;
    if (has('long') && word.length >= 5) n *= 2;
    if (has('echo') && run.last[0] === word[0]) n *= 2;
    run.last = word;
    return n;
  }

  /** Nobody throws anything at anybody here; the boss does. */
  protected override strike(): { stones: number } {
    return { stones: 0 };
  }

  protected override after(s: Side, gain: number, t: number): void {
    const run = this.run(s);
    const wave = WAVES[run.wave];
    run.got += gain;
    run.moves--;
    run.words++;
    if (run.charms.includes('bomber') && run.words % 3 === 0) s.tower.earnBomb();
    if (run.got >= wave.target) return this.cleared(s, run, t);
    if (wave.tricks.includes('stones') && run.words % BOSS_EVERY === 0) s.tower.pelt(2);
    if (run.moves > 0) return;
    // Out of moves: a heart buys a new set, and the points stay.
    run.hearts--;
    run.hurt = true;
    if (run.hearts > 0) {
      run.moves = this.movesFor(run);
      this.table.fx({ k: 'wave', id: s.id, what: 'heart', wave: run.wave + 1 });
    } else this.end(s, run, 'lost', t);
  }

  private movesFor(run: Run): number {
    return (WAVES[run.wave].kind === 'boss' ? BOSS_MOVES : MOVES) + (run.charms.includes('moves') ? 2 : 0);
  }

  private cleared(s: Side, run: Run, t: number): void {
    run.stars.push(starsFor(run.moves, run.hurt));
    run.spare = run.moves * SPARE;
    const player = this.table.players().find((p) => p.id === s.id);
    if (player) player.score += run.spare;
    if (run.wave === this.waves - 1) return this.end(s, run, 'won', t);
    this.table.fx({ k: 'wave', id: s.id, what: 'clear', wave: run.wave + 1 });
    const left = CHARMS.filter((c) => !run.charms.includes(c));
    run.offer = Array.from({ length: Math.min(3, left.length) }, () => left.splice(Math.floor(this.table.rng() * left.length), 1)[0]);
  }

  private end(s: Side, run: Run, state: 'won' | 'lost', t: number): void {
    run.state = state;
    this.table.fx({ k: 'wave', id: s.id, what: state, wave: run.wave + 1 });
    this.closeWhenDone(this.startedAt + t);
  }

  /** Bots never keep people waiting, and people only while there is a sign of life from them. */
  private closeWhenDone(now: number): void {
    const people = this.table.players().filter((p) => !p.bot);
    const playing = (p: Player) => this.run(p).state === 'on';
    // Nobody here is done: whoever lost the connection finds the run as it was.
    if (!people.some((p) => p.connected && !playing(p))) return;
    const busy = people.some((p) => playing(p) && now - Math.max(this.run(p).at, this.startedAt) <= IDLE_MS);
    if (!busy) this.table.endBy(now + 2200);
  }

  override tick(phase: PhaseView, now: number): void {
    super.tick(phase, now);
    if (phase.name === 'blast') this.closeWhenDone(now);
  }

  override missing(p: Player, left: boolean, phase?: PhaseView, now?: number): void {
    super.missing(p, left);
    if (left) this.runs.delete(p.id);
    if (phase?.name === 'blast' && now !== undefined) this.closeWhenDone(now);
  }

  private take(s: Side, i: number): boolean {
    const run = this.run(s);
    const charm = run.offer?.[i];
    if (!charm) return false;
    // A heart is used up at once and can come again.
    if (charm === 'heart') run.hearts++;
    else run.charms.push(charm);
    run.offer = null;
    run.wave++;
    run.got = 0;
    run.words = 0;
    run.spare = 0;
    run.hurt = false;
    run.moves = this.movesFor(run);
    s.used.clear();
    s.hint = null;
    const { kind } = WAVES[run.wave];
    const { tower } = s;
    tower.odds = { bomb: kind === 'bombs' ? 0.12 : 0.03, gift: 0.03, gem: kind === 'gems' ? 0.13 : 0 };
    if (kind === 'gems') tower.dress('gem', 7);
    if (kind === 'bombs') tower.dress('bomb', 4);
    if (kind === 'stones') tower.pelt(6);
    this.table.touch();
    return true;
  }

  override act(p: Player, a: Action, phase: PhaseView, now: number): Result {
    this.run(p).at = now;
    if (a.t !== 'charm') return super.act(p, a, phase, now);
    const side = this.sides.get(p.id);
    if (phase.name !== 'blast' || !side) return no('not-now');
    return this.take(side, a.i) ? { ok: true } : no('not-now');
  }

  override finish(order: string[]): void {
    super.finish(order);
    for (const [id, best] of Object.entries(this.ended!.best)) best.wave = this.run({ id }).wave + 1;
  }

  override view(id: string, phase: PhaseView): { blast: BlastView } {
    const { blast } = super.view(id, phase);
    const run = this.run({ id });
    const { kind, target, tricks } = WAVES[run.wave];
    return {
      blast: {
        ...blast,
        streak: 0,
        run: { wave: run.wave + 1, waves: this.waves, kind, tricks, target, got: run.got, moves: run.moves, hearts: run.hearts, charms: run.charms, offer: run.offer, state: run.state, stars: [...run.stars], spare: run.spare },
      },
    };
  }
}
