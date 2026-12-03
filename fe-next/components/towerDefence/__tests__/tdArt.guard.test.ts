import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { BUILDABLE, BOSSES } from '@/shared/td/config';
import type { EnemyKind } from '@/shared/td/types';
import { ART_NAMES, ENEMY_ART, SOLDIER_FRAMES, TOWER_ART, WALK, tdArt } from '../stage/tdTextures';

const onDisk = (url: string) => existsSync(join(process.cwd(), 'public', url));
const ENEMIES: EnemyKind[] = ['grunt', 'brute', 'runner', 'swarm', ...BOSSES];

describe('tower defence art: every texture the stage asks for is preloaded and on disk', () => {
  const preloaded = new Set(ART_NAMES.map(tdArt));
  const wanted = [
    ...BUILDABLE.flatMap((k) => [TOWER_ART(k, 1, null), TOWER_ART(k, 2, null), TOWER_ART(k, 3, 0), TOWER_ART(k, 3, 1)]),
    ...ENEMIES.flatMap((k) => WALK[k].map((f) => ENEMY_ART(k, f))),
    ...SOLDIER_FRAMES.map(tdArt),
  ];

  it.each(wanted)('%s', (url) => {
    expect(preloaded.has(url)).toBe(true);
    expect(onDisk(url)).toBe(true);
  });

  it('Given the two branches of a tower, then they look different', () => {
    for (const k of BUILDABLE) expect(TOWER_ART(k, 3, 0)).not.toBe(TOWER_ART(k, 3, 1));
  });

  it('Given the bosses, then each has its own walk art', () => {
    const first = BOSSES.map((k) => ENEMY_ART(k, WALK[k][0]!));
    expect(new Set(first).size).toBe(BOSSES.length);
  });
});
