'use client';

import { useState } from 'react';
import { Check, Crown, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { proPlanStatusLine } from './proPlanStatus';
import { ResumeProButton } from '../TeacherProTrialCanceledBanner';
import { TeacherProManageLink } from '../TeacherProManageLink';

export interface ProPlanPanelProps {
  status?: string | null;
  source?: string | null;
  trialExpires?: string | null;
  periodEnd?: string | null;
  portalUrl?: string | null;
  cancelAtPeriodEnd?: boolean;
  onResumed?: () => void;
  paidYear?: boolean;
  included: string[];
}

/** "You're on Pro": what the plan is, when it renews or ends, and where billing lives. No pitch. */
export function ProPlanPanel({ status, source, trialExpires, periodEnd, portalUrl, cancelAtPeriodEnd, onResumed, paidYear, included }: ProPlanPanelProps) {
  const { t, language } = useLanguage();
  const [nowMs] = useState(() => Date.now());
  const gifted = source === 'admin_grant';
  const line = proPlanStatusLine({ t, language, nowMs, status, source, trialExpires, periodEnd, cancelAtPeriodEnd, paidYear });
  // During the live trial the manage/cancel path is a quiet text link, never a
  // primary button — the trial converts on its own, so cancellation must not
  // out-shout the plan itself (UR 2026-11-26: trial cancelled 80s after start).
  const onTrial = !cancelAtPeriodEnd && status === 'trialing';
  const manageClassName = onTrial
    ? 'self-center text-xs font-bold text-neo-navy/75 underline underline-offset-2 transition-colors hover:text-neo-navy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan'
    : 'inline-flex min-h-11 items-center gap-2 rounded-neo border-3 border-edu-line bg-edu-page px-4 font-neo-display text-sm font-black text-edu-yellow-ink shadow-hard-sm transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan';

  return (
    <section data-testid="pro-plan-panel" aria-labelledby="pro-plan-title" className="rounded-neo border-3 border-neo-black bg-neo-yellow p-4 text-neo-navy shadow-hard sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p id="pro-plan-title" data-testid="pricing-pro-current" className="inline-flex items-center gap-2 font-neo-display text-2xl font-black">
            <Crown className="size-6" strokeWidth={2.5} aria-hidden="true" />
            {t('eg2Pro.plans.youArePro')}
          </p>
          <p data-testid="pro-plan-status" className="mt-1 text-sm font-bold text-neo-navy/85">{line}</p>
          {cancelAtPeriodEnd && !gifted && onResumed ? <ResumeProButton onResumed={onResumed} className="mt-3 border-neo-navy bg-edu-surface text-edu-yellow-ink" /> : null}
        </div>
        {portalUrl && !gifted ? (
          <TeacherProManageLink
            portalUrl={portalUrl}
            testId="pro-plan-manage-billing"
            status={status ?? 'active'}
            onApplied={onResumed}
            className={manageClassName}
          >
            {t('eg2Pro.plans.manageBilling')}
            <ExternalLink className="size-4" aria-hidden="true" />
          </TeacherProManageLink>
        ) : null}
      </div>
      {gifted && !paidYear ? <p className="mt-2 text-xs font-bold text-neo-navy/75">{t('eduPlans.manage.giftedNote')}</p> : null}
      <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
        {included.map((label) => (
          <li key={label} className="flex items-start gap-2 text-sm font-bold">
            <Check className="mt-0.5 size-4 shrink-0" strokeWidth={3} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PlanCardsSkeleton() {
  return (
    <div data-testid="plan-cards-skeleton" aria-hidden="true" className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-80 animate-pulse rounded-neo border-2 border-edu-line bg-edu-surface motion-reduce:animate-none" />
      ))}
    </div>
  );
}
