'use client';

import { useState, type ReactNode } from 'react';
import { BookOpen, Pencil, TriangleAlert } from 'lucide-react';
import { Dialog, DialogClose } from '@/components/ui/dialog';
import { NbDialogBody, NbDialogContent, NbDialogFooter, NbDialogHeader } from '@/components/teacher/nb/NbDialog';
import { NB_PRIMARY } from '@/components/teacher/nb/nbStyles';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { SPED_VOCAB_CAP, type ClassroomPresetId } from '@/lib/education/classroomPresets';
import type { VocabularyLesson } from '@/lib/supabase/education';
import { LessonPicker } from '../pickers/LessonPicker';
import { BoardLanguageChip } from '../pickers/BoardLanguageChip';
import { pluralKeyOf } from '@/lib/i18n/pluralKey';

export interface LobbyLessonStepProps {
  lessons: VocabularyLesson[];
  selectedLessonIds: string[];
  onChange: (ids: string[]) => void;
  classLanguage?: string | null;
  createHref: string;
  wordCount: number;
  boardLanguage?: string | null;
  activePreset: ClassroomPresetId | null;
  className?: string;
  /** Named first on the line, so the teacher sees which class is about to play. */
  classroomName?: string;
  /** The class picker, shown in the opened line (it renders nothing for one class). */
  classPicker?: ReactNode;
}

/**
 * The class and its word list: one confirm-at-a-glance line. The pickers open in a dialog (a full sheet on phones),
 * never inline: inline they grew the lobby's scroller and squeezed the Start panel to a sliver. The line is a
 * button even when nothing is chosen, so the empty state is one clear tap instead of a forced-open panel.
 */
export function LobbyLessonStep({ lessons, selectedLessonIds, onChange, classLanguage, createHref, wordCount, boardLanguage, activePreset, className, classroomName, classPicker }: LobbyLessonStepProps) {
  const { t, language } = useLanguage();
  const [opened, setOpened] = useState(false);
  const missing = selectedLessonIds.length === 0 || wordCount === 0;
  const open = opened;
  const names = lessons.filter((l) => selectedLessonIds.includes(l.id)).map((l) => l.name).join(', ');

  return (
    <section data-testid="lobby-lesson-step" className={cn('flex flex-col gap-3', className)}>
      <button
        type="button"
        data-testid="lobby-lesson-toggle"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpened((v) => !v)}
        className={cn(
          'flex min-h-12 w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-neo border-2 px-3 py-1.5 text-start font-neo-body text-sm font-bold transition-colors',
          'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-edu-line focus-visible:ring-offset-2 focus-visible:ring-offset-edu-surface',
          missing
            ? 'border-neo-pink bg-edu-surface text-edu-ink'
            : 'border-edu-line bg-edu-surface text-edu-ink hover:border-edu-line',
          'border-s-[6px] border-s-neo-cyan hover:border-s-neo-cyan'
        )}
      >
        {missing ? (
          <TriangleAlert className="size-4 shrink-0 text-edu-pink-ink" strokeWidth={3} aria-hidden="true" />
        ) : (
          <BookOpen className="size-4 shrink-0 text-edu-ink/70" strokeWidth={2.5} aria-hidden="true" />
        )}
        <span
          {...(missing ? { 'data-testid': 'mode-picker-blocked', role: 'alert' } : {})}
          className="min-w-0 flex-[1_1_auto]"
          dir="auto"
        >
          {missing ? t('education.modePicker.needsLesson') : classroomName ? `${classroomName} · ${names}` : names}
        </span>
        {!missing && (
          <span className="shrink-0 font-normal text-edu-ink/70">{t(pluralKeyOf('education.classroomGame.words', wordCount, language), { count: wordCount })}</span>
        )}
        {boardLanguage && !missing && (
          <BoardLanguageChip language={boardLanguage} className="rounded-full border border-edu-line bg-transparent font-normal text-edu-ink/80" />
        )}
        <span className={cn('ms-auto inline-flex shrink-0 items-center gap-1 rounded-neo border-2 px-2.5 py-1 font-neo-body text-xs font-bold text-edu-ink', missing ? 'border-neo-pink' : 'border-edu-line')}>
          {t(missing ? 'eduShell.host.changeList' : classPicker ? 'eduShell.host.gameOptionsChange' : 'eduShell.host.changeList')}
          <Pencil className="size-3.5" strokeWidth={3} aria-hidden="true" />
        </span>
      </button>

      <Dialog open={open} onOpenChange={setOpened}>
        <NbDialogContent size="lg" phone="full">
          <NbDialogHeader
            icon={<BookOpen className="size-6" strokeWidth={3} aria-hidden="true" />}
            title={t('education.classroomGame.selectLessons')}
            description={classroomName}
            closeLabel={t('common.close')}
          />
          <NbDialogBody data-testid="lobby-lesson-body" className="flex flex-col gap-3 py-3 sm:py-4">
            {classPicker}
            <LessonPicker
              mode="multi"
              compact
              lessons={lessons}
              selectedIds={selectedLessonIds}
              onChange={onChange}
              classLanguage={classLanguage}
              createHref={createHref}
            />
            {activePreset === 'sped' && wordCount > SPED_VOCAB_CAP && (
              <p className="font-neo-body text-xs text-edu-ink/60" data-testid="sped-vocab-cap-note">
                {t('teacher.classroom.support.vocabCapNote', { count: SPED_VOCAB_CAP })}
              </p>
            )}
          </NbDialogBody>
          <NbDialogFooter className="sm:justify-between">
            <p className="font-neo-body text-sm font-bold text-edu-ink/80">
              {t(pluralKeyOf('education.classroomGame.words', wordCount, language), { count: wordCount })}
            </p>
            <DialogClose data-testid="lobby-lesson-done" disabled={missing} className={cn(NB_PRIMARY, 'w-full sm:w-auto sm:min-w-40 disabled:opacity-50')}>
              {t('eduShell.host.listDone')}
            </DialogClose>
          </NbDialogFooter>
        </NbDialogContent>
      </Dialog>
    </section>
  );
}

export default LobbyLessonStep;
