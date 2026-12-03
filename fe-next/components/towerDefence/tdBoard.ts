import type { TierId } from '@/shared/td/score';
import type { Difficulty } from '@/shared/td/types';

export interface BoardEntry {
  id: string;
  score: number;
  tier: TierId;
  /** wave reached */
  wave: number;
  waves: number;
  won: boolean;
  difficulty: Difficulty;
  /** epoch ms */
  at: number;
}

export interface AddResult {
  entries: BoardEntry[];
  /** place on the board, null when the run did not make it */
  rank: number | null;
  /** beat every earlier run of the same difficulty */
  best: boolean;
  id: string;
  saved: boolean;
}

/** A high score board. This one lives on the device; a server board can implement the same shape. */
export interface ScoreBoard {
  list(): BoardEntry[];
  add(entry: Omit<BoardEntry, 'id'>): AddResult;
}

export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

export const BOARD_KEY = 'td-board-v1';
export const BOARD_SIZE = 10;
const HARDNESS: Record<Difficulty, number> = { easy: 0, normal: 1, hard: 2 };
const TIERS: TierId[] = ['bronze', 'silver', 'gold', 'legend'];

/** Harder runs rank above easier ones, then higher scores. */
const order = (a: BoardEntry, b: BoardEntry) => HARDNESS[b.difficulty] - HARDNESS[a.difficulty] || b.score - a.score || b.at - a.at;

function valid(e: unknown): e is BoardEntry {
  if (!e || typeof e !== 'object') return false;
  const x = e as Record<string, unknown>;
  return (
    typeof x.id === 'string' && Number.isFinite(x.score) && Number.isFinite(x.wave) && Number.isFinite(x.waves) && Number.isFinite(x.at) &&
    typeof x.won === 'boolean' && typeof x.difficulty === 'string' && x.difficulty in HARDNESS && TIERS.includes(x.tier as TierId)
  );
}

export function localBoard(store: KeyValueStore | null = typeof window === 'undefined' ? null : safeLocalStorage()): ScoreBoard {
  let memory: BoardEntry[] | null = null;
  const read = (): BoardEntry[] => {
    if (memory) return memory;
    try {
      const parsed: unknown = JSON.parse(store?.getItem(BOARD_KEY) ?? 'null');
      const entries = parsed && typeof parsed === 'object' && (parsed as { v?: unknown }).v === 1 ? (parsed as { entries?: unknown }).entries : null;
      memory = Array.isArray(entries) ? entries.filter(valid).sort(order).slice(0, BOARD_SIZE) : [];
    } catch {
      memory = [];
    }
    return memory;
  };
  return {
    list: () => [...read()],
    add(entry) {
      const id = `${entry.at.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
      const before = read();
      const best = before.filter((e) => e.difficulty === entry.difficulty).every((e) => entry.score > e.score);
      const all = [...before, { ...entry, id }].sort(order);
      const rankAt = all.findIndex((e) => e.id === id);
      memory = all.slice(0, BOARD_SIZE);
      let saved = false;
      try {
        store?.setItem(BOARD_KEY, JSON.stringify({ v: 1, entries: memory }));
        saved = !!store;
      } catch {
        saved = false;
      }
      return { entries: [...memory], rank: rankAt < BOARD_SIZE ? rankAt : null, best: best && rankAt < BOARD_SIZE, id, saved };
    },
  };
}

/** localStorage, or null when the browser refuses access (some private modes throw on touch). */
export function safeLocalStorage(): KeyValueStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
