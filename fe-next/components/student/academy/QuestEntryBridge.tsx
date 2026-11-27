'use client';

import { useEffect } from 'react';
import { useWordMemory } from '@/hooks/useWordMemory';
import { utcDay } from '@/lib/education/practiceStreak';
import { pickQuestLesson, questDueCount } from '@/lib/education/wordQuest/questPlan';

export interface QuestEntry {
  lessonId: string | null;
  /** Due words in that lesson; null while unknown (never shown as 0). */
  due: number | null;
}

/** The lesson the Daily Quest will open and its due count, chosen exactly as the quest page chooses. */
export function QuestEntryBridge({
  lessons,
  onEntry,
}: {
  /** Memoised by the caller: a new array re-runs the pick. */
  lessons: ReadonlyArray<{ id: string; wordCount: number }>;
  onEntry: (entry: QuestEntry | null) => void;
}) {
  const { data, isError } = useWordMemory();
  useEffect(() => {
    if (!data && !isError) return;
    const words = data?.words ?? [];
    const today = utcDay(Date.now());
    const lessonId = pickQuestLesson(lessons, words, today);
    onEntry(lessonId ? { lessonId, due: data ? questDueCount(lessonId, words, today) : null } : null);
  }, [data, isError, lessons, onEntry]);
  useEffect(() => () => onEntry(null), [onEntry]);
  return null;
}
