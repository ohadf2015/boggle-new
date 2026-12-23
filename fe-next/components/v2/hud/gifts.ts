/** A small surprise after every game: something to wear. Two hats can only be found this way. */
import { LOOK_HATS } from '@/shared/v2/types';

const KEY = 'lexiclash-v2-hats';
/** Knight and goggles. */
export const RARE_HATS: readonly number[] = [8, 9];
/** About one gift in four, until both are found. */
const RARE_CHANCE = 0.25;

export function foundHats(): number[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
    return Array.isArray(list) ? list.filter((h): h is number => RARE_HATS.includes(h as number)) : [];
  } catch {
    return [];
  }
}

export const mayWear = (hat: number, found: readonly number[]) => !RARE_HATS.includes(hat) || found.includes(hat);

/** What is in the box. Never the hat they have on. */
export function openGift(rng: () => number, wearing: number, found: readonly number[]): { hat: number; rare: boolean } {
  const pick = (list: number[]) => list[Math.floor(rng() * list.length)];
  const missing = RARE_HATS.filter((h) => !found.includes(h));
  if (missing.length && rng() < RARE_CHANCE) return { hat: pick(missing), rare: true };
  return { hat: pick(Array.from({ length: LOOK_HATS }, (_, i) => i).filter((h) => h > 0 && h !== wearing && mayWear(h, found))), rare: false };
}

export function keepHat(hat: number): void {
  if (!RARE_HATS.includes(hat)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([...new Set([...foundHats(), hat])]));
  } catch {
    /* storage is off: it lasts as long as they wear it */
  }
}
