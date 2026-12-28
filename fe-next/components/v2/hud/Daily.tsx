'use client';
import { useEffect, useState } from 'react';
import { blastIsDaily } from '@/lib/dailyModes';
import { updateDailyStreak } from '@/utils/dailyChallenge/streaks';
import { DAILY_GAMES, type DailyGame, type DailyView, type RoomView } from '@/shared/v2/types';
import { fill, useStrings, type V2Strings } from '../strings';
import { sfx } from '../sound';
import type { RoomApi } from '../useRoom';
import { isWeekBest, markDaily } from '../dailyMark';
import css from '../v2.module.css';
import { DayNext } from './DayNext';
import { HowTo } from './HowTo';
import { Icon } from './icons';
import { Rate } from './Rate';
import { Trail, starSum } from './Trail';
import { bestOf } from './summary';
import { useKeys } from './useKeys';

interface Props { view: RoomView; locale: string }

/** Blast Run is called Blast 3D as a daily. */
export const dailyName = (t: V2Strings, game: DailyGame): string => (game === 'run' ? t.daily.blast : fill(t.daily.title, { game: t.games[game] }));

/** Before the one try that counts, and what is left of the day after it. */
export function DailyPanel({ view, room, locale, onDress }: Props & { room: RoomApi; onDress: () => void }) {
  const t = useStrings();
  const daily = view.daily!;
  const waiting = daily.state === 'loading';
  const start = () => { if (waiting || daily.mine) return; sfx.lock(); void room.act({ t: 'ready', on: true }); };
  useKeys((k) => { if (k !== 'Enter' || daily.mine) return false; start(); return true; });
  if (daily.mine) return <div className={css.panel}><Mine daily={daily} /><Board daily={daily} /><Next daily={daily} locale={locale} /></div>;
  return (
    <div className={css.panel}>
      <p className={css.hint}>{t.daily.same[daily.game]} {t.daily.once}</p>
      <HowTo game={daily.game} lang={view.lang} />
      <div className={css.go}>
        <button type="button" className={css.big} disabled={waiting} onClick={start}>{t.daily.start}<kbd aria-hidden="true">Enter</kbd></button>
      </div>
      <button type="button" className={css.small} onClick={onDress}><Icon name="hat" />{t.dress}</button>
      <Board daily={daily} />
    </div>
  );
}

export function DailyHead({ view }: { view: RoomView }) {
  const t = useStrings();
  const score = view.seats.find((s) => s.id === view.you)?.score ?? 0;
  const won = view.blast?.run?.state === 'won';
  return <div className={css.sign} data-win=""><h1>{won ? t.run.news.won : fill(t.points, { n: score })}</h1><p>{t.daily.done}</p></div>;
}

export function DailyFinale({ view, locale, onShare }: Props & { onShare: () => Promise<void> }) {
  const t = useStrings();
  const [busy, setBusy] = useState(false);
  const daily = view.daily!;
  const best = bestOf(t, view, view.you);
  return (
    <div className={css.panel} data-finale="">
      <Mine daily={daily} />
      <Board daily={daily} />
      {best && (
        <div className={css.best}>
          <div><p>{best.title}</p><b dir="auto">{best.word}</b><p dir="auto">{best.line}</p></div>
          <button type="button" className={css.small} disabled={busy} onClick={() => { setBusy(true); void onShare().finally(() => setBusy(false)); }}><Icon name="share" />{t.share}</button>
        </div>
      )}
      <Rate game={daily.game} />
      <Next daily={daily} locale={locale} />
    </div>
  );
}

function Mine({ daily }: { daily: DailyView }) {
  const t = useStrings();
  const { mine, day, game } = daily;
  const score = mine?.score;
  const [best, setBest] = useState(false);
  useEffect(() => {
    if (score === undefined) return;
    markDaily(day, game);
    if (game !== 'run') return;
    // The device's own streak, for guests; an account's is counted on the server.
    updateDailyStreak(day);
    setBest(isWeekBest(day, score));
  }, [score, day, game]);
  if (!mine) return null;
  // The first days had nine waves, and no stars.
  const { waves = 9, stars, wave } = mine;
  return (
    <>
    {wave && stars && <Trail waves={waves} wave={wave} stars={stars} big />}
    <div className={css.place}>
      {mine.place !== null && <b dir="ltr" style={{ ['--c' as string]: 'var(--yellow)' }}>{mine.place}<small>/{daily.of}</small></b>}
      <div>
        <strong>{fill(t.points, { n: mine.score })}</strong>
        <p>{stars ? `${fill(t.run.stars, { n: starSum(stars), total: waves * 3 })}. ` : wave ? `${fill(t.run.wave, { n: wave, total: waves })}. ` : ''}{t.daily.tomorrow}</p>
        {best && <p className={css.weekBest}>{t.daily.best}</p>}
      </div>
    </div>
    </>
  );
}

function Board({ daily }: { daily: DailyView }) {
  const t = useStrings();
  if (daily.state === 'loading') return null;
  if (daily.state === 'off') return <p className={css.hint} role="status">{t.daily.off}</p>;
  if (!daily.top.length) return <p className={css.hint}>{t.daily.first}</p>;
  return (
    <ol className={css.dayBoard} aria-label={t.daily.board}>
      {daily.top.map((r, i) => <li key={i} data-me={r.me || undefined}><span dir="ltr">{r.place}</span><b dir="auto">{r.name}</b><strong dir="ltr">{r.score}</strong></li>)}
    </ol>
  );
}

/** Plain links: the next page starts clean, with a room of its own. */
function Next({ daily, locale }: { daily: DailyView; locale: string }) {
  const t = useStrings();
  if (daily.game === 'run' && blastIsDaily(locale)) return <DayNext locale={locale} />;
  const other = DAILY_GAMES.find((g) => g !== daily.game)!;
  return (
    <div className={css.dayNext}>
      <a className={css.big} href={`/${locale}/v2?daily=${other}`}>{dailyName(t, other)}</a>
      <a className={css.link} href={`/${locale}/v2`}>{t.daily.friends}</a>
    </div>
  );
}
