'use client';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { trackGrowthEvent } from '@/utils/growthTracking';

/**
 * Secondary Teacher Pro path on the free teacher signup page.
 * Free signup stays the primary action; this only points at /teacher/upgrade.
 */
export function AccessTeacherProLink() {
  const { t, language } = useLanguage();
  const price = `$${TEACHER_PRO_PRICE_USD}`;

  return (
    <aside
      data-testid="access-teacher-pro-link"
      className="mt-6 rounded-neo border-2 border-edu-line bg-edu-surface/60 px-5 py-4 text-center"
    >
      <p data-testid="access-plans-compare" className="mb-3 text-sm leading-relaxed text-edu-ink/85">
        {t('education.access.plans_compare')}
      </p>
      <p className="font-neo-display text-base font-bold text-edu-ink">
        {t('education.access.pro_title')}
      </p>
      <p className="mt-1 text-sm text-edu-ink/70">
        {t('education.access.pro_body', { price, days: String(TEACHER_PRO_TRIAL_DAYS) })}
      </p>
      <Link
        href={`/${language}/teacher/upgrade`}
        data-testid="access-teacher-pro-upgrade"
        data-lc-cta="pro_trial"
        onClick={() => trackGrowthEvent('landing_cta_clicked', { cta: 'teacher_pro_trial' })}
        className="mt-2 inline-block text-sm font-bold text-edu-lime-ink underline underline-offset-2 transition-colors hover:text-edu-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan focus-visible:ring-offset-2"
      >
        {t('education.access.pro_cta')}
      </Link>
    </aside>
  );
}
