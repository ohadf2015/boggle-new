import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { autoJoinSignedInStudent } from '@/lib/education/runSignedInJoin';
import JoinWithCodePageClient from './PageClient';

const BASE_URL = 'https://www.lexiclash.live';

// Russian ships no OG art of its own; the English card is the deliberate fallback.
const OG_IMAGES: Record<string, string> = {
  he: `${BASE_URL}/og-image-he.webp?v=2`,
  en: `${BASE_URL}/og-image-en.webp`,
  sv: `${BASE_URL}/og-image-sv.webp?v=2`,
  ja: `${BASE_URL}/og-image-ja.webp?v=2`,
  es: `${BASE_URL}/og-image-es.webp?v=2`,
};

/**
 * A join link is pasted into a class group chat, and the chat renders this.
 *
 * The `/join` sibling has carried a per-locale map for a while; this route —
 * the one the projector's QR actually points at — still answered in English to
 * a Hebrew class. It is `noindex`, so none of this is for a crawler: it is the
 * line thirty students read on the unfurl before they decide to tap.
 *
 * The code is in every shared title because it is the one thing a student
 * cross-checks against the board before tapping. The tab title leaves it out:
 * analytics tools send that one along.
 */
const META: Record<string, { title: (code?: string) => string; description: string }> = {
  en: {
    title: (code) => `Join Word Battle${code ? ` ${code}` : ''} | LexiClash`,
    description: "You've been invited to a real-time word battle! Tap to join and play with your class.",
  },
  he: {
    title: (code) => `הצטרפות לקרב מילים${code ? ` ${code}` : ''} | LexiClash`,
    description: 'הוזמנתם לקרב מילים בזמן אמת! לחצו כדי להצטרף ולשחק עם הכיתה.',
  },
  sv: {
    title: (code) => `Gå med i ordkampen${code ? ` ${code}` : ''} | LexiClash`,
    description: 'Du är inbjuden till en ordkamp i realtid! Tryck för att gå med och spela med klassen.',
  },
  ja: {
    title: (code) => `ワードバトル${code ? ` ${code}` : ''} に参加 | LexiClash`,
    description: 'リアルタイムのワードバトルへの招待です。タップして参加し、クラスのみんなと対戦しましょう。',
  },
  es: {
    title: (code) => `Unirse a la batalla de palabras${code ? ` ${code}` : ''} | LexiClash`,
    description: '¡Te han invitado a una batalla de palabras en tiempo real! Toca para entrar y jugar con tu clase.',
  },
  ru: {
    title: (code) => `Присоединиться к битве слов${code ? ` ${code}` : ''} | LexiClash`,
    description: 'Вас пригласили в битву слов в реальном времени! Нажмите, чтобы войти и сыграть со своим классом.',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}): Promise<Metadata> {
  const { locale, code } = await params;
  const ogImage = OG_IMAGES[locale] || OG_IMAGES.en;
  const m = META[locale] || META.en;
  const title = m.title(code);

  return {
    title: m.title(),
    referrer: 'no-referrer',
    description: m.description,
    openGraph: {
      type: 'website',
      url: `${BASE_URL}/${locale}/join/${code}`,
      title,
      description: m.description,
      siteName: 'LexiClash',
      images: [{ url: ogImage, width: 1200, height: 630, alt: 'LexiClash - Join Multiplayer Word Battle' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: m.description,
      images: [ogImage],
    },
    robots: { index: false, follow: false },
  };
}

export const dynamic = 'force-dynamic';

/**
 * A signed-in student already has an account. Enrol them here, before the
 * form paints, and send them to the assignment (or the live room). Rendering
 * the form only prefills the code and drops them on the bare student hub.
 * A guest still gets the form — they have to choose a name first.
 */
export default async function JoinWithCodePage({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  const { locale, code } = await params;
  const href = await autoJoinSignedInStudent(locale, code);
  if (href) redirect(href);
  return <JoinWithCodePageClient />;
}
