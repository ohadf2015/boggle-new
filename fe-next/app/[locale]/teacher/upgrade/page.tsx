import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { hasSupabaseSessionCookie } from '@/lib/auth/hasSessionCookie';
import { generatePageMetadata } from '@/lib/seo/generatePageMetadata';
import { loadTranslation } from '@/translations/loadTranslation';
import {
  buildTeacherProProductJsonLd,
  buildTeacherUpgradeFaqJsonLd,
} from '@/lib/seo/teacherUpgradeJsonLd';
import { buildUpgradeFaqEntries } from '@/lib/education/pro/upgradeFaq';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import UpgradePricingPageClient from './PageClient';

export const dynamic = 'force-dynamic';

const SUPPORTED_LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return generatePageMetadata({ seoKey: 'teacherUpgrade', path: '/teacher/upgrade', locale });
}

// FAQ JSON-LD is built from the same keys and parameters UpgradeFaq renders, so it matches the page.
export default async function UpgradePricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const validLocale: SupportedLocale = (SUPPORTED_LOCALES as readonly string[]).includes(locale)
    ? (locale as SupportedLocale)
    : 'en';
  const t = (await loadTranslation(validLocale)) as Record<string, any>;
  const hasSession = hasSupabaseSessionCookie((await cookies()).getAll().map((c) => c.name));
  const sub = (t?.teacher?.subscription ?? {}) as Record<string, string>;
  const seo = (t?.seo?.teacherUpgrade ?? {}) as Record<string, string>;

  const faq = buildUpgradeFaqEntries(t);

  const productSchema = buildTeacherProProductJsonLd(validLocale, {
    name: sub.proPlanName || 'Teacher Pro',
    description:
      seo.description ||
      `See who understood — before the bell. Teacher Pro is $${TEACHER_PRO_PRICE_USD}/month after a ${TEACHER_PRO_TRIAL_DAYS}-day free trial. A card is needed to start. Cancel anytime.`,
  });
  const faqSchema = buildTeacherUpgradeFaqJsonLd(validLocale, faq);

  // Safe: schemas built from static translation bundles + locale enum, not
  // user input. Same pattern as app/[locale]/education/page.tsx.
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}
      <UpgradePricingPageClient hasSession={hasSession} yearAvailable={Boolean(process.env.POLAR_PRO_YEAR_PRODUCT_ID)} />
    </>
  );
}
