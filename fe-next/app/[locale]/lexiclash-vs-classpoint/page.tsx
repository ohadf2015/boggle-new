import type { Metadata } from 'next';
import { VsFoilPage } from '@/components/seo/VsFoilPage';
import { copies, resolveVsLocale } from './copy';
import { CompetitorHonestyStrip } from '@/components/education/CompetitorHonestyStrip';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';
const PAGE_PATH = '/lexiclash-vs-classpoint';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === 'en';
  const pageUrl = `${BASE_URL}/en${PAGE_PATH}`;

  return {
    title: 'LexiClash vs ClassPoint Basic Free — 25 Students, 5 Activities (2026) | LexiClash',
    description:
      'LexiClash vs ClassPoint Basic Free: the pricing page lists a class size of 25, 5 activities per presentation, 5 activity types and 3 saved classes. LexiClash: up to 50 per class game + miss→reteach Live, 7 days free, then $9/mo.',
    keywords:
      'lexiclash vs classpoint, classpoint basic free 25, classpoint free alternative, powerpoint classroom quiz alternative, whole class vocabulary game',
    openGraph: {
      title: 'LexiClash vs ClassPoint Basic Free — 25 students, 5 activities',
      description:
        'ClassPoint Basic Free: class size 25, 5 activities per presentation. LexiClash: up to 50 per class game, 7 days free, then $9/mo.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [
        {
          url: `${BASE_URL}/og-image-en.webp`,
          width: 1200,
          height: 630,
          alt: 'LexiClash vs ClassPoint comparison',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs ClassPoint Basic Free — 25 students, 5 activities',
      description: 'ClassPoint Basic Free: class size 25, 5 activities per presentation. LexiClash: 7 days free, then $9/mo.',
      images: [`${BASE_URL}/og-image-en.webp`],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        'x-default': pageUrl,
        en: pageUrl,
      },
    },
    robots: { index: isEnglish, follow: true },
  };
}

export default async function Page({ params }: PageProps) {
  const { locale } = await params;

  return (
    <VsFoilPage
      locale={locale}
      copy={copies[resolveVsLocale(locale)]}
      slug="lexiclash-vs-classpoint"
      strip={<CompetitorHonestyStrip strip="classPointBasicFree" locale={locale} />}
      relatedHrefs={['/lexiclash-vs-socrative', '/lexiclash-vs-wayground', '/lexiclash-vs-kahoot']}
    />
  );
}
