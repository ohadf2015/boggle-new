'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ExamKind } from '@/lib/exams/session';
import type { ExamView, Overview } from '@/lib/exams/server/service';
import { EXAM_MINUTES, EXAM_QUESTIONS, EXAM_SECTIONS } from '@/lib/exams/shape';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { examApi } from './api';
import { ExamRunner } from './ExamRunner';
import { PracticeRunner } from './PracticeRunner';
import { ResultView } from './ResultView';
import { ScoreForm } from './ScoreForm';
import { ErrorNote, Heading, Loading, Panel } from './ui';

type Screen = { at: 'home' } | { at: 'exam'; view: ExamView } | { at: 'result'; view: ExamView } | { at: 'practice' };

export function ExamTrainer() {
  const { t, language } = useLanguage();
  const [screen, setScreen] = useState<Screen>({ at: 'home' });
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      setData(await examApi.overview());
    } catch (e) {
      setError(e);
    }
  }, []);
  useEffect(() => { trackGrowthEvent('exam_viewed', { exam: 'amirnet' }); }, []);
  useEffect(() => { if (screen.at === 'home') void refresh(); }, [screen.at, refresh]);

  const openExam = async (load: () => Promise<ExamView>) => {
    setBusy(true);
    setError(null);
    try {
      const view = await load();
      setScreen({ at: view.result ? 'result' : 'exam', view });
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };
  const start = (kind: ExamKind) => openExam(() => examApi.start(kind));
  const home = () => setScreen({ at: 'home' });
  const done = useCallback((view: ExamView) => {
    trackGrowthEvent('exam_completed', { exam: 'amirnet', kind: view.kind, correct: view.result?.correct, total: view.result?.total });
    setScreen({ at: 'result', view });
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <main dir={language === 'he' ? 'rtl' : 'ltr'} className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-4 pb-24 text-neo-cream">
      <h1 className="font-neo-display text-3xl font-black">{t('examTrainer.title')}</h1>
      {error !== null && <ErrorNote error={error} onRetry={screen.at === 'home' ? refresh : undefined} />}
      {screen.at === 'exam' && <ExamRunner key={screen.view.id} initial={screen.view} onDone={done} onLeave={home} />}
      {screen.at === 'result' && screen.view.result && (
        <>
          <Button variant="outline" className="w-fit" onClick={home}>{t('examTrainer.backHome')}</Button>
          <ResultView result={screen.view.result} />
        </>
      )}
      {screen.at === 'practice' && <PracticeRunner onLeave={home} />}
      {screen.at === 'home' && !data && error === null && <Loading />}
      {screen.at === 'home' && data && (
        <>
          {data.source === 'sample' && <p role="note" className="rounded-neo border-3 border-neo-black bg-neo-yellow p-3 font-bold text-neo-black">{t('examTrainer.sampleNote', { n: data.questions })}</p>}
          <div className="grid items-start gap-5 md:grid-cols-2">
            <Panel>
              <Heading>{t('examTrainer.fullExam')}</Heading>
              <p>{t('examTrainer.fullExamText', { questions: EXAM_QUESTIONS, minutes: EXAM_MINUTES, sections: EXAM_SECTIONS.length })}</p>
              <p>{t('examTrainer.shapeNote')}</p>
              {data.open ? (
                <div className="flex flex-wrap gap-3">
                  <Button disabled={busy} onClick={() => openExam(() => examApi.read(data.open!.id))}>{t('examTrainer.resume')}</Button>
                  {data.open.kind === 'adaptive' && (
                    <Button variant="outline" disabled={busy} onClick={() => openExam(async () => { await examApi.abandon(data.open!.id); return examApi.start('adaptive'); })}>{t('examTrainer.startOver')}</Button>
                  )}
                </div>
              ) : <Button className="w-fit" disabled={busy} onClick={() => start('adaptive')}>{t('examTrainer.startExam')}</Button>}
            </Panel>
            <Panel>
              <Heading>{t('examTrainer.practice')}</Heading>
              <p>{t('examTrainer.practiceText')}</p>
              <Weakest data={data} />
              <Button className="w-fit" variant="secondary" onClick={() => setScreen({ at: 'practice' })}>{t('examTrainer.startPractice')}</Button>
            </Panel>
            {!data.fixedTaken && !data.open && (
              <Panel>
                <Heading>{t('examTrainer.fixedExam')}</Heading>
                <p>{t('examTrainer.fixedExamText')}</p>
                <Button className="w-fit" variant="outline" disabled={busy} onClick={() => start('fixed')}>{t('examTrainer.startFixed')}</Button>
              </Panel>
            )}
            <ScoreForm scores={data.scores} onChanged={refresh} />
          </div>
          <History data={data} onOpen={(id) => openExam(() => examApi.read(id))} />
          <Link href={`/${language}/admin/game-lab/exams/accuracy`} className="min-h-11 w-fit py-2 font-bold underline">{t('examTrainer.accuracy.link')}</Link>
          <p className="max-w-prose text-sm">{t('examTrainer.disclaimer')}</p>
        </>
      )}
    </main>
  );
}

function Weakest({ data }: { data: Overview }) {
  const { t } = useLanguage();
  const weak = data.practice.skills.filter((s) => s.answered >= 3 && s.gap > 0.1).sort((a, b) => b.gap - a.gap).slice(0, 3);
  return (
    <>
      {data.practice.due > 0 && <p className="font-bold">{t('examTrainer.due', { n: data.practice.due })}</p>}
      {weak.length > 0 && (
        <div>
          <p className="font-bold">{t('examTrainer.weakest')}</p>
          <ul className="list-disc ps-5">
            {weak.map((s) => <li key={`${s.type}-${s.skill}`}>{t(`examTrainer.skills.${s.skill}`)} (<bdi dir="ltr">{s.correct}/{s.answered}</bdi>)</li>)}
          </ul>
        </div>
      )}
    </>
  );
}

function History({ data, onOpen }: { data: Overview; onOpen: (id: string) => void }) {
  const { t, language } = useLanguage();
  if (data.results.length === 0) return null;
  const day = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <Panel>
      <Heading>{t('examTrainer.history')}</Heading>
      <p className="font-bold">{t('examTrainer.notProven')}</p>
      <ul className="flex flex-col divide-y-2 divide-neo-black">
        {data.results.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
            <span>{day.format(new Date(r.at))} · {t(r.kind === 'fixed' ? 'examTrainer.fixedExam' : 'examTrainer.fullExam')}</span>
            <span className="text-lg font-black tabular-nums"><bdi dir="ltr">{r.low}–{r.high}</bdi></span>
            <button type="button" className="min-h-11 font-bold underline" onClick={() => onOpen(r.id)}>{t('examTrainer.seeAnswers')}</button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
