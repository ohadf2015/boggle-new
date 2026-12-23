/** One player's tower: blocks that fall, new ones that drop in, and stones from the others. */
import type { Lexicon } from '../globe/lexicon';

export const COLS = 6;
export const ROWS = 7;
export const CELLS = COLS * ROWS;
export const MAX_STONES = 8;
const ODDS = { bomb: 0.03, gift: 0.022, gem: 0 };
/** Stands where a stone has no letter; no word contains it. */
const STONE = '#';

export type Kind = 'plain' | 'bomb' | 'gift' | 'gem' | 'stone';
export interface Block { id: number; ch: string; kind: Kind }

const spot = (c: number, r: number) => c * ROWS + r;
function around(diagonal: boolean): number[][] {
  return Array.from({ length: CELLS }, (_, i) => {
    const c = Math.floor(i / ROWS);
    const r = i % ROWS;
    const out: number[] = [];
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      if ((!dc && !dr) || (!diagonal && dc && dr)) continue;
      if (c + dc >= 0 && c + dc < COLS && r + dr >= 0 && r + dr < ROWS) out.push(spot(c + dc, r + dr));
    }
    return out;
  });
}
/** A finger may go to any of the blocks around. */
export const NEAR: readonly (readonly number[])[] = around(true);
const BESIDE = around(false);

export class Tower {
  cells: Block[] = [];
  /** Stones that land with the next blocks. */
  coming = 0;
  /** How often a new block is special. */
  odds = { ...ODDS };
  private nextId = 1;
  private bombsDue = 0;

  /** `fresh`: words this player can still use. */
  constructor(private readonly lexicon: Lexicon, private readonly rng: () => number, private readonly fresh: (word: string) => boolean = () => true) {
    this.cells = Array.from({ length: CELLS }, () => this.make('plain'));
    this.write();
  }

  private make(kind: Kind): Block {
    return { id: this.nextId++, ch: kind === 'stone' ? STONE : '', kind };
  }

  get letters(): string[] {
    return this.cells.map((c) => c.ch);
  }
  get stones(): number {
    return this.cells.filter((c) => c.kind === 'stone').length;
  }

  /** Stones thrown at this tower. */
  pelt(n: number): void {
    this.coming = Math.min(MAX_STONES, this.coming + n);
  }
  /** A bomb is among the next blocks. */
  earnBomb(): void {
    this.bombsDue++;
  }

  /** Turn some plain blocks into something else, where they stand. */
  dress(kind: 'bomb' | 'gem', n: number): void {
    const plain = this.cells.filter((c) => c.kind === 'plain');
    for (let i = 0; i < n && plain.length; i++) plain.splice(Math.floor(this.rng() * plain.length), 1)[0].kind = kind;
  }

  /** What goes along when these pop: blocks around a bomb, and stones right beside. */
  blast(path: readonly number[]): number[] {
    const gone = new Set(path);
    const fuse = path.filter((i) => this.cells[i].kind === 'bomb');
    while (fuse.length) {
      for (const n of NEAR[fuse.pop()!]) {
        if (gone.has(n)) continue;
        gone.add(n);
        if (this.cells[n].kind === 'bomb') fuse.push(n);
      }
    }
    for (const i of [...gone]) for (const n of BESIDE[i]) if (this.cells[n].kind === 'stone') gone.add(n);
    return [...gone].filter((i) => !path.includes(i));
  }

  /** Take these away; the rest falls and new blocks drop in. */
  pop(gone: ReadonlySet<number>): void {
    const next: Block[] = [];
    const cols = Array.from({ length: COLS }, (_, c) => this.cells.slice(c * ROWS, (c + 1) * ROWS).filter((_, r) => !gone.has(spot(c, r))));
    const order = cols.map((_, c) => c).sort(() => this.rng() - 0.5);
    let room = MAX_STONES - cols.flat().filter((b) => b.kind === 'stone').length;
    for (const c of order) {
      while (cols[c].length < ROWS) {
        let kind: Kind = 'plain';
        if (this.coming > 0 && room > 0) {
          kind = 'stone';
          this.coming--;
          room--;
        } else if (this.bombsDue > 0) {
          kind = 'bomb';
          this.bombsDue--;
        } else {
          const roll = this.rng();
          const { bomb, gift, gem } = this.odds;
          kind = roll < bomb ? 'bomb' : roll < bomb + gift ? 'gift' : roll < bomb + gift + gem ? 'gem' : 'plain';
        }
        cols[c].push(this.make(kind));
      }
    }
    for (const col of cols) next.push(...col);
    this.cells = next;
    this.write();
  }

  /** Give new blocks their letters, and make sure there is always a word of four letters or more to find. */
  private write(): void {
    // A player who used up the dictionary must not hold up the room.
    for (let n = 0; n < 12; n++) {
      const letters = this.letters;
      this.lexicon.fill(letters, this.rng, 1200, NEAR);
      this.cells.forEach((b, i) => { b.ch = letters[i]; });
      if (this.find(5, this.rng, (w) => w.length > 3 && this.fresh(w))) return;
      for (const b of this.cells) if (b.kind !== 'stone' && this.rng() < 0.4) b.ch = '';
    }
  }

  find(most: number, rng: () => number, ok: (word: string) => boolean = () => true): number[] | null {
    const letters = this.letters;
    const from = Math.floor(rng() * CELLS);
    for (let k = 0; k < CELLS; k++) {
      const path = this.lexicon.find((from + k * 5) % CELLS, letters, most, rng, ok, NEAR);
      if (path) return path;
    }
    return null;
  }

  /** The longest word still in here. */
  best(ok: (word: string) => boolean): string {
    const letters = this.letters;
    let top = '';
    for (let i = 0; i < CELLS; i++) {
      const path = this.lexicon.find(i, letters, 7, this.rng, (w) => w.length > top.length && ok(w), NEAR);
      if (path) top = path.map((k) => letters[k]).join('');
    }
    return top;
  }
}
