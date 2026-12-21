'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { useCheckoutBlockedInApp } from '@/hooks/useCheckoutBlockedInApp';
import { ProBadge } from '@/components/ui/ProBadge';
import { cn } from '@/lib/utils';
import { checkoutFailureKey, goToPolarCheckout, postTeacherProCheckout } from '@/lib/education/postTeacherProCheckout';
import { reportProOfferClick, reportProOfferImpression } from '@/lib/education/reportProCtaClick';
import { capCheckoutRequestsTrial } from '@/lib/education/teacherPlanGate';
import { LIVE_GAME_CAP, liveGameCapView, nextMonthStartUtcIso } from '@/lib/education/liveGameCap';
import { LIVE_GAME_CAP_PLACEMENT, LIVE_GAME_CAP_SCHOOL_SOURCE, liveGameCapCopy } from '@/lib/education/pro/liveGameCapCopy';

/** What the lobby puts above GO LIVE and in its place, from the plan and the last refusal. */
export function useLiveGameCapSlots(capHit: boolean): { above: ReactNode; replacement: ReactNode } {
  const pro = useTeacherPro();
  const used = pro.liveGamesUsedMonth ?? null;
  const view = pro.loading ? (capHit ? 'capped' : 'none') : liveGameCapView({ used, hasProAccess: pro.hasPro || Boolean(pro.accessTrialExpires), capHit });
  if (view === 'meter' && used !== null) return { above: <LiveGameMeter used={used} />, replacement: null };
  if (view === 'capped') return { above: null, replacement: <LiveGameCapCard used={Math.max(used ?? LIVE_GAME_CAP, LIVE_GAME_CAP)} /> };
  return { above: null, replacement: null };
}

export function LiveGameMeter({ used }: { used: number }) {
  const { language } = useLanguage();
  const [resetsAt] = useState(() => nextMonthStartUtcIso(Date.now()));
  const copy = liveGameCapCopy(language, { used, limit: LIVE_GAME_CAP, resetsAt });
  const pct = Math.min(100, Math.round((used / LIVE_GAME_CAP) * 100));
  return (
    <div data-testid="live-game-meter" dir={copy.dir} className="flex flex-col gap-1 px-1">
      <p className="text-center font-neo-body text-sm font-bold text-neo-cream/85 edu-sky:text-edu-ink/85">{copy.meter}</p>
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={LIVE_GAME_CAP}
        aria-valuenow={Math.min(used, LIVE_GAME_CAP)}
        aria-label={copy.meter}
        className="h-2.5 overflow-hidden rounded-full border-2 border-neo-cream bg-neo-navy-light edu-sky:border-edu-line edu-sky:bg-edu-surface"
      >
        <div className="h-full bg-neo-yellow" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/**
 * Takes GO LIVE's place once the free plan's class games for the month are used. The
 * button opens the Pro checkout (a 14-day card trial when they have not had one), the
 * date says when free games come back, and the school link opens the school plan.
 */
export function LiveGameCapCard({ used }: { used: number }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const pro = useTeacherPro();
  const blockedInApp = useCheckoutBlockedInApp();
  const [resetsAt] = useState(() => nextMonthStartUtcIso(Date.now()));
  const [pending, setPending] = useState(false);
  const trial = capCheckoutRequestsTrial(pro);
  const copy = liveGameCapCopy(language, { used, limit: LIVE_GAME_CAP, resetsAt });
  const cta = trial ? copy.ctaTrial : copy.ctaPaid;
  const offer = useRef({ placement: LIVE_GAME_CAP_PLACEMENT, locale: language, cta, offer: trial ? ('trial' as const) : ('paid' as const) });
  offer.current = { placement: LIVE_GAME_CAP_PLACEMENT, locale: language, cta, offer: trial ? 'trial' : 'paid' };

  useEffect(() => {
    try {
      reportProOfferImpression({ ...offer.current, stage: 'rendered' }, { userId });
    } catch {
      /* analytics must never block the till */
    }
  }, [userId]);

  const start = useCallback(async () => {
    if (pending) return;
    try {
      reportProOfferClick(offer.current);
    } catch {
      /* analytics must never block the till */
    }
    setPending(true);
    try {
      const result = await postTeacherProCheckout(fetch, { trial, locale: language, placement: LIVE_GAME_CAP_PLACEMENT, source: LIVE_GAME_CAP_PLACEMENT });
      if (!result.ok) {
        toast.error(t(checkoutFailureKey(result)));
        return;
      }
      goToPolarCheckout(result.url);
    } catch {
      toast.error(t('teacher.subscription.checkoutError'));
    } finally {
      setPending(false);
    }
  }, [pending, trial, language, t]);

  return (
    <section
      data-testid="live-game-cap-card"
      data-placement={LIVE_GAME_CAP_PLACEMENT}
      dir={copy.dir}
      className="mb-1 flex flex-col gap-2 rounded-neo-lg border-[3px] border-neo-black bg-neo-cream p-3 text-neo-black shadow-hard @4xl/lobby:p-4"
    >
      <div className="flex items-start gap-2">
        <ProBadge label={t('eduShell.nav.pro')} className="shrink-0" />
        <h3 className="font-neo-display text-lg font-black leading-tight">{copy.title}</h3>
      </div>
      <p className="font-neo-body text-sm font-semibold leading-snug text-neo-black/80">{copy.body}</p>
      {blockedInApp ? null : (
        <>
          <button
            type="button"
            data-testid="live-game-cap-cta"
            disabled={pending}
            aria-busy={pending || undefined}
            onClick={() => void start()}
            className={cn(
              'flex min-h-[60px] w-full items-center justify-center gap-2 rounded-neo-lg border-[3px] border-neo-black bg-neo-yellow px-4 font-neo-display text-xl font-black text-neo-black shadow-hard',
              'transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-70',
            )}
          >
            {pending ? <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
            {cta}
          </button>
          {trial ? <p className="text-center font-neo-body text-xs font-bold text-neo-black/70">{copy.trialNote}</p> : null}
          <a
            data-testid="live-game-cap-school"
            href={`/${language}/teacher/upgrade?plan=school&source=${LIVE_GAME_CAP_SCHOOL_SOURCE}`}
            className="text-center font-neo-body text-sm font-bold underline decoration-2 underline-offset-2"
          >
            {copy.school}
          </a>
        </>
      )}
    </section>
  );
}
