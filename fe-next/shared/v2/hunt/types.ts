/** Word Hunt: one secret word lies under a board of stones. Real words dig, and what they dig up belongs to the secret or not. */
import type { Award } from '../types';

export interface Finder {
  seat: string;
  /** Ms into the round. */
  ms: number;
  gain: number;
}

export interface HuntBest {
  /** A secret they found, the fastest one; or else the longest word they dug with. */
  word: string;
  path: number[];
  /** The board of that round, for the picture people share. */
  letters: string;
  /** Null when they found no secret. */
  ms: number | null;
  finds: number;
  /** A secret they did not find. */
  missed: string;
}

export interface HuntView {
  /** One letter per place, column by column, bottom first. Empty while the sand still covers them. */
  letters: string;
  /** The same places: '.' untouched, 'c' dug up with nothing in it, 'h' part of the secret. */
  dug: string;
  /** The secret as far as I know it, one entry per letter. */
  slots: string[];
  /** Places the fireflies showed to everybody. */
  flies: number[];
  /** What I got for the secret. Null while I still look for it. */
  mine: { gain: number; first: boolean } | null;
  /** Somebody has it: the last seconds are running. */
  first: string | null;
  /** Words I dug with in this round. */
  words: number;
  /** Only for me: a word that is there to be found. */
  hint: number[] | null;
  /** Between two rounds: what it was, and who had it, fastest first. */
  reveal: { word: string; path: number[]; finders: Finder[] } | null;
  finale: { order: string[]; awards: Award[]; best: Record<string, HuntBest> } | null;
}
