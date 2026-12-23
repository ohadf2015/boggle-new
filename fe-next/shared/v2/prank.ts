/** The last laugh: whoever came last picks a prank for the winner, and it stays on for the photo. */
import type { Persona } from './personas';

export const PRANKS = ['pie', 'tash', 'slime', 'duck'] as const;
export type Prank = (typeof PRANKS)[number];

export interface PrankView {
  by: string;
  on: string;
  /** Null while they are still thinking. */
  kind: Prank | null;
  /** Server clock: from then on it is picked for them. */
  until: number;
}

const PICK_MS = 10_000;
const BOT_MS = 4600;

interface One { id: string; score: number; bot: Persona | null; connected: boolean }

/** `order`: seats, best first. */
export function newPrank(order: readonly One[], now: number): PrankView | null {
  const on = order[0];
  // A person who is there gets the fun of it, before a bot that came in behind them.
  const by = [...order.slice(1)].reverse().find((s) => !s.bot && s.connected) ?? order[order.length - 1];
  if (!on || !by || by === on || on.score <= 0) return null;
  return { by: by.id, on: on.id, kind: null, until: now + (by.bot || !by.connected ? BOT_MS : PICK_MS) };
}
