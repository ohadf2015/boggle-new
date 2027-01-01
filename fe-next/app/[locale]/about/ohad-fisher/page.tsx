import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { LandingButton, LandingPage, Prose, Section } from '@/components/landing/kit';
import { jsonLdGraph } from '@/lib/seo/jsonLdGraph';

export const revalidate = 86400;

interface PageProps {
    params: Promise<{ locale: string }>;
}

const SITE_URL = 'https://www.lexiclash.live';

const BLOG_POSTS = [
    { slug: '10-surprising-benefits-word-games', title: '10 Benefits of Word Games - Science-Backed Brain Benefits' },
    { slug: 'best-boggle-alternatives-2026', title: 'Best Boggle Alternatives 2026' },
    { slug: 'boggle-vs-scrabble', title: 'Boggle vs Scrabble: Honest Verdict After Years of Both (2026)' },
    { slug: 'boggle-vs-wordle', title: "Boggle vs Wordle in 2026: I Played Both Daily — Here's My Verdict" },
    { slug: 'boggle-vs-words-with-friends', title: 'Boggle vs Words With Friends 2026 - Real-Time vs Async Word Game Comparison' },
    { slug: 'daily-challenge-strategies', title: 'Daily Word Game Strategies - Tips to Beat the Puzzle' },
    { slug: 'free-word-games-online', title: 'Free Word Games Online: The Honest Guide (No Pay-to-Win, 2026)' },
    { slug: 'hebrew-word-games-guide', title: 'Hebrew Word Games Guide - Playing Right-to-Left' },
    { slug: 'improve-word-game-skills', title: 'Improve Word Game Skills - Free Boggle & Word Puzzle Tips' },
    { slug: 'most-popular-word-games-2026', title: 'The Most Popular Online Word Games of 2026 — and Why They Exploded' },
    { slug: 'multilingual-word-learning', title: 'Learn Languages Through Word Games' },
    { slug: 'multiplayer-word-games-social', title: 'Why Playing Word Games With Friends Hits Different' },
    { slug: 'netflix-word-game-2026-rise', title: 'Netflix Just Dropped a Word Game — 2026 Is the Year Word Games Took Over' },
    { slug: 'science-behind-word-games', title: 'Word Games & Brain Health - Scientific Benefits Explained' },
    { slug: 'top-player-secrets', title: '7 Word Game Secrets Top Players Use' },
    { slug: 'vocabulary-building-strategies', title: 'Vocabulary Building Strategies - 500 Words in 30 Days' },
    { slug: 'why-word-games-are-addictive', title: "Why You Can't Stop Playing Word Games" },
    { slug: 'word-game-history', title: 'History of Word Games - From Ancient Tiles to Digital Grids' },
    { slug: 'word-games-and-mental-health', title: 'Word Games & Mental Health - How They Help With Anxiety' },
    { slug: 'word-games-for-brain-training', title: 'Word Games for Brain Training - What the Research Says' },
    { slug: 'word-games-for-kids-education', title: 'Word Games for Education - Why Teachers Need Them in 2026' },
    { slug: 'milat-hayom-habit', title: 'מילת היום: איך משחק קטן של שלוש דקות הופך להרגל של שנה שלמה' },
    { slug: 'mishachke-milim-chinuch', title: 'משחקי מילים בכיתה: מה קורה כשמורה לעברית מחליפה דף עבודה במשחק' },
    { slug: 'juegos-palabras-gratis', title: 'Juegos de Palabras Gratis 2026: Cómo Detectar las Trampas en 30 Segundos' },
    { slug: 'alternativas-a-scrabble', title: 'Alternativas a Scrabble: 4 Juegos de Palabras que Realmente Valen la Pena' },
    { slug: 'ordspel-familjer', title: 'Ordspel för Familjer: Hur Vi Hittade Något Att Göra Tillsammans Som Faktiskt Funkar' },
];

