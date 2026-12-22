'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Crown } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { PLAN_TABLE_ROWS, PRO_COPY_PARAMS } from '@/lib/education/proFeatures';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';
import { ProFeaturePreview } from '@/components/teacher/pro/ProFeaturePreview';
import { ProFramingSectionTable } from './ProFramingSectionTable';
import { TeacherProYearNote } from './TeacherProYearNote';

/**
 * The landing's one Pro section: what Pro shows after a game (sample data), Free vs Pro
 * side by side, and the single Pro ask. Rows and numbers come from lib/education/proFeatures.
 * `cta` replaces the default upgrade link (the landing passes the SSR checkout CTA).
 */
export function ProFramingSection({ cta }: { cta?: ReactNode } = {}) {
  const { t, language } = useLanguage();

  return (
    <section id="pro" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8 sm:px-6 sm:py-14 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
        <div className="min-w-0">
          <h2 className="text-balance font-neo-poster text-2xl font-extrabold leading-tight tracking-[-0.01em] text-edu-ink [overflow-wrap:anywhere] sm:text-3xl">
            {t('education.landing.pro.title')}
          </h2>
          <p className="mt-2 max-w-[52ch] text-base text-edu-ink/80">{t('education.landing.pro.subtitle')}</p>
          <p className="mt-5 font-neo-display text-sm font-black text-edu-yellow-ink">{t('eg2Pro.strip.title')}</p>
          <div aria-hidden="true" className="pointer-events-none mt-2 select-none">
            <ProFeaturePreview feature="mastery" />
          </div>
          <p className="mt-2 text-xs font-bold text-edu-ink/60">{t('eg2Pro.strip.lead')}</p>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {/* Free Tier */}
          <div className="rounded-neo border-2 border-edu-line bg-edu-surface p-3 text-edu-ink sm:p-4">
            <ProFramingSectionTable rows={PLAN_TABLE_ROWS} />
            <p className="mt-3 text-xs font-bold text-edu-ink">{t('education.landing.pro.freeForever')}</p>
          </div>

          {/* Pro Tier */}
          <div className="rounded-neo border-3 border-edu-line bg-edu-surface p-4 text-edu-ink shadow-edu-lip sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 font-neo-display text-xl font-black text-edu-ink">
                  <Crown className="size-5 text-edu-yellow-ink" strokeWidth={2.5} aria-hidden="true" />
                  {t('education.landing.pro.proTier')}
                </p>
                <p className="mt-2 font-neo-display font-black leading-none text-edu-ink">
                  <bdi dir="ltr" className="text-5xl">{PRO_COPY_PARAMS.price}</bdi>
                  <span className="ms-2 text-base font-bold text-edu-ink">{t('education.landing.pro.perMonth')}</span>
                </p>
              </div>
              <Image
                src="/images/education/pro-unlocks.webp"
                alt={t('education.landing.pro.comparisonAlt')}
                width={1168}
                height={880}
                sizes="96px"
                className="w-20 shrink-0 rounded-neo-sm sm:w-24"
              />
            </div>
            <TeacherProYearNote className="mt-3 text-edu-ink" />
            <p className="mt-3 text-sm font-bold text-edu-ink">
              {t('eduPro.trialLine', t('eduPlans.pro.trialLine', { days: PRO_COPY_PARAMS.days }), { days: PRO_COPY_PARAMS.days })}
            </p>
            <div className="mt-4">
              {cta ?? (
                <Link
                  href={`/${language}/teacher/upgrade`}
                  data-testid="pro-framing-upgrade-link"
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-neo border-3 border-neo-black bg-neo-yellow px-4 font-neo-display font-black text-neo-navy shadow-hard-sm transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
                >
                  {t('education.landing.pro.chooseNow')}
                </Link>
              )}
            </div>
          </div>

          {/* Why now: the one limit both plans share, said once */}
          <p className="text-xs font-bold text-edu-ink/70">
            {t('eg6Land.pro.liveCap', undefined, { count: String(MAX_PLAYERS_PER_ROOM) })}
          </p>
        </div>
      </div>
    </section>
  );
}
