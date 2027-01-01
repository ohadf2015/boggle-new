'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import type { PracticeVerdict, PracticeView } from '@/lib/exams/server/service';
import { QUESTION_TYPES, type QuestionType } from '@/lib/exams/types';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { examApi } from './api';
import { ErrorNote, Heading, Loading, PassageText, Panel, Question } from './ui';

type Load = { view: PracticeView | null; loading: boolean; error: unknown };

export function PracticeRunner({ onLeave }: { onLeave: () => void }) {
  const { t } = useLanguage();
  const [only, setOnly] = useState<QuestionType | undefined>();
  const [load, setLoad] = useState<Load>({ view: null, loading: true, error: null });
  const shown = useRef<string[]>([]);
  const tally = useRef({ answered: 0, correct: 0 });
  const ticket = useRef(0);

  const next = useCallback(async (type: QuestionType | undefined) => {
    const mine = ++ticket.current;
    setLoad({ view: null, loading: true, error: null });
    try {
      const { next: view } = await examApi.practiceNext(type, shown.current);
      if (mine !== ticket.current) return; // a newer request took over
      if (view) shown.current = [...shown.current, ...view.items.map((i) => i.id)];
      setLoad({ view, loading: false, error: null });
    } catch (error) {
      if (mine === ticket.current) setLoad({ view: null, loading: false, error });
    }
  }, []);
  useEffect(() => { void next(undefined); }, [next]);

  const leave = () => {
    if (tally.current.answered > 0) trackGrowthEvent('exam_practice_completed', { exam: 'amirnet', ...tally.current });
    onLeave();
  };
  const choose = (type: QuestionType | undefined) => { setOnly(type); void next(type); };
  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label={t('examTrainer.practiceFilter')} className="flex flex-wrap gap-2">
        {[undefined, ...QUESTION_TYPES].map((type) => (
          <Button key={type ?? 'all'} size="sm" variant={only === type ? 'default' : 'outline'} aria-pressed={only === type} onClick={() => choose(type)}>
            {t(type ? `examTrainer.types.${type}` : 'examTrainer.allTypes')}
          </Button>
        ))}
        <Button size="sm" variant="outline" className="ms-auto" onClick={leave}>{t('examTrainer.backHome')}</Button>
      </div>
      {load.error !== null && <ErrorNote error={load.error} onRetry={() => next(only)} />}
      {load.loading && <Loading />}
      {!load.loading && load.error === null && !load.view && <Panel><p className="font-bold">{t('examTrainer.practiceEmpty')}</p></Panel>}
      {load.view && (
        <PracticeSet key={load.view.items[0]?.id} view={load.view} onNext={() => next(only)}
          onMarked={(ok) => { tally.current = { answered: tally.current.answered + 1, correct: tally.current.correct + (ok ? 1 : 0) }; }} />
      )}
    </div>
  );
}

function PracticeSet({ view, onNext, onMarked }: { view: PracticeView; onNext: () => void; onMarked: (correct: boolean) => void }) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<PracticeVerdict | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const item = view.items[index];

  const check = async () => {
    if (chosen === null) return;
    setBusy(true);
    setError(null);
    try {
      const answer = await examApi.practiceAnswer(item.id, item.options[chosen]);
      setVerdict(answer);
      onMarked(answer.correct);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };
  const forward = () => {
    if (index + 1 === view.items.length) return onNext();
    setIndex(index + 1);
    setChosen(null);
    setVerdict(null);
  };
  return (
    <div className={view.passage ? 'grid items-start gap-4 lg:grid-cols-2' : 'flex flex-col gap-4'}>
      {view.passage && <Panel><PassageText passage={view.passage} /></Panel>}
      <Panel>
        <p className="text-sm font-bold">{t(`examTrainer.reason.${view.reason}`, { skill: t(`examTrainer.skills.${view.skill}`) })}</p>
        <Question item={item} number={view.items.length > 1 ? index + 1 : undefined} chosen={chosen} onChoose={verdict ? undefined : setChosen}
          correctIndex={verdict ? item.options.indexOf(verdict.answer) : undefined} explanation={verdict?.explanation} />
        <div role="status">
          {verdict && <Heading>{t(verdict.correct ? 'examTrainer.right' : 'examTrainer.wrong')}</Heading>}
          {verdict && !verdict.correct && <p>{t('examTrainer.comesBack')}</p>}
        </div>
        {error !== null && <ErrorNote error={error} />}
        {verdict
          ? <Button className="w-fit" onClick={forward}>{t('examTrainer.nextQuestion')}</Button>
          : <Button className="w-fit" disabled={chosen === null || busy} onClick={check}>{t('examTrainer.check')}</Button>}
      </Panel>
    </div>
  );
}
