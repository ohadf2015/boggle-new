import type { Metadata } from 'next';
import { generatePageMetadata } from '@/lib/seo/generatePageMetadata';
import { VideoGameJsonLd } from '@/components/seo/VideoGameJsonLd';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import BrainTrainingPageClient from './PageClient';
import { SUPPORTED_LOCALES } from '@/lib/localeResolution';

export const revalidate = 3600;

/**
 * Was `force-dynamic`, which re-rendered this page on every request and made it
 * uncacheable — for no gain: everything the server emits here (metadata, the
 * static per-locale SEO copy below, the JSON-LD) is deterministic per locale,
 * with no cookies, headers, searchParams or request-time fetch. The drills
 * themselves live in the client component.
 *
 * `generateStaticParams` is required for the `revalidate` above to do anything:
 * the enclosing `[locale]` segment is dynamic, so without it Next cannot
 * prerender the route and serves `no-store`. See
 * app/[locale]/__tests__/prerenderedLocaleRoutes.test.ts.
 */
export function generateStaticParams(): Array<{ locale: string }> {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return generatePageMetadata({ seoKey: 'brain', path: '/brain', locale, noIndex: true });
}

const seoContent: Record<string, { title: string; description: string; features: string[]; faq: { question: string; answer: string }[] }> = {
  en: {
    title: 'Brain Training Word Games — 4 Word Drills',
    description: 'Four short word drills for practising recall, focus, quick word-finding, and vocabulary. Each drill adjusts its level to how you play.',
    features: [
      'Memory Hunt — memorise words before they vanish from the grid',
      'Combo Master — keep a chain going under time pressure',
      'Rare Gems — look for longer and less common words',
      'Lightning Round — find words fast against a short clock',
    ],
    faq: [
      {
        question: 'Are these brain training word games free?',
        answer: 'Yes — all four word drills are free to play. No download or account required to start.',
      },
      {
        question: 'What do the drills practise?',
        answer: 'Each drill leans on one skill: recalling words, finding words quickly, keeping a chain going, or spotting longer words. You get better at the drills with practice. We do not promise wider gains in memory or intelligence.',
      },
      {
        question: 'How long should I practice each day?',
        answer: 'There is no set amount. Each drill is short, so two or three back-to-back make an easy daily session.',
      },
      {
        question: 'Do the drills get harder over time?',
        answer: 'Yes. Each drill has an adaptive level: it goes up when you clear a round and comes back down after you struggle.',
      },
    ],
  },
  he: {
    title: 'משחקי מילים לאימון המוח — 4 תרגילי מילים',
    description: 'ארבעה תרגילי מילים קצרים לתרגול זיכרון, ריכוז, מציאת מילים מהירה ואוצר מילים. הרמה של כל תרגיל משתנה לפי המשחק שלך.',
    features: [
      'ציד זיכרון — לזכור את המילים לפני שהן נעלמות מהלוח',
      'מאסטר קומבו — שמור על ריכוז בלחץ גובר',
      'אבני חן נדירות — חיפוש מילים ארוכות ונדירות יותר',
      'סיבוב ברק — למצוא מילים מהר מול שעון קצר',
    ],
    faq: [
      {
        question: 'האם משחקי מילים לאימון מוח הם בחינם?',
        answer: 'כן — כל ארבעת תרגילי המילים חינמיים. אין צורך בהורדה או יצירת חשבון כדי להתחיל.',
      },
      {
        question: 'מה מתרגלים בתרגילים?',
        answer: 'כל תרגיל מתמקד במשהו אחר: לזכור מילים, למצוא מילים מהר, לשמור על רצף או לזהות מילים ארוכות. עם תרגול משתפרים בתרגילים עצמם. אנחנו לא מבטיחים שיפור כללי בזיכרון או באינטליגנציה.',
      },
    ],
  },
  sv: {
    title: 'Hjärnträning med ordspel — 4 ordövningar',
    description: 'Fyra korta ordövningar där du övar minne, fokus, snabb ordjakt och ordförråd.',
    features: [
      'Minnesjakt — minns orden innan de försvinner från brädet',
      'Kombomästaren — håll fokus under press',
      'Sällsynta pärlor — leta efter längre och ovanligare ord',
      'Blixtronden — hitta ord snabbt mot en kort klocka',
    ],
    faq: [],
  },
  ja: {
    title: '脳トレワードゲーム — 4つのワードドリル',
    description: '単語を覚える、集中を保つ、すばやく見つける、語彙を使う。4つの短いワードドリルで練習できます。',
    features: [
      'メモリーハント — 盤面から消える前に単語を覚える',
      'コンボマスター — プレッシャー下で集中力を持続',
      'レアジェム — 長めの単語や珍しい単語を探す',
      'ライトニングラウンド — 短い制限時間ですばやく単語を見つける',
    ],
    faq: [
      {
        question: '脳トレワードゲームは無料ですか？',
        answer: 'はい、4つのドリルはすべて無料でプレイできます。ダウンロードやアカウント登録も不要です。',
      },
    ],
  },
  es: {
    title: 'Juegos de palabras para entrenar el cerebro — 4 ejercicios de palabras',
    description: 'Cuatro ejercicios cortos de palabras para practicar la memoria, la concentración, la búsqueda rápida y el vocabulario. Cada uno ajusta su nivel a tu forma de jugar.',
    features: [
      'Caza de memoria — memoriza las palabras antes de que desaparezcan del tablero',
      'Maestro de combos — mantén el enfoque bajo presión',
      'Gemas raras — busca palabras más largas y menos comunes',
      'Ronda relámpago — encuentra palabras rápido contra un reloj corto',
    ],
    faq: [
      {
        question: '¿Son gratuitos estos juegos de palabras para el cerebro?',
        answer: 'Sí, los cuatro ejercicios son gratuitos. No se requiere descarga ni cuenta para empezar.',
      },
      {
        question: '¿Qué se practica en los ejercicios?',
        answer: 'Cada ejercicio se centra en una cosa: recordar palabras, encontrarlas rápido, mantener una cadena o ver palabras largas. Con la práctica mejoras en los ejercicios. No prometemos mejoras generales de memoria ni de inteligencia.',
      },
    ],
  },
};

export default async function BrainTrainingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const content = seoContent[locale] || seoContent.en;
  const origin = 'https://www.lexiclash.live';
  return (
    <>
      <VideoGameJsonLd
        mode="brain"
        locale={locale}
        name={content.title}
        description={content.description}
        playMode="SinglePlayer"
        numberOfPlayers={{ minValue: 1, maxValue: 1 }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'LexiClash', url: `${origin}/${locale}` },
          { name: content.title, url: `${origin}/${locale}/brain` },
        ]}
      />
      {/* No GamePageSeoContent here — /brain is a play surface, and the card was a
          content-sized sibling of the client shell's `flex-1` root, which is what kept
          the hub from filling the viewport. Removed 2026-08-27 with /multiplayer and
          /daily. `content` still feeds the JSON-LD above, and the same copy is visible on
          /brain-training-word-games. Pinned by __tests__/appShellSeoContent. */}
      <BrainTrainingPageClient />
    </>
  );
}
