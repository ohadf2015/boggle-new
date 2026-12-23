/**
 * The hot bomb: it lands on somebody, they pick a rival, and any word throws it over.
 * Nobody sees the fuse, only how nervous the bomb looks. Whoever holds it at the end gets the lot.
 */
import type { Table } from '../rules';
import { BLAST_MS } from '../timing';
import type { HotView } from './types';

const FIRST_MS = 20_000;
const AGAIN_MS = 19_000;
const FUSE_MS = 9000;
/** Whoever just caught it gets at least this long, but only so many times. */
const CATCH_MS = 3200;
const CATCHES = 5;
const SOOT_MS = 7000;
export const HOT_STONES = 4;
/** For the one whose throw it blew up on. */
export const HOT_POINTS = 8;

interface Hot { seat: string; aim: string; from: string | null; end: number; throws: number; heat: HotView['heat'] }

export class HotBomb {
  private hot: Hot | null = null;
  private nextAt: number;
  private soot: { seat: string; until: number } | null = null;

  constructor(private readonly table: Table, private readonly pelt: (id: string, stones: number) => void) {
    this.nextAt = FIRST_MS + table.rng() * 8000;
  }

  get view(): HotView | null {
    return this.hot && { seat: this.hot.seat, aim: this.hot.aim, heat: this.hot.heat };
  }
  get sooty(): string | null {
    return this.soot?.seat ?? null;
  }
  holds(id: string): boolean {
    return this.hot?.seat === id;
  }

  tick(t: number): void {
    if (this.soot && t >= this.soot.until) {
      this.soot = null;
      this.table.touch();
    }
    const here = this.table.players().map((p) => p.id);
    if (this.hot && !here.includes(this.hot.seat)) this.hot = null;
    if (this.hot && !here.includes(this.hot.aim)) this.hot.aim = this.rival(this.hot.seat) ?? this.hot.seat;
    if (!this.hot) return this.land(t, here);
    if (t >= this.hot.end) return this.blow(t);
    const left = this.hot.end - t;
    const heat = left > 6000 ? 0 : left > 3000 ? 1 : 2;
    if (heat !== this.hot.heat) {
      this.hot.heat = heat;
      this.table.touch();
    }
  }

  private land(t: number, here: string[]): void {
    // Late in the game there is no time left to throw it about.
    if (t < this.nextAt || t > BLAST_MS - 16_000 || here.length < 2) return;
    const seat = here[Math.floor(this.table.rng() * here.length)];
    this.hot = { seat, aim: this.rival(seat)!, from: null, end: t + FUSE_MS + this.table.rng() * 6000, throws: 0, heat: 0 };
    this.table.fx({ k: 'bomb', what: 'land', id: seat });
    this.table.touch();
  }

  aim(by: string, at: string): 'not-now' | 'bad-request' | null {
    if (!this.holds(by)) return 'not-now';
    if (at === by || !this.table.players().some((p) => p.id === at)) return 'bad-request';
    this.hot!.aim = at;
    this.table.touch();
    return null;
  }

  /** The holder popped a word. */
  throwBy(id: string, t: number): void {
    const { hot } = this;
    if (hot?.seat !== id || hot.aim === id) return;
    Object.assign(hot, { seat: hot.aim, aim: id, from: id });
    if (hot.throws++ < CATCHES) hot.end = Math.max(hot.end, t + CATCH_MS);
    this.table.fx({ k: 'bomb', what: 'pass', id: hot.seat, from: id });
    this.table.touch();
  }

  private blow(t: number): void {
    const { seat, from } = this.hot!;
    const thrower = this.table.players().find((p) => p.id === from);
    if (thrower) thrower.score += HOT_POINTS;
    this.pelt(seat, HOT_STONES);
    this.hot = null;
    this.nextAt = t + AGAIN_MS;
    this.soot = { seat, until: t + SOOT_MS };
    this.table.fx({ k: 'bomb', what: 'blow', id: seat, from: from ?? undefined, gain: thrower ? HOT_POINTS : 0 });
    this.table.touch();
  }

  /** Until they pick somebody: whoever else has the most points. */
  private rival(id: string): string | undefined {
    return this.table.players().filter((p) => p.id !== id).sort((a, b) => b.score - a.score)[0]?.id;
  }
}
