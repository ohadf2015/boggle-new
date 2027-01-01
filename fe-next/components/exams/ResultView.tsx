'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { scalePosition } from '@/lib/exams/format';
import type { ExamView } from '@/lib/exams/server/service';
import { Heading, PassageText, Panel, Question } from './ui';

/** The range is the answer; the middle point is only marked on it. */
export function RangeBar({ low, high, point }: { low: number; high: number; point: number }) {
  const { t } = useLanguage();
  const at = (v: number) => `${scalePosition(v)}%`;
  return (
    <div dir="ltr" role="img" aria-label={t('examTrainer.rangeAria', { low, high, point })} className="pb-6 pt-1">
      <div className="relative h-6 rounded-neo border-3 border-neo-black bg-neo-white">
        <div className="absolute inset-y-0 bg-neo-cyan" style={{ left: at(low), right: `calc(100% - ${at(high)})` }} />
        <div className="absolute -inset-y-1 w-1 -translate-x-1/2 bg-neo-black" style={{ left: at(point) }} />
        {[50, 100, 150].map((v) => (
          <span key={v} className="absolute top-full mt-1 text-sm tabular-nums" style={v === 50 ? { left: 0 } : v === 150 ? { right: 0 } : { left: '50%', transform: 'translateX(-50%)' }}>{v}</span>
        ))}
      </div>
    </div>
  );
}

export function ResultView({ result }: { result: NonNullable<ExamView['result']> }) {
  const { t } = useLanguage();
  const { prediction: p } = result;
  return (
    <div className="flex flex-col gap-4">
      <Panel>
        <p className="w-fit rounded-neo border-3 border-neo-black bg-neo-yellow px-3 py-1 font-black">{t('examTrainer.notProven')}</p>
        <Heading>{t('examTrainer.predictedRange')}</Heading>
        <p className="font-neo-display text-4xl font-black tabular-nums"><bdi dir="ltr">{p.low}–{p.high}</bdi></p>
        <RangeBar low={p.low} high={p.high} point={p.point} />
        <p className="max-w-prose">{t('examTrainer.rangeMeaning')}</p>
        <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-t-3 border-neo-black pt-3">
          <dt>{t('examTrainer.correctAnswers')}</dt><dd className="font-bold tabular-nums"><bdi dir="ltr">{result.correct}/{result.total}</bdi></dd>
          <dt>{t('examTrainer.middle')}</dt><dd className="font-bold tabular-nums">{p.point}</dd>
          {p.baseline !== null && <><dt>{t('examTrainer.plainVersion')}</dt><dd className="font-bold tabular-nums">{p.baseline}</dd></>}
        </dl>
        {!result.countable && <p className="max-w-prose font-bold">{t('examTrainer.notCountable')}</p>}
        <p className="max-w-prose">{t('examTrainer.exemptionNote')}</p>
      </Panel>
      <h2 className="font-neo-display text-2xl font-black text-neo-cream">{t('examTrainer.review')}</h2>
      {result.review.map((section, n) => (
        <Panel key={n}>
          <Heading>{t('examTrainer.sectionOf', { n: n + 1, total: result.review.length })}: {t(`examTrainer.types.${section.type}`)}</Heading>
          {section.late && <p className="font-bold">{t('examTrainer.lateSection')}</p>}
          {section.passage && (
            <details>
              <summary className="min-h-11 cursor-pointer py-2 font-bold">{t('examTrainer.showPassage')}</summary>
              <PassageText passage={section.passage} />
            </details>
          )}
          {section.items.map((item, i) => (
            <div key={item.id} className="border-t-3 border-neo-black pt-4">
              <Question item={item} number={i + 1} chosen={item.chosen} correctIndex={item.correctIndex} explanation={item.explanation} />
            </div>
          ))}
        </Panel>
      ))}
    </div>
  );
}
