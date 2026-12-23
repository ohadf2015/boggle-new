'use client';
import { useState } from 'react';
import type { GameId } from '@/shared/v2/types';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { useStrings } from '../strings';
import { sfx } from '../sound';
import css from '../v2.module.css';
import { Face } from './icons';

const KEY = 'lexiclash-v2-rated';
const AGAIN_MS = 7 * 86_400_000;
const FACES = [['bad', 'grr', 1], ['ok', 'laugh', 2], ['great', 'love', 3]] as const;

function rated(): Partial<Record<GameId, number>> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

function remember(game: GameId): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...rated(), [game]: Date.now() }));
  } catch {
    /* they may be asked again */
  }
}

/** One tap on how the game was, asked once a week for each game. */
export function Rate({ game }: { game: GameId }) {
  const t = useStrings();
  const [ask] = useState(() => Date.now() - (rated()[game] ?? 0) > AGAIN_MS);
  const [done, setDone] = useState(false);
  if (!ask) return null;
  if (done) return <p className={css.rate} role="status">{t.rate.thanks}</p>;
  const say = (rating: string, ratingValue: number) => {
    sfx.boop();
    trackGrowthEvent('game_feedback', { surface: 'party3d', gameMode: game, rating, ratingValue });
    remember(game);
    setDone(true);
  };
  return (
    <div className={css.rate} role="group" aria-label={t.rate.ask}>
      <span>{t.rate.ask}</span>
      {FACES.map(([rating, face, n]) => (
        <button key={rating} type="button" className={css.round} aria-label={t.rate[rating]} title={t.rate[rating]} onClick={() => say(rating, n)}><Face name={face} /></button>
      ))}
    </div>
  );
}
