import { describe, it, expect } from 'vitest';
import { PRO_OFFER_PLACEMENTS } from '../proOfferPlacements';
import { isProOfferEntry } from '../upgradeEntry';

describe('boss upsell placements', () => {
  it.each(['boss_preview', 'boss_try_result'])('Given %s, then the offer twins accept it and the upgrade page treats it as an in-product offer', (placement) => {
    expect(PRO_OFFER_PLACEMENTS.has(placement)).toBe(true);
    expect(isProOfferEntry(placement)).toBe(true);
  });
});
