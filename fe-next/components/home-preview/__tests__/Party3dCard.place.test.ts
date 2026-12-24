import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const page = readFileSync(join(process.cwd(), 'components/home-preview/HomePreview.tsx'), 'utf8');

describe('where the 3D games card sits', () => {
  // Below the holiday games and the solo modes hardly anybody got close enough to be counted.
  it('comes straight after the poster, before the holiday games and the solo modes', () => {
    const at = (s: string) => { const i = page.indexOf(s); expect(i, s).toBeGreaterThan(-1); return i; };
    expect(at('<Party3dCard')).toBeGreaterThan(at('<EventHero'));
    expect(at('<Party3dCard')).toBeLessThan(at('hp-holiday-arcade-slot'));
    expect(at('<Party3dCard')).toBeLessThan(at('<ModeRail'));
  });
});
