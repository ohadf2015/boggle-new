'use client';

import { useParams } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { InlineBannerAd } from '@/components/ads';
import { RelatedArticles } from '@/components/blog/RelatedArticles';
import { contentByLocale } from './content';
import { BlogProse } from '@/components/blog/BlogProse';
import { AuthorBioCard } from '@/components/blog/AuthorBioCard';
import { BlogPostLayout } from '@/components/blog/BlogPostLayout';
import { Section, TileGrid } from '@/components/landing/kit';

export default function WordGamesEducationPageClient(): React.ReactElement {
  const { language } = useLanguage();
  const params = useParams();
  const locale = (params.locale as string) || language;

  const content = contentByLocale[locale] || contentByLocale.en;

  const relatedHeadingByLocale: Record<string, string> = {
    en: 'You Might Also Like',
    he: 'אולי יעניין אותך גם',
    sv: 'Du kanske också gillar',
    ja: 'こちらもおすすめ',
    es: 'También te puede interesar',
  };
  const relatedHeading = relatedHeadingByLocale[locale] || relatedHeadingByLocale.en;

  const blogIndexContent = {
    en: {
      '10-surprising-benefits-word-games': { title: 'Benefits of Playing Word Games Daily', excerpt: 'What studies of puzzles and memory found, and where the evidence stops.', readTime: '5 min read', category: 'Research' },
      'science-behind-word-games': { title: 'The Science Behind Word Games and Brain Health', excerpt: 'What brain research says about language, memory and word puzzles.', readTime: '6 min read', category: 'Science' },
      'daily-challenge-strategies': { title: 'Daily Challenge Strategies', excerpt: 'Simple habits for finding more words on the daily board.', readTime: '7 min read', category: 'Strategy' },
      'multilingual-word-learning': { title: 'Multilingual Word Learning Through Games', excerpt: 'What happens when you play in more than one language.', readTime: '8 min read', category: 'Language' },
      'top-player-secrets': { title: 'What Top Word Game Players Do Differently', excerpt: 'What research on Scrabble experts can teach casual players.', readTime: '9 min read', category: 'Secrets' },
      'improve-word-game-skills': { title: 'How to Improve Your Word Game Skills', excerpt: 'Practice ideas, from letter clusters to reading backward.', readTime: '8 min read', category: 'Strategy' },
      'why-word-games-are-addictive': { title: 'Why You Can\'t Stop Playing Word Games', excerpt: 'Dopamine, flow states, and the psychology of "one more round."', readTime: '11 min read', category: 'Psychology' },
      'best-boggle-alternatives-2026': { title: 'Best Boggle Alternatives in 2026', excerpt: 'How the Boggle-style games compare, ours included.', readTime: '10 min read', category: 'Reviews' },
      'word-games-for-brain-training': { title: 'Word Games for Brain Training: The Research', excerpt: 'What the big brain training studies found, and what they left open.', readTime: '12 min read', category: 'Brain Health' },
    },
  };
  const articleMap = blogIndexContent.en;
  const relatedArticlesData = Object.entries(articleMap).map(([slug, data]) => ({
    slug,
    ...data,
    image: '',
  }));

  return (
    <BlogPostLayout
      locale={locale}
      backLabel={content.backToBlog}
      category={content.category}
      categoryTone="lime"
      title={content.title}
      subtitle={content.subtitle}
      date="2026-01-27"
      readTime={content.readTime}
      image={{ src: "/images/blog/kids-education.jpg", alt: "Children playing word games in a classroom setting" }}
      ctas={[
        { href: `/${locale}/daily`, label: content.tryDaily },
        { href: `/${locale}/quick-play`, label: content.practice },
      ]}
      after={
        <>
          {locale === 'en' && (
            <Section title="For teachers running classroom vocabulary">
              <TileGrid
                items={[
                  { href: `/${locale}/education/vocabulary-games-classroom`, title: 'Vocabulary Games for Classroom', body: 'No signup, 6 languages, free to start.', tone: 'cyan' },
                  { href: `/${locale}/education/esl-word-games`, title: 'ESL Vocabulary Games Online', body: 'Three levels, 6 dictionaries, no student accounts.', tone: 'pink' },
                  { href: `/${locale}/education/games-for-teachers`, title: 'Word Games for Teachers', body: 'Sub-day, brain-break, warm-up — zero prep.', tone: 'yellow' },
                ]}
              />
            </Section>
          )}
          <AuthorBioCard />
          <RelatedArticles
            currentSlug="word-games-for-kids-education"
            locale={locale}
            heading={relatedHeading}
            articles={relatedArticlesData}
          />
        </>
      }
    >
      {content.sections.map((section, index) => (
        <div key={`section-${index}`} className="mb-6">
          {section.title && (
            <h2 className="text-xl font-bold mb-3 mt-8 text-neo-black">
              {section.title}
            </h2>
          )}
          {section.content.split('\n\n').map((paragraph, pIndex) => (
            <p
              key={`section-${index}-p-${pIndex}`}
              className="mb-4 leading-relaxed"
            >
              <BlogProse text={paragraph} />
            </p>
          ))}
          {/* Ad: After 4th section */}
          {index === 3 && <InlineBannerAd webZone="content-page" className="my-6" />}
        </div>
      ))}
    </BlogPostLayout>
  );
}
