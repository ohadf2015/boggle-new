import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BIOMES, biomeAt } from '../biomes';
import { LANDMARKS, landmarkReveal, landmarkSrc } from '../landmarks';

describe('landmarks', () => {
  it('gives every sky above the street one landmark inside its own band, with its art on disk', () => {
    expect(LANDMARKS.map((l) => l.id)).toEqual(BIOMES.slice(1).map((b) => b.id));
    for (const l of LANDMARKS) {
      expect(biomeAt(l.floor).id).toBe(l.id);
      expect(existsSync(`public${landmarkSrc(l.id)}`)).toBe(true);
    }
  });

  it('alternates sides so two in a row never stack', () => {
    LANDMARKS.slice(1).forEach((l, i) => expect(l.side).toBe(-LANDMARKS[i].side));
  });
});

describe('landmarkReveal', () => {
  it('shows reached skies in colour, only a shadow of the next, nothing beyond', () => {
    const at = (floors: number) => LANDMARKS.map((l) => landmarkReveal(l.id, floors));
    expect(at(3)).toEqual(['full', 'shadow', 'hidden', 'hidden', 'hidden', 'hidden']);
    expect(at(0)[0]).toBe('shadow');
    expect(at(28).every((r) => r === 'full')).toBe(true);
  });
});
