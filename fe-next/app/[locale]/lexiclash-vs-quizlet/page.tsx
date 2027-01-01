import type { Metadata } from 'next';
import { TeacherProCompareCheckoutStrip } from '@/components/education/TeacherProCompareCheckoutStrip';
import { CompareTable, CtaBand, FaqList, LandingButton, LandingHero, LandingPage, LinkPills, Prose, Section, TileGrid } from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';
const PAGE_PATH = '/lexiclash-vs-quizlet';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === 'en';
  const pageUrl = `${BASE_URL}/en${PAGE_PATH}`;

  return {
    title: 'LexiClash vs Quizlet — A Quizlet Alternative for Classrooms (2026) | LexiClash',
    description: 'LexiClash vs Quizlet compared: word-formation games vs flashcard-based learning. No student signup, multiplayer for the whole class, 6 languages. Students play free; teachers get 7 days free, then $9/mo.',
    keywords: 'lexiclash vs quizlet, quizlet alternative, free quizlet alternative, quizlet alternative free, quizlet vs lexiclash, alternatives to quizlet, free flashcard alternative, vocabulary game vs quizlet, classroom vocabulary tool, quizlet for teachers free',
    openGraph: {
      title: 'LexiClash vs Quizlet — A Quizlet Alternative, Free for Students',
      description: 'Word-formation games next to flashcards, for spelling and recall. No student signup. 6 languages. Teachers get 7 days free, then $9/mo.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Quizlet comparison' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs Quizlet — Quizlet Alternative, Free for Students',
      description: 'Word games for the classroom. No signup. 6 languages. 7 days free, then $9/mo.',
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
  { q: 'Is LexiClash a free alternative to Quizlet?', a: 'Partly. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel. Quizlet is free to start, with a paid Quizlet Plus subscription for more features; quizlet.com has the current prices.' },
  { q: 'Do students need to create accounts on LexiClash?', a: 'No. Students join a classroom session with a 6-character code displayed by the teacher. On Quizlet, the help center says joining a class needs an account or a login (help.quizlet.com, checked January 1, 2027).' },
  { q: 'Is LexiClash like Quizlet?', a: 'Different category. Quizlet is built around study sets: flashcards, Learn, practice tests and study guides. LexiClash is a word-formation game: students search for words on Boggle-style grids, anagrams, and word wheels. Pick Quizlet for learning definitions, and LexiClash for spelling and finding words against the clock.' },
  { q: 'Can teachers use their own word lists?', a: 'Yes on both platforms. LexiClash teachers upload custom vocabulary lists from any unit or curriculum and use them in 1v1 duels, whole-class games, or assigned practice. Lists can be typed in, pasted, or uploaded as a text, CSV or TSV file.' },
  { q: 'Which is better for ESL or English language learners?', a: 'LexiClash has built-in dictionaries for English, Hebrew (RTL), Spanish, Swedish, Japanese and Russian — useful for ESL, Hebrew immersion, and bilingual programs. Quizlet’s app is listed in English and 16 other languages, which covers a lot of language classes. The difference is the activity: LexiClash checks each word a student builds against a dictionary in the game’s language.' },
  { q: 'Does LexiClash have multiplayer like Quizlet Live?', a: 'Yes. A LexiClash class game is live for up to 50 students, who join with a 6-character code and no account. Quizlet has its own class game, Quizlet Live. In LexiClash the game itself is building words from letters.' },
  { q: 'How do I track student progress?', a: 'The LexiClash teacher dashboard, part of Teacher Pro, shows per-student accuracy, missed words, and which words tripped the most students. Quizlet has its own teacher tools; quizlet.com lists what each plan includes.' },
];

const compareRows: ReadonlyArray<readonly [string, string, string]> = [
  ['Price', '7 days free, then $9/mo', 'Free to start; Quizlet Plus is a paid subscription'],
  ['No student signup', '✓ 6-character join code', 'Account needed to join a class'],
  ['Game type', 'Word-formation (Boggle/Wheel/Anagram)', 'Flashcards, Learn, practice tests'],
  ['Live whole-class multiplayer', '✓ Up to 50', '✓ Quizlet Live'],
  ['Other ways to play', '1v1 duels, homework', 'Solo study modes'],
  ['6 languages with native dictionaries', '✓ EN/HE/SV/JA/ES/RU', 'App in 17 languages'],
  ['Custom curriculum word lists', '✓', '✓'],
  ['Class analytics dashboard', '✓ Teacher Pro', 'See quizlet.com for what each plan includes'],
  ['Ads in class games', 'None', 'See quizlet.com'],
  ['Mobile + browser', 'Any browser, plus an Android app', 'iOS/Android apps + web'],
  ['Best for', 'Spelling, recall, pattern recognition', 'Term-definition memorization'],
  ['To start a game', 'Pick a built-in list or paste your own', 'Pick or create a study set'],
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
      { '@type': 'ListItem', position: 3, name: 'LexiClash vs Quizlet', item: `${BASE_URL}/${locale}${PAGE_PATH}` },
    ],
  };

  return (
    <LandingPage locale={locale} lang="en" play={{ href: `/${locale}/education/classroom-game`, label: 'Try LexiClash Free' }}>
      <script id="ld-vs-quizlet-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script id="ld-vs-quizlet-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <LandingHero
        eyebrow="LexiClash vs Quizlet"
        title="Quizlet's great. LexiClash is for when the class should build words."
        lead="Quizlet is a strong study tool: flashcards, practice tests and study guides built from your own sets."
        actions={
          <>
            <LandingButton href={`/${locale}/education/classroom-game`}>Try LexiClash Free</LandingButton>
            <LandingButton href={`/${locale}/education/vocabulary-games-classroom`} variant="secondary">
              Classroom Games
            </LandingButton>
          </>
        }
        art={LANDING_ART.duel('Two LexiClash mascots facing off in a word duel')}
        artTone="cyan"
        more={
          <p>
            For live vocabulary review without setting up student accounts, LexiClash takes a different route. Students
            build words on a grid, join with a 6-character code, and play together in one live game. It works in six
            languages with native dictionaries. Same vocabulary goal, a different kind of practice.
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
          columns={['Feature', 'LexiClash', 'Quizlet']}
          rows={compareRows.map((row) => [...row])}
          caption="Quizlet details from its help center and App Store listing, checked January 1, 2027. See quizlet.com for current prices and plan features."
        />
      </Section>

      <Section title="When LexiClash beats Quizlet">
        <TileGrid
          variant="paper"
          items={[
            { title: 'No student accounts required', desc: 'Students don’t need an email or a password. They type a 6-character join code and a display name, and play.' },
            { title: 'Spelling + word-pattern practice', desc: 'Flashcards are made for memorizing definitions. Word-formation games have students spell, spot letter patterns and recall words against the clock. Both are useful.' },
            { title: 'Whole-class multiplayer', desc: 'A LexiClash class game supports up to 50 students: 7 days free with a card, then $9 a month.' },
            { title: '6 native-dictionary languages', desc: 'For ESL/EFL, Hebrew immersion, or Spanish bilingual programs, LexiClash has full dictionaries in EN/HE/ES/SV/JA/RU. Every word a student builds is checked against the dictionary for that language.' },
            { title: 'No ads in class games', desc: 'Students never see an ad in a LexiClash class game, during the trial or after it.' },
            { title: 'Little to set up', desc: 'Pick one of the built-in word lists, or paste this week’s words, then share the code. There are no term and definition pairs to write.' },
          ].map((item) => ({ title: item.title, body: item.desc }))}
        />
      </Section>

      <Section title="When Quizlet still wins">
        <Prose paper>
          <p>
            LexiClash isn&apos;t trying to replace Quizlet. If your students need term-definition memorization (foreign language vocabulary
            paired with translations, science terminology, anatomy memorization), Quizlet&apos;s flashcard system is the right tool.
            LexiClash shines for spelling practice, vocabulary recall under time pressure, ESL word-pattern drilling, and
            whole-class games. The two fit together well: Quizlet for term-definition, LexiClash for review games.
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
            { href: `/${locale}/lexiclash-vs-wordle`, title: 'LexiClash vs Wordle', body: 'Unlimited play vs 1 puzzle/day' },
            { href: `/${locale}/best-online-word-games`, title: 'Best Word Games 2026', body: 'Complete comparison guide' },
          ]}
        />
      </Section>

      <CtaBand
        tone="pink"
        title="Try it before next class"
        body="Pick a word list. Project the join code. Watch 30 students dive in. If LexiClash isn't a fit for your classroom, you've lost 5 minutes. The sample game needs no signup and no credit card. If it is a fit, your class gets 7 days free with a card, then Teacher Pro is $9 a month until you cancel."
        actions={<LandingButton href={`/${locale}/education/classroom-game`}>Try a Classroom Game</LandingButton>}
        art={LANDING_ART.trophy('')}
      />
    </LandingPage>
  );
}
