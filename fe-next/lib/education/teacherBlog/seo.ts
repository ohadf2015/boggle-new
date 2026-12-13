import type { Metadata } from 'next';
import { TEACHER_BLOG_LOCALES, type TeacherBlogLocale } from './types';

export const SITE_URL = 'https://www.lexiclash.live';

/** Index snippet per locale. New page, not in seo-freeze.json. */
export const TEACHER_BLOG_INDEX_META: Record<TeacherBlogLocale, { title: string; description: string }> = {
  en: {
    title: 'Teachers’ Blog: Classroom Word Games & Ideas | LexiClash',
    description: 'Ready-to-run word games, vocabulary activities and how-to guides for teachers, with timings and steps you can use in class tomorrow.',
  },
  he: {
    title: 'הבלוג למורים: משחקי מילים והפעלות לכיתה | LexiClash',
    description: 'משחקי מילים, הפעלות אוצר מילים ומדריכים למורים, עם זמנים ושלבים שאפשר להפעיל בכיתה כבר מחר.',
  },
  sv: {
    title: 'Lärarbloggen: ordspel och idéer för klassrummet | LexiClash',
    description: 'Färdiga ordspel, ordförrådsövningar och guider för lärare, med tider och steg som du kan använda i klassrummet i morgon.',
  },
  ja: {
    title: '先生のためのブログ：授業で使えることば遊び | LexiClash',
    description: '明日の授業ですぐ使えることばゲーム、語彙アクティビティ、進め方ガイドを、所要時間と手順つきで紹介します。',
  },
  es: {
    title: 'Blog para docentes: juegos de palabras para el aula | LexiClash',
    description: 'Juegos de palabras, actividades de vocabulario y guías para docentes, con tiempos y pasos que puedes usar en clase mañana mismo.',
  },
  ru: {
    title: 'Блог для учителей: словесные игры для урока | LexiClash',
    description: 'Готовые словесные игры, задания на словарный запас и пошаговые инструкции для учителей, которые можно провести на уроке уже завтра.',
  },
};

export function isTeacherBlogLocale(locale: string): locale is TeacherBlogLocale {
  return (TEACHER_BLOG_LOCALES as readonly string[]).includes(locale);
}

/** hreflang map for a path that exists only in `locales`. x-default → en when present, else the first. */
export function teacherBlogAlternates(path: string, locale: string, locales: readonly TeacherBlogLocale[]): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = `${SITE_URL}/${l}${path}`;
  const fallback = locales.includes('en') ? 'en' : locales[0];
  if (fallback) languages['x-default'] = `${SITE_URL}/${fallback}${path}`;
  return { canonical: `${SITE_URL}/${locale}${path}`, languages };
}
