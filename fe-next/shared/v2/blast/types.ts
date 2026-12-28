/** Blast Arena: everybody has a tower of letter blocks. Words pop blocks, long words throw stones at whoever leads. */
import type { Award } from '../types';

export type BlastPrize = 'storm' | 'double' | 'sweep' | 'take';

export interface HotView {
  /** Who holds the bomb. */
  seat: string;
  /** Who gets it with the holder's next word. */
  aim: string;
  /** How nervous it looks: 0, 1 or 2. */
  heat: 0 | 1 | 2;
}

/** What makes this wave different. */
export type WaveKind = 'warm' | 'gems' | 'bombs' | 'stones' | 'boss';
/** What a boss does to spoil it: throw stones, or refuse short words. */
export type BossTrick = 'stones' | 'long';
export const CHARMS = ['vowels', 'long', 'short', 'bomber', 'moves', 'miner', 'echo', 'jeweler', 'heart'] as const;
export type Charm = (typeof CHARMS)[number];

export interface RunView {
  wave: number;
  waves: number;
  kind: WaveKind;
  tricks: BossTrick[];
  target: number;
  got: number;
  moves: number;
  hearts: number;
  charms: Charm[];
  /** Pick one of these before the next wave. */
  offer: Charm[] | null;
  state: 'on' | 'won' | 'lost';
  /** One to three for every wave behind me. */
  stars: number[];
  /** Points for the moves left over in the wave that was just beaten. */
  spare: number;
}

export interface BlastBest { word: string; points: number; words: number; blocks: number; /** The best word still standing on their tower. */ missed: string; /** Blast Run: how far they got. */ wave?: number }

export interface BlastView {
  /** My tower, column by column, bottom first. Ids stay with a block while it falls. */
  ids: number[];
  letters: string;
  /** One character per block: '.' plain, 'b' bomb, 'g' gift, 'd' gem, 's' stone. */
  kinds: string;
  /** Blocks of a word to show this player: before their first one, and when they are stuck. */
  hint: number[] | null;
  /** Words in a row without a long pause. */
  streak: number;
  /** Server clock; until then my points count double. */
  doubleUntil: number;
  /** Stones on their way to me with my next word. */
  coming: number;
  hot: HotView | null;
  /** Whom it just blew up on. */
  sooty: string | null;
  /** Only in Blast Run. */
  run: RunView | null;
  finale: { order: string[]; awards: Award[]; best: Record<string, BlastBest> } | null;
}
