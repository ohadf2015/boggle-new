import { describe, expect, it } from 'vitest';
import { treeSprites } from '../treeArt';

describe('treeSprites', () => {
  it('draws one sprite per leaf, flower and fruit, capped so a big tree stays readable', () => {
    const s = treeSprites({ stage: 'leafy', leaves: 40, flowers: 2, fruits: 1, dry: 0 });
    expect(s.filter((x) => x.kind === 'leaf')).toHaveLength(6);
    expect(s.filter((x) => x.kind === 'flower')).toHaveLength(2);
    expect(s.filter((x) => x.kind === 'fruit')).toHaveLength(1);
  });

  it('puts dry leaves on the ground, never in the crown', () => {
    const s = treeSprites({ stage: 'young', leaves: 0, flowers: 0, fruits: 0, dry: 5 });
    expect(s).toHaveLength(3);
    for (const d of s) expect(d.y).toBeGreaterThan(70);
  });

  it('a small canopy shows only as many sprites as it has room for, a bit of each kind', () => {
    const s = treeSprites({ stage: 'sapling', leaves: 3, flowers: 3, fruits: 0, dry: 0 });
    expect(s.length).toBeLessThanOrEqual(4);
    expect(new Set(s.map((x) => x.kind))).toEqual(new Set(['leaf', 'flower']));
  });

  it('keeps every sprite inside the art box and is stable between renders', () => {
    const a = treeSprites({ stage: 'golden', leaves: 6, flowers: 5, fruits: 4, dry: 3 });
    expect(a).toEqual(treeSprites({ stage: 'golden', leaves: 6, flowers: 5, fruits: 4, dry: 3 }));
    for (const p of a) {
      expect(p.x).toBeGreaterThan(5);
      expect(p.x).toBeLessThan(95);
      expect(p.y).toBeGreaterThan(3);
      expect(p.y).toBeLessThan(90);
    }
  });
});