const EXPERTISE = [
    'Linguistics',
    'Game Design',
    'Multilingual Learning',
    'Word Game Strategy',
];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { locale } = await params;
    const url = `${SITE_URL}/${locale}/about/ohad-fisher`;
    const isEnglish = locale === 'en';

    return {
        title: 'Ohad Fisher - Founder & Editor-in-Chief, LexiClash',
        description:
            'Ohad Fisher is the founder and editor-in-chief of LexiClash and writes about word games, vocabulary and language learning.',
        openGraph: {
            type: 'profile',
            title: 'Ohad Fisher - Founder & Editor-in-Chief, LexiClash',
            description:
                'Ohad Fisher is the founder and editor-in-chief of LexiClash and writes about word games, vocabulary and language learning.',
            url,
            siteName: 'LexiClash',
            images: [{ url: `${SITE_URL}/images/author-ohad.png`, width: 400, height: 400, alt: 'Ohad Fisher' }],
        },
        alternates: {
            canonical: `${SITE_URL}/en/about/ohad-fisher`,
            languages: {
                'x-default': `${SITE_URL}/en/about/ohad-fisher`,
                he: `${SITE_URL}/he/about/ohad-fisher`,
                en: `${SITE_URL}/en/about/ohad-fisher`,
                sv: `${SITE_URL}/sv/about/ohad-fisher`,
                ja: `${SITE_URL}/ja/about/ohad-fisher`,
                es: `${SITE_URL}/es/about/ohad-fisher`,
                ru: `${SITE_URL}/ru/about/ohad-fisher`,
            },
        },
        robots: isEnglish ? { index: true, follow: true } : { index: false, follow: true },
    };
}

