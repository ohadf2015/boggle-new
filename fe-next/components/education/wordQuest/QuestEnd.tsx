'use client';

import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, Flame, Sparkles, Target } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { DirectionalIcon } from '@/components/ui/DirectionalIcon';
import { STRENGTHS, type Strength } from '@/lib/education/wordMemory';
import type { QuestWord } from '@/lib/education/wordQuest/questPlan';
import type { WordTree } from '@/lib/education/wordTree/wordTree';
import { QuestTreeGrowth } from '@/components/education/wordTree/QuestTreeGrowth';
import { cn } from '@/lib/utils';
import { CelebrationBurst } from '@/components/education/motion/CelebrationBurst';
import { QUEST_MASCOT, QUEST_PRIMARY, StageBadge } from './QuestChrome';
import { useQuestMotion } from './useQuestMotion';

export interface QuestOutcome {
  /** Server XP; null when the quest could not be saved. */
  xp: number | null;
  streak: number | null;
  /** Each word's stage after the quest, from the server word memory (null when it could not be read). */
  after: Record<string, Strength> | null;
  /** The student's whole word tree before and after this quest (null when the memory could not be read back). */
  tree?: { userId: string; before: WordTree; after: WordTree } | null;
}

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

function Stat({ testId, icon, children, tone = 'bg-edu-surface', order }: { testId: string; icon: ReactNode; children: ReactNode; tone?: string; order: number }) {
  const { anim } = useQuestMotion();
  return (
    <span
      data-testid={testId}
      style={delay(order * 90)}
      className={cn('inline-flex min-h-10 items-center gap-1.5 rounded-neo border-[3px] border-neo-black px-3 font-neo-display text-base font-black text-neo-black shadow-edu-lip-sm', tone, anim('pop'))}
    >
      {icon}
      {children}
    </span>
  );
}

export function QuestEnd({
  words,
  correct,
  total,
  outcome,
  onDone,
}: {
  words: readonly QuestWord[];
  correct: number;
  total: number;
  /** undefined while the quest is still being saved. */
  outcome: QuestOutcome | undefined;
  onDone: () => void;
}) {
  const { t } = useLanguage();
  const { anim } = useQuestMotion();
  const grew = (w: QuestWord) => {
    const after = outcome?.after?.[w.word];
    return !!after && STRENGTHS.indexOf(after) > STRENGTHS.indexOf(w.before);
  };
  const grownCount = words.filter(grew).length;

  return (
    <div data-testid="quest-end" className="flex min-h-0 flex-1 flex-col gap-3 pt-2 lg:flex-none">
      <div className="relative flex items-center gap-3">
        <div className="relative grid size-24 shrink-0 place-items-center">
          <span aria-hidden className="edu-rays-gold absolute inset-0 rounded-full border-[3px] border-neo-black" />
          {/* eslint-disable-next-line @next/next/no-img-element -- static mascot art */}
          <img src={QUEST_MASCOT.cheer} alt="" className={cn('relative size-20 object-contain', anim('pop'))} />
          <CelebrationBurst playing={!!outcome && outcome.xp !== null} burstKey="quest-end" />
        </div>
        <div className="min-w-0">
          <h1 className="font-neo-display text-3xl font-black leading-tight">{t('wordQuest.end.title', 'Quest complete!')}</h1>
          <p className="font-neo-body text-base font-bold">
            {outcome?.after
              ? t('wordQuest.end.grew', '{count} words grew today', { count: grownCount })
              : t('wordQuest.end.practised', 'You practised {count} words', { count: words.length })}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {outcome === undefined ? (
          <Stat order={0} testId="quest-xp-pending" icon={<Sparkles aria-hidden className="size-4" />}>{t('wordQuest.end.saving', 'Saving…')}</Stat>
        ) : outcome.xp === null ? (
          <Stat order={0} testId="quest-xp-failed" tone="bg-neo-pink" icon={<Sparkles aria-hidden className="size-4" />}>{t('wordQuest.end.notSaved', "Couldn't save this time")}</Stat>
        ) : (
          <Stat order={0} testId="quest-xp" tone="bg-neo-lime" icon={<Sparkles aria-hidden className="size-4" />}>
            <bdi dir="ltr">{t('wordQuest.end.xp', '+{xp} XP', { xp: outcome.xp })}</bdi>
          </Stat>
        )}
        {outcome?.streak ? (
          <Stat order={1} testId="quest-streak" tone="bg-neo-yellow" icon={<Flame aria-hidden className="size-4 fill-neo-orange" />}>
            {t('wordQuest.end.streak', '{count}-day streak', { count: outcome.streak })}
          </Stat>
        ) : null}
        <Stat order={2} testId="quest-correct" icon={<Target aria-hidden className="size-4" />}>{t('wordQuest.end.correct', '{correct}/{total} right', { correct, total })}</Stat>
      </div>

      {outcome?.tree && <QuestTreeGrowth userId={outcome.tree.userId} before={outcome.tree.before} after={outcome.tree.after} />}

      <section aria-labelledby="quest-words-title" className="edu-card flex min-h-0 flex-col px-3 py-2">
        <h2 id="quest-words-title" className="font-neo-display text-lg font-black">{t('wordQuest.end.wordsTitle', 'Your words')}</h2>
        <ul className="min-h-0 flex-1 divide-y-2 divide-edu-line/15 overflow-y-auto">
          {words.map((w, row) => {
            const after = outcome?.after?.[w.word];
            const changed = !!after && after !== w.before;
            return (
              <li key={w.word} data-testid={`quest-word-${w.word}`} data-grew={grew(w) ? 'true' : 'false'} className={cn('flex items-center gap-2 py-1.5', grew(w) && 'font-black')}>
                <span dir="auto" translate="no" className="min-w-0 flex-1 truncate font-neo-display text-lg font-bold">{w.word}</span>
                <span className={cn(anim('dim'), changed && 'opacity-45')}>
                  <StageBadge strength={w.before} />
                </span>
                {changed && (
                  <span data-testid="quest-word-grow" style={delay(320 + row * 90)} className={cn('inline-flex items-center gap-2', anim('pop'))}>
                    <DirectionalIcon icon={ArrowRight} className="size-4 shrink-0" />
                    <StageBadge strength={after} />
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <button type="button" data-testid="quest-done" onClick={onDone} className={cn(QUEST_PRIMARY, 'mt-auto')}>
        {t('academy.modes.backToAcademy', 'Back to Academy')}
      </button>
    </div>
  );
}
