'use client';

import { useCallback, useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { classReportTeaserBody, classReportTeaserCopy } from '@/lib/education/pro/classReportTeaserCopy';
import { resolveProOffer } from '@/lib/education/pro/proOfferCopy';
import { resultsTrialCopy, trialCopyBase, TRIAL_COPY_RTL } from '@/lib/education/pro/trialCtaCopy';
import type { ClassroomSummary } from '@/shared/types/classroom';
import { RoundWordGridDialog } from './RoundWordGridDialog';
import type { RoundWordGridInput } from './roundWordGrid';

const MAX_BARS = 5;
/** Drawn when nobody has a mastery row yet, so the picture still reads as a chart. */
const SAMPLE_BARS = [22, 38, 55, 71, 86];

/** Each student's found % this round, lowest first. No names: the projector is read by the whole class. */
export function reportBars({ teacherName, masteryByPlayer }: Pick<ClassroomSummary, 'teacherName' | 'masteryByPlayer'>): number[] {
  const host = (teacherName ?? '').trim().toLowerCase();
  return Object.entries(masteryByPlayer ?? {})
    .filter(([name, m]) => name.trim().toLowerCase() !== host && m && m.total > 0)
    .map(([, m]) => Math.round((m.found / m.total) * 100))
    .sort((a, b) => a - b);
}

export interface FreeRoundReportProps {
  language: string;
  summary: Pick<ClassroomSummary, 'teacherName' | 'masteryByPlayer'>;
  /** Students who found under half the words this round (studentsUnderHalf). */
  underHalf: number;
  /** This round's coverage, for the word-by-student grid. */
  round: RoundWordGridInput;
}

/**
 * A free teacher's report on this round: anonymous bars and a count on the wall, and the word-by-student grid with names
 * one tap away in a dialog. It sells nothing: the class is still in the room (see EduHostResults). Pro teachers get
 * StrugglePreview, which links to the full report.
 */
export function FreeRoundReport({ language, summary, underHalf, round }: FreeRoundReportProps) {
  const { t } = useLanguage();
  const { known, trialUsed, accessTrialExpires, accessTrialEnded } = useTeacherPro();
  const [gridOpen, setGridOpen] = useState(false);
  const closeGrid = useCallback(() => setGridOpen(false), []);
  const copy = classReportTeaserCopy(language);
  const { offer } = resolveProOffer(language, { known, trialUsed, accessTrialExpires, accessTrialEnded }, resultsTrialCopy(language));
  const bars = reportBars(summary);

  return (
    <div className="flex shrink-0 flex-col" dir={TRIAL_COPY_RTL.has(trialCopyBase(language)) ? 'rtl' : undefined}>
      <section
        id="class-report-teaser"
        data-testid="class-report-teaser"
        aria-labelledby="class-report-teaser-title"
        className="flex flex-col gap-2 rounded-neo-xl border-[3px] border-dashed border-neo-cream/50 edu-sky:border-edu-line bg-neo-navy-light edu-sky:bg-edu-surface px-3 py-3 text-neo-cream edu-sky:text-edu-ink shadow-hard-xl @5xl/results:px-4"
      >
        <div className="flex items-start justify-between gap-2">
          <h2 id="class-report-teaser-title" className="flex min-w-0 items-center gap-2 font-neo-display text-sm font-black leading-tight text-neo-cream edu-sky:text-edu-ink @5xl/results:text-base @[96rem]/results:text-xl">
            <BarChart3 className="size-[1.1em] shrink-0" aria-hidden="true" />
            {offer === 'keep_after_trial' ? copy.trialOpenTitle : t('eduProResults.freeTitle')}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <ul aria-hidden="true" data-testid="class-report-teaser-bars" className="pointer-events-none flex w-24 shrink-0 select-none flex-col gap-1 @[96rem]/results:w-36">
            {(bars.length > 0 ? bars : SAMPLE_BARS).slice(0, MAX_BARS).map((pct, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <span className="h-2 w-6 shrink-0 rounded-sm bg-neo-cream/50" />
                <span className="h-2 flex-1 overflow-hidden rounded-sm bg-neo-navy edu-sky:bg-edu-page">
                  <span className="block h-full origin-left bg-neo-cream rtl:origin-right" style={{ transform: `scaleX(${Math.max(0.06, pct / 100)})` }} />
                </span>
              </li>
            ))}
          </ul>
          <div className="min-w-0 flex-1">
            <p data-testid="class-report-teaser-body" className="text-sm leading-snug text-neo-cream edu-sky:text-edu-ink @[96rem]/results:text-lg">
              {classReportTeaserBody(copy, underHalf)}
            </p>
          </div>
        </div>
        {(round.coverage?.length ?? 0) > 0 ? (
          <div className="flex flex-col gap-1">
            <button
              type="button"
              data-testid="class-report-open-grid"
              onClick={() => setGridOpen(true)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-neo-lg border-[3px] border-neo-black bg-neo-cream px-3 text-center font-neo-display text-sm font-black text-neo-black shadow-hard-lg transition-[transform,box-shadow] duration-150 hover:-translate-y-px active:translate-x-[3px] active:translate-y-[3px] active:shadow-none motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan @5xl/results:text-base @[96rem]/results:min-h-14 @[96rem]/results:text-xl"
            >
              <Table2 className="size-4 shrink-0" aria-hidden="true" />
              {t('eduProResults.openGrid')}
            </button>
            <p data-testid="class-report-open-grid-note" className="text-center text-xs font-semibold text-neo-cream/80 edu-sky:text-edu-ink/80 @[96rem]/results:text-sm">
              {t('eduProResults.openGridNote')}
            </p>
          </div>
        ) : null}
      </section>
      {gridOpen ? <RoundWordGridDialog round={round} onClose={closeGrid} /> : null}
    </div>
  );
}
