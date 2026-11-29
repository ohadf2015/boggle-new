'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { useStartTeacherProTrial } from '@/hooks/useStartTeacherProTrial';
import { resolveProOffer } from '@/lib/education/pro/proOfferCopy';
import { proCopyLines, proCopyVariant } from '@/lib/education/pro/proCopyExperiment';
import { resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';
import { reportProOfferClick, reportProOfferImpression } from '@/lib/education/reportProCtaClick';
import { showProCardAsk, trialCardAskTiming } from '@/lib/education/pro/accessTrialCheckout';
import {
  approachingFreeTierLimit,
  type FreeTierUsage,
} from '@/lib/education/pro/approachingFreeTierLimit';
import {
  dismissEarlyOfferThisSession,
  earlyOfferDismissedThisSession,
  shouldShowEarlyOffer,
} from '@/lib/education/pro/earlyOfferDismiss';
import { classroomProOfferCopy } from '@/lib/education/pro/classroomProOfferCopy';
import { useUpsellImpression } from '@/lib/education/useUpsellImpression';
import { DashboardClassInsightLink } from './DashboardClassInsightLink';
import { TeacherProEarlyOfferCard } from '../TeacherProEarlyOfferCard';

type T = (key: string, params?: Record<string, string | number>) => string;

/** Cookie-free server twin `source`. Same name the dashboard offer used before it stopped mounting. */
export const DASHBOARD_PRO_PLACEMENT = 'dashboard' as const;

/**
 * Teacher Home's Pro offer, shown to free teachers before they hit a plan cap.
 * Mounting it fires `edu_pro_offer_rendered`; half on screen fires
 * `edu_pro_offer_impression`. The button starts Polar checkout (trial or $9/mo
 * — resolveProOffer decides, never a second trial).
 */
export interface DashboardClassInsight {
  classroomId: string;
  className: string;
  /** Distinct games this class ran in the last 7 days; absent or 0 keeps the generic title. */
  weekGames?: number;
}

export function DashboardProOfferCard({
  language,
  t,
  insight,
  usage,
}: {
  language: string;
  t: T;
  insight?: DashboardClassInsight;
  usage?: FreeTierUsage;
}) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { known, trialUsed, accessTrialExpires, accessTrialEnded } = useTeacherPro();
  // No card ask while the free access window has days to spare: the measured
  // conversion of that ask is 0% (both Oct 2026 trial checkouts abandoned at
  // the card wall minutes after approval). The ask returns for the last days.
  const cardAskOpen = showProCardAsk(trialCardAskTiming(accessTrialExpires));
  const nearLimit = approachingFreeTierLimit(usage);
  const [dismissed, setDismissed] = useState(false);
  const [dismissReady, setDismissReady] = useState(false);
  useEffect(() => {
    setDismissed(earlyOfferDismissedThisSession());
    setDismissReady(true);
  }, []);
  const visible = cardAskOpen && dismissReady && shouldShowEarlyOffer(dismissed, usage);
  const proOffer = resolveProOffer(language, { known, trialUsed, accessTrialExpires, accessTrialEnded }, resultsTrialCopy(language));
  const variant = proCopyVariant(userId);
  const lines = proCopyLines(language, variant, proOffer, { accessTrialExpires, placement: DASHBOARD_PRO_PLACEMENT });
  const cardRef = useRef<HTMLDivElement>(null);
  const offerRef = useRef({ placement: DASHBOARD_PRO_PLACEMENT, locale: language, cta: proOffer.cta, offer: proOffer.offer });
  offerRef.current = { placement: DASHBOARD_PRO_PLACEMENT, locale: language, cta: proOffer.cta, offer: proOffer.offer };
  const trial = useStartTeacherProTrial(t, language, 'dashboard_trial_offer', { trial: proOffer.checkoutTrial });
  const dismissCopy = classroomProOfferCopy(language);

  useEffect(() => {
    if (!visible) return;
    reportProOfferImpression({ ...offerRef.current, stage: 'rendered' }, { userId });
  }, [visible, userId]);
  useUpsellImpression(
    cardRef,
    visible ? { cta: proOffer.cta, placement: DASHBOARD_PRO_PLACEMENT } : null,
    { locale: language },
    () => reportProOfferImpression({ ...offerRef.current, stage: 'viewed' }, { userId }),
  );

  if (!visible) return null;

  const dismiss = nearLimit
    ? undefined
    : () => {
        dismissEarlyOfferThisSession();
        setDismissed(true);
      };

  return (
    <div ref={cardRef}>
      <TeacherProEarlyOfferCard
        testId="dashboard-pro-offer"
        ctaTestId="dashboard-pro-offer-cta"
        title={
          insight?.weekGames
            ? t('teacher.weekInsight.homeTitleGames', { name: `\u2068${insight.className}\u2069`, count: insight.weekGames })
            : lines.title
        }
        body={lines.body}
        ctaLabel={trial.pending ? t('common.loading') : proOffer.label}
        heroAlt={t('teacher.subscription.upsellHeroAlt')}
        pending={trial.pending}
        placement={DASHBOARD_PRO_PLACEMENT}
        offer={proOffer.offer}
        dir={dismissCopy.dir}
        onDismiss={dismiss}
        dismissLabel={dismissCopy.dismiss}
        dismissTestId="dashboard-pro-offer-dismiss"
        onActivate={() => {
          try {
            reportProOfferClick(offerRef.current);
          } catch {
            /* analytics must never block the till */
          }
          void trial.start();
        }}
      >
        {insight ? (
          <DashboardClassInsightLink classroomId={insight.classroomId} language={language} label={t('teacher.weekInsight.homeCta')} />
        ) : null}
      </TeacherProEarlyOfferCard>
    </div>
  );
}
