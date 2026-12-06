import { describe, expect, it } from 'vitest';
import { biomeAt } from '@/lib/wordTowerV2/biomes';
import { landmarkReveal } from '@/lib/wordTowerV2/landmarks';
import { standingFloors } from '../dailyRails';
import { revealLook } from '../landmarkArt';

describe('landmark reveal', () => {
  it.each([9, 18, 33, 45, 63, 84])('is in colour for the sky the HUD says you are in at %im', (heightM) => {
    const floors = standingFloors(heightM);
    const sky = biomeAt(floors).id;
    expect(sky).not.toBe('downtown');
    expect(landmarkReveal(sky as Exclude<typeof sky, 'downtown'>, floors)).toBe('full');
  });

  it('eases from the shadow to untouched colour', () => {
    expect(revealLook(0)).toEqual({ tint: 0x0a0e28, alpha: 0.6 });
    expect(revealLook(1)).toEqual({ tint: 0xffffff, alpha: 1 });
  });
});
