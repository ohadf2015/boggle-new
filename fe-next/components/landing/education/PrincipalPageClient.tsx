'use client';
import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { SchoolLeadForm } from '@/components/education/SchoolLeadForm';
import { sanitizeRequesterName } from '@/lib/education/pro/askSchool';
import { trackPrincipalPageCtaClicked, trackPrincipalPageViewed } from '@/lib/education/proFunnelTelemetry';

const KNOWN_SOURCES = ['for_schools', 'teacher_upgrade', 'for_principals'] as const;

/** Where the visit came from, read off the share link: `src`, else utm_source, else direct. */
export function principalSourceFromSearch(search: string): { source: string; utmSource?: string; utmCampaign?: string; name: string } {
  const q = new URLSearchParams(search);
  const src = q.get('src') ?? '';
  const utmSource = q.get('utm_source')?.slice(0, 60) || undefined;
  const utmCampaign = q.get('utm_campaign')?.slice(0, 60) || undefined;
  const source = (KNOWN_SOURCES as readonly string[]).includes(src) ? src : utmSource ? 'utm' : 'direct';
  return { source, utmSource, utmCampaign, name: sanitizeRequesterName(q.get('for')) };
}

/** Fires `principal_page_viewed` once and, when a teacher's name rode in on the link, says who sent it. */
export function PrincipalViewTracker({ locale, sharedBy }: { locale: string; sharedBy: string }) {
  const [name, setName] = useState('');
  useEffect(() => {
    const { source, utmSource, utmCampaign, name: requester } = principalSourceFromSearch(window.location.search);
    setName(requester);
    trackPrincipalPageViewed({ locale, source, utmSource, utmCampaign, hasRequester: requester !== '' });
  }, [locale]);
  if (!name) return null;
  return (
    <p
      data-testid="principal-shared-by"
      className="rounded-neo border-2 border-neo-black bg-neo-yellow px-3 py-2 text-sm font-bold text-neo-black"
    >
      {sharedBy.replace('{name}', name)}
    </p>
  );
}

/** A link that reports which principal-page CTA was clicked. */
export function PrincipalCtaLink({
  href,
  cta,
  locale,
  className,
  children,
}: {
  href: string;
  cta: 'quote_form' | 'teacher_pro' | 'student_data';
  locale: string;
  className?: string;
  children: ReactNode;
}) {
  const onClick = () => trackPrincipalPageCtaClicked({ cta, locale });
  if (href.startsWith('#')) {
    return (
      <a href={href} onClick={onClick} data-ph-capture-attribute-cta={`principal_${cta}`} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} onClick={onClick} data-ph-capture-attribute-cta={`principal_${cta}`} className={className}>
      {children}
    </Link>
  );
}

/** The existing school quote form (same endpoint and table as /education/for-schools), tagged as this page. */
export function PrincipalQuote({ locale, title, intro }: { locale: string; title: string; intro: string }) {
  return (
    <section id="quote" className="grid scroll-mt-20 gap-5 lg:grid-cols-12 lg:gap-10">
      <div className="flex flex-col gap-2 lg:col-span-5">
        <h2 className="font-neo-display text-2xl font-bold leading-tight text-balance sm:text-3xl">{title}</h2>
        <p className="leading-relaxed text-edu-ink/80">{intro}</p>
      </div>
      <div className="rounded-neo-lg border-3 border-neo-black bg-edu-surface p-5 shadow-hard-xl sm:p-7 lg:col-span-7">
        <SchoolLeadForm plan="school" surface="for-principals" page={`/${locale}/education/for-principals`} />
      </div>
    </section>
  );
}
