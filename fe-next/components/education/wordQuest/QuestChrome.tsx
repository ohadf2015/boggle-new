'use client';

import type { ReactNode } from 'react';
import { Bean, Crown, Flame, Flower2, Leaf, Sprout, Star, X, type LucideIcon } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { EDU_FOCUS } from '@/components/education/eduNeoStyles';
import type { Strength } from '@/lib/education/wordMemory';
import { cn } from '@/lib/utils';
import { useQuestMotion } from './useQuestMotion';

export const QUEST_MASCOT = {
  detective: '/mascot/explorer-nobg.webp',
  fill: '/mascot/hello-nobg.webp',
  cheer: '/mascot/bridge-cheer-nobg.webp',
} as const;

export const QUEST_PRIMARY = cn('edu-btn edu-btn-primary min-h-14 w-full text-xl font-black', EDU_FOCUS);
export const QUEST_SECONDARY = cn('edu-btn min-h-11 text-base font-black', EDU_FOCUS);

/** Full-height sky page over the app chrome; nothing scrolls but the end screen's word list. */
export function QuestFrame({ testId, header, children }: { testId: string; header?: ReactNode; children: ReactNode }) {
  return (
    <div data-testid={testId} className="fixed inset-0 z-40 flex h-[100dvh] flex-col overflow-hidden bg-edu-page text-edu-ink">
      {header}
      <main className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:max-w-2xl lg:justify-center lg:pb-10">
        {children}
      </main>
    </div>
  );
}

function Chip({ children, label, testId }: { children: ReactNode; label: string; testId: string }) {
  return (
    <span
      data-testid={testId}
      aria-label={label}
      className="inline-flex h-9 shrink-0 items-center gap-1 rounded-neo border-[3px] border-edu-line bg-edu-surface px-2 font-neo-display text-base font-black tabular-nums shadow-edu-lip-sm"
    >
      {children}
    </span>
  );
}

/** Top bar: leave button, then whatever the screen shows beside it. */
export function QuestHeader({ onExit, children }: { onExit: () => void; children?: ReactNode }) {
  const { t } = useLanguage();
  return (
    <header className="mx-auto flex w-full max-w-xl items-center gap-2 px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] lg:max-w-2xl">
      <button
        type="button"
        onClick={onExit}
        data-testid="quest-exit"
        aria-label={t('wordQuest.exit', 'Leave the quest')}
        className={cn('grid size-11 shrink-0 place-items-center rounded-neo text-edu-ink', EDU_FOCUS)}
      >
        <X aria-hidden className="size-7" strokeWidth={3} />
      </button>
      {children}
    </header>
  );
}

export function QuestHud({ done, total, combo, stars, onExit }: { done: number; total: number; combo: number; stars: number; onExit: () => void }) {
  const { t } = useLanguage();
  const { anim } = useQuestMotion();
  const ratio = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <QuestHeader onExit={onExit}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={t('wordQuest.progress', 'Quest progress')}
        className="h-5 min-w-0 flex-1 overflow-hidden rounded-full border-[3px] border-edu-line bg-edu-surface"
      >
        <div
          className="h-full origin-left bg-neo-pink transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none rtl:origin-right"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
      <span className="shrink-0 font-neo-display text-lg font-black tabular-nums" data-testid="quest-count">
        {done}/{total}
      </span>
      {combo >= 2 && (
        <Chip testId="quest-combo" label={t('wordQuest.combo', '{count} in a row', { count: combo })}>
          <Flame aria-hidden className="size-4 fill-neo-orange text-edu-orange-ink" strokeWidth={2.5} />
          <span key={combo} dir="ltr" data-testid="quest-combo-count" className={cn('inline-block text-edu-orange-ink', anim('pop'))}>×{combo}</span>
        </Chip>
      )}
      <Chip testId="quest-stars" label={t('wordQuest.stars', '{count} stars', { count: stars })}>
        <Star aria-hidden className="size-4 fill-neo-lime text-neo-black" strokeWidth={2.5} />
        <span key={stars} className={cn('inline-block', anim('pop'))}>{stars}</span>
      </Chip>
    </QuestHeader>
  );
}

/** Small pink/cyan pill naming the task, like the mockups' "CLUE". */
export function QuestTag({ icon: Icon, children, tone = 'pink' }: { icon: LucideIcon; children: ReactNode; tone?: 'pink' | 'cyan' }) {
  return (
    <span
      className={cn(
        'mx-auto inline-flex items-center gap-1.5 rounded-neo border-[3px] border-neo-black px-3 py-0.5 font-neo-display text-sm font-black uppercase text-neo-black',
        tone === 'pink' ? 'bg-neo-pink' : 'bg-neo-cyan',
      )}
    >
      <Icon aria-hidden className="size-4" strokeWidth={3} />
      {children}
    </span>
  );
}

const STAGE_ICON: Record<Strength, { icon: LucideIcon; tone: string }> = {
  seed: { icon: Bean, tone: 'bg-edu-tile' },
  sprout: { icon: Sprout, tone: 'bg-neo-lime' },
  plant: { icon: Leaf, tone: 'bg-neo-cyan' },
  flower: { icon: Flower2, tone: 'bg-neo-pink' },
  gold: { icon: Crown, tone: 'bg-neo-yellow' },
};

export function StageBadge({ strength }: { strength: Strength }) {
  const { t } = useLanguage();
  const { icon: Icon, tone } = STAGE_ICON[strength];
  const label = t(`wordQuest.stage.${strength}`, strength);
  return (
    <span data-testid={`quest-stage-${strength}`} className="inline-flex min-w-0 items-center gap-1 font-neo-body text-sm font-bold">
      <span className={cn('grid size-7 shrink-0 place-items-center rounded-full border-2 border-neo-black text-neo-black', tone)}>
        <Icon aria-hidden className="size-4" strokeWidth={2.5} />
      </span>
      <span className="truncate">{label}</span>
    </span>
  );
}
