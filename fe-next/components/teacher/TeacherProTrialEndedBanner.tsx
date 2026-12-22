'use client';

import { useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ProBanner } from './pro/ProBanner';
import { TeacherProCheckoutButton } from '@/components/teacher/TeacherProCheckoutButton';
import { TrialRecapLine, type TrialRecap } from '@/components/education/TrialRecapLine';
import { trackTrialExpiredShown } from '@/lib/education/proFunnelTelemetry';
import { beaconBillingBanner } from '@/lib/education/capWallBeacon';
import { KeepClassesSchoolQuoteLink } from '@/components/education/KeepClassesSchoolQuoteLink';
import {
  DASHBOARD_TRIAL_ENDED_SCHOOL_QUOTE_PLACEMENT,
  keepClassesOfferCopy,
} from '@/lib/education/pro/keepClassesOfferCopy';

/**
 * Polar Teacher Pro trial has ended. One pay CTA — POSTs the existing
 * /api/subscription/checkout till. Not another free trial, and not the
 * access-trial `TrialUrgencyBanner`. Dismiss is a week-long "not now".
 */
export function TeacherProTrialEndedBanner({ onDismiss, recap }: { onDismiss?: () => void; recap?: TrialRecap | null }) {
  const { t, language } = useLanguage();
  const keep = keepClassesOfferCopy(language);

  useEffect(() => {
    try {
      trackTrialExpiredShown({ source: 'dashboard_trial_ended' });
    } catch {
      /* analytics must never block the till */
    }
    // The Polar trial was used and ended: paid checkout only.
    beaconBillingBanner({ banner: 'reactivate', action: 'shown', trialEligible: false, trialSent: false, locale: language });
  }, [language]);

  return (
    <ProBanner
      testId="teacher-pro-trial-ended"
      tone="urgent"
      proLabel={t('eduShell.nav.pro')}
      title={t('teacher.subscription.trialEndedTitle')}
      body={t('teacher.subscription.trialEndedBody')}
      onDismiss={onDismiss}
      dismissLabel={t('common.close')}
      dismissTestId="teacher-pro-trial-ended-dismiss"
      action={
        <span
          className="contents"
          onClickCapture={() =>
            beaconBillingBanner({ banner: 'reactivate', action: 'clicked', trialEligible: false, trialSent: false, locale: language })
          }
        >
          <TeacherProCheckoutButton source="dashboard_trial_ended" testId="teacher-pro-trial-ended-cta">
            {t('teacher.subscription.trialReactivateCta')}
          </TeacherProCheckoutButton>
        </span>
      }
    >
      <TrialRecapLine recap={recap} className="mt-1 font-neo-body text-sm font-black text-edu-ink" />
      <div className="mt-2" data-testid="teacher-pro-trial-ended-keep-classes">
        <p className="font-neo-body text-sm font-black text-edu-ink">{keep.title}</p>
        <KeepClassesSchoolQuoteLink language={language} placement={DASHBOARD_TRIAL_ENDED_SCHOOL_QUOTE_PLACEMENT} />
      </div>
    </ProBanner>
  );
}
