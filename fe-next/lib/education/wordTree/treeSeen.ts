import type { TreeSeen } from './wordTree';

/** Display cue only (growth since last visit, one-time stage-up): never a source of truth. */
type Store = Pick<Storage, 'getItem' | 'setItem'> | null | undefined;

const key = (userId: string) => `lexiclash.wordTree.seen.${userId}`;

export function readTreeSeen(storage: Store, userId: string): TreeSeen | null {
  try {
    const raw = storage?.getItem(key(userId));
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<TreeSeen>;
    return typeof v.points === 'number' && typeof v.stageIndex === 'number' ? { points: v.points, stageIndex: v.stageIndex } : null;
  } catch {
    return null;
  }
}

export function writeTreeSeen(storage: Store, userId: string, seen: TreeSeen): void {
  try {
    storage?.setItem(key(userId), JSON.stringify(seen));
  } catch {
    // Private mode or blocked storage: the tree simply shows without the "since last time" cue.
  }
}
