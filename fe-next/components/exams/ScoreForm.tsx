'use client';

import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Overview } from '@/lib/exams/server/service';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { examApi } from './api';
import { ErrorNote, Heading, Panel } from './ui';

const field = 'min-h-11 w-full max-w-52 rounded-neo border-3 border-neo-black bg-neo-white px-3 text-base text-neo-black [color-scheme:light]';

export function ScoreForm({ scores, onChanged }: { scores: Overview['scores']; onChanged: () => void }) {
  const { t } = useLanguage();
  const id = useId();
  const [date, setDate] = useState('');
  const [score, setScore] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const run = async (action: () => Promise<unknown>, after: () => void) => {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await action();
      after();
      onChanged();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(() => examApi.report(date, Number(score)), () => {
      setSaved(true);
      setDate('');
      setScore('');
      setConsent(false);
      // The score itself is personal: only the fact that one was reported is counted.
      trackGrowthEvent('exam_official_score_reported', { exam: 'amirnet' });
    });
  };
  return (
    <Panel>
      <Heading>{t('examTrainer.report.title')}</Heading>
      <p className="max-w-prose">{t('examTrainer.report.why')}</p>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <label htmlFor={`${id}-date`} className="font-bold">{t('examTrainer.report.date')}</label>
        <input id={`${id}-date`} type="date" required value={date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} className={field} />
        <label htmlFor={`${id}-score`} className="font-bold">{t('examTrainer.report.score')}</label>
        <input id={`${id}-score`} type="number" inputMode="numeric" required min={50} max={150} step={1} value={score} onChange={(e) => setScore(e.target.value)} className={field} dir="ltr" />
        <label className="flex min-h-11 items-start gap-3">
          <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-5 shrink-0 accent-neo-black [color-scheme:light]" />
          <span className="max-w-prose">{t('examTrainer.report.consent')}</span>
        </label>
        {error !== null && <ErrorNote error={error} />}
        <p role="status" className="font-bold">{saved ? t('examTrainer.report.saved') : ''}</p>
        <Button type="submit" className="w-fit" disabled={busy}>{t('examTrainer.report.send')}</Button>
      </form>
      {scores.length > 0 && (
        <ul className="flex flex-col gap-2 border-t-3 border-neo-black pt-3">
          {scores.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3">
              <span><bdi dir="ltr">{s.examDate}</bdi>: <strong className="tabular-nums">{s.score}</strong></span>
              <Button variant="outline" size="sm" disabled={busy} onClick={() => run(() => examApi.removeScore(s.id), () => {})}>{t('examTrainer.report.delete')}</Button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
