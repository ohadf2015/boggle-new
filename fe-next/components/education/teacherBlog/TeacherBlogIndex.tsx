'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { LandingHero, LandingPage, CtaBand, landingButtonClass } from '@/components/landing/kit';
import { trackGrowthEvent } from '@/utils/growthTracking';

export interface TeacherBlogCard {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readMinutes: number;
  date: string;
  draft: boolean;
}

export interface TeacherWrittenCard {
  id: string;
  title: string;
  excerpt: string;
  authorName: string | null;
  kind: 'activity' | 'tip' | 'question' | 'lesson';
}

const CARD =
  'group flex flex-col gap-3 rounded-neo-lg border-3 border-neo-black bg-neo-cream p-5 text-neo-black shadow-hard-xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-neo-white motion-safe:transition-transform motion-safe:hover:-translate-y-1';
const BADGE = 'self-start rounded-full border-2 border-neo-black px-3 py-0.5 text-xs font-bold uppercase';

export function TeacherBlogIndex({ locale, posts, teacherPosts = [] }: { locale: string; posts: TeacherBlogCard[]; teacherPosts?: TeacherWrittenCard[] }) {
  const { t } = useLanguage();

  useEffect(() => {
    trackGrowthEvent('teacher_blog_viewed', { page: 'index', locale, posts: posts.length, teacher_posts: teacherPosts.length });
  }, [locale, posts.length, teacherPosts.length]);

  return (
    <LandingPage locale={locale}>
      <LandingHero eyebrow={t('teacherBlog.eyebrow')} title={t('teacherBlog.title')} lead={t('teacherBlog.lead')} />

      {teacherPosts.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="from-teachers">
          <div className="flex flex-col gap-1">
            <h2 id="from-teachers" className="font-neo-display text-2xl font-bold">{t('teacherBlog.fromTeachers')}</h2>
            <p className="text-neo-white/80">{t('teacherBlog.fromTeachersLead')}</p>
          </div>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {teacherPosts.map((post) => (
              <li key={post.id} className="flex">
                <Link href={`/${locale}/education/blog/teachers/${post.id}`} className={cn(CARD, 'w-full')}>
                  <span className={cn(BADGE, 'bg-neo-lime')}>{t(`teacherRoom.kind.${post.kind}`)}</span>
                  <h3 dir="auto" className="font-neo-display text-xl font-bold leading-snug">{post.title}</h3>
                  <p dir="auto" className="line-clamp-3 leading-relaxed">{post.excerpt}</p>
                  <span dir="auto" className="mt-auto text-xs text-neo-black/70">{t('teacherBlog.byTeacher', { name: post.authorName ?? t('teacherRoom.anonymous') })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {posts.length === 0 && teacherPosts.length > 0 ? null : posts.length === 0 ? (
        <p className="text-neo-white/80">{t('teacherBlog.empty')}</p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug} className="flex">
              <Link href={`/${locale}/education/blog/${post.slug}`} className={cn(CARD, 'w-full')}>
                <span className="flex flex-wrap gap-2">
                  <span className={cn(BADGE, 'bg-neo-yellow')}>{post.category}</span>
                  {post.draft && <span className={cn(BADGE, 'bg-neo-pink')}>{t('teacherBlog.draft')}</span>}
                </span>
                <h2 className="font-neo-display text-xl font-bold leading-snug">{post.title}</h2>
                <p className="leading-relaxed">{post.excerpt}</p>
                <span className="mt-auto text-xs text-neo-black/70">{t('teacherBlog.readTime', { count: post.readMinutes })}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <CtaBand
        tone="lime"
        title={t('teacherBlog.writeTitle')}
        body={t('teacherBlog.writeBody')}
        actions={
          <>
            <Link href={`/${locale}/teacher/community?compose=1&public=1`} className={landingButtonClass('dark')}>
              {t('teacherBlog.writeCta')}
            </Link>
            <Link href={`/${locale}/teacher/community`} className={landingButtonClass('secondary')}>
              {t('teacherBlog.roomCta')}
            </Link>
          </>
        }
      />
    </LandingPage>
  );
}
