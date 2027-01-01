import type { Metadata } from 'next';
import { generatePageMetadata } from '@/lib/seo/generatePageMetadata';
import ContactPageClient from './PageClient';
import { FaqPageJsonLd } from '@/components/seo/FaqPageJsonLd';
import { CONTACT_CONTENT } from './content';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

export const revalidate = 86400;
import { SeoKitBlock } from '@/components/landing/SeoKitBlock';

const SITE_URL = 'https://www.lexiclash.live';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return generatePageMetadata({ seoKey: 'contact', path: '/contact', locale });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const content = CONTACT_CONTENT[locale] ?? CONTACT_CONTENT.en;
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: `${SITE_URL}/${locale}` },
          { name: 'Contact', url: `${SITE_URL}/${locale}/contact` },
        ]}
      />
      <FaqPageJsonLd
        faqs={content.faq.map(({ question, answer }) => ({ q: question, a: answer }))}
      />
      <ContactPageClient>
        <SeoKitBlock
          title={content.heading}
          description={content.intro}
          features={content.topics}
          faq={content.faq}
        />
      </ContactPageClient>
    </>
  );
}
