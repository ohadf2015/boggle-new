import type { Metadata } from 'next';
import Image from 'next/image';
import { FaqList, LandingButton, LandingPage, LinkPills, Section, Steps, TileGrid } from '@/components/landing/kit';
import { COPY, type Blast3dLang } from './copy';

/** The landing of Blast 3D. The game speaks English and Hebrew, and so does this page. */

const BASE_URL = 'https://www.lexiclash.live';
const PATH = 'blast-3d';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const speaks = (locale: string): locale is Blast3dLang => locale === 'en' || locale === 'he';
const picture = (name: 'hero' | 'boss' | 'party', lang: Blast3dLang) => `/landing/blast-3d/${name}-${lang}.webp`;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const lang = speaks(locale) ? locale : 'en';
  const { title, description, keywords, heroAlt } = COPY[lang];
  const url = `${BASE_URL}/${lang}/${PATH}`;
  const images = [{ url: `${BASE_URL}${picture('hero', lang)}`, width: 824, height: 740, alt: heroAlt }];
  return {
    title,
    description,
    keywords,
    openGraph: { title, description, url, type: 'website', siteName: 'LexiClash', locale: lang === 'he' ? 'he_IL' : 'en_US', images },
    twitter: { card: 'summary_large_image', title, description, images: images.map((i) => i.url) },
    alternates: {
      canonical: url,
      languages: { 'x-default': `${BASE_URL}/en/${PATH}`, en: `${BASE_URL}/en/${PATH}`, he: `${BASE_URL}/he/${PATH}` },
    },
    // Elsewhere the body is the English one.
    robots: { index: speaks(locale), follow: true },
  };
}

export default async function Blast3dLandingPage({ params }: PageProps) {
  const { locale } = await params;
  const lang = speaks(locale) ? locale : 'en';
  const c = COPY[lang];
  const daily = `/${lang}/v2?daily=run`;
  const party = `/${lang}/v2?game=blast`;
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: c.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    {
      '@context': 'https://schema.org', '@type': 'VideoGame', name: 'Blast 3D', url: `${BASE_URL}/${lang}/${PATH}`, description: c.description, image: `${BASE_URL}${picture('hero', lang)}`,
      genre: ['Word Game', 'Puzzle'], gamePlatform: ['Web Browser'], applicationCategory: 'GameApplication', operatingSystem: 'Any', playMode: ['SinglePlayer', 'MultiPlayer'], inLanguage: ['en', 'he'],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Organization', name: 'LexiClash', url: BASE_URL },
    },
  ];

  return (
    <LandingPage locale={locale} lang={lang}>
      {jsonLd.map((data) => <script key={data['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />)}

      <header className="-mx-4 overflow-hidden border-y-3 border-neo-black bg-neo-purple-dark text-neo-white sm:mx-0 sm:rounded-neo-lg sm:border-3 sm:shadow-hard-xl lg:grid lg:grid-cols-2">
        <div className="relative border-b-3 border-neo-black lg:border-b-0 lg:border-e-3">
          <Image src={picture('hero', lang)} alt={c.heroAlt} width={824} height={740} priority sizes="(min-width: 1024px) 560px, 100vw" className="h-auto max-h-[46vh] w-full object-cover lg:h-full lg:max-h-none" />
          <span aria-hidden="true" dir="ltr" className="absolute -bottom-5 start-6 -rotate-6 rounded-neo border-3 border-neo-black bg-neo-pink px-3 py-1 font-neo-display text-2xl font-bold text-neo-black shadow-hard-lg lg:bottom-6">3D</span>
        </div>
        <div className="flex flex-col gap-4 px-5 pb-7 pt-9 lg:justify-center lg:p-10">
          <h1 className="font-neo-display text-5xl font-bold leading-[1.05] lg:text-6xl">
            {c.h1[0]} <span className="block text-neo-lime">{c.h1[1]}</span>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-neo-white/90">{c.lead}</p>
          <div className="flex flex-col gap-3">
            <LandingButton href={daily} prefetch={false} className="min-h-16 text-2xl">{c.daily}</LandingButton>
            <LandingButton href={party} prefetch={false} variant="secondary">{c.friends}</LandingButton>
          </div>
          <p className="text-center text-[15px] text-neo-white/85">{c.free}</p>
        </div>
      </header>

      <Section title={c.howTitle}>
        <Steps items={c.steps} />
      </Section>

      <section className="grid items-center gap-5 rounded-neo-lg border-3 border-neo-black bg-neo-lime p-5 text-neo-black shadow-hard-xl sm:grid-cols-[1fr_auto] sm:p-8">
        <div className="flex flex-col items-start gap-3">
          <h2 className="font-neo-display text-3xl font-bold leading-tight text-balance">{c.dayTitle}</h2>
          <p className="max-w-md text-lg leading-relaxed">{c.day}</p>
          <LandingButton href={daily} prefetch={false} variant="dark">{c.daily}</LandingButton>
        </div>
        <Image src={picture('boss', lang)} alt={c.bossAlt} width={560} height={509} sizes="(min-width: 640px) 320px, 90vw" className="h-auto w-full rounded-neo-lg border-3 border-neo-black sm:w-80" />
      </section>

      <Section title={c.blocksTitle}>
        <TileGrid columns={4} items={c.blocks.map((b, i) => ({ ...b, tone: (['orange', 'purple', 'pink', 'paper'] as const)[i] }))} />
      </Section>

      <Section title={c.partyTitle} intro={c.party}>
        <Image src={picture('party', lang)} alt={c.partyAlt} width={824} height={400} sizes="(min-width: 1024px) 824px, 100vw" className="h-auto w-full max-w-3xl rounded-neo-lg border-3 border-neo-black shadow-hard-xl" />
        <LandingButton href={party} prefetch={false} className="self-start">{c.friends}</LandingButton>
      </Section>

      <Section title={c.faqTitle}>
        <FaqList items={c.faqs} />
        {c.other && <LinkPills items={[{ href: `/${lang}/word-blast-game`, label: c.other }]} />}
      </Section>
    </LandingPage>
  );
}
