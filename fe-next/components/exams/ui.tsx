'use client';

import type { ReactNode } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import type { PublicItem, PublicPassage } from '@/lib/exams/types';
import { errorKey } from './api';

export const Panel = ({ children, className }: { children: ReactNode; className?: string }) => (
  <section className={cn('flex flex-col gap-3 rounded-neo border-3 border-neo-black bg-neo-cream p-4 text-neo-black shadow-hard', className)}>{children}</section>
);

export const Heading = ({ children }: { children: ReactNode }) => <h2 className="font-neo-display text-xl font-black">{children}</h2>;

export function ErrorNote({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t } = useLanguage();
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-neo border-3 border-neo-black bg-neo-yellow p-3 text-neo-black">
      <p className="text-base font-bold">{t(errorKey(error))}</p>
      {onRetry && <button type="button" onClick={onRetry} className="min-h-11 font-bold underline">{t('examTrainer.retry')}</button>}
    </div>
  );
}

export const Loading = () => {
  const { t } = useLanguage();
  return <p role="status" className="py-8 text-center font-bold text-neo-cream">{t('examTrainer.loading')}</p>;
};

/** Exam text is English whatever the interface language. */
export const PassageText = ({ passage }: { passage: PublicPassage }) => (
  <article lang="en" dir="ltr" className="flex max-w-prose flex-col gap-3 text-start text-base leading-relaxed">
    <h3 className="text-lg font-bold">{passage.title}</h3>
    {passage.text.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
  </article>
);

/** The blank is read out as a word, not as four underscores. */
function Stem({ text }: { text: string }) {
  const { t } = useLanguage();
  const [before, after] = text.split('____');
  if (after === undefined) return <>{text}</>;
  return <>{before}<span aria-hidden="true" className="inline-block w-20 border-b-3 border-neo-black align-baseline" /><span className="sr-only">{t('examTrainer.blank')}</span>{after}</>;
}

interface QuestionProps {
  item: PublicItem;
  number?: number;
  chosen: number | null;
  onChoose?: (index: number) => void;
  /** Set once marked: the right option's position. */
  correctIndex?: number;
  explanation?: string;
}

export function Question({ item, number, chosen, onChoose, correctIndex, explanation }: QuestionProps) {
  const { t } = useLanguage();
  const marked = correctIndex !== undefined;
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="float-start w-full text-start text-lg leading-snug" lang="en" dir="ltr">
        {number !== undefined && <span className="me-2 font-black">{number}.</span>}<Stem text={item.stem} />
      </legend>
      {item.options.map((option, i) => {
        const right = marked && i === correctIndex;
        const wrong = marked && i === chosen && !right;
        return (
          <label key={i} lang="en" dir="ltr" className={cn(
            'flex min-h-11 items-start gap-3 rounded-neo border-3 border-neo-black bg-neo-white p-3 text-start text-base',
            'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-neo-purple',
            !marked && 'cursor-pointer has-[:checked]:bg-neo-cyan', right && 'bg-neo-lime', wrong && 'bg-neo-pink',
          )}>
            <input type="radio" name={`q-${item.id}`} className="mt-1 size-5 shrink-0 accent-neo-black [color-scheme:light]" checked={chosen === i}
              disabled={marked || !onChoose} onChange={() => onChoose?.(i)} />
            <span className="min-w-0 flex-1">{option}</span>
            {(right || wrong) && <span lang={undefined} className="text-sm font-black">{t(right ? 'examTrainer.markRight' : 'examTrainer.markWrong')}</span>}
          </label>
        );
      })}
      {marked && chosen === null && <p className="text-sm font-bold">{t('examTrainer.leftBlank')}</p>}
      {explanation && <p lang="he" dir="rtl" className="max-w-prose text-start text-base leading-relaxed">{explanation}</p>}
    </fieldset>
  );
}
