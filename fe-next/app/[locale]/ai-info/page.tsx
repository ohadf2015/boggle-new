import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { LandingPage, Prose, Section } from '@/components/landing/kit';
import { serializeJsonLd } from '@/lib/seo/wordLists/jsonLd';
import { AI_INFO_PATH } from '@/lib/seo/aiInfo/paths';
import {
  AI_INFO_INTRO,
  AI_INFO_TITLE,
  AI_INFO_URL,
  aiInfoSections,
  buildAiInfoJsonLd,
} from '@/lib/seo/aiInfo/facts';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

// Body is English-only: every quote is the English page's own text.
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: AI_INFO_TITLE,
    description: AI_INFO_INTRO,
    alternates: {
      canonical: AI_INFO_URL,
      languages: { 'x-default': AI_INFO_URL, en: AI_INFO_URL },
    },
    robots: { index: true, follow: true },
  };
}

export default async function AiInfoPage({ params }: PageProps) {
  const { locale } = await params;
  if (locale !== 'en') permanentRedirect(AI_INFO_PATH);

  return (
    <LandingPage locale="en" className="max-w-3xl gap-8 sm:gap-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildAiInfoJsonLd()) }} />
      <header className="flex flex-col items-start gap-4 lg:pt-6">
        <h1 className="font-neo-display text-[2rem] font-bold leading-[1.1] text-balance sm:text-5xl">{AI_INFO_TITLE}</h1>
        <p className="max-w-xl text-base leading-relaxed text-neo-white/85">{AI_INFO_INTRO}</p>
      </header>

      {aiInfoSections().map((section) => (
        <Section key={section.id} id={section.id} title={section.label}>
          <Prose paper className="max-w-none">
            <dl className="space-y-6">
              {section.facts.map((fact) => (
                <div key={fact.id} id={fact.id} className="scroll-mt-20">
                  <dt className="font-neo-display text-lg font-bold">{fact.label}</dt>
                  <dd className="mt-1 space-y-2">
                    <p>{fact.value}</p>
                    <blockquote cite={fact.source} className="border-s-4 border-neo-black ps-3 italic">
                      “{fact.quote}”
                    </blockquote>
                    <p className="text-sm">
                      Source: <a href={fact.source}>{fact.source}</a>
                    </p>
                  </dd>
                </div>
              ))}
            </dl>
          </Prose>
        </Section>
      ))}
    </LandingPage>
  );
}
