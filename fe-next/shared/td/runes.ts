import { RUNE_COST } from './config';
import { forked, shuffle } from './rng';
import type { Enemy, TdState } from './types';

/** The ward the player is preparing for: the running wave's while it lasts, otherwise the next one's. */
export function currentWard(s: TdState): number | null {
  const running = s.phase === 'wave' && s.enemies.some((e) => e.ward !== null);
  const plan = running ? s.plan[s.wave - 1] : (s.plan[s.wave] ?? s.plan[s.wave - 1]);
  return plan?.ward ?? null;
}

/**
 * Three words to inscribe on a tower: the ward's word and two others, shuffled per pad and wave so the
 * right one never sits in a fixed slot. The meaning is shown on the wave panel; recognising the word is the skill.
 */
export function runeChoices(s: TdState, pad: number): number[] {
  const ward = currentWard(s);
  if (s.lexicon < 3 || ward === null) return [];
  const rng = forked(s, pad + 1, s.wave + 101);
  const others = shuffle(rng, Array.from({ length: s.lexicon }, (_, i) => i).filter((i) => i !== ward));
  return shuffle(rng, [ward, others[0]!, others[1]!]);
}

export function inscribe(s: TdState, pad: number, word: number): boolean {
  const t = s.towers[pad];
  if ((s.phase !== 'prep' && s.phase !== 'wave') || !t || t.rune === word || s.gold < RUNE_COST || !runeChoices(s, pad).includes(word)) return false;
  s.gold -= RUNE_COST;
  s.stats.spent += RUNE_COST;
  t.spent += RUNE_COST;
  t.rune = word;
  return true;
}

/** The rune strike aims at the toughest warded enemy on the field. */
export function strikeTarget(s: TdState): Enemy | null {
  let best: Enemy | null = null;
  for (const e of s.enemies) if (e.hp > 0 && e.ward !== null && e.y >= 0 && (!best || e.hp > best.hp)) best = e;
  return best;
}

/** A right answer unravels that word's ward on every enemy that carries it. */
export function unravel(s: TdState, word: number): Enemy[] {
  const hit = s.enemies.filter((e) => e.ward === word && e.hp > 0);
  for (const e of hit) e.ward = null;
  return hit;
}
