import type { RelicId, PotionId } from './relics';

export type OfferItem =
  | { type: 'relic'; id: RelicId }
  | { type: 'potion'; id: PotionId }
  | { type: 'heal'; amount: number }
  | { type: 'gold'; amount: number };

export interface RunPayload {
  v: number;
  u: string;
  w: number;
  /** Depth: how many map nodes this run has entered (1-based, for HUD copy). */
  step: number;
  /** Current map node id, or null before the first row is chosen. */
  node: string | null;
  /** Node ids entered so far, in order. */
  path: string[];
  hp: number;
  maxHp: number;
  relics: RelicId[];
  potions: Record<PotionId, number>;
  gold: number;
  seed: string;
  offer?: OfferItem[];
  /** Rest-site upgrades: bonus max HP and bonus hint charges. */
  bhp?: number;
  bh?: number;
  /** Shop offer indices already bought at the CURRENT node (cleared on move). */
  bought?: number[];
  /**
   * How many relics the run held when it stepped onto the CURRENT node. A shop
   * draws its stock from the relics the run does not own, so without this mark
   * every purchase re-rolled the shelf the player was still standing at.
   */
  sr?: number;
}
