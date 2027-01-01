'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { AccuracyGroup, AccuracyReport } from '@/lib/exams/accuracy';
import { examApi } from './api';
import { ErrorNote, Heading, Loading, Panel } from './ui';

/** How close past predictions came. Says "no scores yet" until real ones exist. */
export function AccuracyView() {
  const { t, language } = useLanguage();
  const [report, setReport] = useState<(AccuracyReport & { modelVersion: string }) | null>(null);
  const [error, setError] = useState<unknown>(null);
  const load = useCallback(async () => {
    setError(null);
    try {
      setReport(await examApi.accuracy());
    } catch (e) {
      setError(e);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const enough = (report?.lockedAway?.n ?? 0) >= (report?.needed ?? Infinity);
  return (
    <main dir={language === 'he' ? 'rtl' : 'ltr'} className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-4 pb-24 text-neo-cream">
      <h1 className="font-neo-display text-3xl font-black">{t('examTrainer.accuracy.title')}</h1>
      {error !== null && <ErrorNote error={error} onRetry={load} />}
      {!report && error === null && <Loading />}
      {report && !report.all && (
        <Panel>
          <Heading>{t('examTrainer.accuracy.none')}</Heading>
          <p>{t('examTrainer.accuracy.noneText')}</p>
          {report.reported > 0 && <p className="font-bold">{t('examTrainer.accuracy.unmatched', { n: report.reported })}</p>}
        </Panel>
      )}
      {report?.all && (
        <>
          {!enough && <p role="note" className="rounded-neo border-3 border-neo-black bg-neo-yellow p-3 font-bold text-neo-black">{t('examTrainer.accuracy.tooFew', { n: report.lockedAway?.n ?? 0, needed: report.needed })}</p>}
          <Numbers title={t('examTrainer.accuracy.locked')} group={report.lockedAway} />
          <Numbers title={t('examTrainer.accuracy.everyone')} group={report.all} />
          {report.comparison && (
            <Panel>
              <Heading>{t('examTrainer.accuracy.compare')}</Heading>
              <Rows rows={[
                [t('examTrainer.accuracy.students'), String(report.comparison.n)],
                [t('examTrainer.accuracy.ours'), report.comparison.ours.toFixed(1)],
                [t('examTrainer.accuracy.plain'), report.comparison.plain.toFixed(1)],
              ]} />
            </Panel>
          )}
        </>
      )}
      <p className="max-w-prose">{t('examTrainer.accuracy.how')}</p>
      <Link href={`/${language}/admin/game-lab/exams`} className="min-h-11 w-fit py-2 font-bold underline">{t('examTrainer.backHome')}</Link>
    </main>
  );
}

function Numbers({ title, group }: { title: string; group: AccuracyGroup | null }) {
  const { t } = useLanguage();
  return (
    <Panel>
      <Heading>{title}</Heading>
      {group ? <Rows rows={[
        [t('examTrainer.accuracy.students'), String(group.n)],
        [t('examTrainer.accuracy.averageError'), group.averageError.toFixed(1)],
        [t('examTrainer.accuracy.inRange'), `${Math.round(group.inRange * 100)}%`],
      ]} /> : <p>{t('examTrainer.accuracy.none')}</p>}
    </Panel>
  );
}

const Rows = ({ rows }: { rows: [string, string][] }) => (
  <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
    {rows.map(([label, value]) => <div key={label} className="contents"><dt>{label}</dt><dd className="font-bold tabular-nums"><bdi dir="ltr">{value}</bdi></dd></div>)}
  </dl>
);
