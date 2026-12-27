/** What every game's ending has in common, so results screens never ask which game it was. */
import { TILE_COUNT } from '@/shared/v2/globe/grid';
import type { Award, RoomView, SeatView } from '@/shared/v2/types';
import { fill, type V2Strings } from '../strings';

export const percent = (land: number) => Math.round((land / TILE_COUNT) * 100);
export const rarityLine = (t: V2Strings, n: number) => (n === 0 ? t.nobodyElse : n === 1 ? t.oneInCrowd : fill(t.inCrowd, { n }));

export const finaleOf = (view: RoomView): { order: string[]; awards: Award[] } | null => view.rarest?.finale ?? view.globe?.finale ?? view.blast?.finale ?? view.classic?.finale ?? view.hunt?.finale ?? null;

/** A seat's result as this game counts it. */
export const resultLine = (t: V2Strings, view: RoomView, score: number) => (view.game === 'globe' ? fill(t.globe.ofWorld, { n: percent(score) }) : fill(t.points, { n: score }));

/** Their best moment: a title, the word, and a line on why it was good. */
export function bestOf(t: V2Strings, view: RoomView, seat: string): { title: string; word: string; line: string } | null {
  const rare = view.rarest?.finale?.best[seat];
  if (rare) return { title: t.yourBest, word: rare.word, line: rarityLine(t, rare.n) };
  const land = view.globe?.finale?.best[seat];
  if (land?.best) return { title: t.award.longest, word: land.best, line: fill(t.awardLine.busy, { n: land.words }) };
  const pop = view.blast?.finale?.best[seat];
  if (pop?.word) return { title: t.award.bigpop, word: pop.word, line: pop.wave ? fill(t.run.reached, { n: pop.wave, points: pop.points }) : fill(t.blast.bestLine, { n: pop.points, blocks: pop.blocks }) };
  const find = view.classic?.finale?.best[seat];
  if (find?.word) return { title: find.only ? t.classic.onlyYours : t.award.longest, word: find.word, line: fill(t.awardLine.busy, { n: find.words }) };
  const dug = view.hunt?.finale?.best[seat];
  if (dug?.word) return dug.ms === null ? { title: t.award.longest, word: dug.word, line: '' } : { title: t.award.finds, word: dug.word, line: fill(t.hunt.mineIn, { n: Math.max(1, Math.round(dug.ms / 1000)) }) };
  return null;
}

/** My place, and how far it was to the one above me. */
export function placeOf(view: RoomView): { me: SeatView; place: number; of: number; above: SeatView | null; gap: number } | null {
  const order = finaleOf(view)?.order ?? [];
  const i = order.indexOf(view.you);
  const seat = (id: string | undefined) => view.seats.find((s) => s.id === id) ?? null;
  const me = seat(view.you);
  if (i < 0 || !me) return null;
  const above = seat(order[i - 1]);
  return { me, place: i + 1, of: order.length, above, gap: above ? above.score - me.score : 0 };
}
