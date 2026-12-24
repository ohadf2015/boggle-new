'use client';

import Link from 'next/link';
import { Check, ChevronDown, Sparkles, School, Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { trackEduProUpgradeClicked, trackTeacherProUpgradeClick } from '@/lib/education/proFunnelTelemetry';
import { TEACHER_PRO_YEAR_PRICE_USD, yearSavingPercent } from '@/lib/education/pro/yearPlan';
import { SCHOOL_PRICING, schoolMonthlyParams } from '@/lib/education/pro/schoolPricing';
import { SchoolPriceTag } from './SchoolPriceTag';
import { ProStage } from './ProStage';
import { TrialTimeline } from './TrialTimeline';
import type { UpgradeViewer } from '@/lib/education/pro/upgradeViewer';
import { accessTrialLive, freeWindowCopy, keepAfterTrialCopy } from '@/lib/education/pro/keepAfterTrialCopy';
import { trialEndedCopy } from '@/lib/education/pro/trialEndedCopy';
import type { TrialCardAskTiming } from '@/lib/education/pro/accessTrialCheckout';
import { sampleGameCardCopy } from '@/lib/education/pro/sampleGameCardCopy';

export interface UpgradePlanCardsProps {
  viewer: UpgradeViewer;
  freeFeatures: Array<{ label: string; included: boolean }>;
  proFeatures: string[];
  showTrial: boolean;
  pending: 'trial' | 'paid' | 'year' | null;
  onTrial: () => void;
  onBuy: () => void;
  /** Set only while the one-time year is on sale. */
  onYear?: () => void;
  onSchool: () => void;
  /** Slot under the Pro buttons for the "ask your school to pay" panel. */
  askSchool?: React.ReactNode;
  /** Pro viewer only: a link to the billing portal, when the status read returned one. */
  manageBillingHref?: string | null;
  /**
   * End of the teacher's live free access trial. While it is open the trial button
   * asks them to keep Pro when it ends ($9/mo from that day) instead of offering a
   * second trial; the checkout's Polar trial runs only to this date.
   */
  accessTrialEndsAt?: string | null;
  /** The free access trial has ended: no trial wording, a straight "Continue with Teacher Pro". */
  accessTrialEnded?: boolean;
  /**
   * trialCardAskTiming of the teacher's access window. 'too_early' (free window
   * live with days to spare) replaces BOTH checkout CTAs with the truthful
   * free-window state — the measured 0%-conversion card ask waits for the
   * window's last days.
   */
  cardAskTiming?: TrialCardAskTiming;
  /**
   * The teacher still has the free plan from before the card trial (planAccess 'kept_free'),
   * so the $0 card is that plan. Everyone else sees what is open without a card: a sample game.
   */
  keepsFreePlan?: boolean;
}

/** Pro's strongest four outcomes stay in view; the rest fold under "N more". */
export const PRO_FEATURES_SHOWN = 4;

const BTN =
  'inline-flex min-h-12 w-full items-center text-center justify-center rounded-neo border-3 border-neo-black px-4 font-neo-display text-base font-black shadow-hard transition-transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none';

// A plan's name as a solid colour tag; add the fill.
const PLAN_TAG =
  'inline-flex items-center gap-2 self-start rounded-neo border-[3px] border-neo-black px-2.5 py-0.5 font-neo-display text-lg font-black uppercase text-neo-black shadow-edu-lip-sm';

const BUY_LINK =
  'inline-flex min-h-11 items-center justify-center gap-2 self-center rounded-neo px-2 font-neo-body text-sm font-black text-neo-black underline decoration-2 underline-offset-4 hover:decoration-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan disabled:cursor-wait disabled:opacity-70';

function Price({ amount, per, testId, dark }: { amount: string; per: string; testId?: string; dark?: boolean }) {
  return (
    <p className={cn('flex items-baseline gap-1.5 font-neo-display font-black leading-none', dark ? 'text-neo-black' : 'text-edu-ink')}>
      <bdi dir="ltr" data-testid={testId} className="text-5xl">{amount}</bdi>
      <span className={cn('text-sm font-bold', dark ? 'text-neo-black/75' : 'text-edu-ink/70')}>{per}</span>
    </p>
  );
}

function FeatureRow({ label, dark, box }: { label: string; dark?: boolean; box: string }) {
  return (
    <li className="flex items-start gap-2">
      <span
        className={cn(
          'mt-0.5 grid size-5 shrink-0 place-items-center rounded border-2 border-neo-black text-neo-black',
          box,
        )}
      >
        <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
      </span>
      <span className={cn('text-sm font-bold leading-snug', dark ? 'text-neo-black' : 'text-edu-ink')}>{label}</span>
    </li>
  );
}

/**
 * The first `visible` items show; the rest fold under "N more", so the three cards and their
 * buttons fit one screen and the list still has every feature one tap away.
 */
function FeatureList({ items, dark, visible, box, columns }: { items: Array<{ label: string }>; dark?: boolean; visible?: number; box: string; columns?: boolean }) {
  const { t } = useLanguage();
  const shown = visible === undefined ? items : items.slice(0, visible);
  const rest = visible === undefined ? [] : items.slice(visible);
  return (
    <>
      <ul className={columns ? 'grid gap-x-5 gap-y-1.5 sm:grid-cols-2' : 'mt-3 space-y-1.5'}>
        {shown.map((f) => <FeatureRow key={f.label} label={f.label} dark={dark} box={box} />)}
      </ul>
      {rest.length > 0 ? (
        <details data-testid="plan-more-features" className="group mt-1.5">
          <summary
            className={cn(
              'inline-flex min-h-11 cursor-pointer list-none items-center gap-1 rounded-neo font-neo-body text-sm font-black underline decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan [&::-webkit-details-marker]:hidden',
              dark ? 'text-neo-black' : 'text-edu-ink',
            )}
          >
            {t('eg2Pro.plans.moreFeatures', { count: rest.length })}
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
          </summary>
          <ul className={cn('mt-1', columns ? 'grid gap-x-5 gap-y-1.5 sm:grid-cols-2' : 'space-y-1.5')}>
            {rest.map((f) => <FeatureRow key={f.label} label={f.label} dark={dark} box={box} />)}
          </ul>
        </details>
      ) : null}
    </>
  );
}

export function UpgradePlanCards({
  viewer,
  freeFeatures,
  proFeatures,
  showTrial,
  pending,
  onTrial,
  onBuy,
  onYear,
  onSchool,
  askSchool,
  manageBillingHref,
  accessTrialEndsAt = null,
  accessTrialEnded = false,
  cardAskTiming = 'no_access_window',
  keepsFreePlan = false,
}: UpgradePlanCardsProps) {
  const { t, language } = useLanguage();
  const sample = keepsFreePlan ? null : sampleGameCardCopy(language);
  const freeWindow =
    cardAskTiming === 'too_early' && viewer !== 'pro' && accessTrialLive(accessTrialEndsAt)
      ? freeWindowCopy(language, accessTrialEndsAt)
      : null;
  const keep =
    !freeWindow && showTrial && accessTrialLive(accessTrialEndsAt)
      ? keepAfterTrialCopy(language, accessTrialEndsAt)
      : null;
  const ended = !showTrial && viewer !== 'pro' && accessTrialEnded ? trialEndedCopy(language) : null;
  const perMonth = t('teacher.subscription.perMonth');
  const price = `$${TEACHER_PRO_PRICE_USD}`;
  const busy = pending !== null;

  const buy = (start: () => void) => {
    try {
      trackEduProUpgradeClicked({ source: 'pricing_page' });
      trackTeacherProUpgradeClick({
        page: typeof window !== 'undefined' ? window.location.pathname : `/${language}/teacher/upgrade`,
        locale: language,
        placement: 'teacher_upgrade',
      });
    } catch {
      /* analytics never blocks the till */
    }
    start();
  };

  return (
    <div data-testid="pricing-cards" className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3 lg:items-start lg:gap-5">
      <article
        data-testid="plan-card-pro"
        data-tilt
        className="edu-card relative order-1 grid min-w-0 gap-4 p-4 sm:p-5 md:grid-cols-2 md:gap-5 lg:col-span-3 xl:col-span-2"
      >
        <span className="absolute -top-3 start-4 inline-flex items-center gap-1 rounded-neo border-2 border-neo-black bg-neo-pink px-2.5 py-0.5 font-neo-display text-xs font-black text-neo-black">
          <Sparkles className="h-3 w-3" strokeWidth={3} aria-hidden />
          {freeWindow ? freeWindow.badge : keep ? keep.badge : ended ? ended.badge : showTrial ? t('eg2Pro.plans.trialBadge', { days: TEACHER_PRO_TRIAL_DAYS }) : t('eg2Pro.plans.recommended')}
        </span>
        <div className="flex min-w-0 flex-col">
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <h2 className={cn(PLAN_TAG, 'self-center bg-neo-yellow')}>{t('teacher.subscription.proPlanName')}</h2>
          <Price amount={price} per={perMonth} testId="plan-pro-price" dark />
        </div>
        <div className="mt-4 flex flex-col gap-2">
          {viewer === 'pro' ? (
            <>
              <p data-testid="pricing-pro-current" className={cn(BTN, 'cursor-default bg-neo-black text-neo-lime hover:translate-y-0')}>
                {t('eg2Pro.plans.youArePro')}
              </p>
              {manageBillingHref && (
                <a href={manageBillingHref} className="text-center text-sm font-black text-neo-black underline">
                  {t('eg2Pro.plans.manageBilling')}
                </a>
              )}
            </>
          ) : freeWindow ? (
            <div data-testid="pricing-free-window" className="rounded-neo border-2 border-dashed border-neo-black/60 px-3 py-2.5">
              <p className="text-sm font-bold leading-snug text-neo-black">{freeWindow.body}</p>
              <p className="mt-1 text-xs font-bold text-neo-black/70">{freeWindow.note}</p>
            </div>
          ) : (
            <>
              {showTrial && (
                <button type="button" onClick={onTrial} disabled={busy} aria-busy={pending === 'trial' || undefined} data-testid="pricing-trial-cta" className={cn(BTN, 'min-h-14 gap-2 bg-neo-lime text-lg text-neo-black')}>
                  {pending === 'trial' ? <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                  {pending === 'trial' ? t('common.loading') : keep ? keep.cta : t('eg2Pro.plans.trialCta', { days: TEACHER_PRO_TRIAL_DAYS })}
                </button>
              )}
              {/* The trial already leads to the monthly plan, so the year takes its place as the second choice. */}
              {showTrial && onYear ? null : <button
                type="button"
                onClick={() => buy(onBuy)}
                disabled={busy}
                data-testid="pricing-paid-cta"
                aria-busy={pending === 'paid' || undefined}
                className={showTrial ? BUY_LINK : cn(BTN, 'min-h-14 gap-2 bg-neo-lime text-lg text-neo-black')}
              >
                {pending === 'paid' ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                {pending === 'paid' ? t('common.loading') : ended ? ended.cta : showTrial ? t('eg2Pro.plans.buyNowInstead', { price }) : t('eg2Pro.plans.buyCta', { price })}
              </button>}
              {showTrial && !keep ? <TrialTimeline className="mt-2" /> : (
                <p className="text-center text-sm font-bold text-neo-black/80">
                  {keep ? keep.note : ended ? ended.note : t('teacher.subscription.proCtaSubtext')}
                </p>
              )}
              {onYear ? (
                <div className="mt-2 border-t-2 border-neo-black pt-3">
                  <button type="button" onClick={() => buy(onYear)} disabled={busy} aria-busy={pending === 'year' || undefined} data-testid="pricing-year-cta" className={cn(BTN, 'gap-2 bg-neo-cream text-neo-black')}>
                    {pending === 'year' ? <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                    {pending === 'year' ? t('common.loading') : t('eg2Pro.year.cta', { price: `$${TEACHER_PRO_YEAR_PRICE_USD}` })}
                  </button>
                  <p className="mt-1.5 text-center text-xs font-bold text-neo-black/80">
                    {t('eg2Pro.year.note', { percent: yearSavingPercent(TEACHER_PRO_PRICE_USD) })}
                  </p>
                </div>
              ) : null}
              {viewer === 'anon' && (
                <Link
                  data-testid="pricing-teacher-signup"
                  href={`/${language}/education/access?from=${encodeURIComponent(`/${language}/teacher/upgrade`)}`}
                  className="text-center text-xs font-black text-neo-black underline decoration-2 underline-offset-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
                >
                  {t('eg2Pro.plans.createTeacherAccount')}
                </Link>
              )}
              {askSchool}
            </>
          )}
        </div>
        </div>
        <ProStage />
        <div className="md:col-span-2">
          <FeatureList items={proFeatures.map((label) => ({ label }))} dark visible={PRO_FEATURES_SHOWN} box="bg-neo-yellow" columns />
        </div>
      </article>
      <div className="order-2 flex flex-col gap-4 sm:flex-row lg:col-span-3 lg:gap-5 xl:col-span-1 xl:flex-col">
      <article
        data-testid="plan-card-free"
        data-tilt
        className="edu-card flex min-w-0 flex-1 flex-col p-4 sm:p-5"
      >
        <h2 className={cn(PLAN_TAG, 'bg-neo-pink')}>{sample ? sample.name : t('teacher.subscription.freePlanName')}</h2>
        <div className="h-3" />
        <Price amount="$0" per={sample ? sample.per : perMonth} />
        <p data-testid="plan-free-note" className="mt-1.5 text-xs font-bold text-edu-ink/65">
          {sample ? sample.note : t('eg2Polish.plans.freeNote')}
        </p>
        <div className="mt-4 min-h-12">
          {sample && (viewer === 'anon' || viewer === 'free') && (
            <Link
              href={viewer === 'anon' ? `/${language}/education/access?from=${encodeURIComponent(`/${language}/teacher`)}` : `/${language}/teacher`}
              data-testid="pricing-sample-cta"
              className={cn(BTN, 'bg-edu-paper text-neo-black')}
            >
              {sample.cta}
            </Link>
          )}
          {!sample && viewer === 'free' && (
            <button type="button" disabled data-testid="pricing-free-current" className={cn(BTN, 'cursor-default bg-transparent text-edu-ink/70 shadow-none hover:translate-y-0 border-edu-line')}>
              {t('teacher.subscription.currentPlan')}
            </button>
          )}
          {viewer === 'pro' && (
            <p data-testid="plan-free-included" className="flex min-h-12 items-center gap-2 rounded-neo border-2 border-dashed border-edu-line px-3 text-sm font-bold text-edu-ink/80">
              <Check className="h-4 w-4 shrink-0 text-edu-cyan-ink" strokeWidth={3} aria-hidden />
              {t('eg2Polish.plans.freeIncluded')}
            </p>
          )}
        </div>
        {/* The $0 card is sold by what it includes; what Pro adds lives in the comparison table. */}
        <FeatureList items={sample ? sample.features.map((label) => ({ label })) : freeFeatures.filter((f) => f.included)} box="bg-neo-pink" />
      </article>

      <article
        data-testid="plan-card-school"
        data-tilt
        className="edu-card flex min-w-0 flex-1 flex-col p-4 sm:p-5"
      >
        <h2 className={cn(PLAN_TAG, 'bg-neo-cyan text-base')}>
          <School className="h-5 w-5" aria-hidden /> {t('eg2Pro.plans.schoolName')}
        </h2>
        <p className="mb-3 mt-2 text-sm font-bold text-edu-ink/80">{t('eg2Pro.plans.schoolTagline', { min: SCHOOL_PRICING.minTeachers })}</p>
        <SchoolPriceTag />
        <p data-testid="school-monthly" className="mt-1.5 text-xs font-bold text-edu-ink/85">
          {t('eduPlans.cards.schoolMonthly', schoolMonthlyParams())}
        </p>
        <div className="mt-4 min-h-12">
          <button type="button" onClick={onSchool} data-testid="plan-school-cta" className={cn(BTN, 'border-edu-line bg-edu-surface text-edu-ink')}>
            {t('eg2Pro.plans.schoolCta')}
          </button>
        </div>
        <FeatureList
          items={['schoolF1', 'schoolF2', 'schoolF3'].map((k) => ({ label: t(`eg2Pro.plans.${k}`) }))}
          box="bg-neo-cyan"
        />
      </article>
      </div>
    </div>
  );
}
