'use client';

import { useEffect, useState } from 'react';
import { m } from 'framer-motion';
import { Grid3x3, Repeat2, Printer, type LucideIcon } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { CountUp, EDU_MOTION, useReducedMotionSafe } from '@/components/education/motion';
import { TONE_CLASS, ToneIcon } from '@/components/teacher/reports/masteryTones';
import type { CellTone } from '@/components/teacher/reports/masteryHeatmapView';
import {
  SAMPLE_STUDENTS,
  SAMPLE_WORD_COUNT,
  sampleClassAverage,
  sampleHardestWords,
  sampleMasteryGrid,
  splitSampleList,
  type SampleLevel,
} from '@/lib/education/pro/sampleClass';
import { cn } from '@/lib/utils';

export const STAGE_SCENE_MS = 4200;

const TONE: Record<SampleLevel, CellTone> = { mastered: 'solid', learning: 'shaky', struggling: 'missed' };

interface SceneProps {
  names: string[];
  words: string[];
  still: boolean;
}

const pop = (still: boolean, delay: number) => ({
  initial: still ? false : ({ scale: 0.4 } as const),
  animate: { scale: 1 },
  transition: { ...EDU_MOTION.spring.pop, delay },
});

function HeatmapScene({ names, words, still }: SceneProps) {
  const { t } = useLanguage();
  const grid = sampleMasteryGrid();
  const order = sampleHardestWords();
  const stuck = SAMPLE_STUDENTS.findIndex((s) => s.trend === 'down');
  return (
    <div className="flex h-full flex-col justify-between gap-2">
      <div className="grid grid-cols-[minmax(0,2.3fr)_repeat(4,minmax(0,1fr))] items-center gap-1 sm:gap-1.5">
        <span />
        {names.map((n) => <span key={n} className="truncate text-center text-[11px] font-bold sm:text-xs text-edu-ink">{n}</span>)}
        {order.map((w, r) => (
          <div key={words[w]} className="contents">
            <span dir="auto" className={cn('truncate text-xs font-black text-edu-ink sm:text-sm', r === 0 && 'underline decoration-neo-pink decoration-4 underline-offset-2')}>{words[w]}</span>
            {names.map((n, s) => {
              const tone = TONE[grid[s][w]];
              return (
                <m.span
                  key={n}
                  data-testid="pro-stage-cell"
                  className={cn('grid h-9 place-items-center rounded-neo border-2', TONE_CLASS[tone])}
                  {...pop(still, 0.15 + r * 0.14 + s * 0.05)}
                >
                  <ToneIcon tone={tone} />
                </m.span>
              );
            })}
          </div>
        ))}
      </div>
      <m.p
        className="self-start rounded-neo border-2 border-neo-black bg-neo-pink px-2.5 py-1 text-sm font-black text-neo-black"
        {...pop(still, 1.25)}
      >
        {t('eg2Pro.sample.stuckOn', { name: names[stuck], word: words[order[0]] })}
      </m.p>
    </div>
  );
}

const ROUNDS = [
  { days: 1, count: 3, tone: 'missed' },
  { days: 3, count: 2, tone: 'shaky' },
  { days: 7, count: 1, tone: 'solid' },
] as const;

function PracticeScene({ words, still }: SceneProps) {
  const { t } = useLanguage();
  const order = sampleHardestWords();
  return (
    <ol className="flex h-full flex-col justify-around gap-2">
      {ROUNDS.map((round, r) => (
        <li key={round.days} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2">
          <span className="rounded-neo border-2 border-neo-black bg-neo-yellow px-1 py-1.5 text-center font-neo-display text-sm font-black text-neo-black">
            {t('eg2Pro.sample.inDays', { days: round.days })}
          </span>
          <span className="flex min-h-14 flex-wrap content-center items-center gap-1.5 rounded-neo border-2 border-edu-line bg-edu-tile px-2 py-1.5">
            {order.slice(0, round.count).map((w, i) => (
              <m.span
                key={w}
                dir="auto"
                className={cn('inline-flex items-center gap-1 rounded-neo border-2 px-2 py-0.5 text-sm font-black', TONE_CLASS[round.tone])}
                initial={still ? false : { y: -44, scale: 0.8 }}
                animate={{ y: 0, scale: 1 }}
                transition={{ ...EDU_MOTION.spring.pop, delay: 0.2 + r * 0.7 + i * 0.12 }}
              >
                <ToneIcon tone={round.tone} className="size-3.5" />
                {words[w]}
              </m.span>
            ))}
          </span>
        </li>
      ))}
    </ol>
  );
}

const barTone = (accuracy: number) => (accuracy >= 80 ? 'bg-neo-lime' : accuracy >= 60 ? 'bg-neo-cyan' : 'bg-neo-pink');

