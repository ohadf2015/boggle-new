/** Finds words on a globe, and hides words in it. */
import { TILES } from './grid';

/** Which places touch each other. The globe, unless a game brings its own board. */
type Near = readonly (readonly number[])[];
const GLOBE: Near = TILES.map((t) => t.near);

export class Lexicon {
  readonly words: string[];
  private readonly known: Set<string>;
  private readonly starts = new Set<string>();
  /** Every letter as often as everyday words use it, for the last few gaps. */
  private readonly soup: string;

  constructor(words: string) {
    this.words = words.split(' ').filter((w) => w.length >= 3);
    this.known = new Set(this.words);
    for (const w of this.words) for (let i = 1; i <= w.length; i++) this.starts.add(w.slice(0, i));
    this.soup = this.words.slice(0, 900).join('') || 'e';
  }

  has(word: string): boolean {
    return this.known.has(word);
  }

  /** Common words turn up more often. */
  private draw(rng: () => number, short: boolean): string {
    for (let i = 0; i < 30; i++) {
      const w = this.words[Math.floor(rng() ** 1.6 * this.words.length)];
      if (w.length <= (short ? 4 : 6) && (short || w.length >= 4)) return w;
    }
    return this.words[0];
  }

  /**
   * Fill the empty tiles by hiding whole words that run over them, so there is
   * always something to find. Tiles that have a letter keep it.
   */
  fill(letters: string[], rng: () => number, tries = 4000, near: Near = GLOBE): void {
    const open = () => letters.flatMap((c, i) => (c ? [] : [i]));
    let gaps = open();
    for (let n = 0; n < tries && gaps.length; n++) {
      const word = this.draw(rng, n > tries * 0.6);
      const hole = gaps[Math.floor(rng() * gaps.length)];
      // Half of the words start next to a gap, so new letters join up with old ones.
      const start = rng() < 0.5 ? hole : near[hole][Math.floor(rng() * near[hole].length)];
      const path: number[] = [];
      let i = start;
      for (const ch of word) {
        if (path.includes(i) || (letters[i] && letters[i] !== ch)) break;
        path.push(i);
        if (path.length === word.length) break;
        const next = word[path.length];
        const ways = near[i].filter((k) => !path.includes(k) && (!letters[k] || letters[k] === next));
        if (!ways.length) break;
        i = ways[Math.floor(rng() * ways.length)];
      }
      if (path.length < word.length) continue;
      path.forEach((k, at) => { letters[k] = word[at]; });
      gaps = open();
    }
    for (const i of gaps) letters[i] = this.soup[Math.floor(rng() * this.soup.length)];
  }

  /** Every everyday word on a small board with one way to spell it, most common first. */
  all(letters: readonly string[], near: Near): { word: string; path: number[] }[] {
    const found = new Map<string, number[]>();
    const path: number[] = [];
    const dive = (i: number, before: string): void => {
      const s = before + letters[i];
      if (path.includes(i) || !this.starts.has(s)) return;
      path.push(i);
      if (s.length >= 3 && this.known.has(s) && !found.has(s)) found.set(s, [...path]);
      for (const n of near[i]) dive(n, s);
      path.pop();
    };
    letters.forEach((_, i) => dive(i, ''));
    return [...new Set(this.words)].filter((w) => found.has(w)).map((word) => ({ word, path: found.get(word)! }));
  }

  /** A word that starts on this tile: the longest one up to `most` letters, looked for in a random order. */
  find(from: number, letters: readonly string[], most: number, rng: () => number, ok: (word: string, path: readonly number[]) => boolean, near: Near = GLOBE): number[] | null {
    let best: number[] | null = null;
    const path = [from];
    const dive = (s: string): void => {
      if (s.length >= 3 && this.known.has(s) && (!best || path.length > best.length) && ok(s, path)) best = [...path];
      if (s.length >= most || best?.length === most) return;
      const ways = near[path[path.length - 1]];
      const turn = Math.floor(rng() * ways.length);
      for (let k = 0; k < ways.length; k++) {
        const i = ways[(k + turn) % ways.length];
        if (path.includes(i) || !this.starts.has(s + letters[i])) continue;
        path.push(i);
        dive(s + letters[i]);
        path.pop();
      }
    };
    if (this.starts.has(letters[from])) dive(letters[from]);
    return best;
  }
}
