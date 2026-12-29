import type { Metadata } from 'next';
import Link from 'next/link';
import { loadTranslation, type TranslationData } from '@/translations/loadTranslation';
import WordSolverPageClient from './PageClient';
import { getContent, type Locale } from './content';
import { GuidesCalloutLink } from '@/components/seo/GuidesCalloutLink';
import { SAME_LETTERS, SOLVER_EXAMPLES } from './examples';
import { SolverExamplesSection } from './SolverExamplesSection';
import { Prose, Section } from '@/components/landing/kit';

export const dynamic = 'force-dynamic';

type ValidLocale = 'en' | 'he' | 'sv' | 'ja' | 'es' | 'ru';

interface PageParams {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';
const LOCALES: Locale[] = ['en', 'he', 'sv', 'ja', 'es', 'ru'];

function getHreflangAlternates(path: string) {
  const languages: Record<string, string> = {
    'x-default': `${BASE_URL}/en${path}`,
  };
  for (const loc of LOCALES) {
    languages[loc] = `${BASE_URL}/${loc}${path}`;
  }
  languages['en-IL'] = `${BASE_URL}/en${path}`;
  languages['he-IL'] = `${BASE_URL}/he${path}`;
  languages['en-US'] = `${BASE_URL}/en${path}`;
  languages['es-US'] = `${BASE_URL}/es${path}`;
  languages['en-GB'] = `${BASE_URL}/en${path}`;
  languages['en-SE'] = `${BASE_URL}/en${path}`;
  languages['sv-SE'] = `${BASE_URL}/sv${path}`;
  languages['en-JP'] = `${BASE_URL}/en${path}`;
  languages['ja-JP'] = `${BASE_URL}/ja${path}`;
  languages['en-ES'] = `${BASE_URL}/en${path}`;
  languages['es-ES'] = `${BASE_URL}/es${path}`;
  languages['en-MX'] = `${BASE_URL}/en${path}`;
  languages['es-MX'] = `${BASE_URL}/es${path}`;
  languages['en-AU'] = `${BASE_URL}/en${path}`;
  languages['es-AR'] = `${BASE_URL}/es${path}`;
  languages['es-CO'] = `${BASE_URL}/es${path}`;
  return languages;
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { locale } = await params;
  const validLocale = (['en','he','sv','ja','es','ru'].includes(locale) ? locale : 'en') as ValidLocale;
  const t = await loadTranslation(validLocale) as Record<string, any>;
  const enT = await loadTranslation('en') as Record<string, any>;
  const content = getContent(validLocale);
  const metaTitle = content.metaTitle ?? content.title;
  const localePath = `/${locale}`;
  const pageUrl = `${BASE_URL}${localePath}/tools/word-solver`;

  return {
    title: `${metaTitle} | LexiClash`,
    description: content.metaDescription,
    keywords: [
      'anagram solver', 'word finder', 'word unscrambler', 'unscramble letters',
      'word solver', 'find words from letters', 'scrabble helper', 'boggle solver',
      'word game tool', 'LexiClash',
    ],
    openGraph: {
      type: 'website',
      locale: validLocale,
      url: pageUrl,
      title: metaTitle,
      description: content.metaDescription,
      siteName: 'LexiClash',
      images: [{
        url: `${BASE_URL}/${validLocale}/tools/word-solver/opengraph-image?v=2`,
        width: 1200,
        height: 630,
        alt: 'LexiClash Word Solver - Find words from any letters',
      }],
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: content.metaDescription,
      images: [`${BASE_URL}/${validLocale}/tools/word-solver/opengraph-image?v=2`],
    },
    alternates: {
      canonical: pageUrl,
      languages: getHreflangAlternates('/tools/word-solver'),
    },
  };
}

export default async function WordSolverPage({ params }: PageParams) {
  const { locale } = await params;
  const validLocale = (['en','he','sv','ja','es','ru'].includes(locale) ? locale : 'en') as ValidLocale;
  const content = getContent(validLocale);
  const examples = SOLVER_EXAMPLES[validLocale];
  const pageUrl = `${BASE_URL}/${locale}/tools/word-solver`;

  // All JSON-LD data is from our own static content.ts — no user input, safe from XSS
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: content.title,
      description: content.metaDescription,
      url: pageUrl,
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@type': 'Organization', name: 'LexiClash', url: BASE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: content.howToTitle,
      description: content.description,
      step: content.howToSteps.map((text, i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        text,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'LexiClash', item: `${BASE_URL}/${locale}` },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${BASE_URL}/${locale}/tools` },
        { '@type': 'ListItem', position: 3, name: content.title, item: pageUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: content.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    },
  ];

  return (
    <>
      {jsonLd.map((schema) => (
        <script
          key={schema['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <WordSolverPageClient>
        <SolverExamplesSection examples={examples} />
        {locale === 'es' && (
          <Section title="Buscar palabras con letras en desorden en español y en inglés">
            <Prose paper>
              <p>
                Las mismas letras dan palabras distintas según el diccionario. Prueba con «{SAME_LETTERS.letters}»: en
                español salen {SAME_LETTERS.es.total} palabras, como {SAME_LETTERS.es.picks.join(' y ')}. En inglés
                salen {SAME_LETTERS.en.total}, entre ellas {SAME_LETTERS.en.picks.join(' y ')}.
              </p>
              <p>
                El idioma se elige encima de las letras, en «{content.languageLabel}». Esta página empieza en Español.
                Si juegas en inglés, pulsa English antes de buscar. También hay hebreo, sueco, japonés y ruso.
              </p>
              <p>
                El orden en que escribas las letras da igual. Si tienes una ficha en blanco, pon un ? en su lugar.
              </p>
            </Prose>
          </Section>
        )}
        <div className="flex flex-col gap-2">
          {locale === 'en' && (
            <Prose>
              <p>
                Need letters in fixed positions, a pattern like c_a_e, or blank tiles? Use the{' '}
                <Link href="/en/word-finder">Word Finder</Link>.
                Teaching the words you just found? Run{' '}
                <Link href="/en/education/esl-word-games">vocabulary games for the classroom</Link>
                {' '}or{' '}
                <Link href="/en/education/vocabulary-games-classroom">vocabulary games online free</Link>.
              </p>
            </Prose>
          )}
          {locale === 'es' && (
            <Prose>
              <p>
                ¿Ya tienes las palabras y quieres usarlas en una partida? Aquí puedes jugar a algo como el{' '}
                <Link href="/es/juego-de-palabras-multijugador">Scrabble online en español</Link>, gratis y sin
                registrarte.
              </p>
            </Prose>
          )}
          {locale === 'he' && (
            <Prose>
              <p>
                מצאתם את המילים ובא לכם לשחק? ריכזנו כמה אפשרויות במקום{' '}
                <Link href="/he/hebrew-multiplayer-word-game">שבץ נא ליחיד</Link>, בחינם ובלי להירשם.
              </p>
            </Prose>
          )}
          <GuidesCalloutLink locale={locale} />
        </div>
      </WordSolverPageClient>
    </>
  );
}
