/** What a room needs from a game, and what a game gets from its room. A new game fills in `Game`. */
import type { Persona } from './personas';
import type { Action, Fx, PhaseName, PhaseView, Result, RoomView, V2Lang } from './types';

export interface Player {
  readonly id: string;
  readonly bot: Persona | null;
  readonly connected: boolean;
  score: number;
}

export interface Table {
  readonly lang: V2Lang;
  readonly rng: () => number;
  /** Everybody in this game, not those who wait for the next one. */
  players(): Player[];
  fx(f: Fx): void;
  /** Show how many letters somebody has typed. */
  typing(id: string, n: number): void;
  /** Something changed that everybody must see. */
  touch(): void;
  /** End the running phase at this moment, if that is sooner. */
  endBy(at: number): void;
}

export interface Step {
  name: PhaseName;
  ms: number;
  round: number;
}

export interface Game {
  readonly rounds: number;
  /** How long people get to look before it starts. */
  readonly countdownMs: number;
  /** Somebody who comes in the middle plays along at once. */
  readonly dropIn: boolean;
  /** The step after this phase, or null when the game is over. */
  next(after: PhaseView, now: number): Step | null;
  act(p: Player, a: Action, phase: PhaseView, now: number): Result;
  tick(phase: PhaseView, now: number): void;
  joined?(p: Player): void;
  /** Lost the connection, or left for good. */
  missing(p: Player, left: boolean, phase: PhaseView, now: number): void;
  locked(id: string, phase: PhaseView): boolean;
  /** Seat ids, best first. */
  finish(order: string[]): void;
  /** What a solo daily counts towards: how many words, and how long the longest was. */
  feats?(id: string): { words: number; longest: number };
  view(id: string, phase: PhaseView): Partial<Pick<RoomView, 'rarest' | 'globe' | 'blast' | 'classic' | 'hunt'>>;
}

export const no = (why: Extract<Result, { ok: false }>['why']): Result => ({ ok: false, why });
