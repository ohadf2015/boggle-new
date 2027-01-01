import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { hreflangAlternates } from '@/lib/seo/hreflang';
import { EducationFooter } from '@/components/education/EducationFooter';
import { withBodyLocales } from '@/lib/seo/bodyLocales';
import { educationBreadcrumbJsonLd, educationFaqJsonLd } from '@/lib/seo/educationLanding';
import {
  CompareTable, CtaBand, FaqList, LandingHero, LandingPage, Mark, Section, Steps, TileGrid, landingButtonClass,
} from '@/components/landing/kit';
import { LandingHeader } from '@/components/education/landing/LandingHeader';
import { NoAccountCard } from '@/components/landing/education/NoAccountCard';
import { getStudentDataContent } from './content';

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';
const PAGE_PATH = '/education/student-data';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const pageUrl = `${BASE_URL}/${locale}${PAGE_PATH}`;
  const c = getStudentDataContent(locale);
  const he = locale === 'he';
  const image = `${BASE_URL}/og-image-${he ? 'he' : 'en'}.webp`;
  return withBodyLocales(
    {
      title: c.metaTitle,
      description: c.metaDescription,
      openGraph: {
        title: c.metaTitle, description: c.metaDescription, locale: he ? 'he_IL' : 'en_US', type: 'website', url: pageUrl,
        images: [{ url: image, width: 1200, height: 630, alt: c.metaTitle }],
      },
      twitter: { card: 'summary_large_image', title: c.metaTitle, description: c.metaDescription, images: [image] },
      alternates: { canonical: pageUrl, languages: hreflangAlternates(PAGE_PATH) },
      robots: { index: true, follow: true },
    },
    PAGE_PATH,
    locale,
  );
}

export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  const c = getStudentDataContent(locale);
  const quote = `/${locale}/education/for-principals#quote`;
  return (
    <>
      <LandingHeader showStart={false} />
      <LandingPage locale={locale} topBar={false}>
        <JsonLd data={educationFaqJsonLd({ locale, path: PAGE_PATH, faqs: c.faqs })} />
        <JsonLd data={educationBreadcrumbJsonLd({ locale, path: PAGE_PATH, current: c.breadcrumb })} />
        <LandingHero
          eyebrow={c.heroTag}
          title={<>{c.heroH1} <Mark>{c.heroHighlight}</Mark></>}
          lead={c.heroLead}
          actions={
            <>
              <Link href={quote} className={landingButtonClass('primary')}>{c.heroCta}</Link>
              <a href="#delete" className={landingButtonClass('secondary')}>{c.heroCtaSecondary}</a>
            </>
          }
        />
        <Section title={c.storedTitle} intro={c.storedIntro} id="stored">
          <CompareTable columns={c.storedColumns} rows={c.stored} highlight={-1} caption={c.storedTitle} captionHidden />
        </Section>
        <NoAccountCard locale={locale} />
        <Section title={c.sharedTitle}>
          <TileGrid variant="paper" columns={2} items={c.shared} />
        </Section>
        <Section title={c.deleteTitle} intro={c.deleteIntro} id="delete">
          <Steps items={c.deleteSteps} />
        </Section>
        <Section title={c.gapsTitle} intro={c.gapsIntro}>
          <TileGrid variant="paper" columns={2} items={c.gaps} />
        </Section>
        <Section title={c.faqTitle}>
          <FaqList items={c.faqs} />
        </Section>
        <CtaBand
          title={c.closingTitle}
          actions={
            <>
              <Link href={quote} className={landingButtonClass('primary')}>{c.heroCta}</Link>
              <Link href={`/${locale}/legal/privacy`} target="_blank" rel="noopener" className={landingButtonClass('secondary')}>{c.policyLink}</Link>
            </>
          }
        />
      </LandingPage>
      <EducationFooter />
    </>
  );
}
