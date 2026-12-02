'use client';

/**
 * /[locale]/student/quest[?lesson=<id>] — Daily Quest over one lesson's words.
 * The plan waits for the server word memory (or its failure) so a late read
 * never reorders a dealt quest. One quest = one `daily_quest` practice session:
 * the PATCH scores it with the flashcard XP rules and feeds every answer to the
 * word memory; the stages shown afterwards are read back from the server.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuthedLessons } from '@/components/education/academyModes/useAuthedLessons';
import { useRecordedXp } from '@/components/education/academyModes/useRecordedXp';
import { PracticeSessionProvider, usePracticeSession } from '@/components/education/PracticeSessionProvider';
import { usePracticeProgress } from '@/hooks/usePracticeSession';
import { useWordMemory } from '@/hooks/useWordMemory';
import { WordQuest, type QuestOutcome } from '@/components/education/wordQuest/WordQuest';
import { QuestLoading, QuestNotice } from '@/components/education/wordQuest/QuestStates';
import { toVocabularyWords } from '@/lib/education/practiceWordShape';
import { utcDay } from '@/lib/education/practiceStreak';
import { pickQuestLesson, planQuest, questAfterStrengths, type QuestPlan } from '@/lib/education/wordQuest/questPlan';
import type { WordMemoryResponse } from '@/lib/education/wordMemoryRead';
import { wordTree, type WordTree } from '@/lib/education/wordTree/wordTree';
import type { WordResult } from '@/lib/education/wordMemory';
import type { Language } from '@/shared/types/game';

const NOT_SAVED: QuestOutcome = { xp: null, streak: null, after: null };

function QuestSession({
  plan,
  userId,
  before,
  onExit,
  refetchMemory,
}: {
  plan: QuestPlan;
  userId: string;
  /** The whole tree when the quest was dealt; null when the memory could not be read then. */
  before: WordTree | null;
  onExit: () => void;
  refetchMemory: () => Promise<{ data?: WordMemoryResponse }>;
}) {
  const { startSession } = usePracticeProgress(plan.lessonId);
  const record = useRecordedXp();
  const { streak } = usePracticeSession();
  const streakRef = useRef(streak?.currentStreak ?? null);
  useEffect(() => {
    streakRef.current = streak?.currentStreak ?? null;
  }, [streak]);

  const onFinish = async (results: WordResult[]): Promise<QuestOutcome> => {
    const started = await startSession('daily_quest');
    if (!started.success) return NOT_SAVED;
    const xp = await record({
      type: 'daily_quest',
      sessionId: started.sessionId,
      cardsReviewed: results.length,
      cardsCorrect: results.filter((r) => r.correct).length,
      wordResults: results,
    });
    if (xp === null) return NOT_SAVED;
    const fresh = await refetchMemory().then((r) => r.data ?? null, () => null);
    return {
      xp,
      streak: streakRef.current,
      after: fresh && before ? questAfterStrengths(plan, fresh.words) : null,
      tree: fresh && before ? { userId, before, after: wordTree(fresh.words) } : null,
    };
  };

  return <WordQuest plan={plan} onExit={onExit} onFinish={onFinish} />;
}

export default function WordQuestPageClient() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const router = useRouter();
  const lessonParam = useSearchParams()?.get('lesson') || null;
  const { lessons, error, signedOut, retry } = useAuthedLessons();
  const userId = user?.id;
  const memory = useWordMemory(undefined, !!userId && lessons !== null);
  const memoryData = memory.data;
  const memoryFailed = memory.isError;

  const [plan, setPlan] = useState<QuestPlan | null>(null);
  const [before, setBefore] = useState<WordTree | null>(null);
  const buildPlan = useCallback(() => {
    // Plan only once the memory answered (or failed): a late read must not reorder a dealt quest.
    const memoryWords = memoryData?.words ?? (memoryFailed ? [] : null);
    if (!userId || lessons === null || memoryWords === null) return;
    const today = utcDay(Date.now());
    setBefore(memoryData ? wordTree(memoryData.words) : null);
    const shaped = lessons.map((l) => ({ id: l.id, language: (l.language || 'en') as Language, words: toVocabularyWords(l.words) }));
    const lessonId = pickQuestLesson(shaped.map((l) => ({ id: l.id, wordCount: l.words.length })), memoryWords, today, lessonParam);
    const lesson = shaped.find((l) => l.id === lessonId);
    setPlan(
      lesson
        ? planQuest({ lesson, memory: memoryWords.filter((w) => w.lessonId === lesson.id), today, seed: Math.floor(Math.random() * 1_000_000) })
        : { lessonId: '', language: 'en', words: [], tasks: [] },
    );
  }, [userId, lessons, memoryData, memoryFailed, lessonParam]);
  useEffect(() => {
    if (!plan) buildPlan();
  }, [plan, buildPlan]);

  const onExit = () => router.push(`/${language}/student`);

  if (signedOut) {
    return (
      <QuestNotice
        testId="quest-signed-out"
        heading={t('wordQuest.signedOutTitle', 'Join your class to start quests')}
        body={t('wordQuest.signedOutBody', 'Your quest is built from your class words. Sign in or join a class first.')}
        action={{ label: t('eg2Fix.review.joinClass', 'Join a class'), onClick: () => router.push(`/${language}/join`) }}
        onExit={onExit}
      />
    );
  }
  if (error) {
    return (
      <QuestNotice
        testId="quest-load-error"
        heading={t('wordQuest.loadErrorTitle', "Couldn't load your words")}
        body={t('wordQuest.loadErrorBody', 'Check your connection and try again.')}
        action={{ label: t('wordQuest.retry', 'Try again'), onClick: retry }}
        onExit={onExit}
      />
    );
  }
  if (!user || !plan) return <QuestLoading onExit={onExit} />;
  if (plan.tasks.length === 0) {
    return (
      <QuestNotice
        testId="quest-empty"
        heading={t('wordQuest.emptyTitle', 'No words yet')}
        body={t('wordQuest.emptyBody', 'When your teacher adds a lesson, your daily quest will be ready here.')}
        onExit={onExit}
      />
    );
  }

  return (
    <PracticeSessionProvider studentId={user.id} lessonId={plan.lessonId}>
      <QuestSession plan={plan} userId={user.id} before={before} onExit={onExit} refetchMemory={memory.refetch} />
    </PracticeSessionProvider>
  );
}