function ReportScene({ names, still }: SceneProps) {
  const { t } = useLanguage();
  return (
    <m.div
      className="flex h-full flex-col justify-between rounded-neo border-[3px] border-neo-black bg-edu-paper p-3 text-neo-black shadow-hard"
      initial={still ? false : { y: 36, rotate: -2 }}
      animate={{ y: 0, rotate: 0 }}
      transition={EDU_MOTION.spring.settle}
    >
      <div className="flex items-end justify-between gap-2 border-b-2 border-neo-black pb-2">
        <span className="min-w-0 text-sm font-black">{t('eg2Pro.sample.reportTitle', { className: t('eg2Pro.sample.className') })}</span>
        <span className="shrink-0 font-neo-display text-4xl font-black leading-none"><CountUp to={sampleClassAverage()} durationMs={900} format={(n) => `${n}%`} /></span>
      </div>
      <ul className="space-y-2.5 py-2">
        {SAMPLE_STUDENTS.map((s, i) => (
          <li key={names[i]} className="grid grid-cols-[4rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-sm font-bold">
            <span className="truncate">{names[i]}</span>
            <span className="h-4 overflow-hidden rounded-full border-2 border-neo-black">
              <m.span
                className={cn('block h-full origin-left rtl:origin-right', barTone(s.accuracy))}
                style={{ width: `${s.accuracy}%` }}
                initial={still ? false : { scaleX: 0.04 }}
                animate={{ scaleX: 1 }}
                transition={{ ...EDU_MOTION.spring.settle, delay: 0.3 + i * 0.12 }}
              />
            </span>
            <span className="text-end tabular-nums">{s.accuracy}%</span>
          </li>
        ))}
      </ul>
      <span className="inline-flex items-center gap-1.5 text-xs font-bold"><Printer className="size-4 shrink-0" aria-hidden="true" />{t('eg2Pro.sample.print')}</span>
    </m.div>
  );
}

const SCENES: Array<{ id: string; icon: LucideIcon; on: string; Scene: (p: SceneProps) => React.JSX.Element }> = [
  { id: 'See', icon: Grid3x3, on: 'bg-neo-pink', Scene: HeatmapScene },
  { id: 'Practice', icon: Repeat2, on: 'bg-neo-yellow', Scene: PracticeScene },
  { id: 'Report', icon: Printer, on: 'bg-neo-cyan', Scene: ReportScene },
];

/** Three Pro screens on sample data. Plays through once, then waits for a tap. */
export function ProStage({ className }: { className?: string }) {
  const { t } = useLanguage();
  const still = useReducedMotionSafe();
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const playing = auto && !still && step < SCENES.length;
  const scene = step % SCENES.length;

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setStep((s) => s + 1), STAGE_SCENE_MS);
    return () => clearTimeout(id);
  }, [playing, step]);

  const names = splitSampleList(t('eg2Pro.sample.students'), SAMPLE_STUDENTS.length, t('eg2Pro.sample.student'));
  const words = splitSampleList(t('eg2Pro.sample.words'), SAMPLE_WORD_COUNT, '#');
  const { Scene } = SCENES[scene];

  return (
    <section data-testid="pro-stage" aria-label={t('eg2Pro.strip.title')} className={cn('flex min-w-0 flex-col rounded-neo-lg border-[3px] border-neo-black bg-edu-tile p-3', className)}>
        <div role="tablist" aria-label={t('eg2Pro.strip.title')} className="mb-3 grid min-w-0 grid-cols-3 gap-1.5">
          {SCENES.map(({ id, icon: Icon, on }, i) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`pro-stage-tab-${id}`}
              aria-selected={i === scene}
              aria-controls="pro-stage-panel"
              onClick={() => { setAuto(false); setStep(i); }}
              className={cn(
                'relative inline-flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 overflow-hidden whitespace-nowrap rounded-neo border-2 border-neo-black px-1 py-1 text-xs leading-tight sm:text-sm font-black text-neo-black transition-transform active:scale-[0.97] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan',
                i === scene ? on : 'bg-edu-paper',
              )}
            >
              <Icon className="size-4 shrink-0" strokeWidth={2.75} aria-hidden="true" />
              {t(`eg2Pro.stage.tab${id}`)}
              {playing && i === scene ? (
                <m.span
                  key={step}
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-1 origin-left bg-neo-black rtl:origin-right"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: STAGE_SCENE_MS / 1000, ease: 'linear' }}
                />
              ) : null}
            </button>
          ))}
        </div>
      <div id="pro-stage-panel" role="tabpanel" aria-labelledby={`pro-stage-tab-${SCENES[scene].id}`} className="h-[17.5rem]">
        <Scene key={`${step}-${still}`} names={names} words={words} still={still} />
      </div>
      <p className="mt-2 text-end text-xs font-bold text-edu-ink/75">{t('eg2Pro.sample.badge')}</p>
    </section>
  );
}
