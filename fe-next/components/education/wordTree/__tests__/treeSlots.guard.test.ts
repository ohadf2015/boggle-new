import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { TREE_STAGES } from '@/lib/education/wordTree/wordTree';
import { TREE_SLOTS } from '../treeSlots';

const ART = path.resolve(__dirname, '../../../../public/images/education/tree');

describe('tree sprite slots sit on the tree', () => {
  it.each(TREE_STAGES)('%s: every crown and ground slot is an opaque pixel of the stage image', async (stage) => {
    const { data, info } = await sharp(path.join(ART, `tree-${stage}.webp`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const alphaAt = ([x, y]: readonly [number, number]) => {
      const px = Math.min(info.width - 1, Math.round((x / 100) * info.width));
      const py = Math.min(info.height - 1, Math.round((y / 100) * info.height));
      return data[(py * info.width + px) * info.channels + 3];
    };
    const { crown, ground } = TREE_SLOTS[stage];
    expect(crown.length).toBeGreaterThan(0);
    expect(ground.length).toBe(3);
    for (const slot of [...crown, ...ground]) expect(alphaAt(slot), `${stage} ${slot}`).toBeGreaterThan(200);
  });
});
