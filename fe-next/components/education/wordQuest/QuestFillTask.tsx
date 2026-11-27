'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lightbulb, Sparkles, Star } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { EDU_FOCUS } from '@/components/education/eduNeoStyles';
import { BLANK } from '@/lib/education/vocabFocus';
import { fnv1aHash, mulberry32 } from '@/lib/rng/seededRandom';
import { buildTileBank, matchTypedTile, sameLetter, slotsOf, textDir } from '@/lib/education/wordQuest/questLetters';
import { fillAnswer, type QuestTask } from '@/lib/education/wordQuest/questPlan';
import type { ReviewKind } from '@/lib/education/wordMemory';
import type { Language } from '@/shared/types/game';
import { cn } from '@/lib/utils';
import { QUEST_MASCOT, QUEST_PRIMARY, QUEST_SECONDARY, QuestTag } from './QuestChrome';

const GIVEN = 'given';
const TILE = 'edu-tile font-neo-display font-black uppercase leading-none';

function BlankSentence({ sentence }: { sentence: string }) {
  const { t } = useLanguage();
  const [before, ...rest] = sentence.split(BLANK);
  return (
    <>
      {before}
      <span role="img" aria-label={t('wordQuest.fill.blank', 'blank')} className="mx-1 inline-block w-20 border-b-4 border-edu-line align-baseline" />
      {rest.join(BLANK)}
    </>
  );
}

