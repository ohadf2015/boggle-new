import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { englishComparisonRedirect } from '@/lib/comparison/enOnlyRedirect';
import { loadTranslation } from '@/translations/loadTranslation';
import { buildComparisonRows, FREERICE_ROW_DEFS } from '@/lib/comparison/comparisonTable';
import { TeacherProCompareCheckoutStrip } from '@/components/education/TeacherProCompareCheckoutStrip';
import { CompareTable, CtaBand, FaqList, LandingButton, LandingHero, LandingPage, LinkPills, Prose, Section, TileGrid } from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';
const PAGE_PATH = '/lexiclash-vs-freerice';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === 'en';
  const pageUrl = `${BASE_URL}/en${PAGE_PATH}`;

  return {
    title: 'LexiClash vs Freerice — A Freerice Alternative for Classrooms, Free for Students (2026) | LexiClash',
    description: 'LexiClash vs Freerice compared: live whole-class multiplayer word games with a teacher dashboard vs a vocabulary quiz that raises rice donations. Students play both free, no login. LexiClash adds real-time competition, custom word lists, and 6-language word formation.',
    keywords: 'lexiclash vs freerice, freerice alternative, free vocabulary game classroom, freerice for teachers, multiplayer vocabulary game, no login word game, free word game classroom, freerice vs lexiclash, vocabulary game like freerice',
    openGraph: {
      title: 'LexiClash vs Freerice — No-Login Word Games, Free for Students',
      description: 'Students play both free, no login. LexiClash adds live multiplayer, duels, custom lists, and word formation. Teachers: 7 days free, then $9 a month.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Freerice comparison' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs Freerice — Word Games, Free for Students',
      description: 'Live multiplayer vocabulary games. No login. 6 languages. Free for students.',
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

const faqs = [
  { q: 'Is LexiClash free and no-login like Freerice?', a: 'For students, yes: they always play free and join classroom games with a 6-character code, no signup. For the teacher, Freerice is free, while LexiClash class tools are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel. The other difference is what happens after you join: Freerice is a multiple-choice quiz you can play on your own or in a group, while LexiClash is a live word-formation game with a teacher dashboard.' },
  { q: 'What is the main difference between LexiClash and Freerice?', a: 'On Freerice you answer multiple-choice questions, and each correct answer raises the equivalent of 10 grains of rice, paid by sponsors to the World Food Programme. LexiClash is a real-time classroom game: students form and spell words on Boggle-style grids and wheels, competing live against the whole class or 1v1. Freerice is great for quiet practice that helps a good cause; LexiClash is built for a live class game with results the teacher can read.' },
  { q: 'Can teachers track progress on LexiClash?', a: 'Yes. LexiClash has a teacher dashboard, part of Teacher Pro, showing per-student accuracy, missed words, and class-wide patterns. Freerice lets you create a group and host a competition; its site says it cannot individually verify players.' },
  { q: 'Can I use my own vocabulary words?', a: 'Yes — LexiClash teachers upload custom word lists from any unit. On Freerice you choose a category, such as English Vocabulary, and answer its questions.' },
  { q: 'Does LexiClash support multiple languages?', a: 'Yes — native dictionaries for English, Hebrew (RTL), Spanish, Swedish, Japanese, and Russian with difficulty the teacher sets. Freerice also offers several language and subject categories, but as multiple-choice quizzes.' },
  { q: 'Should I use both Freerice and LexiClash?', a: 'They serve different moments. Freerice is a calm, do-good activity — good for early finishers or independent practice. LexiClash is the loud, competitive, whole-class review game. Using both gives you a quiet option and a loud one, and students can play either without logging in.' },
];

export default async function Page({ params }: PageProps) {
  const { locale } = await params;

  const redirect = englishComparisonRedirect(locale, 'lexiclash-vs-freerice');
  if (redirect) permanentRedirect(redirect);

  const trans = await loadTranslation(locale as any) as Record<string, any>;
  const vs = (trans.vs || trans.comparison || {}) as Record<string, string>;
  const featureLabel = vs.feature || 'Feature';

  const rows = buildComparisonRows(vs, FREERICE_ROW_DEFS);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/en${PAGE_PATH}#faq`,
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/${locale}` },
      { '@type': 'ListItem', position: 2, name: 'Comparisons', item: `${BASE_URL}/${locale}/best-online-word-games` },
      { '@type': 'ListItem', position: 3, name: 'LexiClash vs Freerice', item: `${BASE_URL}/${locale}${PAGE_PATH}` },
    ],
  };

  return (
    <LandingPage locale={locale} play={{ href: `/${locale}/education/classroom-game`, label: 'Try LexiClash Free' }}>
      <script id="ld-vs-freerice-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script id="ld-vs-freerice-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <LandingHero
        eyebrow="LexiClash vs Freerice"
        title="Freerice is the quiet quiz. LexiClash is the whole class, live."
        lead={
          <>
            Freerice is a lovely idea: answer questions, and sponsors pay the World Food Programme for each correct answer.
            It&apos;s free, and you can play without logging in.
          </>
        }
        actions={
          <>
            <LandingButton href={`/${locale}/education/classroom-game`}>Try LexiClash Free</LandingButton>
            <LandingButton href={`/${locale}/education/vocabulary-games-classroom`} variant="secondary">
              Classroom Games
            </LandingButton>
          </>
        }
        art={LANDING_ART.friends('Two LexiClash mascots high-fiving over a pile of letter tiles')}
        artTone="lime"
        more={
          <p>
            It is a <strong>multiple-choice</strong> quiz. LexiClash is also free
            and login-free for students, and adds live whole-class multiplayer and 1v1 duels, word-formation gameplay
            (spell and build real words, not pick a definition), custom word lists, a teacher dashboard, and six languages.
            Different jobs: keep Freerice for quiet do-good practice, and run LexiClash for the live review game.
          </p>
        }
      >
        <LinkPills items={[{ href: `/${locale}/education/duels`, label: 'Vocabulary Duels' }]} />
      </LandingHero>

      <div className="min-w-0">
        <TeacherProCompareCheckoutStrip locale={locale} />
      </div>

      <Section title={vs.sideBySide || 'Side-by-side, no spin'}>
        <CompareTable
          columns={[featureLabel, 'LexiClash', 'Freerice']}
          rows={rows.map((row) => [...row])}
          caption="Freerice supports the UN World Food Programme. Details from freerice.com, checked January 1, 2027."
        />
      </Section>

      <Section title="When LexiClash beats Freerice">
        <TileGrid
          columns={2}
          variant="paper"
          items={[
            { title: 'Everyone in one live game', desc: 'Freerice players answer their own questions. LexiClash is the whole class playing the same word list at once, plus 1v1 duels.' },
            { title: 'Teacher visibility', desc: 'With Teacher Pro, LexiClash shows per-student accuracy, missed words, and which words tripped the whole class.' },
            { title: 'Your own word lists', desc: 'Freerice has you pick a category. LexiClash plays this week’s unit vocabulary, pasted or uploaded.' },
            { title: 'Word formation, not multiple choice', desc: 'Freerice asks you to pick an answer. LexiClash makes students spell and build real words.' },
            { title: '6 native-dictionary languages', desc: 'EN/HE/ES/SV/JA/RU word validation with difficulty the teacher sets for ESL and bilingual classes.' },
            { title: 'Still free for students, still no login', desc: 'Students start as easily as on Freerice, and you add classroom structure on top: 7 days free with a card, then $9 a month.' },
          ].map((item) => ({ title: item.title, body: item.desc }))}
        />
      </Section>

      <Section title="When Freerice still wins">
        <Prose paper>
          <p>
            Freerice has something LexiClash doesn&apos;t: correct answers turn into sponsor money for the World Food
            Programme. For a calm, independent, feel-good activity — early finishers, a quiet vocabulary warm-up, or a service
            tie-in — Freerice is hard to beat. LexiClash is the opposite energy: loud, fast, whole-class review. Use Freerice
            for quiet practice with purpose, and LexiClash when you want the room competing.
          </p>
        </Prose>
      </Section>

      <Section title="Frequently asked questions">
        <FaqList items={faqs} />
      </Section>

      <Section title="More comparisons">
        <TileGrid
          variant="paper"
          items={[
            { href: `/${locale}/lexiclash-vs-blooket`, title: 'LexiClash vs Blooket', body: 'Word games vs quiz sets in arcade modes.' },
            { href: `/${locale}/lexiclash-vs-quizlet`, title: 'LexiClash vs Quizlet', body: 'Word games vs flashcards.' },
            { href: `/${locale}/education`, title: 'Education Hub', body: 'All classroom word games' },
          ]}
        />
      </Section>

      <CtaBand
        tone="yellow"
        title="Try it before next class"
        body="Keep Freerice for quiet practice. When you want the whole room competing on your vocabulary list, project a LexiClash join code and go. Students need no login. Try a sample game without a card, then use it with your class: 7 days free with a card, then $9 a month until you cancel."
        actions={<LandingButton href={`/${locale}/education/classroom-game`}>Try a Classroom Game</LandingButton>}
        art={LANDING_ART.trophy('')}
      />
    </LandingPage>
  );
}
