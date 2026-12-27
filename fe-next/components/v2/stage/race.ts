/** Everybody stands behind the board on a block that grows with their points; the leader is always the tallest. */
import { SKINS } from './kit';
import type { Risers } from './risers';
import type { Backstage } from './show';
import type { RoomView } from '@/shared/v2/types';

export function race(on: Backstage, risers: Risers, view: RoomView, at: { z: number; shelf: number; wide: number }, quick: boolean): void {
  const list = view.seats.filter((s) => !s.waiting);
  const most = Math.max(40, ...list.map((s) => s.score));
  const gap = Math.min(1.25, at.wide / list.length);
  list.forEach((s, i) => {
    const x = (i - (list.length - 1) / 2) * gap;
    const fresh = risers.raise(s.id, SKINS[s.look.color], { x, z: at.z }, at.shelf + 0.35 + (s.score / most) * 0.7, gap * 0.86, quick);
    const c = on.people.get(s.id);
    if (!c || !fresh) return;
    c.dancing = false;
    if (quick) c.place(x, at.shelf + 1, at.z);
    else c.dropIn(x, at.z);
    c.goal.set(x, 0, at.z);
  });
}
