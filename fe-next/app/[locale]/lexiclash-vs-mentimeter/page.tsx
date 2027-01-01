import type { Metadata } from 'next';
import { VsFoilPage } from '@/components/seo/VsFoilPage';
import { copies, resolveVsLocale } from './copy';
import { CompetitorHonestyStrip } from '@/components/education/CompetitorHonestyStrip';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';
const PAGE_PATH = '/lexiclash-vs-mentimeter';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === 'en';
  const pageUrl = `${BASE_URL}/en${PAGE_PATH}`;

  return {
    title: 'LexiClash vs Mentimeter Free — 50 Participants/Month on Older Accounts (2026) | LexiClash',
    description:
      'LexiClash vs Mentimeter Free: accounts from before 4 November 2026 get 50 participants per month (reset on account-creation date; 8-hour grace). Newer accounts have no participant limit but limited results. LexiClash: up to 50 per class game + miss→reteach Live, 7 days free, then $9/mo.',
    keywords:
      'lexiclash vs mentimeter, mentimeter free 50 participants, mentimeter free alternative, classroom presentation alternative, whole class vocabulary game',
    openGraph: {
      title: 'LexiClash vs Mentimeter Free — 50 participants/month on older accounts',
      description:
        'Mentimeter Free: 50 participants per month on accounts from before 4 November 2026. LexiClash: up to 50 per class game, 7 days free, then $9/mo.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [
        {
          url: `${BASE_URL}/og-image-en.webp`,
          width: 1200,
          height: 630,
          alt: 'LexiClash vs Mentimeter comparison',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs Mentimeter Free — 50/month on older accounts',
      description: 'Mentimeter Free: 50 participants/month on older accounts. LexiClash: 7 days free, then $9/mo.',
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
      slug="lexiclash-vs-mentimeter"
      strip={<CompetitorHonestyStrip strip="mentimeterFreeTier" locale={locale} />}
      relatedHrefs={['/lexiclash-vs-nearpod', '/lexiclash-vs-blooket', '/lexiclash-vs-kahoot']}
    />
  );
}
