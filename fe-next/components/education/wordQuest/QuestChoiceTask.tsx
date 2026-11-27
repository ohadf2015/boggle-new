'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BookOpen, Check, Circle, Search, Square, Triangle, X, type LucideIcon } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { EDU_FOCUS } from '@/components/education/eduNeoStyles';
import { BLANK } from '@/lib/education/vocabFocus';
import { textDir } from '@/lib/education/wordQuest/questLetters';
import type { QuestTask } from '@/lib/education/wordQuest/questPlan';
import type { Language } from '@/shared/types/game';
import { cn } from '@/lib/utils';
import { QUEST_MASCOT, QUEST_PRIMARY, QuestTag } from './QuestChrome';
import { useQuestMotion } from './useQuestMotion';

const MARKS: Array<{ icon: LucideIcon; tone: string }> = [
  { icon: Triangle, tone: 'bg-neo-lime' },
  { icon: Circle, tone: 'bg-neo-pink' },
  { icon: Square, tone: 'bg-neo-cyan' },
];

/** The example with the blank filled by the word itself, highlighted. */
function ContextSentence({ sentence, word, sweep }: { sentence: string; word: string; sweep: string }) {
  const [before, ...rest] = sentence.split(BLANK);
  return (
    <>
      {before}
      <mark className="relative isolate rounded-neo bg-transparent px-1 font-black uppercase text-neo-black">
        <span aria-hidden data-testid="quest-marker" className={cn('absolute inset-0 -z-10 rounded-neo bg-neo-yellow', sweep)} />
        {word}
      </mark>
      {rest.join(BLANK)}
    </>
  );
}

/** Recognise (word → meaning) and Word Detective (sentence → meaning): pick one of three, then see the definition. */
export function QuestChoiceTask({
  task,
  language,
  onAnswer,
  onNext,
}: {
  task: QuestTask;
  language: Language;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
}) {
  const { t } = useLanguage();
  const { anim } = useQuestMotion();
  const [picked, setPicked] = useState<number | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const detective = task.type === 'detective' && !!task.sentence;
  const answered = picked !== null;
  const correct = picked === task.answerIndex;
  const dir = textDir(language, task.sentence ?? task.word);

  useEffect(() => {
    if (answered) nextRef.current?.focus();
  }, [answered]);

  const pick = (i: number) => {
    if (answered) return;
    setPicked(i);
    onAnswer(i === task.answerIndex);
  };

  return (
    <div data-testid={detective ? 'quest-detective' : 'quest-meaning'} className="flex min-h-0 flex-1 flex-col gap-3 pt-1 lg:flex-none">
      {detective ? (
        <QuestTag icon={Search}>{t('wordQuest.detective.tag', 'Clue')}</QuestTag>
      ) : (
        <QuestTag icon={BookOpen} tone="cyan">{t('wordQuest.meaning.tag', 'Meaning')}</QuestTag>
      )}

      <div className="edu-card relative px-4 py-4 pe-16 sm:pe-24">
        {detective ? (
          <p dir={dir} data-testid="quest-sentence" className="font-neo-display text-xl font-bold leading-snug sm:text-2xl">
            <ContextSentence sentence={task.sentence!} word={task.word} sweep={anim('sweep')} />
          </p>
        ) : (
          <p dir={dir} translate="no" className="break-words font-neo-display text-4xl font-black uppercase leading-tight [overflow-wrap:anywhere]">
            {task.word}
          </p>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element -- static mascot art */}
        <img
          src={QUEST_MASCOT.detective}
          alt=""
          className="pointer-events-none absolute -end-2 -top-5 size-20 object-contain sm:size-28"
        />
      </div>

      <p aria-live="polite" className="min-h-[3.25rem] font-neo-display text-2xl font-black leading-tight">
        {!answered ? (
          detective ? (
            t('wordQuest.detective.question', 'What do you think {word} means?', { word: task.word })
          ) : (
            t('wordQuest.meaning.question', 'What does {word} mean?', { word: task.word })
          )
        ) : (
          <span data-testid="quest-reveal" className={cn('inline-block', anim('rise'), correct ? 'text-edu-lime-ink' : 'text-edu-pink-ink')}>
            {correct ? t('wordQuest.right', 'Yes!') : t('wordQuest.notQuite', 'Not quite.')}{' '}
            <span className="font-neo-body text-lg font-bold text-edu-ink">
              {t('wordQuest.meansReveal', '{word} means: {definition}', { word: task.word, definition: task.definition ?? '' })}
            </span>
          </span>
        )}
      </p>

      <ul className="flex flex-col gap-2.5">
        {task.options.map((option, i) => {
          const { icon: Icon, tone } = MARKS[i % MARKS.length];
          const isAnswer = i === task.answerIndex;
          const state = !answered ? 'idle' : isAnswer ? 'right' : i === picked ? 'wrong' : 'dim';
          const afterMiss = state === 'right' && !correct;
          const shake = state === 'wrong' ? anim('shake') : '';
          return (
            <li key={option}>
              <button
                type="button"
                data-testid={`quest-option-${i}`}
                data-state={state}
                data-anim={shake ? 'shake' : undefined}
                aria-disabled={answered}
                onClick={() => pick(i)}
                className={cn(
                  'edu-card relative isolate flex min-h-14 w-full items-center gap-3 px-3 py-2 text-start font-neo-display text-lg font-bold leading-tight',
                  EDU_FOCUS,
                  answered ? shake : anim('press'),
                  state === 'right' && 'text-neo-black',
                  state === 'wrong' && '!bg-neo-pink text-neo-black',
                  state === 'dim' && '[&>*]:opacity-55',
                )}
              >
                {state === 'right' && (
                  <span aria-hidden className={cn('absolute inset-0 -z-10 rounded-[0.8rem] bg-neo-lime', afterMiss && anim('revealLate'))} />
                )}
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-neo border-[3px] border-neo-black text-neo-black', tone)}>
                  {state === 'right' ? (
                    <Check
                      aria-hidden
                      data-testid="quest-check-pop"
                      className={cn('size-5', anim('pop'))}
                      style={{ '--d': afterMiss ? '220ms' : '0ms' } as CSSProperties}
                      strokeWidth={3.5}
                    />
                  ) : state === 'wrong' ? (
                    <X aria-hidden className="size-5" strokeWidth={3.5} />
                  ) : (
                    <Icon aria-hidden className="size-4 fill-neo-black" strokeWidth={3} />
                  )}
                </span>
                <span dir="auto" className="min-w-0 flex-1">{option}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto min-h-14 pt-1 lg:pt-4">
        {answered && (
          <button ref={nextRef} type="button" data-testid="quest-next" onClick={onNext} className={cn(QUEST_PRIMARY, anim('rise'))}>
            {t('wordQuest.next', 'Next')}
          </button>
        )}
      </div>
    </div>
  );
}
