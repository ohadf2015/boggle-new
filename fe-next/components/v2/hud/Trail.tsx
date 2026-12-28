'use client';
import { useEffect } from 'react';
import type { RunView } from '@/shared/v2/blast/types';
import { fill, useStrings } from '../strings';
import { sfx } from '../sound';
import css from './trail.module.css';
import { Icon } from './icons';

interface Props {
  waves: number;
  /** The wave I am in, or was in when it ended. */
  wave: number;
  /** One to three for every wave behind me. */
  stars: readonly number[];
  /** With the stars under every step. */
  big?: boolean;
  /** The last wave behind me was just beaten: its stars come in one by one. */
  fresh?: boolean;
}

/** The whole climb at a glance: what is behind me, where I am, and where the bosses wait. */
export function Trail({ waves, wave, stars, big = false, fresh = false }: Props) {
  const t = useStrings();
  const done = stars.length;
  return (
    <ol className={css.trail} data-big={big || undefined} data-long={waves > 6 || undefined} role="img" aria-label={fill(t.run.wave, { n: wave, total: waves })}>
      {Array.from({ length: waves }, (_, i) => {
        const boss = i % 3 === 2;
        const state = i < done ? 'done' : i === wave - 1 ? 'here' : 'next';
        return (
          <li key={i} data-state={state} data-boss={boss || undefined} data-fresh={(fresh && i === done - 1) || undefined}>
            <i>{boss ? <Icon name="crown" /> : state === 'done' ? <Icon name="check" /> : i + 1}</i>
            {big && <span>{[1, 2, 3].map((n) => <b key={n} data-on={(stars[i] ?? 0) >= n || undefined}>{i < done && <Icon name="star" />}</b>)}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export const starSum = (stars: readonly number[]): number => stars.reduce((a, b) => a + b, 0);

/** Said over the tower while the charms wait: what I just did, and what the moves I saved are worth. */
export function WaveSign({ run }: { run: RunView }) {
  const t = useStrings();
  const got = run.stars[run.stars.length - 1] ?? 0;
  useEffect(() => {
    const ids = Array.from({ length: got }, (_, i) => setTimeout(() => sfx.points(i * 3 + 2), 500 + i * 180));
    return () => ids.forEach(clearTimeout);
  }, [got]);
  return (
    <div className={css.sign} role="status">
      <h1>{run.kind === 'boss' ? t.run.bossDown : t.run.news.clear}</h1>
      <p>{run.spare > 0 ? fill(t.run.spare, { n: run.moves, points: run.spare }) : fill(t.points, { n: run.got })}</p>
    </div>
  );
}
