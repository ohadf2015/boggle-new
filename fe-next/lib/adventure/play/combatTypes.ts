export type AttackEffect = 'hit' | 'freeze' | 'curse' | 'projectile' | 'shuffle' | 'drain';

export interface Attack {
  id: string;
  effect: AttackEffect;
  /** HP the player loses (curse: on expiry if left uncleansed). */
  damage: number;
  telegraphMs: number;
  /** freeze / curse: how many tiles. */
  tiles?: number;
}

/** A boss's one-sentence rule twist (Balatro boss-blind style), as knobs on the reducer. */
export interface BossRules {
  /** Projectiles per projectile attack. */
  volley?: number;
  /** HP an uncleansed curse takes when it expires. */
  curseBite?: number;
  /** Extra tiles on every freeze / curse. */
  extraTiles?: number;
  /** Scramble (blind) duration multiplier. */
  blindMult?: number;
  /** Min word length that charges a shield (default 5). */
  shieldLen?: number;
  /** Min word length that interrupts a telegraph (default 5). */
  interruptLen?: number;
  /** Ordinary fight rivals: hits wound but never drop the player below 1 HP. */
  nonLethal?: boolean;
}
