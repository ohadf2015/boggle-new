import { describe, expect, it } from 'vitest';
import { TILES } from '@/shared/v2/globe/grid';
import { SKINS } from '../stage/kit';
import { Trail } from '../stage/planet/Trail';

describe('the mark on tiles I picked', () => {
  const a = 0;
  const b = TILES[a].near[0];
  const c = TILES[b].near.find((n) => n !== a && !TILES[a].near.includes(n))!;
  it('frames every picked tile and joins neighbours', () => {
    const trail = new Trail();
    trail.draw([a, b, c], () => 1.1);
    expect(trail.frames).toBe(3);
    expect(trail.joints).toBe(2);
    trail.draw([], () => 1.1);
    expect(trail.root.visible).toBe(false);
  });
  it('uses a colour no player can have', () => {
    expect(SKINS.map((s) => s.toLowerCase())).not.toContain(Trail.COLOR);
  });
});
