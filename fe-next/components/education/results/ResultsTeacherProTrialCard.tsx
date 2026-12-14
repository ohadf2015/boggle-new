/**
 * Teacher Pro trial card on the classroom host's round-end screen.
 *
 * A free teacher who just ran a live class has seen the value; this is the
 * moment to offer the 14-day Teacher Pro trial ($9/mo after, Polar via
 * /teacher/upgrade, which owns the checkout POST) plus a quieter school quote
 * link ($49/teacher/year, 5+ teachers, invoice) to /education/for-schools.
 *
 * Host tree only (EduHostResults) — no student phone mounts it, so thirty
 * phones never hit /api/subscription/status. Hidden for Pro teachers and while
 * the entitlement read is in flight. Play again stays the one loud button, so the CTA is an outline.
 *
 * Copy lives in lib/education/pro/trialCtaCopy.ts (self-contained per locale).
 */
'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { resolveProOffer } from '@/lib/education/pro/proOfferCopy';
import { proCopyLines, proCopyVariant } from '@/lib/education/pro/proCopyExperiment';
import { useAuth } from '@/contexts/AuthContext';
import { resultsTrialCopy, trialCopyBase, TRIAL_COPY_RTL } from '@/lib/education/pro/trialCtaCopy';
import { reportProCtaClick, reportProOfferClick, reportProOfferImpression } from '@/lib/education/reportProCtaClick';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { trackTeacherProUpgradeClick } from '@/lib/education/proFunnelTelemetry';
import { useUpsellImpression } from '@/lib/education/useUpsellImpression';
import { useProOfferSlot } from '@/lib/education/pro/useProOfferSlot';
import { ProOfferCompactLink } from '@/components/education/results/ProOfferCompactLink';

export const RESULTS_TRIAL_PLACEMENT = 'classroom_results' as const;

/**
 * The class-ready screen has its own offer, `ClassCreatedProOffer` (light Education card,
 * hero, 14-day dismissal); this results-screen card no longer renders that placement.
 */
