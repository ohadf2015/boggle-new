/** The prize giving: third, second, first. Each block shoots up and its owner lands on it. */
import { buzz, sfx } from '../sound';
import type { Character } from './character';
import { PARTY, type Bits } from './kit';
import { Rays } from './rays';
import type { Risers } from './risers';
import { PODIUM } from './shots';

export const PODIUM_SECONDS = 7;
/** When first, second and third land, in seconds. */
const ENTRANCE = [2.3, 1.3, 0.4] as const;
/** Fourth place and on, as [x, z]: before the winner's block and then lower down, where they hide blocks but no faces. */
const CROWD = [[0, 2.3], [-1.2, 3.3], [1.2, 3.3], [-2.4, 3.3], [2.4, 3.3]] as const;
const BLOCKS = ['#ffd84d', '#cfd6ea', '#ff9d5c'];

export class Podium {
  readonly rays = new Rays();
  private queue: { at: number; id: string; rank: number }[] = [];
  private until = 0;
  private t = 0;

  constructor(private readonly people: ReadonlyMap<string, Character>, private readonly risers: Risers, private readonly bits: Bits, private readonly shake: (power: number) => void) {}

  get on(): boolean {
    return this.t < this.until;
  }
  /** Keep everybody in place this much longer. */
  stay(seconds: number): void {
    this.until = Math.max(this.until, this.t + seconds);
  }
  /** Still up in the air, out of sight. */
  hides(id: string): boolean {
    return this.queue.some((q) => q.id === id);
  }

  /** `elapsed`: seconds since the game ended. Somebody who comes in late finds everybody in place. */
  start(order: readonly string[], elapsed: number, quick: boolean): void {
    this.until = this.t + Math.max(0, PODIUM_SECONDS - elapsed);
    this.risers.clear();
    this.queue = [];
    order.forEach((id, i) => {
      const c = this.people.get(id);
      if (!c) return;
      c.floor = 0;
      if (i < 3) {
        c.root.visible = false;
        this.queue.push({ at: this.t + (quick ? 0 : ENTRANCE[i]), id, rank: i });
      } else {
        const [x, z] = CROWD[(i - 3) % CROWD.length];
        c.dropIn(x, z);
        c.emote('wave');
      }
    });
    if (!quick) sfx.roll(ENTRANCE[0]);
  }

  /** Clear the floor for the next game. True when it was still going on. */
  end(): void {
    this.until = 0;
    for (const q of this.queue) {
      const c = this.people.get(q.id);
      if (c) c.root.visible = true;
    }
    this.queue = [];
  }

  /** Returns true on the frame the prize giving is over. */
  tick(dt: number): boolean {
    const was = this.on;
    this.t += dt;
    if (this.queue.length) {
      const now = this.queue.filter((q) => this.t >= q.at);
      if (now.length) this.queue = this.queue.filter((q) => this.t < q.at);
      for (const q of now) this.land(q.id, q.rank);
    }
    this.rays.tick(dt, this.on && !this.queue.length);
    return was && !this.on;
  }

  private land(id: string, rank: number): void {
    const c = this.people.get(id);
    if (!c) return;
    const spot = PODIUM[rank];
    this.risers.raise(id, BLOCKS[rank], spot, spot.h, 1.6);
    c.root.visible = true;
    c.dropIn(spot.x, spot.z);
    c.mood(rank === 0 ? 'joy' : rank === 1 ? 'smug' : 'smile');
    c.dancing = rank === 0;
    this.shake(rank === 0 ? 0.9 : 0.35);
    if (rank > 0) return sfx.call(3 - rank);
    sfx.boom();
    sfx.cheer();
    buzz([30, 40, 120]);
    for (let k = -1; k <= 1; k++) this.bits.burst({ x: k * 1.8, y: 3.4, z: 0.6 }, PARTY, 36, 6, -6, 1.8);
  }
}
