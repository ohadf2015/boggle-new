'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { safeToLocaleDateString } from '@/utils/bcp47Locale';
import { CtaBand, LandingPage, Prose, landingButtonClass } from '@/components/landing/kit';
import type { PublicRoomPost } from '@/lib/education/teacherRoom/publicPosts';
import { trackGrowthEvent } from '@/utils/growthTracking';

/** A teacher's own post, picked for the public blog. Plain text, shown as written. */
export function TeacherWrittenArticle({ locale, post }: { locale: string; post: PublicRoomPost }) {
  const { t, language } = useLanguage();

  useEffect(() => {
    trackGrowthEvent('teacher_blog_viewed', { page: 'teacher_post', post_id: post.id, locale });
  }, [post.id, locale]);

  return (
    <LandingPage locale={locale}>
      <article className="flex flex-col gap-6">
        <Link
          href={`/${locale}/education/blog`}
          className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-full border-2 border-neo-white/25 px-4 text-sm font-bold text-neo-white/85 hover:border-neo-white/60 hover:text-neo-white"
        >
          <ArrowLeft aria-hidden className="h-4 w-4 rtl:rotate-180" />
          {t('teacherBlog.back')}
        </Link>
        <header className="flex max-w-3xl flex-col gap-3">
          <p className="self-start rounded-full border-2 border-neo-black bg-neo-lime px-3 py-0.5 text-xs font-bold uppercase text-neo-black">
            {t('teacherBlog.writtenByTeacher')}
          </p>
          <h1 dir="auto" className="font-neo-display text-[2rem] font-bold leading-[1.1] text-balance sm:text-5xl">{post.title}</h1>
          <p dir="auto" className="text-sm text-neo-white/70">
            {t('teacherBlog.byTeacher', { name: post.authorName ?? t('teacherRoom.anonymous') })}
            {' · '}
            {safeToLocaleDateString(new Date(post.featuredAt), language, { month: 'long', day: 'numeric', year: 'numeric' })}
            {post.grade ? ` · ${t(`teacherRoom.grade.${post.grade}`)}` : ''}
          </p>
        </header>
        <Prose paper>
          {post.body.split(/\n{2,}/).map((para, i) => (
            <p key={i} dir="auto" className="whitespace-pre-line">{para}</p>
          ))}
        </Prose>
        <p className="max-w-3xl text-sm text-neo-white/70">{t('teacherBlog.writtenByTeacherNote')}</p>
        <CtaBand
          tone="lime"
          title={t('teacherBlog.writeTitle')}
          body={t('teacherBlog.writeBody')}
          actions={
            <Link href={`/${locale}/teacher/community?compose=1&public=1`} className={landingButtonClass('dark')}>
              {t('teacherBlog.writeCta')}
            </Link>
          }
        />
      </article>
    </LandingPage>
  );
}