export function ResultsTeacherProTrialCard({
  language,
  className,
}: {
  language: string;
  className?: string;
}) {
  const placement = RESULTS_TRIAL_PLACEMENT;
  const { hasPro, loading, known, trialUsed, accessTrialExpires, accessTrialEnded } = useTeacherPro();
  const eligible = !loading && !hasPro;
  // One shared decision (lib/education/pro/proOfferCopy) so this card, the access-success
  // page and the upgrade path always say the same thing.
  const baseCopy = resultsTrialCopy(language);
  const proOffer = resolveProOffer(language, { known, trialUsed, accessTrialExpires, accessTrialEnded }, baseCopy);
  // A/B (`edu_pro_copy_v1`): heading + body only; button, note and checkout stay on resolveProOffer.
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const variant = proCopyVariant(user?.id);
  // Session cap (proOfferSession.ts): one full card per browser session across every
  // placement; later mounts get the one-line link. `null` while the claim is read.
  const slot = useProOfferSlot(userId, eligible);
  const show = eligible && slot === 'full';
  const compact = eligible && slot === 'compact';
  const lines = proCopyLines(language, variant, proOffer, { accessTrialExpires, placement });
  const copy = { ...baseCopy, title: lines.title, body: lines.body };
  const dir = TRIAL_COPY_RTL.has(trialCopyBase(language)) ? 'rtl' : undefined;
  const cardRef = useRef<HTMLElement>(null);

  // Count an impression only once half the card is actually on screen, same as
  // the hub (useUpsellImpression). On a phone or a short wall it sits below the
  // fold of the results scroller; firing on mount counted that as seen. `null` until the
  // entitlement read settles, so the observer attaches once the card renders.
  const { cta, offer } = proOffer;
  // Browser PostHog only records teachers who accept cookies, so on its own the
  // impression above is invisible for most real teachers (no class-ready
  // impression at all in the first days after launch). The server twins record
  // for every signed-in teacher: `rendered` once the card mounts, `viewed` once
  // half of it is on screen. Clicks already have one (reportProCtaClick).
  const offerRef = useRef({ placement, locale: language, cta, offer });
  offerRef.current = { placement, locale: language, cta, offer };
  const renderedRef = useRef(false);
  useEffect(() => {
    if (!show || renderedRef.current) return;
    renderedRef.current = true;
    reportProOfferImpression({ ...offerRef.current, stage: 'rendered' }, { userId });
  }, [show, userId]);
  useUpsellImpression(
    cardRef,
    show ? { cta, placement: placement } : null,
    { locale: language },
    () => reportProOfferImpression({ ...offerRef.current, stage: 'viewed' }, { userId }),
  );
  useUpsellImpression(
    cardRef,
    show ? { cta: 'district_upsell', placement: placement } : null,
    { locale: language },
  );

  if (compact) {
    return (
      <ProOfferCompactLink
        href={`/${language}/teacher/upgrade?source=${placement}`}
        label={proOffer.label}
        placement={placement}
        language={language}
        cta={cta}
        offer={offer}
        userId={userId}
        variant={variant}
        className={className}
      />
    );
  }
  if (!show) return null;

  const page = () => (typeof window !== 'undefined' ? window.location.pathname : `/${language}/education/live`);

  return (
    <aside
      ref={cardRef}
      data-testid="results-teacher-pro-trial-card"
      data-placement={placement}
      data-variant={variant}
      data-offer={proOffer.offer}
      dir={dir}
      className={cn(
        'shrink-0 rounded-neo-lg border-[3px] border-s-[6px] border-edu-line border-s-neo-pink bg-edu-surface text-edu-ink shadow-edu-lip-sm',
        'px-3 py-2.5 @[96rem]/results:px-4 @[96rem]/results:py-3.5',
        className,
      )}
    >
      <div className="flex items-start gap-2">
        <p className={cn('flex flex-1 items-center gap-2 font-neo-display font-black text-edu-pink-ink', 'text-sm leading-tight @[96rem]/results:text-lg')}>
          <Sparkles className="size-4 shrink-0" aria-hidden="true" />
          {copy.title}
        </p>
      </div>
      <p className={cn('mt-1 text-edu-ink/80', 'text-xs leading-snug @[96rem]/results:text-base')}>{copy.body}</p>
      <div className={'mt-2 flex flex-wrap items-center gap-x-3 gap-y-1'}>
      <Link
        href={`/${language}/teacher/upgrade?source=${placement}`}
        data-testid="results-teacher-pro-trial-cta"
        onClick={() => {
          try {
            trackTeacherProUpgradeClick({ page: page(), locale: language, placement: placement });
            trackGrowthEvent('landing_cta_clicked', { cta, source: placement });
            reportProCtaClick({ placement, locale: language, cta });
            reportProOfferClick({ placement, locale: language, cta, offer });
          } catch {
            /* analytics must never block */
          }
        }}
        className={cn(
          'inline-flex items-center justify-center rounded-neo border-[3px] border-neo-pink bg-edu-surface px-4 text-center font-neo-display text-sm font-black text-edu-pink-ink transition-transform hover:-translate-y-px focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan active:translate-y-px',
          'min-h-10 min-w-0 max-w-full shrink px-3 py-1.5 text-[0.8125rem] leading-tight whitespace-normal break-words text-balance @[96rem]/results:min-h-12 @[96rem]/results:px-4 @[96rem]/results:text-base',
        )}
      >
        {proOffer.label}
      </Link>
      <p className={cn('text-xs font-semibold text-edu-ink/65', 'min-w-0 flex-1 basis-32 @[96rem]/results:text-sm')}>
        {proOffer.note}
      </p>
      </div>
      <div className={'mt-2 flex flex-wrap items-baseline gap-x-2 border-t-2 border-dashed border-edu-line pt-1.5'}>
        <Link
          href={`/${language}/education/for-schools?source=${placement}`}
          data-testid="results-school-quote-link"
          onClick={() => {
            try {
              trackGrowthEvent('landing_cta_clicked', { cta: 'district_upsell', source: placement });
            } catch {
              /* analytics must never block */
            }
          }}
          className={cn('focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-black', 'font-bold text-edu-ink underline underline-offset-2 hover:text-edu-ink', 'text-xs @[96rem]/results:text-sm')}
        >
          {copy.quoteCta}
        </Link>
        <p className={cn('text-xs text-edu-ink/60', '@[96rem]/results:text-sm')}>{copy.quoteNote}</p>
      </div>
    </aside>
  );
}

export default ResultsTeacherProTrialCard;
