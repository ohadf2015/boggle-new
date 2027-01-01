import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageClient } from './PageClient';

const META: Record<string, { title: string; description: string }> = {
  en: { title: 'Apply for Teacher Access — LexiClash', description: 'Open a LexiClash teacher account to look around and try a sample class game. Running your own class starts with a 7-day card trial, then $9 a month.' },
  he: { title: 'פתיחת חשבון מורה — LexiClash', description: 'פותחים חשבון מורה ב-LexiClash, מסתכלים מסביב ומנסים משחק כיתה לדוגמה. כדי להפעיל כיתה משלכם מתחילים 7 ימי ניסיון עם כרטיס, ואז $9 לחודש.' },
  sv: { title: 'Ansök om lärarbehörighet — LexiClash', description: 'Öppna ett lärarkonto i LexiClash, titta runt och prova ett exempelspel. För din egen klass startar du en 7-dagars provperiod med kort, sedan $9 i månaden.' },
  ja: { title: '教師アクセスを申請 — LexiClash', description: 'LexiClashの先生用アカウントを開き、中を見てサンプルのクラスゲームを試せます。自分のクラスで使うには、カード登録で7日間の無料体験、その後は月$9です。' },
  es: { title: 'Solicitar acceso de profesor — LexiClash', description: 'Abre una cuenta de docente en LexiClash, echa un vistazo y prueba una partida de ejemplo. Para usarlo con tu clase empiezas una prueba de 7 días con tarjeta y después son $9 al mes.' },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const m = META[locale] || META.en;
  // AdSense thin-page sweep (2026-06-17): a form/redeem page carries no content value
  // for the crawl sample. docs/2026-06-17-adsense-thin-page-noindex-spec.md
  return { title: m.title, description: m.description, robots: { index: false, follow: true } };
}

export default function Page() {
  // PageClient reads `?from=` via useSearchParams, which needs a boundary here.
  return (
    <Suspense
      fallback={
        <main className="flex h-dvh flex-col overflow-hidden bg-edu-page text-edu-ink">
          {/* Pitch chrome, not the approved card: most loads are the apply funnel. */}
          <div className="h-14 shrink-0 border-b-2 border-edu-line sm:h-16" aria-hidden="true" />
          <section className="mx-auto min-h-0 w-full max-w-lg flex-1 overflow-y-auto px-4 py-5 pt-[2svh] sm:py-12 sm:pt-[4svh]">
            <div className="h-[176px] sm:h-[232px]" />
            <div className="mx-auto mt-4 h-[4.5rem] w-3/4 animate-pulse rounded bg-edu-surface" />
            <div className="mt-5 min-h-[220px] animate-pulse rounded-3xl bg-edu-surface sm:mt-7" />
          </section>
        </main>
      }
    >
      <PageClient />
    </Suspense>
  );
}
