import FAQPageClient from './PageClient';
import { loadTranslation } from '@/translations/loadTranslation';
import { contentByLocale } from './content';

export const revalidate = 86400;
import type { Metadata } from 'next';
import { SeoKitBlock } from '@/components/landing/SeoKitBlock';
import { GuidesCalloutLink } from '@/components/seo/GuidesCalloutLink';
import { EducationCalloutLink } from '@/components/seo/EducationCalloutLink';
import { EsScrabbleCrossLink } from '@/components/seo/EsScrabbleCrossLink';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

function buildFaqJsonLd(locale: string): string {
  const data = contentByLocale[locale] ?? contentByLocale.en;
  const url = `https://www.lexiclash.live/${locale}/faq`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    inLanguage: locale,
    url,
    mainEntity: [...data.items, ...(faqSeoContent[locale] ?? faqSeoContent.en).faq].map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
  return JSON.stringify(schema);
}

type Locale = 'en' | 'he' | 'sv' | 'ja' | 'es' | 'ru';

interface PageParams {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { locale } = await params;
  const validLocale = (['en','he','sv','ja','es','ru'].includes(locale) ? locale : 'en') as Locale;
  const t = await loadTranslation(validLocale) as Record<string, any>;
  const enT = await loadTranslation('en') as Record<string, any>;
  const seo = t?.seo?.faq || enT.seo.faq;
  const baseSeo = t?.seo || enT.seo;

  const localePath = `/${locale}`;

