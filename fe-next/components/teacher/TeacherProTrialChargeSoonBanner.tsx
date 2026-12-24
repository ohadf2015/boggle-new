'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { ProBanner } from './pro/ProBanner';
import { TrialUsageRecap } from './pro/TrialUsageRecap';
import { beaconBillingBanner } from '@/lib/education/capWallBeacon';

const DATE_LOCALE: Record<string, string> = {
  en: 'en-US', he: 'he-IL', sv: 'sv-SE', ja: 'ja-JP', es: 'es-ES', ru: 'ru-RU',
};

/**
 * The day before a card trial converts: when, how much, and the one-tap way out.
 * No dismiss: it is up for at most a day and it is the in-app half of the
 * day-before notice (the email is the other half).
 */
export function TeacherProTrialChargeSoonBanner({
  chargeAt,
}: {
  chargeAt: string | null;
}) {
  const { t, language } = useLanguage();
  useEffect(() => {
    // Already on a card trial: the only action is the manage link.
    beaconBillingBanner({ banner: 'chargeSoon', action: 'shown', trialEligible: false, trialSent: false, locale: language });
  }, [language]);
  const parsed = chargeAt ? new Date(chargeAt) : null;
  const date =
    parsed && Number.isFinite(parsed.getTime())
      ? parsed.toLocaleDateString(DATE_LOCALE[language] || language || 'en-US', { month: 'long', day: 'numeric' })
      : '';

  return (
    <ProBanner
      testId="teacher-pro-trial-charge-soon"
      role="status"
      tone="urgent"
      proLabel={t('eduShell.nav.pro')}
      title={t('teacher.subscription.trialChargeSoonTitle')}
      body={
        <>
          <span>{t('teacher.subscription.trialChargeSoonBody', { date })}</span>
          <TrialUsageRecap trialExpires={chargeAt} />
        </>
      }
      action={
        <span
          className="contents"
          onClickCapture={() =>
            beaconBillingBanner({ banner: 'chargeSoon', action: 'clicked', trialEligible: false, trialSent: false, locale: language })
          }
        >
        {/* Our own page, not the billing portal: the date, the amount and a one-tap cancel. */}
        <Link
          href={`/${language}/teacher/trial`}
          data-testid="teacher-pro-trial-charge-soon-cta"
          className="inline-flex min-h-11 items-center self-center text-sm font-bold text-edu-ink underline underline-offset-2"
        >
          {t('teacher.subscription.trialManageCta')}
        </Link>
        </span>
      }
    />
  );
}
