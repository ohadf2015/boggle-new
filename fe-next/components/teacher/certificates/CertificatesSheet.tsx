'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock, Printer, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { ProInsightLink } from '@/components/teacher/pro/ProInsightLink';
import { roundTitleKey } from '@/components/teacher/rounds/roundReport';
import type { CertificateSet } from '@/lib/education/certificates/classCertificates';
import type { CertificateView } from '@/lib/education/certificates/certificateView';
import { pluralKey } from '@/lib/i18n/pluralKey';
import { CertificateCard } from './CertificateCard';

type Translate = (key: string, params?: Record<string, string | number>) => string;

const SURFACE = 'certificates_sheet';
const LOCK_LINE = {
  one: 'teacher.certificates.lockLine_one',
  few: 'teacher.certificates.lockLine_few',
  other: 'teacher.certificates.lockLine_other',
};

/** Everything but the certificates leaves the layout, so the list prints in normal flow, one landscape page each. */
const PRINT_CSS =
  '@page{size:landscape;margin:0}' +
  '@media print{html,body{margin:0!important;padding:0!important;background:#fff!important;color-scheme:light}' +
  'body *:not([data-cert-list]):not([data-cert-list] *):not(:has([data-cert-list])){display:none!important}' +
  '[data-cert-list]{position:static;display:block;width:100%;max-width:none;margin:0;padding:0;gap:0!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}' +
  '[data-cert-page]{height:100vh;box-sizing:border-box;padding:10mm;display:flex;align-items:center;background:#fff;break-after:page;page-break-after:always;break-inside:avoid;print-color-adjust:exact;-webkit-print-color-adjust:exact}' +
  '[data-cert-page]:last-child{break-after:auto;page-break-after:auto}}';

const SET_BUTTON =
  'inline-flex min-h-11 items-center gap-1.5 rounded-neo border-[3px] px-3 font-neo-display text-sm font-black focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan disabled:cursor-not-allowed';

export interface CertificatesSheetProps {
  view: CertificateView;
  className: string;
  mode: string;
  playedAt: string;
  teacherName: string;
  language: string;
  backHref: string;
  onRetry: () => void;
  t: Translate;
}

/** Fonts and every mascot loaded before the print dialog, or the last pages print without them. */
async function readyToPrint(): Promise<void> {
  try {
    await document.fonts?.ready;
    const images = [...document.querySelectorAll<HTMLImageElement>('[data-cert-list] img')];
    await Promise.all(images.map((img) => img.decode?.().catch(() => undefined)));
  } catch {
    /* print anyway */
  }
}

export function CertificatesSheet({ view, className, mode, playedAt, teacherName, language, backHref, onRetry, t }: CertificatesSheetProps) {
  const [picked, setPicked] = useState<CertificateSet>('class');
  const set: CertificateSet = picked === 'class' && view.classSet ? 'class' : 'podium';
  const certs = set === 'class' && view.classSet ? view.classSet : view.podium;
  const students = view.classSize;
  const date = new Date(playedAt).toLocaleDateString(language, { dateStyle: 'long' });
  const modeLabel = t(roundTitleKey(mode));

  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    trackGrowthEvent('certificates_opened', { surface: SURFACE, mode, students });
  }, [mode, students]);

  const lockShown = useRef(false);
  useEffect(() => {
    if (!view.locked || lockShown.current) return;
    lockShown.current = true;
    trackGrowthEvent('certificates_pro_locked_shown', { surface: SURFACE, mode, students });
  }, [view.locked, mode, students]);

  const print = async () => {
    trackGrowthEvent('certificates_printed', { surface: SURFACE, mode, set, count: certs.length });
    await readyToPrint();
    window.print();
  };

  return (
    <div data-testid="certificates-sheet" className="min-h-dvh bg-edu-page pb-10 print:min-h-0">
      <style>{PRINT_CSS}</style>
      <header className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 p-4 print:hidden">
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-neo border-[3px] border-edu-line px-3 font-neo-body text-sm font-bold text-edu-ink hover:bg-edu-surface"
        >
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
          {t('teacher.certificates.back')}
        </Link>
        <div className="min-w-0 flex-1 basis-60">
          <h1 className="font-neo-display text-xl font-black text-edu-ink" dir="auto">{t('teacher.certificates.title', { name: className })}</h1>
          <p className="font-neo-body text-sm text-edu-ink/80" dir="auto">{modeLabel} · {date}</p>
        </div>
        <button
          type="button"
          data-testid="certificates-print"
          onClick={print}
          disabled={certs.length === 0}
          className="inline-flex min-h-11 items-center gap-2 rounded-neo border-[3px] border-neo-black bg-neo-lime px-4 font-neo-display font-black text-neo-black shadow-hard hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan disabled:opacity-50"
        >
          <Printer className="size-5" aria-hidden="true" />
          {t('teacher.certificates.print', { count: certs.length })}
        </button>
      </header>

      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2 px-4 pb-4 print:hidden" role="group" aria-label={t('teacher.certificates.setLabel')}>
        <button
          type="button"
          data-testid="certificates-set-podium"
          aria-pressed={set === 'podium'}
          onClick={() => setPicked('podium')}
          className={cn(SET_BUTTON, set === 'podium' ? 'border-neo-black bg-neo-cyan text-neo-black' : 'border-edu-line text-edu-ink')}
        >
          {t('teacher.certificates.setPodium')}
        </button>
        <button
          type="button"
          data-testid="certificates-set-class"
          aria-pressed={set === 'class'}
          disabled={!view.classSet}
          onClick={() => setPicked('class')}
          className={cn(SET_BUTTON, set === 'class' ? 'border-neo-black bg-neo-cyan text-neo-black' : 'border-edu-line text-edu-ink', !view.classSet && 'opacity-60')}
        >
          {view.locked ? <Lock className="size-4" aria-hidden="true" /> : null}
          {t('teacher.certificates.setClass')}
        </button>
        {view.locked ? (
          <ProInsightLink
            placement="certificates_full_class"
            language={language}
            label={t(pluralKey(LOCK_LINE, students, language), { count: students })}
            proLabel={t('eduShell.nav.pro')}
          />
        ) : null}
        {view.classPending ? <p className="font-neo-body text-sm font-bold text-edu-ink/70">{t('teacher.certificates.classLoading')}</p> : null}
        {view.classFailed ? (
          <p role="alert" className="inline-flex flex-wrap items-center gap-2 font-neo-body text-sm font-bold text-edu-ink">
            {t('teacher.certificates.classFailed')}
            <button type="button" data-testid="certificates-retry" onClick={onRetry} className="inline-flex min-h-11 items-center gap-1 underline decoration-2 underline-offset-4">
              <RotateCcw className="size-4" aria-hidden="true" />
              {t('teacher.certificates.retry')}
            </button>
          </p>
        ) : null}
      </div>

      {certs.length === 0 ? (
        <p data-testid="certificates-empty" className="mx-auto max-w-4xl px-4 font-neo-body font-bold text-edu-ink">{t('teacher.certificates.empty')}</p>
      ) : (
        <ol data-cert-list="" className="mx-auto flex max-w-4xl flex-col gap-6 px-4">
          {certs.map((cert) => (
            <CertificateCard
              key={cert.studentId}
              cert={cert}
              className={className}
              modeLabel={modeLabel}
              date={date}
              teacherName={teacherName}
              language={language}
              t={t}
            />
          ))}
        </ol>
      )}
    </div>
  );
}
