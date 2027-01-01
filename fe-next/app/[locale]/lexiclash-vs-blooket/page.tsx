import type { Metadata } from 'next';
import { CompetitorHonestyStrip } from '@/components/education/CompetitorHonestyStrip';
import { TeacherProCompareCheckoutStrip } from '@/components/education/TeacherProCompareCheckoutStrip';
import { CompareTable, CtaBand, FaqList, LandingButton, LandingHero, LandingPage, LinkPills, Prose, Section, TileGrid } from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';
const PAGE_PATH = '/lexiclash-vs-blooket';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === 'en';
  const pageUrl = `${BASE_URL}/en${PAGE_PATH}`;

  return {
    title: 'LexiClash vs Blooket — A Word-Game Blooket Alternative for Classrooms (2026) | LexiClash',
    description: 'LexiClash vs Blooket compared: word-formation games vs quiz games played from question sets. No student signup, no question-writing, vocabulary-focused, 6 languages. Students play free; teachers get 7 days free, then $9/mo.',
    keywords: 'lexiclash vs blooket, blooket alternative, free blooket alternative, blooket alternative free, blooket vs lexiclash, alternatives to blooket, blooket for vocabulary, classroom word game, word game like blooket, vocabulary review game',
    openGraph: {
      title: 'LexiClash vs Blooket — A Blooket Alternative, Free for Students',
      description: 'Word-building games next to quiz games. No student signup. 6 languages. Teachers get 7 days free, then $9/mo.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Blooket comparison' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs Blooket — Blooket Alternative, Free for Students',
      description: 'Word games for the classroom. No signup. No question-writing. 7 days free, then $9/mo.',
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
  { q: 'Is LexiClash a free alternative to Blooket?', a: 'Partly. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel. Blooket has a free Starter plan with up to 60 players per game. Blooket Plus, at $4.99 a month billed yearly, raises that to 300 and adds exclusive modes and enhanced reports (checked January 1, 2027).' },
  { q: 'Do students need accounts to play LexiClash?', a: 'No. Students join with a 6-character code shown by the teacher, with no email and no signup. Blooket works the same way for students: they can join by Game ID, QR code or link without an account, and only the teacher needs one.' },
  { q: 'What is the difference between LexiClash and Blooket?', a: 'Blooket is a quiz platform: you pick a question set from its library or make your own, then students play it in arcade-style game modes. LexiClash is a ready-to-play word game: students find words on Boggle-style grids, anagrams, and word wheels. There are no questions to write, and it is built for vocabulary and spelling.' },
  { q: 'Can I use Blooket for vocabulary practice?', a: 'Yes. Use a vocabulary set from the Blooket library or write your own, and students answer questions about the words. LexiClash practices something else: students spell and build the words themselves from letters.' },
  { q: 'Does LexiClash work for ESL and multilingual classrooms?', a: 'Yes. LexiClash has native dictionaries for English, Hebrew (RTL), Spanish, Swedish, Japanese, and Russian, with difficulty the teacher sets. On Blooket the language comes from the question set you choose or write.' },
  { q: 'How fast can I start a game compared to Blooket?', a: 'Both are quick if the material is ready. On LexiClash you pick a built-in list or paste your own, project the join code, and students play. On Blooket you pick a set from the library and host it; writing your own set takes longer.' },
  { q: 'How do Blooket and LexiClash differ after a knowledge-gap report?', a: 'With Blooket Plus you can sort a report by Incorrect %, and its help center suggests making a new set from the questions most often answered incorrectly, using the Question Bank or a copy of the original set. LexiClash links the words a class missed straight to a live reteach game, so there is no new set to make.' },
];

const compareRows: ReadonlyArray<readonly [string, string, string]> = [
  ['Price for class use', '7 days free, then $9/mo', 'Starter free; Plus $4.99/mo billed yearly'],
  ['No student signup', '✓ 6-character join code', '✓ Game ID, QR code or link'],
  ['Game type', 'Word-formation (Boggle/Wheel/Anagram)', 'Quiz questions + arcade game modes'],
  ['Content setup', 'Built-in or upload word list', 'Library sets or write your own'],
  ['Vocabulary / spelling focus', '✓ Purpose-built', 'Any subject, depends on the set'],
  ['Live whole-class multiplayer', '✓ Up to 50', 'Starter ≤60 · Plus ≤300'],
  ['Other ways to play', '1v1 duels, homework', 'Homework up to 14 days (Plus: 365)'],
  ['6 languages with native dictionaries', '✓ EN/HE/SV/JA/ES/RU', 'Depends on the question set'],
  ['Class analytics dashboard', '✓ Teacher Pro', 'Reports; enhanced reports on Plus'],
  ['After-report reteach from misses', '✓ Missed words open a live game', 'Plus: new set from the most-missed questions (sort by Incorrect %)'],
  ['Best for', 'Word + vocabulary review games', 'Any-subject quiz review shows'],
  ['To start a game', 'Pick or paste a word list', 'Pick or make a question set'],
];

export default async function Page({ params }: PageProps) {
  const { locale } = await params;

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
      { '@type': 'ListItem', position: 3, name: 'LexiClash vs Blooket', item: `${BASE_URL}/${locale}${PAGE_PATH}` },
    ],
  };

  return (
    <LandingPage locale={locale} lang="en" play={{ href: `/${locale}/education/classroom-game`, label: 'Try LexiClash Free' }}>
      <script id="ld-vs-blooket-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script id="ld-vs-blooket-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <LandingHero
        eyebrow="LexiClash vs Blooket"
        title="Blooket turns quiz sets into arcade games. LexiClash turns letters into words."
        lead="Blooket turns quiz review into an arcade, with a library of question sets and a long list of game modes."
        actions={
          <>
            <LandingButton href={`/${locale}/education/classroom-game`}>Try LexiClash Free</LandingButton>
            <LandingButton href={`/${locale}/education/vocabulary-games-classroom`} variant="secondary">
              Classroom Games
            </LandingButton>
          </>
        }
        art={LANDING_ART.duel('Two LexiClash mascots facing off in a word duel')}
        artTone="pink"
        more={
          <p>
            Every Blooket game runs on a question set, from its library or your own. For{' '}
            <strong>vocabulary and word review</strong>, LexiClash works from a word list instead. Students spell and
            build the words in ready-made games (Boggle grids, anagrams, word wheels), with no questions to write, no
            student signup, and six languages.
          </p>
        }
      >
        <LinkPills items={[{ href: `/${locale}/education/duels`, label: 'Vocabulary Duels' }]} />
      </LandingHero>

      <div className="min-w-0">
        <TeacherProCompareCheckoutStrip locale={locale} />
      </div>

      <Section title="Side-by-side, no spin">
        <CompareTable
          columns={['Feature', 'LexiClash', 'Blooket']}
          rows={compareRows.map((row) => [...row])}
          caption="Blooket plan features and prices from its upgrade page and help center, checked January 1, 2027. Check blooket.com for current prices."
        />
      </Section>

      <div className="min-w-0">
        <CompetitorHonestyStrip strip="blooketFreeTier" locale={locale} />
        <CompetitorHonestyStrip strip="blooketGapsSet" locale={locale} />
      </div>

      <Section title="When LexiClash beats Blooket">
        <TileGrid
          variant="paper"
          items={[
            { title: 'No question sets to write', desc: 'LexiClash runs on a word list. Use a built-in one, or paste this week’s words, and the game is ready.' },
            { title: 'Actually practices words', desc: 'Blooket players answer questions about the words. LexiClash players spell and form them, against the clock.' },
            { title: 'Purpose-built for vocabulary', desc: 'Blooket covers any subject. LexiClash is a word game with real dictionaries, so every round reinforces spelling, recall, and letter patterns.' },
            { title: '6 native-dictionary languages', desc: 'For ESL/EFL, Hebrew immersion, or Spanish bilingual programs, LexiClash validates real words in EN/HE/ES/SV/JA/RU.' },
            { title: 'One plan, everything in it', desc: 'Blooket has a free plan, and Plus adds higher player caps, exclusive modes and enhanced reports. LexiClash has one teacher plan: 7 days free with a card, then $9 a month, with every mode, reports, and up to 50 students per class game.' },
            { title: 'Little to set up', desc: 'Pick a list, project the join code, and students are in. There is no set to choose or check first.' },
            { title: 'Missed words become the next game', desc: 'After a lesson, LexiClash links the words the class missed to a live reteach game. On Blooket Plus you can make a new set from the questions most often answered incorrectly.' },
          ].map((item) => ({ title: item.title, body: item.desc }))}
        />
      </Section>

      <Section title="When Blooket still wins">
        <Prose paper>
          <p>
            LexiClash isn&apos;t a Blooket replacement for every subject. If you teach science, history, or math and want
            game-show review across any content you write, Blooket&apos;s mode variety and community set library are excellent.
            LexiClash sticks to one thing: vocabulary, spelling, and word-pattern practice for ELA and language classes. You can
            run Blooket for general review and LexiClash for word work.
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
            { href: `/${locale}/lexiclash-vs-kahoot`, title: 'LexiClash vs Kahoot', body: 'Word games vs quiz-only, with the real prices.' },
            { href: `/${locale}/lexiclash-vs-vocabularyspellingcity`, title: 'LexiClash vs SpellingCity', body: 'Multiplayer vs individual drills' },
            { href: `/${locale}/education`, title: 'Education Hub', body: 'All classroom word games' },
          ]}
        />
      </Section>

      <CtaBand
        tone="cyan"
        title="Try it before next class"
        body="Pick a word list. Project the join code. Watch 30 students dive in. No set to build, and the sample game needs no signup and no credit card. If LexiClash isn't a fit, you've lost five minutes. If it is, your class gets 7 days free with a card, then it is $9 a month until you cancel."
        actions={<LandingButton href={`/${locale}/education/classroom-game`}>Try a Classroom Game</LandingButton>}
        art={LANDING_ART.trophy('')}
      />
    </LandingPage>
  );
}
