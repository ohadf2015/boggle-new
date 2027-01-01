'use client';

import { useParams } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { RelatedArticles } from '@/components/blog/RelatedArticles';
import { contentByLocale } from './content';
import { AuthorBioCard } from '@/components/blog/AuthorBioCard';
import { BlogPostLayout, BlogSections } from '@/components/blog/BlogPostLayout';

export default function SecretsPageClient(): React.ReactElement {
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
      categoryTone="pink"
      title={content.heading ?? content.title}
      subtitle={content.subtitle}
      date="2025-08-28"
      readTime={content.readTime}
      image={{ src: "/images/blog/top-secrets.jpg", alt: "Silhouette pulling back a curtain beside letter tiles that spell secret and top" }}
      ctas={[
        { href: `/${locale}/daily`, label: content.tryDaily },
        { href: `/${locale}/quick-play`, label: content.practice },
      ]}
      after={
        <>
          <AuthorBioCard />
          <RelatedArticles
            currentSlug="top-player-secrets"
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
