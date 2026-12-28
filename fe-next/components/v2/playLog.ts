'use client';
import { useEffect, useRef } from 'react';
import type { RoomView } from '@/shared/v2/types';
import { trackGameEnd, trackGameStart } from '@/utils/growthTracking';

const MODE = 'party3d';
const OUTSIDE = new Set(['lobby', 'countdown', 'finale']);

const facts = (v: RoomView) => ({
  party_game: v.game,
  people: v.seats.filter((s) => !s.bot).length,
  bots: v.seats.filter((s) => s.bot).length,
  play_language: v.lang,
  isMultiplayer: !v.daily,
  daily: v.daily?.day,
  gameCode: v.code,
});

/** How far a run got: this is where people give up, or not. */
const climb = (v: RoomView) => {
  const run = v.blast?.run;
  return run ? { wave: run.wave, waves: run.waves, stars: run.stars.reduce((a, b) => a + b, 0), won: run.state === 'won' } : {};
};

/** Tells our statistics when a game starts, ends, or is left in the middle. */
export function usePlayLog(view: RoomView | null): void {
  const on = useRef<{ id: string; at: number; last: RoomView } | null>(null);
  useEffect(() => {
    if (!view) return;
    if (!OUTSIDE.has(view.phase.name)) {
      if (on.current) on.current.last = view;
      else {
        on.current = { id: `${view.code}:${view.phase.startedAt}`, at: view.phase.startedAt, last: view };
        trackGameStart(MODE, facts(view));
      }
      return;
    }
    const game = on.current;
    if (!game) return;
    on.current = null;
    const mine = view.seats.find((s) => s.id === view.you)?.score ?? 0;
    const place = 1 + view.seats.filter((s) => s.score > mine).length;
    const done = view.phase.name === 'finale' && view.code === game.last.code;
    trackGameEnd(MODE, mine, 0, done, Math.round((view.phase.startedAt - game.at) / 1000), { ...facts(done ? view : game.last), ...climb(done ? view : game.last), roundId: game.id, place, isWinner: done && place === 1 && mine > 0 && !view.daily });
  }, [view]);
  useEffect(() => () => {
    const game = on.current;
    on.current = null;
    if (!game) return;
    const mine = game.last.seats.find((s) => s.id === game.last.you)?.score ?? 0;
    trackGameEnd(MODE, mine, 0, false, Math.max(0, Math.round((game.last.now - game.at) / 1000)) || 0, { ...facts(game.last), ...climb(game.last), roundId: game.id });
  }, []);
}
