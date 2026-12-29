'use client';
import { useEffect } from 'react';
import { markDailyHandoff } from '@/components/daily/flow/dailyHandoff';
import { finishingClearsDay, prizeToPop } from '@/components/daily/prize/prizeEligibility';
import { DailyGuestAsk, useDailyGuestAskDue } from '@/components/daily/results/DailyGuestAsk';
import { StreakFlame } from '@/components/streak/StreakFlame';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDailyPlayedStatus } from '@/hooks/useDailyPlayedStatus';
import { dailyModeEvent, dailyModeHref, dailyModesFor, pickUnplayedModes, playStateFromToday } from '@/lib/dailyModes';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { fill, useStrings } from '../strings';
import css from '../v2.module.css';

/** The server writes the result down a moment after the game ends. */
const SETTLED_MS = 1500;

/** What finishing today's Blast 3D did for the day: the streak, and the next daily game or the chest. */
export function DayNext({ locale }: { locale: string }) {
  const t = useStrings();
  const { t: site } = useLanguage();
  const { user } = useAuth();
  const played = useDailyPlayedStatus();
  const askDue = useDailyGuestAskDue();
  const { refresh } = played;
  useEffect(() => {
    void refresh();
    const again = setTimeout(() => void refresh(), SETTLED_MS);
    return () => clearTimeout(again);
  }, [refresh]);

  const hub = `/${locale}/daily?from=home`;
  const state = playStateFromToday({ ...played.today, wordHunt: true });
  const [id] = pickUnplayedModes(state, 'word-hunt');
  const next = played.loading ? undefined : dailyModesFor(locale).find((mode) => mode.id === id);
  const chest = !!user && !played.loading && prizeToPop(state, 'word-hunt') !== null;
  const went = (target: string) => trackGrowthEvent('cross_promo_click', { target, source: 'blast_3d_results', placement: 'next_quest_cta', language: locale });
  return (
    <div className={css.dayNext}>
      {played.streak.current > 0 && <p className={css.dayStreak}><StreakFlame days={played.streak.current} size={26} /><strong>{fill(t.daily.streak, { n: played.streak.current })}</strong></p>}
      {next && !chest && (
        <a className={css.big} href={dailyModeHref(next, locale)} onClick={() => { markDailyHandoff(next.id); went(dailyModeEvent(next)); }}>
          {fill(t.daily.next, { game: site(next.titleKey) })}
          {!!user && finishingClearsDay(state, next.id) && <small>{site('daily.dayPrize.oneToGo')}</small>}
        </a>
      )}
      {askDue && <div className={css.dayAsk}><DailyGuestAsk counted /></div>}
      {chest && <a className={css.big} href={hub} onClick={() => went('daily_chest')}>{site('daily.dayPrize.hubReady')}</a>}
      {!chest && <a className={next ? css.link : css.big} href={hub}>{t.daily.back}</a>}
    </div>
  );
}