/** Fill the sentence: build the missing word from letter tiles (first letter given, two decoys). */
export function QuestFillTask({
  task,
  language,
  stars,
  onSpendStar,
  onAnswer,
  onNext,
}: {
  task: QuestTask;
  language: Language;
  stars: number;
  onSpendStar: () => void;
  onAnswer: (result: { correct: boolean; kind: ReviewKind; hintsUsed: number }) => void;
  onNext: () => void;
}) {
  const { t } = useLanguage();
  const slots = useMemo(() => slotsOf(task.word), [task.word]);
  const letters = useMemo(() => slots.filter((s) => !s.fixed).map((s) => s.char), [slots]);
  const letterAt = useMemo(() => {
    let k = -1;
    return slots.map((s) => (s.fixed ? -1 : ++k));
  }, [slots]);
  const bank = useMemo(() => buildTileBank(task.word, task.decoys, mulberry32(fnv1aHash(task.id))), [task.word, task.decoys, task.id]);
  const charOf = useCallback((id: string | null, i: number) => (id === GIVEN ? letters[i] : bank.find((b) => b.id === id)?.char ?? ''), [bank, letters]);

  const [placed, setPlaced] = useState<(string | null)[]>(() => letters.map((_, i) => (i === 0 ? GIVEN : null)));
  const [locked, setLocked] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [hints, setHints] = useState(0);
  const [result, setResult] = useState<boolean | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const used = new Set(placed);
  const free = bank.filter((b) => !used.has(b.id));
  const full = placed.every((p) => p !== null);
  const isRight = (i: number) => sameLetter(charOf(placed[i], i), letters[i]);
  const hintSlot = placed.findIndex((p, i) => !locked.has(i) && !(p && isRight(i)));
  const dir = textDir(language, task.word);

  useEffect(() => {
    if (result !== null) nextRef.current?.focus();
  }, [result]);

  const place = useCallback((id: string) => {
    setPlaced((prev) => {
      const at = prev.indexOf(null);
      if (at < 0 || prev.includes(id)) return prev;
      const next = prev.slice();
      next[at] = id;
      return next;
    });
  }, []);

  const unplace = (i: number) => {
    if (result !== null || locked.has(i)) return;
    setPlaced((prev) => prev.map((p, j) => (j === i ? null : p)));
  };

  const removeLast = useCallback(() => {
    setPlaced((prev) => {
      for (let i = prev.length - 1; i > 0; i--) if (prev[i] && !locked.has(i)) return prev.map((p, j) => (j === i ? null : p));
      return prev;
    });
  }, [locked]);

  const hint = () => {
    if (result !== null || stars <= 0 || hintSlot < 0) return;
    const want = letters[hintSlot];
    const tile =
      free.find((b) => sameLetter(b.char, want)) ??
      bank.find((b) => sameLetter(b.char, want) && placed.some((p, j) => p === b.id && !locked.has(j) && !isRight(j)));
    if (!tile) return;
    setPlaced((prev) => prev.map((p, j) => (j === hintSlot ? tile.id : p === tile.id ? null : p)));
    setLocked((prev) => new Set([...prev, hintSlot]));
    setHints((h) => h + 1);
    onSpendStar();
  };

  const check = useCallback(() => {
    if (result !== null || !full) return;
    const correct = letters.every((l, i) => sameLetter(charOf(placed[i], i), l));
    const outcome = fillAnswer({ correct, hintsUsed: hints, revealedAll: hints >= letters.length - 1 });
    setResult(outcome.correct);
    onAnswer({ ...outcome, hintsUsed: hints });
  }, [result, full, letters, charOf, placed, hints, onAnswer]);

  useEffect(() => {
    if (result !== null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        removeLast();
      } else if (e.key === 'Enter' && !(document.activeElement instanceof HTMLButtonElement)) {
        e.preventDefault();
        check();
      } else if (e.key.length === 1 && e.key.trim()) {
        const tile = matchTypedTile(e.key, free);
        if (tile) {
          e.preventDefault();
          place(tile.id);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [result, free, place, removeLast, check]);

  const spoken = letters.map((l, i) => (result === null ? charOf(placed[i], i) || '_' : l)).join(' ');

  return (
    <div data-testid="quest-fill" className="flex min-h-0 flex-1 flex-col gap-2.5 pt-1 lg:flex-none">
      <div className="relative flex justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- static mascot art */}
        <img src={QUEST_MASCOT.fill} alt="" className="pointer-events-none absolute -bottom-3 start-0 size-14 object-contain sm:size-16" />
        <QuestTag icon={Sparkles}>{t('wordQuest.fill.tag', 'Fill the sentence')}</QuestTag>
      </div>

      <div className="edu-card px-4 py-4">
        <p dir={textDir(language, task.sentence ?? task.definition ?? task.word)} data-testid="quest-fill-prompt" className="text-center font-neo-display text-2xl font-bold leading-snug">
          {task.sentence ? (
            <BlankSentence sentence={task.sentence} />
          ) : task.definition ? (
            t('wordQuest.fill.buildMeaning', 'Build the word that means: {definition}', { definition: task.definition })
          ) : (
            t('wordQuest.fill.unscramble', 'Unscramble the word')
          )}
        </p>
      </div>

      {task.sentence && task.definition && (
        <p className="flex items-center justify-center gap-1.5 text-center font-neo-body text-sm font-bold">
          <Lightbulb aria-hidden className="size-4 shrink-0 fill-neo-yellow" strokeWidth={2.5} />
          <span dir="auto">{t('wordQuest.fill.means', 'means: {definition}', { definition: task.definition })}</span>
        </p>
      )}

      <div dir={dir} data-testid="quest-slots" className="flex items-center justify-center gap-1" translate="no">
        {slots.map((s, si) => {
          if (s.fixed) {
            return s.char.trim() ? (
              <span key={si} aria-hidden className="font-neo-display text-2xl font-black">{s.char}</span>
            ) : (
              <span key={si} aria-hidden className="w-3 shrink-0" />
            );
          }
          const i = letterAt[si];
          const shown = result === null ? charOf(placed[i], i) : letters[i];
          const wrong = result === false && !isRight(i);
          return (
            <button
              key={si}
              type="button"
              data-testid={`quest-slot-${i}`}
              disabled={result !== null || locked.has(i) || !placed[i]}
              onClick={() => unplace(i)}
              aria-label={shown ? t('wordQuest.fill.slotFilled', 'Letter {n}: {letter}', { n: i + 1, letter: shown }) : t('wordQuest.fill.slotEmpty', 'Letter {n}: empty', { n: i + 1 })}
              className={cn(
                TILE,
                'h-11 min-w-0 max-w-12 flex-1 basis-0 text-[clamp(1rem,5vw,1.5rem)] disabled:cursor-default',
                EDU_FOCUS,
                !shown && 'bg-edu-surface',
                locked.has(i) && result === null && 'bg-neo-yellow',
                result === true && 'bg-neo-lime',
                wrong && 'bg-neo-pink',
              )}
            >
              {shown}
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {result === null
          ? t('wordQuest.fill.yourWord', 'Your word: {letters}', { letters: spoken })
          : result
            ? t('wordQuest.right', 'Yes!')
            : t('wordQuest.fill.answerWas', 'The word was {word}', { word: task.word })}
      </p>

      <div dir={dir} className="flex flex-wrap justify-center gap-2" data-testid="quest-bank">
        {bank.map((b) =>
          used.has(b.id) ? (
            <span key={b.id} aria-hidden className="size-[3.75rem] rounded-neo border-[3px] border-dashed border-edu-line/30" />
          ) : (
            <button
              key={b.id}
              type="button"
              data-testid="quest-tile"
              disabled={result !== null || full}
              onClick={() => place(b.id)}
              aria-label={t('wordQuest.fill.tile', 'Letter {letter}', { letter: b.char })}
              className={cn(TILE, 'size-[3.75rem] text-3xl transition-transform active:translate-y-0.5 motion-reduce:transition-none disabled:opacity-60', EDU_FOCUS)}
            >
              {b.char}
            </button>
          ),
        )}
      </div>

      <div className="mt-auto flex items-stretch gap-2 pt-1 lg:pt-4">
        {result === null ? (
          <>
            <button
              type="button"
              data-testid="quest-hint"
              onClick={hint}
              disabled={stars <= 0 || hintSlot < 0}
              aria-label={t('wordQuest.fill.hintAria', 'Hint: show the next letter (costs 1 star)')}
              className={cn(QUEST_SECONDARY, 'shrink-0 flex-col gap-0 px-4 leading-none disabled:opacity-50')}
            >
              <span className="flex items-center gap-1">
                <Star aria-hidden className="size-4 fill-neo-lime" strokeWidth={2.5} />
                {t('wordQuest.fill.hint', 'Hint')}
              </span>
              <span dir="ltr" className="text-xs font-bold">−1</span>
            </button>
            <button type="button" data-testid="quest-check" onClick={check} disabled={!full} className={cn(QUEST_PRIMARY, 'flex-1 disabled:opacity-60')}>
              {t('wordQuest.fill.check', 'Check')}
            </button>
          </>
        ) : (
          <button ref={nextRef} type="button" data-testid="quest-next" onClick={onNext} className={QUEST_PRIMARY}>
            {result ? t('wordQuest.next', 'Next') : t('wordQuest.fill.gotIt', 'Got it')}
          </button>
        )}
      </div>
    </div>
  );
}
