'use client';

import { useSearchParams } from 'next/navigation';
import { Loader2, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { resolveDisplayName } from '@/lib/displayName';
import { CertificatesSheet } from '@/components/teacher/certificates/CertificatesSheet';
import { useClassCertificates } from '@/components/teacher/certificates/useClassCertificates';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CODE_RE = /^[A-Za-z0-9_-]{1,32}$/;

/** Printable certificates for one class game: `?class=<classroom id>&game=<game code>`. */
export default function CertificatesPageClient() {
  const params = useSearchParams();
  const rawClass = params?.get('class') ?? '';
  const rawGame = params?.get('game') ?? '';
  const valid = UUID_RE.test(rawClass) && CODE_RE.test(rawGame);
  return <Certificates classroomId={valid ? rawClass : ''} gameCode={valid ? rawGame : ''} />;
}

function Certificates({ classroomId, gameCode }: { classroomId: string; gameCode: string }) {
  const { t, language } = useLanguage();
  const { profile } = useAuth();
  const data = useClassCertificates(classroomId, gameCode);
  const backHref = `/${language}/teacher`;

  if (data.status === 'ready' && data.game && data.view) {
    return (
      <CertificatesSheet
        view={data.view}
        className={data.className}
        mode={data.game.gameMode}
        playedAt={data.game.playedAt}
        teacherName={resolveDisplayName([profile?.display_name, profile?.username], '')}
        language={language}
        backHref={backHref}
        onRetry={data.retryClass}
        t={t}
      />
    );
  }
  if (data.status === 'loading' && classroomId) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-edu-page text-edu-ink" aria-busy="true">
        <Loader2 className="size-8 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        <span className="sr-only" role="status">{t('teacher.certificates.loading')}</span>
      </main>
    );
  }
  return (
    <main data-testid="certificates-missing" className="mx-auto flex max-w-lg flex-col items-start gap-4 p-6 font-neo-body text-edu-ink">
      <p className="font-bold">{t('teacher.certificates.missing')}</p>
      {classroomId ? (
        <button
          type="button"
          onClick={data.refresh}
          className="inline-flex min-h-11 items-center gap-2 rounded-neo border-[3px] border-edu-line px-3 font-bold"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          {t('teacher.certificates.retry')}
        </button>
      ) : null}
    </main>
  );
}
