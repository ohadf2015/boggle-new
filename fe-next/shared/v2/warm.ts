import type { V2Lang, WarmView } from './types';

/** Radius of the lobby floor, in stage units. Everybody stays inside. */
export const FLOOR = 4.4;
/** How close you must be to pick a letter up. */
export const REACH = 1.25;

const WORDS: Record<V2Lang, string[]> = {
  en: ['PARTY', 'JELLY', 'ROCKET', 'BANANA', 'DISCO', 'WAFFLE', 'PIRATE', 'NOODLE', 'GALAXY', 'PICKLE', 'KARAOKE', 'BUBBLE'],
  he: ['מסיבה', 'בננה', 'רקטה', 'שוקולד', 'פלאפל', 'דיסקו', 'גלקסיה', 'אטריות', 'בועות', 'קריוקי', 'חלומות', 'ספגטי'],
};

interface Spot {
  x: number;
  z: number;
}

/** People pick up what they walk past, not only what they stop at. */
export function distanceToPath(p: Spot, a: Spot, b: Spot): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = dx * dx + dz * dz;
  const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / len));
  return Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t);
}

export function clampToFloor(x: number, z: number, max = FLOOR): { x: number; z: number } {
  const d = Math.hypot(x, z);
  return d <= max ? { x, z } : { x: (x / d) * max, z: (z / d) * max };
}

export const spotFor = (i: number): { x: number; z: number } => {
  const a = Math.PI / 2 + i * 2.4;
  const r = i === 0 ? 1.4 : 2.7;
  return { x: Math.cos(a) * r, z: Math.sin(a) * r };
};

/** The lobby toy. Letters of one word lie about; anybody who reaches one fills its slot. */
export class Warm {
  private view_!: WarmView;
  private nextId = 1;
  private last = -1;
  /** When the next word comes, after one was finished. */
  private nextAt = 0;

  constructor(private readonly lang: V2Lang, private readonly rng: () => number) {
    this.deal(0);
  }

  get view(): WarmView {
    return this.view_;
  }

  private deal(built: number): void {
    const words = WORDS[this.lang];
    let i = Math.floor(this.rng() * words.length);
    if (i === this.last) i = (i + 1) % words.length;
    this.last = i;
    const word = words[i];
    const turn = this.rng() * Math.PI * 2;
    this.view_ = {
      word,
      got: [...word].map(() => false),
      built,
      letters: [...word].map((ch, k) => {
        const a = turn + (k / word.length) * Math.PI * 2 + this.rng() * 0.5;
        const r = 1.5 + this.rng() * (FLOOR - 1.7);
        return { id: this.nextId++, ch, x: Math.cos(a) * r, z: Math.sin(a) * r };
      }),
    };
  }

  /** Take a letter on the way from one spot to another. */
  grab(id: number, from: Spot, to: Spot, now: number): { ch: string; slot: number; x: number; z: number; done: boolean } | null {
    const i = this.view_.letters.findIndex((l) => l.id === id);
    const letter = this.view_.letters[i];
    if (!letter || distanceToPath(letter, from, to) > REACH) return null;
    const slot = [...this.view_.word].findIndex((ch, k) => ch === letter.ch && !this.view_.got[k]);
    this.view_.letters.splice(i, 1);
    this.view_.got[slot] = true;
    const done = this.view_.letters.length === 0;
    if (done) this.nextAt = now + 2600;
    return { ch: letter.ch, slot, x: letter.x, z: letter.z, done };
  }

  /** True when a new word was dealt. */
  tick(now: number): boolean {
    if (this.nextAt && now >= this.nextAt) {
      this.nextAt = 0;
      this.deal(this.view_.built + 1);
      return true;
    }
    return false;
  }
}
