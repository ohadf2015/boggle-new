/** Rarest Word: one clue, one answer each, then a crowd of 1,000 empties out. */

export interface ClueRule {
  starts?: string;
  ends?: string;
  contains?: string;
}

/** One clue as the build script writes it (see scripts/v2/build-rarest-data.py). */
export interface ClueData {
  id: string;
  text: string;
  /** list: only words in `crowd` fit. rule: any dictionary word that fits `rule`. */
  kind: 'list' | 'rule';
  rule?: ClueRule;
  /** Normalised word to how many of 1,000 people we expect to say it. */
  crowd: Record<string, number>;
  /** Normalised word to its proper spelling, where they differ. */
  show: Record<string, string>;
}
export interface ClueFile {
  source: string;
  clues: ClueData[];
}

export type Beat =
  /** A common answer nobody at the table gave. */
  | { at: number; k: 'call'; word: string; n: number; left: number }
  /** Many small answers leaving at once. */
  | { at: number; k: 'drain'; n: number; left: number }
  /** Someone at the table said this one: they drop. */
  | { at: number; k: 'out'; word: string; n: number; left: number; seats: string[] }
  /** The rarest word of the round, last one standing. */
  | { at: number; k: 'last'; word: string; n: number; left: number; seats: string[] };

export interface RoundRow {
  seat: string;
  /** Empty when no answer came in. */
  word: string;
  /** People in 1,000 who said the same. */
  n: number;
  points: number;
  /** Shared the word with someone at the table: half points. */
  snap: boolean;
  /** Rarest word of the round. */
  best: boolean;
}

export interface Reveal {
  beats: Beat[];
  /** Length of the whole show, ms. */
  length: number;
  rows: RoundRow[];
  /** Real answers mixed into this crowd so far; the rest is an estimate. */
  real: number;
}

export type AwardKind = 'rarest' | 'snap' | 'crowd' | 'climber' | 'quick';
export interface Award {
  kind: AwardKind;
  seat: string;
  word?: string;
  n?: number;
  with?: string;
}

export interface Finale {
  /** Seat ids, best first. */
  order: string[];
  awards: Award[];
  /** Each seat's best word of the game. */
  best: Record<string, { word: string; n: number; clue: string }>;
}

export interface RarestView {
  clue: { id: string; text: string } | null;
  double: boolean;
  /** My own answer, once it is in. */
  mine: string | null;
  reveal: Reveal | null;
  finale: Finale | null;
}