export default async function OhadFisherPage({ params }: PageProps) {
    const { locale } = await params;

    const personSchema = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        '@id': `${SITE_URL}/about/ohad-fisher#person`,
        name: 'Ohad Fisher',
        url: `${SITE_URL}/about/ohad-fisher`,
        jobTitle: 'Founder & Editor-in-Chief, LexiClash',
        description:
            'Founder and editor-in-chief of LexiClash. Writes about word games, vocabulary and language learning.',
        image: `${SITE_URL}/images/author-ohad.png`,
        email: 'lexiclash.game@gmail.com',
        sameAs: [
            `${SITE_URL}/about/ohad-fisher`,
            `${SITE_URL}/editorial-policy`,
        ],
        knowsAbout: ['Word Games', 'Linguistics', 'Game Design', 'Multilingual Learning'],
        worksFor: {
            '@type': 'Organization',
            name: 'LexiClash',
            url: SITE_URL,
        },
    };

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/${locale}` },
            { '@type': 'ListItem', position: 2, name: 'About', item: `${SITE_URL}/${locale}/about` },
            { '@type': 'ListItem', position: 3, name: 'Ohad Fisher', item: `${SITE_URL}/${locale}/about/ohad-fisher` },
        ],
    };

    // Safe: schemas built from static hardcoded constants above; no user input is serialized.
    const jsonLd = JSON.stringify(jsonLdGraph([personSchema, breadcrumbSchema]));

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLd }}
            />
            <LandingPage locale={locale} lang="en" className="max-w-4xl">
                    <header className="flex flex-col items-center gap-6 rounded-neo-lg border-3 border-neo-black bg-neo-yellow p-6 text-neo-black shadow-hard-xl sm:flex-row sm:items-center sm:p-8 lg:mt-6">
                        <Image
                            src="/images/author-ohad.png"
                            alt="Ohad Fisher — Founder and Editor-in-Chief of LexiClash"
                            width={112}
                            height={112}
                            className="h-28 w-28 shrink-0 -rotate-2 rounded-neo-lg border-3 border-neo-black bg-neo-cream object-cover shadow-hard-lg sm:h-32 sm:w-32"
                            priority
                        />
                        <div className="text-center sm:text-start">
                            <h1 className="font-neo-display text-4xl font-bold sm:text-5xl">Ohad Fisher</h1>
                            <p className="mt-2 text-lg font-bold">
                                Founder &amp; Editor-in-Chief, LexiClash
                            </p>
                            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                                <a href="mailto:lexiclash.game@gmail.com" className="inline-flex min-h-11 items-center rounded-full border-3 border-neo-black bg-neo-cream px-4 text-sm font-bold shadow-hard-sm">
                                    lexiclash.game@gmail.com
                                </a>
                                <Link href={`/${locale}/editorial-policy`} className="inline-flex min-h-11 items-center rounded-full border-3 border-neo-black bg-neo-cream px-4 text-sm font-bold shadow-hard-sm">
                                    Editorial Policy
                                </Link>
                            </div>
                        </div>
                    </header>

                    <Prose paper className="max-w-none space-y-8">
                    <section>
                        <h2 className="mb-4">About Ohad</h2>
                        <div className="space-y-4">
                            <p>
                                I&apos;m Ohad Fisher, the founder and editor-in-chief of LexiClash. I&apos;ve spent the last eight
                                years building, playing, and studying word games — first as an obsessive competitive Boggle player,
                                then as a developer who wanted a faster, smarter, friendlier version of the games I loved. That
                                obsession turned into LexiClash: a multiplayer word game built around what we actually know about
                                how the brain learns language.
                            </p>
                            <p>
                                My background is in software engineering and cognitive-science reading. I&apos;m not a neuroscientist,
                                and I don&apos;t pretend to be one. When an article reports what a study found, it should link the study so
                                you can check it yourself. How we work is described in the{' '}
                                <Link href={`/${locale}/editorial-policy`}>
                                    LexiClash Editorial Policy
                                </Link>
                                .
                            </p>
                            <p>
                                I write about the science, strategy, and psychology behind word games so players can get more out of
                                their time with them — whether that&apos;s a casual daily puzzle or a serious run at a tournament
                                leaderboard. You can reach me at{' '}
                                <a href="mailto:lexiclash.game@gmail.com">
                                    lexiclash.game@gmail.com
                                </a>
                                .
                            </p>
                        </div>
                    </section>

                    <section>
                        <h2 className="mb-4">How I Work</h2>
                        <ul className="space-y-2">
                            <li>
                                <strong>LexiClash is my own product.</strong> When an article compares it with another game, read
                                the comparison with that in mind.
                            </li>
                            <li>
                                <strong>I use AI tools</strong> to help draft, edit, translate and check articles. I decide what is
                                published and I am responsible for mistakes.
                            </li>
                            <li>
                                <strong>I correct errors.</strong> Email{' '}
                                <a href="mailto:lexiclash.game@gmail.com">lexiclash.game@gmail.com</a> with the address of the article and what is wrong.
                            </li>
                        </ul>
                    </section>
                    </Prose>

                    <Section title="Areas of Expertise">
                        <div className="flex flex-wrap gap-3">
                            {EXPERTISE.map((area) => (
                                <span
                                    key={area}
                                    className="rounded-full border-3 border-neo-black bg-neo-lime px-4 py-1.5 text-sm font-bold text-neo-black shadow-hard-sm"
                                >
                                    {area}
                                </span>
                            ))}
                        </div>
                    </Section>

                    <Section title="Articles by Ohad Fisher">
                        <ul className="grid gap-3 sm:grid-cols-2">
                            {BLOG_POSTS.map((post) => (
                                <li key={post.slug}>
                                    <Link
                                        href={`/${locale}/blog/${post.slug}`}
                                        className="flex h-full items-center rounded-neo-lg border-3 border-neo-black bg-neo-cream px-4 py-3 font-bold text-neo-black shadow-hard-lg hover:bg-neo-yellow"
                                    >
                                        {post.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Section>

                    <LandingButton href={`/${locale}/about`} variant="secondary" className="self-start">
                        &larr; Back to About
                    </LandingButton>
            </LandingPage>
        </>
    );
}
