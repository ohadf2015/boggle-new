import type { Texture } from 'pixi.js';
import type { Branch, EnemyKind, TowerKind } from '@/shared/td/types';

const BASE = '/images/education/siege/td/';
export const tdArt = (name: string) => `${BASE}${name}.webp`;

/** Tier 3 forks into two looks, one per branch. */
export const TOWER_ART = (kind: TowerKind, tier: number, branch: Branch | null) => tdArt(tier === 3 ? `${kind}-3${branch === 1 ? 'b' : 'a'}` : `${kind}-${tier}`);
/** Walk cycle per kind; the king's last pose drops his club, so he steps back through the middle one. */
export const WALK: Record<EnemyKind, string[]> = {
  grunt: ['a', 'b', 'c', 'd'], brute: ['a', 'b', 'c', 'd'], king: ['a', 'b', 'c', 'b'], runner: ['a', 'b'], swarm: ['a', 'b'],
  golem: ['a', 'b', 'c', 'd'], witch: ['a', 'b', 'c', 'd'], tunneler: ['a', 'b', 'c', 'd'],
};
export const ENEMY_ART = (kind: EnemyKind, frame: string) => tdArt(`${kind}-${frame}`);
export const SOLDIER_FRAMES = ['soldier-a', 'soldier-b', 'soldier-c', 'soldier-d'];

const KINDS: TowerKind[] = ['arrow', 'cannon', 'frost', 'mage', 'barracks'];
export const ART_NAMES = [
  'terrain', 'canopy', 'road', 'pad', 'castle', 'knights', 'meteor', 'pond', 'oak', 'oak-2', 'pine', 'boulder', 'rocks', 'bush', 'reeds',
  'arrow-shot', 'cannonball', 'ice-shard', 'magic-orb', 'coin', ...SOLDIER_FRAMES,
  ...KINDS.flatMap((k) => [`${k}-1`, `${k}-2`, `${k}-3a`, `${k}-3b`]),
  ...(Object.keys(WALK) as EnemyKind[]).flatMap((k) => [...new Set(WALK[k])].map((f) => `${k}-${f}`)),
];

type Pixi = typeof import('pixi.js');

function canvasTexture(pixi: Pixi, w: number, h: number, paint: (c: CanvasRenderingContext2D) => void): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d')!);
  return pixi.Texture.from(canvas);
}

/** Soft radial blobs drawn once: contact shadows, glows and the vignette. */
export function makeProcTextures(pixi: Pixi) {
  const radial = (stops: Array<[number, string]>, size = 128) =>
    canvasTexture(pixi, size, size, (c) => {
      const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      for (const [at, color] of stops) g.addColorStop(at, color);
      c.fillStyle = g;
      c.fillRect(0, 0, size, size);
    });
  return {
    shadow: radial([[0, 'rgba(10,20,10,0.55)'], [0.55, 'rgba(10,20,10,0.32)'], [1, 'rgba(10,20,10,0)']]),
    glow: radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']]),
    ring: radial([[0, 'rgba(255,255,255,0)'], [0.72, 'rgba(255,255,255,0)'], [0.86, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,255,255,0)']]),
    cloud: radial([[0, 'rgba(0,10,30,0.22)'], [0.6, 'rgba(0,10,30,0.12)'], [1, 'rgba(0,10,30,0)']], 256),
    vignette: canvasTexture(pixi, 300, 400, (c) => {
      const g = c.createRadialGradient(150, 190, 120, 150, 200, 290);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(5,8,25,0.6)');
      c.fillStyle = g;
      c.fillRect(0, 0, 300, 400);
    }),
  };
}

export type ProcTextures = ReturnType<typeof makeProcTextures>;
