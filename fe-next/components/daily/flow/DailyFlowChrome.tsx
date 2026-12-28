'use client';

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { m } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDailyPlayedStatus } from '@/hooks/useDailyPlayedStatus';
import { DAILY_MODES, dailyModeHref, dailyModesFor, pickNextUnplayedMode, playStateFromToday, type DailyModeId } from '@/lib/dailyModes';
import { cn } from '@/lib/utils';
import { consumeDailyHandoff, markDailyHandoff } from './dailyHandoff';
import { DailyStepBanner } from './DailyStepBanner';
import { getDailyChallengeDate } from '@/utils/dailyChallenge/dateUtils';

interface DailyFlowChromeProps {
  modeId: DailyModeId;
  /** Show the opening animation (word wheel has its own ready card, so it opts out). */
  intro?: boolean;
  /**
   * Host has not decided yet whether its first-visit tutorial auto-shows: hold
   * the intro decision until this goes false. The value of `intro` at that
   * moment is final (pass `intro={false}` when the tutorial auto-shows).
   */
  introDeferred?: boolean;
  /** Show the floating "back to daily" pill (modes with their own back control opt out). */
  backLink?: boolean;
  /** Render the nav in normal flow (above the game) instead of floating over it. */
  inline?: boolean;
  /** Offer "skip" on optional modes. Hosts withdraw it once the run is over — the results own the way on. */
  skip?: boolean;
  /** Inline nav only: the host's own controls (how to play, mute), at the row's inline end. */
  end?: ReactNode;
}

const INTRO_MS = 1600;
const introKey = (id: DailyModeId) => `lc:daily-intro:${id}:${getDailyChallengeDate()}`;

/**
 * Shared chrome for every daily challenge page:
 *  - an opening animation in the Word Wheel ready-card style (step N of 4,
 *    mode art + title springing in, letter tiles orbiting), auto-dismissed and
 *    tap-to-skip, shown once per mode per day;
 *  - arriving from the previous quest shows a small non-blocking step banner instead;
 *  - an always-available "back to daily" pill, plus "skip" for optional modes,
 *    so the player can return to the daily hub from any challenge.
 */