  return {
    title: seo.title,
    description: seo.description,
    openGraph: {
      type: 'website',
      locale: baseSeo.locale,
      url: `https://www.lexiclash.live${localePath}/faq`,
      title: seo.ogTitle,
      description: seo.ogDescription,
      siteName: 'LexiClash',
      images: [
        {
          url: 'https://www.lexiclash.live/og-image.jpg?v=2',
          width: 1200,
          height: 630,
          alt: 'LexiClash - Multiplayer Word Game',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.ogTitle,
      description: seo.ogDescription,
      images: ['https://www.lexiclash.live/og-image.jpg?v=2'],
    },
    alternates: {
      canonical: `https://www.lexiclash.live${localePath}/faq`,
      languages: {
        'x-default': 'https://www.lexiclash.live/en/faq',
        he: 'https://www.lexiclash.live/he/faq',
        en: 'https://www.lexiclash.live/en/faq',
        sv: 'https://www.lexiclash.live/sv/faq',
        ja: 'https://www.lexiclash.live/ja/faq',
        es: 'https://www.lexiclash.live/es/faq',
        'en-IL': 'https://www.lexiclash.live/en/faq',
        'he-IL': 'https://www.lexiclash.live/he/faq',
        'en-US': 'https://www.lexiclash.live/en/faq',
        'es-US': 'https://www.lexiclash.live/es/faq',
        'en-GB': 'https://www.lexiclash.live/en/faq',
        'en-SE': 'https://www.lexiclash.live/en/faq',
        'sv-SE': 'https://www.lexiclash.live/sv/faq',
        'en-JP': 'https://www.lexiclash.live/en/faq',
        'ja-JP': 'https://www.lexiclash.live/ja/faq',
        'en-ES': 'https://www.lexiclash.live/en/faq',
        'es-ES': 'https://www.lexiclash.live/es/faq',
        'en-MX': 'https://www.lexiclash.live/en/faq',
        'es-MX': 'https://www.lexiclash.live/es/faq',
        'en-AU': 'https://www.lexiclash.live/en/faq',
        'es-AR': 'https://www.lexiclash.live/es/faq',
        'es-CO': 'https://www.lexiclash.live/es/faq',
      },
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

const faqSeoContent: Record<string, {
  title: string;
  description: string;
  features: string[];
  faq: { question: string; answer: string }[];
}> = {
  en: {
    title: 'Frequently Asked Questions — LexiClash Help Center',
    description:
      'Find answers to the most common questions about LexiClash. Learn about game modes, scoring, accounts, multiplayer, and more. Our FAQ covers everything from getting started to advanced strategies.',
    features: [
      'Comprehensive answers about Classic, Blast, Word Hunt, and Adventure modes',
      'Account setup, profile customization, and streak tracking explained',
      'Multiplayer and Party TV room creation, joining, and host controls',
      'Scoring system breakdown — word length, combos, bonus tiles, and multipliers',
      'Language support details — play in English, Hebrew, Swedish, Japanese, Spanish, or Russian',
    ],
    faq: [
      {
        question: 'How do I start a multiplayer game?',
        answer:
          'Click "Create Room" from the main menu, choose your game mode and settings, then share the room code with friends. They enter the code to join. You can also join random public rooms.',
      },
    ],
  },
  he: {
    title: 'שאלות נפוצות — מרכז העזרה של LexiClash',
    description:
      'מצאו תשובות לשאלות הנפוצות ביותר על LexiClash. למדו על מצבי משחק, ניקוד, חשבונות ומשחק מרובה משתתפים.',
    features: [
      'תשובות מקיפות על מצבי קלאסי, בלאסט, ציד מילים והרפתקה',
      'הגדרת חשבון, התאמה אישית של פרופיל ומעקב רצפים',
      'יצירת חדרי מרובי משתתפים והצטרפות אליהם',
    ],
    faq: [
    ],
  },
  sv: {
    title: 'Vanliga Frågor — LexiClash Hjälpcenter',
    description:
      'Hitta svar på de vanligaste frågorna om LexiClash. Lär dig om spellägen, poängsättning, konton och multiplayer.',
    features: [
      'Omfattande svar om Klassiskt, Blast, Word Hunt och Äventyrslägen',
      'Kontoinställning, profilanpassning och streak-spårning förklarad',
      'Multiplayer-rumsskapande och värdkontroller',
    ],
    faq: [
    ],
  },
  ja: {
    title: 'よくある質問 — LexiClash ヘルプセンター',
    description:
      'LexiClashについてよくある質問への回答。ゲームモード、スコアリング、アカウント、マルチプレイヤーについて学びましょう。',
    features: [
      'クラシック、ブラスト、ワードハント、アドベンチャーモードの総合回答',
      'アカウント設定、プロフィールカスタマイズ、連続記録の説明',
      'マルチプレイヤールームの作成と参加方法',
    ],
    faq: [
    ],
  },
  es: {
    title: 'Preguntas Frecuentes — Centro de Ayuda LexiClash',
    description:
      'Encuentra respuestas a las preguntas más comunes sobre LexiClash. Aprende sobre modos de juego, puntuación, cuentas y multijugador.',
    features: [
      'Respuestas completas sobre los modos Clásico, Blast, Word Hunt y Aventura',
      'Configuración de cuenta, personalización de perfil y seguimiento de rachas',
      'Creación de salas multijugador y controles de anfitrión',
      'Desglose del sistema de puntuación — longitud de palabras, combos y multiplicadores',
    ],
    faq: [
    ],
  },
  ru: {
    title: 'Часто задаваемые вопросы — справочный центр LexiClash',
    description:
      'Ответы на самые частые вопросы о LexiClash. Узнайте про режимы игры, начисление очков, аккаунты, многопользовательскую игру и многое другое — от первых шагов до продвинутых стратегий.',
    features: [
      'Подробные ответы про режимы «Классический», «Бласт», «Охота за словами» и «Приключение»',
      'Настройка аккаунта, оформление профиля и отслеживание серий',
      'Создание комнат для многопользовательской игры и режима вечеринки на ТВ',
      'Как считаются очки — длина слова, комбо, бонусные плитки и множители',
      'Поддержка языков — играйте на русском, английском, иврите, шведском, японском или испанском',
    ],
    faq: [
      {
        question: 'Как начать игру с другими?',
        answer:
          'Нажмите «Создать комнату» в главном меню, выберите режим и настройки, затем поделитесь кодом комнаты с друзьями — они вводят код, чтобы присоединиться. Можно также зайти в случайную открытую комнату.',
      },
    ],
  },
};

export default async function FAQPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const content = faqSeoContent[locale] ?? faqSeoContent.en;
  const faqJsonLd = buildFaqJsonLd(locale);
  const breadcrumbItems = [
    { name: 'LexiClash', url: `https://www.lexiclash.live/${locale}` },
    { name: 'FAQ', url: `https://www.lexiclash.live/${locale}/faq` },
  ];
  return (
    <>
      <script type="application/ld+json">{faqJsonLd}</script>
      <BreadcrumbJsonLd items={breadcrumbItems} />
      <FAQPageClient>
        <div className="flex flex-col gap-4 empty:hidden">
          <GuidesCalloutLink locale={locale} />
          <EducationCalloutLink locale={locale} />
          <EsScrabbleCrossLink locale={locale} anchorVariant="query" />
        </div>
        <SeoKitBlock
          title={content.title}
          description={content.description}
          features={content.features}
          faq={content.faq}
        />
      </FAQPageClient>
    </>
  );
}
