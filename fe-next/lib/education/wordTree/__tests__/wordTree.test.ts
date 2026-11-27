import { describe, expect, it } from 'vitest';
import { TREE_STAGES, TREE_THRESHOLDS, mergeWordCopies, treeGrowth, wordTree } from '../wordTree';
import type { Strength, StoredStrength } from '@/lib/education/wordMemory';

const w = (strength: Strength, storedStrength: StoredStrength = strength === 'seed' ? 'sprout' : (strength as StoredStrength), due = false) => ({
  strength,
  storedStrength,
  due,
});
const many = (n: number, s: Strength) => Array.from({ length: n }, () => w(s));

describe('wordTree', () => {
  it('starts as a seed with nothing learned', () => {
    const t = wordTree([]);
    expect(t).toMatchObject({ points: 0, stage: 'seed', stageIndex: 0, growing: 0, next: { stage: 'sapling', remaining: TREE_THRESHOLDS[1] } });
  });

  it('scores Sprout 1, Plant 2, Flower 3, Gold 4', () => {
    expect(wordTree([w('sprout'), w('plant'), w('flower'), w('gold')]).points).toBe(10);
  });

  it('counts leaves, flowers and golden fruit from plant, flower and gold words', () => {
    const t = wordTree([w('plant'), w('plant'), w('flower'), w('gold')]);
    expect(t).toMatchObject({ leaves: 2, flowers: 1, fruits: 1, growing: 4 });
  });

  it('a wilting word loses the points of the stage it wilted from and shows a dry leaf', () => {
    const t = wordTree([w('plant', 'flower', true)]);
    expect(t.points).toBe(2);
    expect(t.dry).toBe(1);
    expect(t.flowers).toBe(0);
  });

  it('a word taught in two lessons is one word: its strongest copy scores, once, and it needs water if any copy is due', () => {
    const t = wordTree([{ word: 'owl', ...w('flower') }, { word: ' OWL ', ...w('sprout', 'plant', true) }]);
    expect(t).toMatchObject({ growing: 1, dry: 1, points: 3, flowers: 1, leaves: 0 });
  });

  it('matches copies across case and extra spaces', () => {
    const merged = mergeWordCopies([
      { word: 'ice  cream', ...w('plant') },
      { word: 'Ice Cream', ...w('gold') },
    ]);
    expect(merged).toHaveLength(1);
    expect(merged[0].strength).toBe('gold');
  });

  it('a first 12-word lesson mastered (all Flower) is a Young tree, all Plant is not', () => {
    expect(wordTree(many(12, 'flower')).stage).toBe('young');
    expect(wordTree(many(12, 'plant')).stage).toBe('sapling');
  });

  it('Golden needs about 150 strong words', () => {
    expect(wordTree(many(140, 'flower')).stage).toBe('blossom');
    expect(wordTree(many(150, 'flower')).stage).toBe('golden');
    expect(wordTree(many(150, 'flower')).next).toBeNull();
    expect(wordTree(many(150, 'flower')).progress).toBe(1);
  });

  it('has six named stages in growing order', () => {
    expect(TREE_STAGES).toEqual(['seed', 'sapling', 'young', 'leafy', 'blossom', 'golden']);
    expect([...TREE_THRESHOLDS].sort((a, b) => a - b)).toEqual(TREE_THRESHOLDS);
  });

  it('reports progress inside the current stage and what is left to the next', () => {
    const t = wordTree(many(10, 'flower')); // 30 points: young starts at 30
    expect(t.stage).toBe('young');
    const span = TREE_THRESHOLDS[3] - TREE_THRESHOLDS[2];
    expect(t.progress).toBeCloseTo(0, 5);
    expect(t.next).toEqual({ stage: 'leafy', remaining: span });
    const t2 = wordTree([...many(10, 'flower'), w('sprout')]);
    expect(t2.progress).toBeCloseTo(1 / span, 5);
  });
});

describe('words to the next stage', () => {
  it('is a real word count: growing that many words one stage each reaches the next stage exactly', () => {
    const t = wordTree(many(9, 'plant')); // 18 points: Sapling, 12 to Young tree
    const r = t.next!.remaining;
    expect(r).toBe(12);
    const grown = wordTree([...many(9, 'flower'), ...many(r - 9, 'sprout')]); // 9 grew a stage, 3 new words met
    expect(grown.points).toBe(TREE_THRESHOLDS[2]);
    expect(grown.stage).toBe('young');
  });
});

describe('treeGrowth', () => {
  const now = wordTree(many(12, 'flower'));

  it('first visit: nothing to animate, just remember', () => {
    expect(treeGrowth(null, now)).toEqual({ gained: 0, fromPoints: now.points, stageUp: false });
  });

  it('more points since last time: animate from the old points', () => {
    expect(treeGrowth({ points: 20, stageIndex: 1 }, now)).toEqual({ gained: now.points - 20, fromPoints: 20, stageUp: true });
  });

  it('same or fewer points (a word wilted): no gain shown, never a loss', () => {
    expect(treeGrowth({ points: now.points, stageIndex: now.stageIndex }, now)).toEqual({ gained: 0, fromPoints: now.points, stageUp: false });
    expect(treeGrowth({ points: 99, stageIndex: 3 }, now)).toEqual({ gained: 0, fromPoints: now.points, stageUp: false });
  });
});