export function DailyFlowChrome({ modeId, intro = true, introDeferred = false, backLink = true, inline = false, skip = true, end }: DailyFlowChromeProps) {
  const { t, language } = useLanguage();
  const played = useDailyPlayedStatus();
  const index = DAILY_MODES.findIndex((md) => md.id === modeId);
  const mode = DAILY_MODES[index];
  const [showIntro, setShowIntro] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const hideBanner = useCallback(() => setShowBanner(false), []);
  // Decided once per mount. The marker is written at show-time, so an effect
  // re-run (StrictMode) must not re-read it and bail with the timer cleared.
  const decidedRef = useRef(false);

  // Layout effect, not a lazy initializer: these pages SSR, and reading
  // sessionStorage during render would mismatch hydration. A passive effect
  // let the game paint first and the overlay pop over it a frame later; a
  // layout effect decides before the browser paints (client navigation).
  useLayoutEffect(() => {
    if (introDeferred || !mode || decidedRef.current) return;
    decidedRef.current = true;
    if (consumeDailyHandoff(modeId)) {
      setShowBanner(true);
      try { sessionStorage.setItem(introKey(modeId), '1'); } catch { /* storage off */ }
      return;
    }
    if (!intro) return;
    let seen = false;
    try { seen = sessionStorage.getItem(introKey(modeId)) === '1'; } catch { /* storage off */ }
    if (seen) return;
    setShowIntro(true);
    try { sessionStorage.setItem(introKey(modeId), '1'); } catch { /* storage off */ }
  }, [intro, introDeferred, mode, modeId]);

  useLayoutEffect(() => {
    if (!showIntro) return;
    const timer = setTimeout(() => setShowIntro(false), INTRO_MS);
    return () => clearTimeout(timer);
  }, [showIntro]);

  if (!mode) return null;
  const hubHref = `/${language}/daily`;
  // Skip = next quest still open today (never a finished one); hub once the day is clear.
  const nextId = pickNextUnplayedMode(playStateFromToday(played.today), modeId);
  const nextMode = dailyModesFor(language).find((md) => md.id === nextId);
  const skipHref = nextMode ? dailyModeHref(nextMode, language) : hubHref;

  return (
    <>
      {backLink && (
        <div className={cn(inline ? 'relative z-10 flex w-full items-center gap-1.5 px-3 pt-2 pb-1' : 'fixed top-[max(env(safe-area-inset-top),0.5rem)] start-2 z-40 flex gap-1.5')} data-testid="daily-flow-nav" data-inline={inline ? 'true' : 'false'}>
          <Link
            href={hubHref}
            data-testid="back-to-daily"
            className="flex h-9 min-w-0 items-center gap-1 rounded-full border-2 border-neo-black bg-neo-navy/90 px-3 text-xs font-black text-neo-white shadow-hard-sm backdrop-blur"
          >
            <span aria-hidden className="ltr:rotate-180 inline-block">›</span>
            <span className="truncate">{t('daily.backToDailyHub')}</span>
          </Link>
          {mode.optional && skip && !played.loading && (
            <Link
              href={skipHref}
              onClick={() => { if (nextMode) markDailyHandoff(nextMode.id); }}
              data-testid="skip-optional"
              className="flex h-9 shrink-0 items-center gap-1 rounded-full border-2 border-neo-black bg-neo-navy-light px-3 text-xs font-black text-neo-cream shadow-hard-sm backdrop-blur"
            >
              <span aria-hidden className="rtl:rotate-180 inline-block">⏭</span>
              {t('daily.skipOptional')}
            </Link>
          )}
          {inline && end && (
            <div data-testid="daily-flow-nav-end" className="ms-auto flex shrink-0 items-center gap-1.5">
              {end}
            </div>
          )}
        </div>
      )}

      {showBanner && <DailyStepBanner modeId={modeId} t={t} onDone={hideBanner} />}

      {/* Static disappear: an exit scale/blur tween on a fullscreen layer is a
          mobile-Chromium flash source (rules/60 Class 5). */}
      {showIntro && (
        <button
          type="button"
          data-testid="daily-intro"
          onClick={() => setShowIntro(false)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-neo-navy/95"
          aria-label={t(mode.titleKey)}
        >
          <m.span
            className="text-[11px] font-black uppercase tracking-[0.2em] text-neo-lime/80"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            {t('daily.journeyStepOf', { n: index + 1, total: DAILY_MODES.length })}
            {mode.optional ? ` · ${t('daily.journeyOptional')}` : ''}
          </m.span>
          <div className="relative w-52 h-52 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-neo-lime/25 shadow-[0_0_36px_rgba(191,255,0,0.18)]" />
            {Array.from({ length: 6 }, (_, i) => {
              const rad = (i * 60 * Math.PI) / 180;
              const x = Math.sin(rad) * 78;
              const y = -Math.cos(rad) * 78;
              return (
                <m.span
                  key={i}
                  aria-hidden
                  className={cn('absolute inset-0 m-auto w-10 h-10 rounded-full border-3 border-neo-black shadow-[2px_2px_0_black]', i % 2 ? 'bg-neo-cream' : 'bg-neo-lime')}
                  initial={{ scale: 0, x: 0, y: 0 }}
                  animate={{ scale: 1, x, y }}
                  transition={{ delay: 0.1 + i * 0.06, type: 'spring', stiffness: 400, damping: 18 }}
                />
              );
            })}
            <m.div
              className="w-28 h-28 rounded-full border-3 border-neo-black overflow-hidden shadow-[4px_4px_0_black,0_0_24px_rgba(191,255,0,0.45)]"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 16 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- intro art */}
              <img src={mode.art} alt="" className="w-full h-full object-cover" draggable={false} />
            </m.div>
          </div>
          <m.h1
            className="font-neo-display font-black text-4xl text-neo-white"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.35, type: 'spring', stiffness: 300, damping: 18 }}
          >
            {t(mode.titleKey)}
          </m.h1>
        </button>
      )}
    </>
  );
}

export default DailyFlowChrome;
