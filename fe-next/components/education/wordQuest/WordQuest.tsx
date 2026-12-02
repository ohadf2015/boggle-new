'use client';

/**
 * Daily Quest: a short mixed session over one lesson's words (plan from
 * lib/education/wordQuest/questPlan). Every answer is kept, in order, with
 * its engine kind; `onFinish` records them and resolves to the server's XP and
 * the words' stages afterwards.
 */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, m, useIsPresent } from 'framer-motion';
import posthog from '@/lib/analytics/lazyPosthog';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { QUEST_TASK_KIND, requeueWrong, type QuestPlan } from '@/lib/education/wordQuest/questPlan';
import type { ReviewKind, WordResult } from '@/lib/education/wordMemory';
import { cn } from '@/lib/utils';
import { QUEST_MASCOT, QUEST_PRIMARY, QuestFrame, QuestHeader, QuestHud } from './QuestChrome';
import { QuestChoiceTask } from './QuestChoiceTask';
import { QuestFillTask } from './QuestFillTask';
import { QuestEnd, type QuestOutcome } from './QuestEnd';
import { useQuestMotion } from './useQuestMotion';

export type { QuestOutcome } from './QuestEnd';

const START_STARS = 3;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const TASK_CLASS = 'flex min-h-0 flex-1 flex-col lg:flex-none';

/** Incoming task rises in; the outgoing one leaves fast and never takes a tap while it fades. */
function TaskSlide({ children }: { children: ReactNode }) {
  const present = useIsPresent();
  return (
    <m.div
      className={TASK_CLASS}
      data-testid="quest-task-slide"
      inert={!present}
      style={{ pointerEvents: present ? undefined : 'none' }}
      initial={{ opacity: 0, transform: 'translateY(8px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.22, ease: EASE_OUT } }}
      exit={{ opacity: 0, transform: 'translateY(-6px)', transition: { duration: 0.15, ease: EASE_OUT } }}
    >
      {children}
    </m.div>
  );
}

export function WordQuest({
  plan,
  onExit,
  onFinish,
}: {
  plan: QuestPlan;
  onExit: () => void;
  onFinish: (results: WordResult[]) => Promise<QuestOutcome>;
}) {
  const { t } = useLanguage();
  const { reduced, anim } = useQuestMotion();
  const sfx = useSoundEffects();
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>('intro');
  const [tasks, setTasks] = useState(plan.tasks);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<WordResult[]>([]);
  const [requeues, setRequeues] = useState(0);
  const [combo, setCombo] = useState(0);
  const [stars, setStars] = useState(START_STARS);
  const [outcome, setOutcome] = useState<QuestOutcome | undefined>(undefined);
  const shownAt = useRef(0);
  const { setGameActive } = sfx;

  useEffect(() => {
    setGameActive?.(true);
    return () => setGameActive?.(false);
  }, [setGameActive]);

  useEffect(() => {
    shownAt.current = Date.now();
  }, [index, phase]);

  const start = () => {
    posthog.capture('student_quest_started', {
      tasks: plan.tasks.length,
      words: plan.words.length,
      new_words: plan.words.filter((w) => w.source === 'new').length,
      due_words: plan.words.filter((w) => w.source === 'due').length,
    });
    setPhase('play');
  };

  const record = (correct: boolean, kind: ReviewKind, hints = 0) => {
    const task = tasks[index];
    const ms = Math.min(600_000, Math.max(0, Date.now() - shownAt.current));
    setResults((r) => [...r, { word: task.word, correct, kind, ms }]);
    posthog.capture('student_quest_task_answered', { task: task.type, kind, correct, retry: task.retry > 0, hints });
    if (correct) {
      const run = combo + 1;
      setCombo(run);
      void sfx.playComboSound?.(run);
      if (hints === 0) setStars((s) => s + 1);
      return;
    }
    setCombo(0);
    sfx.playWordRejectedSound?.();
    const next = requeueWrong(tasks, index, requeues);
    if (next !== tasks) {
      setTasks(next);
      setRequeues((n) => n + 1);
    }
  };

  const advance = () => {
    if (index + 1 < tasks.length) {
      setIndex(index + 1);
      return;
    }
    setPhase('done');
    sfx.playQuestCompleteSound?.();
    const correct = results.filter((r) => r.correct).length;
    void onFinish(results).then(
      (o) => {
        setOutcome(o);
        posthog.capture('student_quest_completed', { tasks: results.length, correct, xp_saved: o.xp !== null });
      },
      () => {
        setOutcome({ xp: null, streak: null, after: null });
        posthog.capture('student_quest_completed', { tasks: results.length, correct, xp_saved: false });
      },
    );
  };

  if (phase === 'intro') {
    const newWords = new Set(plan.words.filter((w) => w.source === 'new').map((w) => w.word));
    return (
      <QuestFrame
        testId="quest-screen"
        header={<QuestHeader onExit={onExit} />}
      >
        <div data-testid="quest-intro" className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- static mascot art */}
          <img src={QUEST_MASCOT.detective} alt="" className="size-36 object-contain" />
          <h1 className="font-neo-display text-4xl font-black leading-tight">{t('wordQuest.title', 'Daily quest')}</h1>
          <p className="font-neo-body text-lg font-bold">
            {t('wordQuest.intro.summary', '{count} quick tasks · about 5 minutes', { count: plan.tasks.length })}
          </p>
          <ul className="flex max-h-40 flex-wrap justify-center gap-1.5 overflow-hidden" translate="no">
            {plan.words.map((w, i) => (
              <li
                key={w.word}
                dir="auto"
                style={{ '--i': i } as CSSProperties}
                className={cn('edu-tile inline-flex items-center gap-1 px-2.5 py-1 font-neo-display text-base font-black', anim('rise'))}
              >
                {w.word}
                {newWords.has(w.word) && (
                  <span className="rounded-neo bg-neo-cyan px-1 text-xs font-black uppercase text-neo-black">{t('wordQuest.intro.new', 'New')}</span>
                )}
              </li>
            ))}
          </ul>
          <button type="button" data-testid="quest-start" onClick={start} className={cn(QUEST_PRIMARY, 'mt-2')}>
            {t('wordQuest.intro.start', 'Start the quest')}
          </button>
        </div>
      </QuestFrame>
    );
  }

  if (phase === 'done') {
    return (
      <QuestFrame testId="quest-screen">
        <QuestEnd words={plan.words} correct={results.filter((r) => r.correct).length} total={results.length} outcome={outcome} onDone={onExit} />
      </QuestFrame>
    );
  }

  const task = tasks[index];
  const body =
    task.type === 'fill' ? (
      <QuestFillTask
        task={task}
        language={plan.language}
        stars={stars}
        onSpendStar={() => setStars((s) => Math.max(0, s - 1))}
        onAnswer={(r) => record(r.correct, r.kind, r.hintsUsed)}
        onNext={advance}
      />
    ) : (
      <QuestChoiceTask task={task} language={plan.language} onAnswer={(ok) => record(ok, QUEST_TASK_KIND[task.type])} onNext={advance} />
    );
  return (
    <QuestFrame testId="quest-screen" header={<QuestHud done={index} total={tasks.length} combo={combo} stars={stars} onExit={onExit} />}>
      {reduced ? (
        <div key={task.id} data-testid="quest-task-slide" className={cn(TASK_CLASS, anim('rise'))}>
          {body}
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <TaskSlide key={task.id}>{body}</TaskSlide>
        </AnimatePresence>
      )}
    </QuestFrame>
  );
}
