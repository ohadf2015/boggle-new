import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { getPrincipalContent } from './content';
import { hreflangAlternates } from '@/lib/seo/hreflang';
import { EducationFooter } from '@/components/education/EducationFooter';
import { withBodyLocales } from '@/lib/seo/bodyLocales';
import { educationBreadcrumbJsonLd, educationFaqJsonLd } from '@/lib/seo/educationLanding';
import {
  CtaBand,
  FaqList,
  LandingHero,
  LandingPage,
  Mark,
  Section,
  Steps,
  TileGrid,
  landingButtonClass,
} from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';
import { LandingHeader } from '@/components/education/landing/LandingHeader';
import { NoAccountCard } from '@/components/landing/education/NoAccountCard';
import {
  PrincipalCtaLink,
  PrincipalQuote,
  PrincipalViewTracker,
} from '@/components/landing/education/PrincipalPageClient';

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';
const PAGE_PATH = '/education/for-principals';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const pageUrl = `${BASE_URL}/${locale}${PAGE_PATH}`;
  const c = getPrincipalContent(locale);
  const ogLocale = locale === 'he' ? 'he_IL' : 'en_US';
  const ogImage = `${BASE_URL}/og-image-${locale === 'he' ? 'he' : 'en'}.webp`;
  // withBodyLocales (BODY_LOCALES['/education/for-principals'] = en, he) keeps hreflang on the two
  // locales with a real body and noindexes + canonicalises any other locale's English copy to /en.
  return withBodyLocales(
    {
      title: c.metaTitle,
      description: c.metaDescription,
      openGraph: {
        title: c.ogTitle,
        description: c.ogDescription,
        locale: ogLocale,
        type: 'website',
        url: pageUrl,
        images: [{ url: ogImage, width: 1200, height: 630, alt: c.ogTitle }],
      },
      twitter: { card: 'summary_large_image', title: c.ogTitle, description: c.ogDescription, images: [ogImage] },
      alternates: { canonical: pageUrl, languages: hreflangAlternates(PAGE_PATH) },
      robots: { index: true, follow: true },
    },
    PAGE_PATH,
    locale,
  );
}

export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  const c = getPrincipalContent(locale);

  const faqJsonLd = educationFaqJsonLd({ locale, path: PAGE_PATH, faqs: c.faqs });
  const breadcrumbJsonLd = educationBreadcrumbJsonLd({ locale, path: PAGE_PATH, current: c.breadcrumb });

  return (
    <>
      <LandingHeader showStart={false} />
      <LandingPage locale={locale} topBar={false}>
        <JsonLd data={faqJsonLd} />
        <JsonLd data={breadcrumbJsonLd} />

        <PrincipalViewTracker locale={locale} sharedBy={c.sharedBy} />

        <LandingHero
          eyebrow={c.heroTag}
          title={
            <>
              {c.heroH1} <Mark>{c.heroHighlight}</Mark>
            </>
          }
          lead={c.heroLead}
          actions={
            <>
              <PrincipalCtaLink href="#quote" cta="quote_form" locale={locale} className={landingButtonClass('primary')}>
                {c.heroCta}
              </PrincipalCtaLink>
              <a href="#what" className={landingButtonClass('secondary')}>
                {c.heroCtaSecondary}
              </a>
            </>
          }
          art={LANDING_ART.trophy('')}
          artTone="cyan"
        />

        <Section title={c.priceTitle} intro={c.priceIntro} id="price">
          <TileGrid columns={3} headingLevel={3} items={c.priceTiles} />
        </Section>

        <Section title={c.whatTitle} id="what">
          <TileGrid variant="paper" columns={2} items={c.what} />
        </Section>

        <NoAccountCard locale={locale} />

        <Section title={c.stepsTitle}>
          <Steps items={c.steps} />
        </Section>

        <Section title={c.dataTitle} intro={c.dataBody} id="student-data">
          <div>
            <PrincipalCtaLink href={`/${locale}/education/student-data`} cta="student_data" locale={locale} className={landingButtonClass('secondary')}>
              {c.dataCta}
            </PrincipalCtaLink>
          </div>
        </Section>

        <Section title={c.roadmapTitle} intro={c.roadmapBody} />

        <PrincipalQuote locale={locale} title={c.quoteTitle} intro={c.quoteIntro} />

        <Section title={c.soloTitle} intro={c.soloBody}>
          <div>
            <PrincipalCtaLink
              href={`/${locale}/teacher/upgrade`}
              cta="teacher_pro"
              locale={locale}
              className={landingButtonClass('secondary')}
            >
              {c.soloCta}
            </PrincipalCtaLink>
          </div>
        </Section>

        <Section title={c.faqTitle}>
          <FaqList items={c.faqs} />
        </Section>

        <CtaBand
          tone="pink"
          title={c.closingTitle}
          actions={
            <PrincipalCtaLink href="#quote" cta="quote_form" locale={locale} className={landingButtonClass('primary')}>
              {c.closingCta}
            </PrincipalCtaLink>
          }
          art={LANDING_ART.trophy('')}
        />
      </LandingPage>
      <EducationFooter />
    </>
  );
}
