'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ExamView } from '@/lib/exams/server/service';
import { clock } from '@/lib/exams/format';
import { examApi } from './api';
import { ErrorNote, Heading, PassageText, Panel, Question } from './ui';

type Answers = Record<string, number | null>;
const draftKey = (view: ExamView) => `exam-draft-${view.id}-${view.section?.index}`;

/** Answers survive a reload; the clock is the server's, so a reload gains no time. */
function readDraft(view: ExamView): Answers {
  try {
    return JSON.parse(sessionStorage.getItem(draftKey(view)) ?? '{}') as Answers;
  } catch {
    return {};
  }
}

export function ExamRunner({ initial, onDone, onLeave }: { initial: ExamView; onDone: (view: ExamView) => void; onLeave: () => void }) {
  const [view, setView] = useState(initial);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  const run = useCallback(async (action: () => Promise<ExamView>) => {
    setBusy(true);
    setError(null);
    try {
      const next = await action();
      if (next.result) onDone(next);
      else setView(next);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }, [onDone]);

  const reload = () => run(() => examApi.read(view.id));
  const section = view.section!;
  return (
    <div className="flex flex-col gap-4">
      {error !== null && <ErrorNote error={error} onRetry={reload} />}
      {view.opened
        ? <OpenSection key={section.index} view={view} busy={busy} onSubmit={(answers) => run(() => examApi.submit(view.id, section.index, answers))} />
        : <SectionIntro view={view} busy={busy} onOpen={() => run(() => examApi.open(view.id))} onLeave={onLeave} />}
    </div>
  );
}

function SectionIntro({ view, busy, onOpen, onLeave }: { view: ExamView; busy: boolean; onOpen: () => void; onLeave: () => void }) {
  const { t } = useLanguage();
  const section = view.section!;
  const heading = useRef<HTMLDivElement>(null);
  useEffect(() => { heading.current?.focus(); window.scrollTo({ top: 0 }); }, [section.index]);
  return (
    <Panel>
      <div ref={heading} tabIndex={-1} className="outline-hidden">
        <p className="font-bold">{t('examTrainer.sectionOf', { n: section.index + 1, total: section.total })}</p>
        <Heading>{t(`examTrainer.types.${section.type}`)}</Heading>
      </div>
      <p>{t(`examTrainer.howTo.${section.type}`)}</p>
      <p>{t('examTrainer.sectionTime', { minutes: section.seconds / 60 })}</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={onOpen} disabled={busy}>{t('examTrainer.startSection')}</Button>
        <Button variant="outline" onClick={onLeave}>{t('examTrainer.continueLater')}</Button>
      </div>
    </Panel>
  );
}

function OpenSection({ view, busy, onSubmit }: { view: ExamView; busy: boolean; onSubmit: (answers: Answers) => void }) {
  const { t } = useLanguage();
  const section = view.section!;
  const [answers, setAnswers] = useState<Answers>(() => readDraft(view));
  const [left, setLeft] = useState(section.secondsLeft);
  const sent = useRef(false);
  const latest = useRef({ answers, onSubmit, busy });
  useEffect(() => { latest.current = { answers, onSubmit, busy }; });

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const end = Date.now() + section.secondsLeft * 1000;
    const timer = setInterval(() => {
      const now = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(now);
      if (now === 0 && !sent.current) {
        sent.current = true; // once by itself; after a failed send the button stays usable
        if (!latest.current.busy) latest.current.onSubmit(latest.current.answers);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [section.secondsLeft]);

  const choose = (id: string, index: number) => {
    const next = { ...answers, [id]: index };
    setAnswers(next);
    try { sessionStorage.setItem(draftKey(view), JSON.stringify(next)); } catch { /* private mode: a reload loses the marks */ }
  };
  const open = section.items.filter((i) => answers[i.id] == null).length;
  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 rounded-neo border-3 border-neo-black bg-neo-yellow px-4 py-2 font-bold text-neo-black">
        <span>{t('examTrainer.sectionOf', { n: section.index + 1, total: section.total })}</span>
        <span role="timer" aria-label={t('examTrainer.timeLeft')} className="text-lg tabular-nums" dir="ltr">{clock(left)}</span>
      </div>
      <p role="status" className="sr-only">{left <= 30 && left > 0 ? t('examTrainer.almostOver') : ''}</p>
      <div className={section.passage ? 'grid items-start gap-4 lg:grid-cols-2' : 'flex flex-col gap-4'}>
        {section.passage && <Panel className="lg:sticky lg:top-16 lg:max-h-[80dvh] lg:overflow-y-auto"><PassageText passage={section.passage} /></Panel>}
        <div className="flex flex-col gap-4">
          {section.items.map((item, i) => (
            <Panel key={item.id}><Question item={item} number={i + 1} chosen={answers[item.id] ?? null} onChoose={(index) => choose(item.id, index)} /></Panel>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled={busy} onClick={() => onSubmit(answers)}>{t(section.index + 1 === section.total ? 'examTrainer.finishExam' : 'examTrainer.nextSection')}</Button>
            {open > 0 && <p className="font-bold text-neo-cream">{t('examTrainer.unanswered', { n: open })}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
