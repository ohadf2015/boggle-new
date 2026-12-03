import type { TdState } from './types';

/** mulberry32 step: the generator state lives in the game state, so a seed replays the same run. */
export function nextRandom(s: { rng: number }): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const pick = <T>(s: { rng: number }, items: readonly T[]): T => items[Math.floor(nextRandom(s) * items.length)]!;

export function shuffle<T>(s: { rng: number }, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(nextRandom(s) * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Spreads neighbouring seeds apart so seed 2 and seed 3 do not open with the same draws. */
export function mixSeed(seed: number): number {
  let h = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) | 0;
}

/** A throwaway generator keyed off the run seed, for choices that must not shift the main sequence. */
export const forked = (s: Pick<TdState, 'seed'>, ...keys: number[]) => ({ rng: keys.reduce((acc, k) => Math.imul(acc ^ k, 2654435761) | 0, s.seed) });
