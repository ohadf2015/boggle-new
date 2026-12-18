'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { keepClassesOfferCopy, schoolQuoteHrefFor } from '@/lib/education/pro/keepClassesOfferCopy';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { useUpsellImpression } from '@/lib/education/useUpsellImpression';

/**
 * The school choice of the "two ways to keep your classes and lists" offer:
 * "Get a school quote" + the Schools price note, linking to the existing
 * /education/for-schools quote page (no new checkout, nothing is sent from here).
 * Tracked like ResultsSchoolQuoteLink: education_upsell_impression
 * {cta: 'district_upsell', placement} when seen, landing_cta_clicked
 * {cta: 'district_upsell', source: placement} on tap. Opens a new tab so the
 * teacher's current screen (or the cancel dialog) stays put.
 */
export function KeepClassesSchoolQuoteLink({
  language,
  placement,
  className,
  tone = 'banner',
}: {
  language: string;
  placement: string;
  className?: string;
  /** banner = Pro banner text; dialog = the light cancel dialog. */
  tone?: 'banner' | 'dialog';
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  useUpsellImpression(ref, { cta: 'district_upsell', placement }, { locale: language });
  const copy = keepClassesOfferCopy(language);
  return (
    <p
      ref={ref}
      dir={copy.dir}
      data-testid={placement + '-school-quote'}
      data-placement={placement}
      className={cn(
        'text-xs font-semibold',
        tone === 'banner' ? 'text-neo-cream/80 edu-sky:text-edu-ink/80' : 'text-edu-ink/80',
        className,
      )}
    >
      <Link
        href={schoolQuoteHrefFor(language, placement)}
        target="_blank"
        rel="noopener noreferrer"
        data-testid={placement + '-school-quote-link'}
        onClick={() => {
          try {
            trackGrowthEvent('landing_cta_clicked', { cta: 'district_upsell', source: placement, locale: language });
          } catch {
            /* analytics must never block */
          }
        }}
        className={cn(
          'inline-flex min-h-11 items-center gap-1 font-bold underline underline-offset-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan',
          tone === 'banner' ? 'text-neo-cream edu-sky:text-edu-ink' : 'text-edu-ink',
        )}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-[1.1em] shrink-0" aria-hidden="true">
          <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
          <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
          <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
          <path d="M10 6h4" />
          <path d="M10 10h4" />
          <path d="M10 14h4" />
          <path d="M10 18h4" />
        </svg>
        {copy.schoolCta}
      </Link>
      <span className="block">{copy.schoolNote}</span>
    </p>
  );
}

export default KeepClassesSchoolQuoteLink;
