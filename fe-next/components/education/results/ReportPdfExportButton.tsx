'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { ProPoweredChip } from '@/components/teacher/pro/ProPoweredChip';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { reportPdfButtonCopy } from '@/lib/education/pro/reportPdfButtonCopy';
import { trialCopyBase, TRIAL_COPY_RTL } from '@/lib/education/pro/trialCtaCopy';
import type { ClassroomSummary } from '@/shared/types/classroom';
import type { PlayerResult } from '@/types/components';
import { buildRoundReportPdfData } from './roundReportPdfData';

type Translate = (key: string, params?: Record<string, string | number>) => string;

export interface ReportPdfExportButtonProps {
  language: string;
  summary: Pick<ClassroomSummary, 'teacherName' | 'lessonNames' | 'totalWords' | 'classFoundCount' | 'masteryByPlayer'>;
  players?: PlayerResult[];
}

/** A Pro teacher's "Export class report (PDF)": builds this round's report in the browser and downloads it. The caller owns the plan check. */
export function ReportPdfExportButton({ language, summary, players }: ReportPdfExportButtonProps) {
  const { loading, isTeacher } = useAuth();
  const { t: rawT } = useLanguage();
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  if (loading || !isTeacher) return null;

  const t = rawT as unknown as Translate;
  const copy = reportPdfButtonCopy(language);
  const rtl = TRIAL_COPY_RTL.has(trialCopyBase(language));
  const busy = state === 'busy';

  const exportPdf = async () => {
    if (busy) return;
    setState('busy');
    try {
      const { downloadReportPdf } = await import('@/components/teacher/reports/downloadReportPdf');
      const data = buildRoundReportPdfData(summary, players, { fallbackName: copy.fallbackName });
      await downloadReportPdf({
        data,
        t,
        language,
        dir: rtl ? 'rtl' : 'ltr',
        fileName: t('teacher.reports.export.fileClass', { name: data.classroomName }),
      });
      setState('idle');
    } catch {
      setState('failed');
    }
  };

  return (
    <div className="flex shrink-0 flex-col gap-1" dir={rtl ? 'rtl' : undefined}>
      <button
        type="button"
        data-testid="report-pdf-export"
        disabled={busy}
        aria-busy={busy}
        onClick={() => void exportPdf()}
        className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-neo-lg border-[3px] border-neo-cream/50 edu-sky:border-edu-line bg-neo-navy-light edu-sky:bg-edu-surface px-3 text-center font-neo-display text-sm font-black normal-case text-neo-cream edu-sky:text-edu-ink shadow-hard-lg transition-[transform,box-shadow] duration-150 hover:-translate-y-px active:translate-x-[3px] active:translate-y-[3px] active:shadow-none motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan disabled:opacity-60 @5xl/results:text-base @[96rem]/results:min-h-14 @[96rem]/results:text-xl"
      >
        {busy ? <Loader2 className="size-4 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Download className="size-4 shrink-0" aria-hidden="true" />}
        {busy ? copy.preparing : copy.button}
        <ProPoweredChip />
      </button>
      {state === 'failed' && (
        <p role="alert" data-testid="report-pdf-export-failed" className="text-center text-xs font-semibold text-neo-pink-light edu-sky:text-edu-pink-ink">
          {copy.failed}
        </p>
      )}
    </div>
  );
}
