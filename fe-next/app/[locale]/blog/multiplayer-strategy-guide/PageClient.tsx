'use client';

import { useParams } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { RelatedArticles } from '@/components/blog/RelatedArticles';
import { contentByLocale } from './content';
import { AuthorBioCard } from '@/components/blog/AuthorBioCard';
import { BlogPostLayout, BlogSections } from '@/components/blog/BlogPostLayout';

export default function MultiplayerStrategyPageClient(): React.ReactElement {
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
      'daily-challenge-strategies': { title: 'Daily Challenge Strategies', excerpt: 'Simple habits for finding more words on the daily board.', readTime: '7 min read', category: 'Strategy' },
      'top-player-secrets': { title: 'What Top Word Game Players Do Differently', excerpt: 'What research on Scrabble experts can teach casual players.', readTime: '9 min read', category: 'Secrets' },
      'improve-word-game-skills': { title: 'How to Improve Your Word Game Skills', excerpt: 'Practice ideas, from letter clusters to reading backward.', readTime: '8 min read', category: 'Strategy' },
      'leaderboard-elo-explained': { title: 'How the LexiClash Leaderboard Works', excerpt: 'ELO ratings, rank tiers, and seasons explained from the actual code.', readTime: '9 min read', category: 'Guide' },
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
      categoryTone="pink"
      title={content.title}
      subtitle={content.subtitle}
      date="2026-08-03"
      readTime={content.readTime}
      image={{ src: "/images/blog/strategy-tactics.jpg", alt: "Multiplayer word battle strategy on a shared letter grid" }}
      ctas={[
        { href: `/${locale}/multiplayer`, label: content.tryDaily },
        { href: `/${locale}/quick-play`, label: content.practice },
      ]}
      after={
        <>
          <AuthorBioCard />
          <RelatedArticles
            currentSlug="multiplayer-strategy-guide"
            locale={locale}
            heading={relatedHeading}
            articles={relatedArticlesData}
          />
        </>
      }
    >
      <BlogSections sections={content.sections} linkify />
    </BlogPostLayout>
  );
}
