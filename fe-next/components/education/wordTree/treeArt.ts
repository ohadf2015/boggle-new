import type { TreeStage, WordTree } from '@/lib/education/wordTree/wordTree';

export const TREE_ART: Record<TreeStage, string> = {
  seed: '/images/education/tree/tree-seed.webp',
  sapling: '/images/education/tree/tree-sapling.webp',
  young: '/images/education/tree/tree-young.webp',
  leafy: '/images/education/tree/tree-leafy.webp',
  blossom: '/images/education/tree/tree-blossom.webp',
  golden: '/images/education/tree/tree-golden.webp',
};

export const SPRITE_ART = {
  leaf: '/images/education/tree/leaf.webp',
  flower: '/images/education/tree/flower.webp',
  fruit: '/images/education/tree/fruit.webp',
  dry: '/images/education/tree/dry-leaf.webp',
} as const;
export type SpriteKind = keyof typeof SPRITE_ART;

/** Crown (and ground, for dry leaves) per stage, in % of the 466x512 art box. */
const CROWN: Record<TreeStage, { cx: number; cy: number; rx: number; ry: number }> = {
  seed: { cx: 50, cy: 72, rx: 10, ry: 4 },
  sapling: { cx: 50, cy: 52, rx: 12, ry: 10 },
  young: { cx: 51, cy: 26, rx: 22, ry: 16 },
  leafy: { cx: 51, cy: 28, rx: 32, ry: 22 },
  blossom: { cx: 51, cy: 28, rx: 32, ry: 22 },
  golden: { cx: 51, cy: 28, rx: 34, ry: 23 },
};
const GROUND = { cx: 50, cy: 80, rx: 22, ry: 3 };
const CAPS: Record<SpriteKind, number> = { leaf: 6, flower: 5, fruit: 4, dry: 3 };
const GOLDEN_ANGLE = 2.39996;

export interface TreeSprite {
  kind: SpriteKind;
  x: number;
  y: number;
  turn: number;
}

/** Deterministic spots for the student's own leaves, flowers, fruit and dry leaves (sunflower spiral, so they never clump). */
export function treeSprites(tree: Pick<WordTree, 'stage' | 'leaves' | 'flowers' | 'fruits' | 'dry'>): TreeSprite[] {
  const counts: Array<[SpriteKind, number]> = [
    ['leaf', Math.min(tree.leaves, CAPS.leaf)],
    ['flower', Math.min(tree.flowers, CAPS.flower)],
    ['fruit', Math.min(tree.fruits, CAPS.fruit)],
  ];
  const crown = CROWN[tree.stage];
  const total = counts.reduce((s, [, n]) => s + n, 0);
  const out: TreeSprite[] = [];
  let i = 0;
  for (const [kind, n] of counts) {
    for (let k = 0; k < n; k++, i++) {
      const r = Math.sqrt((i + 0.5) / Math.max(total, 1));
      const a = i * GOLDEN_ANGLE;
      out.push({ kind, x: crown.cx + Math.cos(a) * r * crown.rx, y: crown.cy + Math.sin(a) * r * crown.ry, turn: ((i * 47) % 60) - 30 });
    }
  }
  const dry = Math.min(tree.dry, CAPS.dry);
  for (let k = 0; k < dry; k++) {
    const t = dry === 1 ? 0 : k / (dry - 1) - 0.5;
    out.push({ kind: 'dry', x: GROUND.cx + t * 2 * GROUND.rx, y: GROUND.cy + (k % 2) * GROUND.ry, turn: k % 2 ? 40 : -35 });
  }
  return out;
}
