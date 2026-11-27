import type { TreeStage, WordTree } from '@/lib/education/wordTree/wordTree';
import { TREE_SLOTS } from './treeSlots';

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

const CAPS: Record<SpriteKind, number> = { leaf: 6, flower: 5, fruit: 4, dry: 3 };

export interface TreeSprite {
  kind: SpriteKind;
  x: number;
  y: number;
  turn: number;
}

/** The student's own leaves, flowers, fruit and dry leaves, on slots measured inside this stage's canopy (TREE_SLOTS). */
export function treeSprites(tree: Pick<WordTree, 'stage' | 'leaves' | 'flowers' | 'fruits' | 'dry'>): TreeSprite[] {
  const { crown, ground } = TREE_SLOTS[tree.stage];
  const want: Array<[SpriteKind, number]> = [
    ['leaf', Math.min(tree.leaves, CAPS.leaf)],
    ['flower', Math.min(tree.flowers, CAPS.flower)],
    ['fruit', Math.min(tree.fruits, CAPS.fruit)],
  ];
  // Kinds take turns so a small canopy shows a bit of each rather than only leaves.
  const order: SpriteKind[] = [];
  for (let round = 0; order.length < crown.length && want.some(([, n]) => n > round); round++) {
    for (const [kind, n] of want) if (n > round && order.length < crown.length) order.push(kind);
  }
  const out: TreeSprite[] = order.map((kind, i) => ({ kind, x: crown[i][0], y: crown[i][1], turn: ((i * 47) % 60) - 30 }));
  for (let k = 0; k < Math.min(tree.dry, CAPS.dry, ground.length); k++) {
    out.push({ kind: 'dry', x: ground[k][0], y: ground[k][1], turn: k % 2 ? 40 : -35 });
  }
  return out;
}
