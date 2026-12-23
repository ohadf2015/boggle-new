'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { HONESTY_STRIPS, type HonestyStripName } from './competitorHonestyStrips';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-black';

export interface CompetitorHonestyStripProps {
  strip: HonestyStripName;
  locale?: string;
  className?: string;
}

export function CompetitorHonestyStrip({ strip, locale, className }: CompetitorHonestyStripProps) {
  const { t, language } = useLanguage();
  const loc = locale || language || 'en';
  const c = HONESTY_STRIPS[strip];

  return (
    <section
      dir={loc === 'he' ? 'rtl' : 'ltr'}
      data-testid={c.testId}
      aria-labelledby={c.headingId}
      className={cn(
        'mb-12 rounded-neo border-3 border-neo-cyan/50 bg-neo-navy/60 edu-sky:bg-edu-surface/60 p-5 shadow-hard sm:p-6',
        className,
      )}
    >
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-neo-cyan edu-sky:text-edu-cyan-ink">
        {t(c.eyebrowKey)}
      </p>
      <h2 id={c.headingId} className="mb-3 font-neo-display text-2xl font-bold sm:text-3xl">
        {t(c.titleKey)}
      </h2>
      <p className="mb-5 text-sm leading-relaxed text-neo-gray-200 edu-sky:text-edu-ink/80 sm:text-base">
        {t(c.ledeKey)}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <article
          data-testid={c.competitorCard.testId}
          className="rounded-neo border-3 border-neo-gray-400/50 edu-sky:border-edu-line/30 bg-neo-navy/40 edu-sky:bg-edu-surface/40 p-4"
        >
          <h3 className="mb-2 font-bold text-neo-gray-300 edu-sky:text-edu-ink/70">
            {t(c.competitorCard.titleKey)}
          </h3>
          <p className="text-sm text-neo-gray-200 edu-sky:text-edu-ink/80">{t(c.competitorCard.bodyKey)}</p>
        </article>
        <article
          data-testid={c.lexiCard.testId}
          className="rounded-neo border-3 border-neo-lime/50 bg-neo-lime/10 p-4"
        >
          <h3 className="mb-2 font-bold text-neo-lime edu-sky:text-edu-lime-ink">{t(c.lexiCard.titleKey)}</h3>
          <p className="text-sm text-neo-gray-200 edu-sky:text-edu-ink/80">{t(c.lexiCard.bodyKey)}</p>
        </article>
      </div>

      <p className="mt-4 text-xs text-neo-gray-300 edu-sky:text-edu-ink/70">
        {t(c.citePrefixKey)}{' '}
        {c.links.map((link, i) => (
          <Fragment key={link.testId}>
            {i > 0 && ' · '}
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline decoration-neo-cyan/60 underline-offset-2 hover:text-neo-cyan edu-sky:hover:text-edu-cyan-ink ${FOCUS_RING}`}
              data-testid={link.testId}
            >
              {t(link.labelKey)}
            </a>
          </Fragment>
        ))}
        {t(c.citeSuffixKey)}
      </p>

      <div className="mt-5">
        <Link
          href={`/${loc}/education/classroom-game`}
          className={`inline-block rounded-neo border-4 border-neo-lime bg-neo-lime px-6 py-3 text-center font-bold text-neo-navy shadow-hard transition hover:shadow-hard-lg ${FOCUS_RING}`}
          data-testid={c.ctaTestId}
        >
          {t(c.ctaKey)}
        </Link>
      </div>
    </section>
  );
}
