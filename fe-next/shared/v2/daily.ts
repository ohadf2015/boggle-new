/** The daily: one game alone, the same start for everybody that day, one try that counts. */
import type { DailyRow, DailyView, Look, V2Lang } from './types';

export interface DailySlot {
  /** UTC, like the other daily games: 2026-12-24. */
  day: string;
  lang: V2Lang;
  game: DailyView['game'];
}
export interface DailyEntry {
  name: string;
  look: Look;
  score: number;
  /** Blast Run: how far they got. */
  wave?: number;
  waves?: number;
  stars?: number[];
}
/** Whose streak and quests a finished daily counts for. An account wins over the phone's guest id. */
export interface DailyOwner {
  user?: string | null;
  guest?: string | null;
}
/** Everything a finished daily is worth outside the game. */
export interface DailyResult extends DailyEntry {
  words: number;
  longest: number;
  won: boolean;
}
export type DailyStanding = Pick<DailyView, 'mine' | 'of' | 'top'>;

/** Where the scores live. `key` is the player's own and never leaves the server. */
export interface DailyBoard {
  load(slot: DailySlot, key: string): Promise<DailyStanding>;
  /** Only the first score of the day counts; a second one changes nothing. */
  record(slot: DailySlot, key: string, entry: DailyEntry): Promise<DailyStanding>;
}

export const TOP = 10;
/** Blast Run is shorter as a daily: two bosses instead of three. */
export const DAILY_WAVES = 6;
/** Somebody whose phone rang gets this long to come back to the run. */
export const DAILY_GONE_MS = 15 * 60_000;
export const slotKey = (s: DailySlot): string => `${s.day}:${s.lang}:${s.game}`;
export const dayOf = (now: number): string => new Date(now).toISOString().slice(0, 10);

/** The same words give the same row of numbers, on every machine. */
export function seeded(text: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `rows` best first. Equal scores share a place. */
export function places(rows: readonly { key: string; entry: DailyEntry }[], me: string): DailyRow[] {
  return rows.map(({ key, entry }) => ({ ...entry, me: key === me, place: 1 + rows.filter((r) => r.entry.score > entry.score).length }));
}

/** For tests and for playing without a server. */
export class MemoryBoard implements DailyBoard {
  private readonly days = new Map<string, Map<string, DailyEntry>>();

  async load(slot: DailySlot, key: string): Promise<DailyStanding> {
    const rows = [...(this.days.get(slotKey(slot)) ?? [])].map(([k, entry]) => ({ key: k, entry })).sort((a, b) => b.entry.score - a.entry.score);
    const all = places(rows, key);
    const mine = all.find((r) => r.me);
    return { of: all.length, top: all.slice(0, TOP), mine: mine ? { score: mine.score, wave: mine.wave, waves: mine.waves, stars: mine.stars, place: mine.place } : null };
  }

  async record(slot: DailySlot, key: string, entry: DailyEntry): Promise<DailyStanding> {
    const day = this.days.get(slotKey(slot)) ?? new Map<string, DailyEntry>();
    if (!day.has(key)) day.set(key, entry);
    this.days.set(slotKey(slot), day);
    return this.load(slot, key);
  }
}
