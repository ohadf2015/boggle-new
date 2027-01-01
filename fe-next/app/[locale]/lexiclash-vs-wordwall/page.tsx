import type { Metadata } from 'next';
import { TeacherProCompareCheckoutStrip } from '@/components/education/TeacherProCompareCheckoutStrip';
import { CompareTable, CtaBand, FaqList, LandingButton, LandingHero, LandingPage, LinkPills, Prose, Section, TileGrid } from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';
import { CLASSROOM_MODE_COUNT } from '@/lib/education/proFeatures';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';
const PAGE_PATH = '/lexiclash-vs-wordwall';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === 'en';
  const pageUrl = `${BASE_URL}/en${PAGE_PATH}`;

  return {
    title: 'LexiClash vs Wordwall — A Wordwall Alternative for Word Games (2026) | LexiClash',
    description: 'LexiClash vs Wordwall compared: dedicated word-formation gameplay vs templated activities. No student signup, 6 native dictionaries. Students play free; teachers get 7 days free, then $9/mo.',
    keywords: 'lexiclash vs wordwall, wordwall alternative, free wordwall alternative, wordwall vs lexiclash, alternatives to wordwall, free wordwall replacement, wordwall for free, classroom word game wordwall, vocabulary tool wordwall, wordwall classroom multiplayer',
    openGraph: {
      title: 'LexiClash vs Wordwall — A Wordwall Alternative, Free for Students',
      description: 'A live word game next to activity templates. 6 languages. Teachers get 7 days free, then $9/mo.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Wordwall comparison' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs Wordwall — Wordwall Alternative, Free for Students',
      description: 'Word games for the classroom. 7 days free, then $9/mo. 6 languages.',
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
  { q: 'Is LexiClash a free alternative to Wordwall?', a: 'Partly. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel. Wordwall’s free Basic plan lets you create up to 3 activities; its paid Standard and Pro plans have no activity limit (wordwall.net/price-plans, checked January 1, 2027).' },
  { q: 'How is LexiClash different from Wordwall?', a: 'Wordwall is an activity maker: teachers enter their content and turn it into match-ups, quizzes, anagrams, wordsearches, crosswords and more, on screen or as a printed worksheet. LexiClash is a word game: students play Boggle-style grids, anagrams, and word wheels live against each other. Wordwall gives you more kinds of activity; LexiClash is one live game played several ways.' },
  { q: 'Do students need accounts on LexiClash?', a: 'No. Students join a classroom session with a 6-character code. Wordwall activities can also be opened on students’ own devices, and when a teacher sets an assignment, each student’s results are recorded.' },
  { q: 'Can teachers upload their own word lists?', a: 'Yes on both. LexiClash takes a pasted list or a text, CSV or TSV file. On Wordwall you pick a template and enter your content, and you can then switch the same content to another template.' },
  { q: 'Which is better for ESL or language classes?', a: 'LexiClash has built-in dictionaries for English, Hebrew (RTL), Spanish, Swedish, Japanese and Russian — vocabulary games run natively in each language. Wordwall activities use whatever words you enter, in the language you teach.' },
  { q: 'Does LexiClash have whole-class multiplayer?', a: 'Yes, in real time, for up to 50 students per class game. They join with a code and see the same leaderboard. Wordwall activities can be played on the board by the class or on each student’s own device.' },
  { q: 'How long is a typical session?', a: 'As long as you want it to be. Rounds are short, so one or two work as a warm-up, and you can keep adding rounds for a longer review.' },
];

const compareRows: ReadonlyArray<readonly [string, string, string]> = [
  ['Before you pay', '7 days free, card needed', 'Free Basic plan with up to 3 activities'],
  ['Pricing', 'Teacher Pro $9/mo; students free', 'Standard and Pro plans, priced by country'],
  ['No student signup', '✓ 6-character join code', 'Students play on their own devices'],
  ['Game type', 'Dedicated word-formation games', 'Templates (match, quiz, wordsearch, crossword)'],
  ['Word games', 'Letter grids, word wheels, anagrams', 'Anagram, Wordsearch, Hangman, Crossword and more'],
  ['Live whole-class multiplayer', '✓ Up to 50, join by code', 'On the board or on student devices'],
  ['Printing', 'Reports on Teacher Pro', 'Printable worksheets on paid plans'],
  ['6 native-dictionary languages', '✓ EN/HE/SV/JA/ES/RU', 'Uses the words you enter'],
  ['Custom curriculum word lists', '✓', '✓'],
  ['Class analytics', 'Teacher Pro ($9/mo)', 'Student results recorded for assignments'],
  ['Variety', `${CLASSROOM_MODE_COUNT} class game modes`, '30+ activity types'],
  ['To start', 'Pick or paste a list, share the code', 'Pick a template, enter content'],
];

const wordwallAlternatives = [
  { name: 'Kahoot', href: '/lexiclash-vs-kahoot', desc: 'Live multiple-choice quiz on the board, students answer from their devices. Best for a fast check of what the class remembers.' },
  { name: 'Quizlet', href: '/lexiclash-vs-quizlet', desc: 'Flashcard sets with study and test modes. Best for memorizing definitions one term at a time.' },
  { name: 'Blooket', href: '/lexiclash-vs-blooket', desc: 'Quiz questions, from its library or your own, played inside arcade-style game modes. Best for quick quiz review.' },
  { name: 'Gimkit', href: '/lexiclash-vs-gimkit', desc: 'Quiz questions where right answers earn in-game cash for upgrades. Best for longer review sessions.' },
  { name: 'Wayground (formerly Quizizz)', href: '/lexiclash-vs-wayground', desc: 'Quizzes and lessons played live or at each student\'s own pace. Best for homework-style practice.' },
  { name: 'LexiClash', href: '/education/classroom-game', desc: 'Students find words on a letter grid, live against the class or in 1v1 duels. Best for spelling and vocabulary building.' },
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
      { '@type': 'ListItem', position: 3, name: 'LexiClash vs Wordwall', item: `${BASE_URL}/${locale}${PAGE_PATH}` },
    ],
  };

  return (
    <LandingPage locale={locale} lang="en" play={{ href: `/${locale}/education/classroom-game`, label: 'Try LexiClash Free' }}>
      <script id="ld-vs-wordwall-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script id="ld-vs-wordwall-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <LandingHero
        eyebrow="LexiClash vs Wordwall"
        title="Wordwall's template library is huge. LexiClash is one live word game."
        lead="Wordwall makes more than 30 kinds of classroom activity, from match-ups and quizzes to crosswords and wordsearches."
        actions={
          <>
            <LandingButton href={`/${locale}/education/classroom-game`}>Try LexiClash Free</LandingButton>
            <LandingButton href={`/${locale}/education/vocabulary-games-classroom`} variant="secondary">
              Classroom Games
            </LandingButton>
          </>
        }
        art={LANDING_ART.solver('A LexiClash mascot hunting for words with a magnifying glass')}
        artTone="cyan"
        more={
          <p>
            That includes word activities such as Anagram, Hangman and Spell the word. LexiClash does one thing: live
            word-formation games, where students find words on a grid, build anagrams and work a word wheel against each
            other. There is no student signup, no limit on word lists, and it has native dictionaries in six
            languages.
          </p>
        }
      >
        <LinkPills items={[{ href: `/${locale}/education/games-for-teachers`, label: 'For Teachers' }]} />
      </LandingHero>

      <div className="min-w-0">
        <TeacherProCompareCheckoutStrip locale={locale} />
      </div>

      <Section title="Side-by-side, no spin">
        <CompareTable
          columns={['Feature', 'LexiClash', 'Wordwall']}
          rows={compareRows.map((row) => [...row])}
          caption="Wordwall plan details from wordwall.net, checked January 1, 2027. Prices are shown in your local currency on its pricing page."
        />
      </Section>

      <Section title="Is Wordwall free? What the free account covers">
        <Prose paper>
          <p>
            Wordwall has a free plan called Basic. It lets you create up to 3 activities. The paid plans are Standard
            and Pro: both remove the activity limit and add printable worksheets, and Pro has the most templates. Prices
            depend on your country, so check Wordwall&apos;s own pricing page for today&apos;s numbers.
          </p>
          <p>
            LexiClash has no free teacher account. Teachers get 7 days free with a card, then Teacher Pro is $9 a month, with no
            cap on word lists, plus class analytics and printable reports. Students always play free.
          </p>
          <p>
            If you mostly use Wordwall&apos;s word activities and want students playing live against each other,
            LexiClash covers that for $9 a month. If you need quizzes, match-ups, crosswords or printed worksheets,
            a paid Wordwall plan is the better fit.
          </p>
        </Prose>
      </Section>

      <Section title="When LexiClash beats Wordwall">
        <TileGrid
          variant="paper"
          items={[
            { title: 'Open-ended word building', desc: 'LexiClash gives students a letter grid or a word wheel, and they find every word they can. The dictionary checks each one, so there is no answer key to write.' },
            { title: 'Real-time multiplayer', desc: 'LexiClash class games are live by default. Up to 50 students join with a code and race on the same board.' },
            { title: '6 native-dictionary languages', desc: 'For ESL, Hebrew immersion, Spanish bilingual — LexiClash has full dictionaries in EN/HE/SV/JA/ES/RU.' },
            { title: '1v1 vocabulary duels', desc: 'Pair students for short head-to-head word battles.' },
            { title: 'No limit on word lists', desc: 'Wordwall\'s free plan stops at 3 activities. LexiClash has no free teacher plan, but there is no cap: make as many word lists as you want.' },
            { title: 'One list, many games', desc: 'Pick a list and share the code. The same words work across the class game modes, so you can change the game without changing the list.' },
          ].map((item) => ({ title: item.title, body: item.desc }))}
        />
      </Section>

      <Section title="When Wordwall still wins">
        <Prose paper>
          <p>
            Wordwall covers far more kinds of activity. If you need quizzes, match-ups, crosswords, sorting, or a
            printed worksheet, or want to start from its large library of ready-made activities, Wordwall is the right
            tool. LexiClash only does live word games. The two also work side by side: Wordwall for varied activity
            formats, LexiClash for vocabulary and word-game review.
          </p>
        </Prose>
      </Section>

      <Section
        title="Other Wordwall alternatives, by what you need"
        intro="The first five tools below are built around questions, flashcards or lessons. LexiClash is the odd one out, since students make the words themselves. Pick by what you want the lesson to do."
      >
        <TileGrid
          columns={2}
          items={wordwallAlternatives.map((alt) => ({ href: `/${locale}${alt.href}`, title: alt.name, body: alt.desc }))}
        />
      </Section>

      <Section title="Frequently asked questions">
        <FaqList items={faqs} />
      </Section>

      <Section title="More comparisons">
        <TileGrid
          variant="paper"
          items={[
            { href: `/${locale}/lexiclash-vs-quizlet`, title: 'LexiClash vs Quizlet', body: 'Word games vs flashcards.' },
            { href: `/${locale}/lexiclash-vs-kahoot`, title: 'LexiClash vs Kahoot', body: 'Word games vs quizzes.' },
            { href: `/${locale}/best-online-word-games`, title: 'Best Word Games 2026', body: 'Complete comparison guide' },
          ]}
        />
      </Section>

      <CtaBand
        tone="pink"
        title="Try it before next class"
        body="5-minute slot, vocabulary list ready, code on the projector. If you want the class building words together, LexiClash is made for that. No student signup, and students always play free. Teachers get 7 days free with their class, then Teacher Pro is $9 a month. A card is needed to start, and you can cancel anytime."
        actions={<LandingButton href={`/${locale}/education/classroom-game`}>Try a Classroom Game</LandingButton>}
        art={LANDING_ART.trophy('')}
      />
    </LandingPage>
  );
}
