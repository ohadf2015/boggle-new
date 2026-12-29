/** Boss fight rules — pure. Damage = word points; HP from the level table. */

export type BossPhase = 'idle' | 'enraged' | 'defeated';

export const ENRAGE_AT = 0.35;

export function bossPhase(hpLeft: number, hpMax: number): BossPhase {
  if (hpLeft <= 0) return 'defeated';
  return hpLeft / hpMax <= ENRAGE_AT ? 'enraged' : 'idle';
}
