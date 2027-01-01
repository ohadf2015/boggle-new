import type { Metadata } from 'next';
import { TeacherProCompareCheckoutStrip } from '@/components/education/TeacherProCompareCheckoutStrip';
import { CompareTable, CtaBand, FaqList, LandingButton, LandingHero, LandingPage, LinkPills, Prose, Section, TileGrid } from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';
const PAGE_PATH = '/lexiclash-vs-flocabulary';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === 'en';
  const pageUrl = `${BASE_URL}/en${PAGE_PATH}`;

  return {
    title: 'LexiClash vs Flocabulary — A Vocabulary-Game Flocabulary Alternative (2026) | LexiClash',
    description: 'LexiClash vs Flocabulary compared: active word-formation gameplay vs hip-hop vocabulary videos. No student signup, live multiplayer, 6 languages. Students play free; teachers get 7 days free, then $9/mo.',
    keywords: 'lexiclash vs flocabulary, flocabulary alternative, free flocabulary alternative, flocabulary alternative free, flocabulary vs lexiclash, alternatives to flocabulary, vocabulary game alternative, classroom vocabulary game, free vocabulary practice',
    openGraph: {
      title: 'LexiClash vs Flocabulary — A Flocabulary Alternative, Free for Students',
      description: 'Active word games next to vocabulary videos. 6 languages. Teachers get 7 days free, then $9/mo.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Flocabulary comparison' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs Flocabulary — Flocabulary Alternative, Free for Students',
      description: 'Play vocabulary, don’t just watch it. No signup. 6 languages. 7 days free, then $9/mo.',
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
  { q: 'Is LexiClash a free alternative to Flocabulary?', a: 'Partly. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel. Flocabulary is also a paid product with a free trial: its Lite teacher plan is listed at $11.50 a month billed annually, and school plans are priced on request (flocabulary.com/plans, checked January 1, 2027).' },
  { q: 'How is LexiClash different from Flocabulary?', a: 'Flocabulary teaches vocabulary through hip-hop videos plus five activities per lesson: Vocab Cards, Vocab Game, Read and Respond, Quiz and Lyric Lab. LexiClash is a word game: students find and form words on Boggle-style grids, anagrams, and wheels in live rounds. One starts from a video lesson, the other from a timed game.' },
  { q: 'Do students need accounts on LexiClash?', a: 'No. Students join a classroom session with a 6-character code shown by the teacher — no email or signup. On Flocabulary Lite, students can use a Class Login for videos and some activities, but their results are not saved. Student accounts come with its school plans.' },
  { q: 'Is LexiClash good for ESL / English language learners?', a: 'Yes. LexiClash has native dictionaries for English, Hebrew (RTL), Spanish, Swedish, Japanese, and Russian with difficulty the teacher sets. Flocabulary teaches mainly in English and also has Flocabulary Español, a Spanish collection for K-8.' },
  { q: 'Can I use my own vocabulary words?', a: 'Yes — LexiClash teachers upload custom word lists from any unit and use them in duels, whole-class games, or practice. Flocabulary centers on its own library of video lessons.' },
  { q: 'Does LexiClash have multiplayer?', a: 'Yes — real-time, whole-class multiplayer for up to 50 students, plus 1v1 vocabulary duels. Flocabulary’s plans page lists lesson activities for each video, including a Vocab Game.' },
];

const compareRows: ReadonlyArray<readonly [string, string, string]> = [
  ['Price for class use', '7 days free, then $9/mo', 'Lite: $11.50/mo billed annually; school plans on request'],
  ['No student signup', '✓ 6-character join code', 'Class Login on Lite (results not saved)'],
  ['Core format', 'Active word-formation games', 'Hip-hop videos + activities'],
  ['Student action', 'Produce & form words', 'Watch, then do activities or write lyrics'],
  ['Live whole-class multiplayer', '✓ Up to 50', 'Five activities per lesson'],
  ['1v1 vocabulary duels', '✓', 'Vocab Game in each lesson'],
  ['Vocabulary / spelling focus', '✓ Word game core', '✓ Vocabulary-first content'],
  ['6 languages with native dictionaries', '✓ EN/HE/SV/JA/ES/RU', 'English, plus Flocabulary Español (K-8)'],
  ['Custom curriculum word lists', '✓', 'Library of 750+ lessons on Lite'],
  ['Class analytics dashboard', '✓ Teacher Pro', '✓ School and district plans'],
  ['Best for', 'Active recall + review games', 'Vocabulary introduction via video'],
  ['To start', 'Pick or paste a word list, share the code', 'Pick a lesson, play or assign it'],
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
      { '@type': 'ListItem', position: 3, name: 'LexiClash vs Flocabulary', item: `${BASE_URL}/${locale}${PAGE_PATH}` },
    ],
  };

  return (
    <LandingPage locale={locale} lang="en" play={{ href: `/${locale}/education/classroom-game`, label: 'Try LexiClash Free' }}>
      <script id="ld-vs-flocabulary-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script id="ld-vs-flocabulary-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <LandingHero
        eyebrow="LexiClash vs Flocabulary"
        title="Flocabulary plays the song. LexiClash makes students play the words."
        lead="Flocabulary teaches vocabulary through 700+ hip-hop videos, each with its own activities."
        actions={
          <>
            <LandingButton href={`/${locale}/education/classroom-game`}>Try LexiClash Free</LandingButton>
            <LandingButton href={`/${locale}/education/vocabulary-games-classroom`} variant="secondary">
              Classroom Games
            </LandingButton>
          </>
        }
        art={LANDING_ART.reading('A LexiClash mascot reading a book of words')}
        artTone="yellow"
        more={
          <p>
            A lesson starts with the song, then moves to the activities. For{' '}
            <strong>active recall and review</strong>, LexiClash starts with the game. Students form and spell real
            words on Boggle-style grids, anagrams, and wheels in live rounds, with no student signup, in six
            languages. You can introduce words with Flocabulary and <em>review</em> them with LexiClash.
          </p>
        }
      >
        <LinkPills items={[{ href: `/${locale}/education/esl-word-games`, label: 'ESL Word Games' }]} />
      </LandingHero>

      <div className="min-w-0">
        <TeacherProCompareCheckoutStrip locale={locale} />
      </div>

      <Section title="Side-by-side, no spin">
        <CompareTable
          columns={['Feature', 'LexiClash', 'Flocabulary']}
          rows={compareRows.map((row) => [...row])}
          caption="Flocabulary plan details from flocabulary.com/plans, checked January 1, 2027. See that page for current prices."
        />
      </Section>

      <Section title="When LexiClash beats Flocabulary">
        <TileGrid
          items={[
            { title: 'Pay by the month', desc: 'Flocabulary Lite is billed once a year. LexiClash is 7 days free with a card, then $9 a month, and you can cancel anytime. Students always play free.' },
            { title: 'Active recall', desc: 'Students have to form and spell the words themselves, against the clock, in every round.' },
            { title: 'No student accounts', desc: 'A 6-character join code means any class plays instantly, including students without emails or rostered logins.' },
            { title: 'Live multiplayer + duels', desc: 'Whole-class real-time games and 1v1 vocabulary duels put students up against each other on the same list.' },
            { title: '6 native-dictionary languages', desc: 'For ESL/EFL, Hebrew immersion, or Spanish bilingual programs, LexiClash validates real words in EN/HE/ES/SV/JA/RU.' },
            { title: 'Little to set up', desc: 'Pick a list, project the code, and students join. They need no roster or login.' },
          ].map((item) => ({ title: item.title, body: item.desc }))}
        />
      </Section>

      <Section title="When Flocabulary still wins">
        <Prose paper>
          <p>
            LexiClash doesn&apos;t teach new vocabulary the way Flocabulary does. If you want to <em>introduce</em> a unit&apos;s words
            with memorable, standards-aligned songs and structured lessons, Flocabulary&apos;s produced content is the
            better tool. LexiClash covers the next step: turning those words into fast, competitive review that students
            actually play. The two pair naturally — introduce with Flocabulary, review with LexiClash.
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
            { href: `/${locale}/lexiclash-vs-quizlet`, title: 'LexiClash vs Quizlet', body: 'Word games vs flashcards.' },
            { href: `/${locale}/lexiclash-vs-vocabularyspellingcity`, title: 'LexiClash vs SpellingCity', body: 'Multiplayer vs individual drills' },
            { href: `/${locale}/education`, title: 'Education Hub', body: 'All classroom word games' },
          ]}
        />
      </Section>

      <CtaBand
        tone="purple"
        title="Try it before next class"
        body="Take this week's vocabulary list, drop it in, project the join code. Students play the words instead of watching them. The sample game needs no card, so it takes five minutes to find out if it fits. With your class it is 7 days free with a card, then $9 a month until you cancel."
        actions={<LandingButton href={`/${locale}/education/classroom-game`}>Try a Classroom Game</LandingButton>}
        art={LANDING_ART.trophy('')}
      />
    </LandingPage>
  );
}
