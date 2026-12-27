/** Classic: one board of letter dice, the same for everybody. Find words until the time is up; the ones only you found count again. */
import type { Award } from '../types';

export interface FoundWord {
  /** As people read it. */
  word: string;
  gain: number;
  /** Nobody else has it. This can change until the time is up. */
  only: boolean;
}

/** One player's turn in the ending: the words nobody else found. */
export interface OnlyBeat {
  /** Ms into the phase. */
  at: number;
  seat: string;
  /** The best of them, and where it runs. */
  word: string;
  path: number[];
  /** How many there were, and what they add. */
  n: number;
  bonus: number;
}

export interface ClassicBest {
  /** Their best word: one that only they found, when there is one. */
  word: string;
  path: number[];
  only: boolean;
  words: number;
  /** The longest everyday word on the board that they did not find. */
  missed: string;
}

export interface ClassicView {
  /** One letter per place, column by column, bottom first. Empty while the dice still roll. */
  letters: string;
  /** The place of the gold letter. */
  gold: number | null;
  /** My words, newest first. */
  found: FoundWord[];
  /** Words in a row without a long pause. */
  streak: number;
  /** Only for me: a word that is there to be found. */
  hint: number[] | null;
  /** The ending, and the long word that nobody found. */
  reveal: { beats: OnlyBeat[]; missed: { at: number; word: string; path: number[] } | null } | null;
  finale: { order: string[]; awards: Award[]; best: Record<string, ClassicBest> } | null;
}
