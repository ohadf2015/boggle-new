'use client';

import Link from 'next/link';
import { Droplet } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { EDU_FOCUS } from '@/components/education/eduNeoStyles';
import { StageBadge } from '@/components/education/wordQuest/QuestChrome';
import { STRENGTHS } from '@/lib/education/wordMemory';
import type { WordMemoryWord } from '@/lib/education/wordMemoryRead';
import type { WordTree } from '@/lib/education/wordTree/wordTree';
import { cn } from '@/lib/utils';
import { WordTreeArt } from './WordTreeArt';

/**
 * One plant per word (a word taught in two lessons is one plant: it needs water if
 * either copy is due, and shows its stronger stage). Due words first, then the strongest.
 */
export function gardenOrder(words: readonly WordMemoryWord[]): WordMemoryWord[] {
  const byWord = new Map<string, WordMemoryWord>();
  for (const w of words) {
    const k = w.word.trim().toLocaleLowerCase();
    const prev = byWord.get(k);
    if (!prev) byWord.set(k, w);
    else {
      const stronger = STRENGTHS.indexOf(w.strength) > STRENGTHS.indexOf(prev.strength) ? w : prev;
      byWord.set(k, { ...stronger, due: prev.due || w.due });
    }
  }
  return [...byWord.values()].sort((a, b) => Number(b.due) - Number(a.due) || STRENGTHS.indexOf(b.strength) - STRENGTHS.indexOf(a.strength) || a.word.localeCompare(b.word));
}

export function WordGardenSheet({
  open,
  onOpenChange,
  words,
  tree,
  questHref,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  words: readonly WordMemoryWord[];
  tree: WordTree;
  questHref: string;
}) {
  const { t } = useLanguage();
  const stage = t(`wordTree.stage.${tree.stage}`, tree.stage);
  const rows = gardenOrder(words);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="word-garden" closeButtonLabel={t('wordTree.garden.close', 'Close')} className="flex max-h-[88dvh] flex-col">
        <div className="flex items-center gap-3 border-b-2 border-edu-line/15 px-4 pb-3 pt-4">
          <WordTreeArt tree={tree} label={stage} className="w-20 shrink-0" />
          <div className="min-w-0 pe-8">
            <DialogTitle className="font-neo-display text-2xl font-black leading-tight">{t('wordTree.garden.title', 'Word Garden')}</DialogTitle>
            <DialogDescription className="font-neo-body text-sm font-bold text-edu-ink">
              {t('wordTree.growing', '{count} words growing', { count: tree.growing })}
              {tree.dry > 0 && <> · {t('wordTree.needsWaterCount', '{count} need water', { count: tree.dry })}</>}
            </DialogDescription>
          </div>
        </div>
        {rows.length === 0 ? (
          <p data-testid="word-garden-empty" className="px-4 py-6 text-center font-neo-body text-base font-bold">
            {t('wordTree.garden.empty', 'Play a quest or a class game and your first words will sprout here.')}
          </p>
        ) : (
          <ul className="min-h-0 flex-1 divide-y-2 divide-edu-line/10 overflow-y-auto px-4">
            {rows.map((w) => (
              <li key={`${w.lessonId}:${w.word}`} data-testid="word-garden-row" data-due={w.due ? 'true' : 'false'} className="flex min-h-12 items-center gap-2 py-1.5">
                <span dir="auto" translate="no" className="min-w-0 flex-1 truncate font-neo-display text-lg font-bold">
                  {w.word}
                </span>
                {w.due && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-neo-black bg-neo-cyan px-2 py-0.5 font-neo-body text-xs font-black text-neo-black">
                    <Droplet aria-hidden className="size-3.5 fill-neo-cream" strokeWidth={2.5} />
                    {t('wordTree.needsWater', 'Needs water')}
                  </span>
                )}
                <StageBadge strength={w.strength} />
              </li>
            ))}
          </ul>
        )}
        <div className="border-t-2 border-edu-line/15 p-4">
          <Link href={questHref} data-testid="word-garden-quest" className={cn('edu-btn edu-btn-primary min-h-14 w-full text-xl font-black', EDU_FOCUS)}>
            {t('wordTree.garden.start', 'Start the quest')}
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
