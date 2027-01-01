'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';

const bioByLocale: Record<string, string> = {
  en: 'Founder and editor-in-chief of LexiClash. Writes about word games, vocabulary and language learning.',
  he: 'מייסד ועורך ראשי של LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
  sv: 'Grundare och chefredaktör för LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
  ja: 'LexiClashの創設者兼編集長。ワードゲーム、語彙、言語学習について書いています。',
  es: 'Fundador y editor jefe de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
  ru: 'Основатель и главный редактор LexiClash. Пишет об играх в слова, словарном запасе и изучении языков.',
};

const titleByLocale: Record<string, string> = {
  en: 'Founder & Editor-in-Chief, LexiClash',
  he: 'מייסד ועורך ראשי, LexiClash',
  sv: 'Grundare & Chefredaktör, LexiClash',
  ja: 'LexiClash 創設者兼編集長',
  es: 'Fundador y Editor Jefe, LexiClash',
  ru: 'Основатель и главный редактор, LexiClash',
};

const editorialByLocale: Record<string, string> = {
  en: 'Editorial Policy',
  he: 'מדיניות עריכה',
  sv: 'Redaktionell policy',
  ja: '編集方針',
  es: 'Política editorial',
  ru: 'Редакционная политика',
};

export function AuthorBioCard() {
  const params = useParams();
  const locale = (params.locale as string) || 'en';

  const bio = bioByLocale[locale] || bioByLocale.en;
  const title = titleByLocale[locale] || titleByLocale.en;
  const editorialLabel = editorialByLocale[locale] || editorialByLocale.en;

  return (
    <div className="flex flex-col items-center gap-4 rounded-neo-lg border-3 border-neo-black bg-neo-cream p-5 text-neo-black shadow-hard-xl sm:flex-row sm:items-start">
      <Image
        src="/images/author-ohad.png"
        alt="Ohad Fisher, Founder and Editor-in-Chief of LexiClash"
        width={72}
        height={72}
        className="h-18 w-18 shrink-0 rounded-full border-3 border-neo-black object-cover"
      />

      <div className="flex-1 text-center sm:text-start">
        <Link href={`/${locale}/about/ohad-fisher`} className="font-neo-display text-lg font-bold hover:underline">
          Ohad Fisher
        </Link>
        <p className="mt-0.5 text-xs font-bold text-neo-black/70">{title}</p>
        <p className="mt-2 text-sm leading-relaxed">{bio}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 sm:justify-start">
          <Link href={`/${locale}/editorial-policy`} className="text-sm font-bold underline decoration-neo-pink decoration-2 underline-offset-2">
            {editorialLabel}
          </Link>
          <a href="mailto:lexiclash.game@gmail.com" className="text-sm font-bold underline decoration-neo-pink decoration-2 underline-offset-2">
            lexiclash.game@gmail.com
          </a>
        </div>
      </div>
    </div>
  );
}
