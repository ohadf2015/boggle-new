'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { safeToLocaleDateString } from '@/utils/bcp47Locale';
import { CtaBand, FaqCards, LandingPage, Prose, landingButtonClass } from '@/components/landing/kit';
import type { TeacherBlogPostCopy } from '@/lib/education/teacherBlog/types';
import { trackGrowthEvent } from '@/utils/growthTracking';

export function TeacherBlogArticle({
  locale,
  slug,
  draft,
  date,
  copy,
  discussionCount = 0,
}: {
  locale: string;
  slug: string;
  draft: boolean;
  date: string;
  copy: TeacherBlogPostCopy;
  /** Teachers' room posts about this blog post. */
  discussionCount?: number;
}) {
  const { t, language } = useLanguage();

  // A post's CTA stays inside /teacher or /education (types.ts, pinned by the blog test).
  const ctaTail = copy.cta.href.replace(/^\/(education|teacher)/, '');
  const ctaHref = copy.cta.href.startsWith('/teacher') ? `/${locale}/teacher${ctaTail}` : `/${locale}/education${ctaTail}`;

  useEffect(() => {
    trackGrowthEvent('teacher_blog_viewed', { page: 'post', slug, locale });
  }, [slug, locale]);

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

        {draft && (
          <p role="note" className="self-start rounded-neo-lg border-3 border-neo-black bg-neo-pink px-4 py-2 font-bold text-neo-black">
            {t('teacherBlog.draftNotice')}
          </p>
        )}

        <header className="flex max-w-3xl flex-col gap-3">
          <p className="self-start rounded-full border-2 border-neo-black bg-neo-yellow px-3 py-0.5 text-xs font-bold uppercase text-neo-black">
            {copy.category}
          </p>
          <h1 className="font-neo-display text-[2rem] font-bold leading-[1.1] text-balance sm:text-5xl">{copy.title}</h1>
          <p className="text-sm text-neo-white/70">
            {t('teacherBlog.updated', { date: safeToLocaleDateString(new Date(date), language, { month: 'long', day: 'numeric', year: 'numeric' }) })}
            {' · '}
            {t('teacherBlog.readTime', { count: copy.readMinutes })}
          </p>
        </header>

        <Prose paper>
          <p className="text-lg font-medium">{copy.intro}</p>
          {copy.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2>{section.heading}</h2>
              {section.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {section.list &&
                (section.ordered ? (
                  <ol>{section.list.map((item, i) => <li key={i}>{item}</li>)}</ol>
                ) : (
                  <ul>{section.list.map((item, i) => <li key={i}>{item}</li>)}</ul>
                ))}
            </section>
          ))}
        </Prose>

        {copy.faq && copy.faq.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="font-neo-display text-2xl font-bold">{t('teacherBlog.faq')}</h2>
            <FaqCards items={copy.faq.map((f) => ({ q: f.question, a: f.answer }))} />
          </section>
        )}

        <CtaBand
          tone="yellow"
          title={copy.cta.label}
          actions={
            <Link href={ctaHref} className={landingButtonClass('dark')}>
              {t('teacherBlog.ctaButton')}
            </Link>
          }
        />

        <CtaBand
          tone="lime"
          title={t('teacherBlog.discussTitle')}
          body={discussionCount > 0 ? t('teacherBlog.discussCount', { count: discussionCount }) : t('teacherBlog.discussEmpty')}
          actions={
            <>
              <Link href={`/${locale}/teacher/community?compose=1&blog=${slug}`} className={landingButtonClass('dark')}>
                {t('teacherBlog.discussShare')}
              </Link>
              {discussionCount > 0 && (
                <Link href={`/${locale}/teacher/community?blog=${slug}`} className={landingButtonClass('secondary')}>
                  {t('teacherBlog.discussSee')}
                </Link>
              )}
            </>
          }
        />
      </article>
    </LandingPage>
  );
}
