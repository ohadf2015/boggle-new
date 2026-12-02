import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor, act, screen } from '@testing-library/react';
import React from 'react';
import type { QuestPlan } from '@/lib/education/wordQuest/questPlan';
import type { QuestOutcome } from '@/components/education/wordQuest/WordQuest';

type QuestProps = { plan: QuestPlan; onFinish: (r: Array<{ word: string; correct: boolean; kind: string }>) => Promise<QuestOutcome> };
const h = vi.hoisted(() => ({
  record: vi.fn(async (_body: unknown) => 25 as number | null),
  startSession: vi.fn(async (_type: string) => ({ success: true, sessionId: 'sess-1' })),
  questProps: [] as QuestProps[],
  memory: { data: undefined as unknown, isError: false, refetch: vi.fn(async () => ({ data: undefined as unknown })) },
  search: 'lesson=L2',
  lessons: [] as unknown[],
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(h.search),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'stu-1' } }) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string, f?: string) => f ?? k, language: 'en' }) }));
vi.mock('@/components/education/academyModes/useAuthedLessons', () => ({
  useAuthedLessons: () => ({ lessons: h.lessons, error: false, signedOut: false, retry: vi.fn() }),
}));
vi.mock('@/hooks/useWordMemory', () => ({ useWordMemory: () => h.memory }));
vi.mock('@/hooks/usePracticeSession', () => ({ usePracticeProgress: () => ({ startSession: h.startSession }) }));
vi.mock('@/components/education/PracticeSessionProvider', () => ({
  PracticeSessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  usePracticeSession: () => ({ streak: { currentStreak: 4 } }),
}));
vi.mock('@/components/education/academyModes/useRecordedXp', () => ({ useRecordedXp: () => h.record }));
vi.mock('@/components/education/wordQuest/WordQuest', () => ({
  WordQuest: (props: QuestProps) => {
    h.questProps.push(props);
    return <div data-testid="quest-mock" />;
  },
}));

import WordQuestPageClient from '../PageClient';

const WORDS = [
  { word: 'burrow', definition: 'a hole an animal digs', example: 'It hid in its ___.' },
  { word: 'nocturnal', definition: 'active at night', example: 'Owls are ___.' },
  { word: 'migrate', definition: 'to move for the season', example: 'Birds ___ south.' },
];
const memWord = (lessonId: string, word: string, nextReviewDate: string, strength = 'sprout') => ({
  lessonId, word, strength, storedStrength: strength, due: false, nextReviewDate, lastReviewDate: '2000-01-01',
});
const last = () => h.questProps[h.questProps.length - 1];

describe('/student/quest', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.questProps.length = 0;
    h.search = 'lesson=L2';
    h.lessons = [
      { id: 'L1', name: 'One', language: 'en', words: WORDS },
      { id: 'L2', name: 'Two', language: 'en', words: WORDS },
    ];
    h.memory.data = undefined;
    h.memory.isError = false;
  });

  it('waits for the word memory before planning (no plan a late read could reorder)', async () => {
    render(<WordQuestPageClient />);
    await new Promise((r) => setTimeout(r, 20));
    expect(h.questProps).toHaveLength(0);
    expect(screen.getByTestId('quest-loading')).toBeTruthy();
  });

  it('plans over the lesson the home card named, with that lesson’s memory only', async () => {
    h.memory.data = { today: '', dueCount: 1, lessons: [], words: [memWord('L2', 'migrate', '2000-01-01'), memWord('L1', 'burrow', '2000-01-01', 'gold')] };
    render(<WordQuestPageClient />);
    await waitFor(() => expect(h.questProps.length).toBeGreaterThan(0));
    expect(last().plan.lessonId).toBe('L2');
    expect(last().plan.words.find((w) => w.word === 'migrate')?.source).toBe('due');
    expect(last().plan.words.find((w) => w.word === 'burrow')?.before).toBe('seed');
  });

  it('still plans when the memory read failed (every word is new)', async () => {
    h.memory.isError = true;
    render(<WordQuestPageClient />);
    await waitFor(() => expect(h.questProps.length).toBeGreaterThan(0));
    expect(last().plan.tasks.length).toBeGreaterThan(0);
  });

  it('records one daily_quest session with every answer, then reads the stages back', async () => {
    h.memory.data = { today: '', dueCount: 0, lessons: [], words: [] };
    h.memory.refetch.mockResolvedValueOnce({ data: { words: [memWord('L2', 'burrow', '2999-01-01', 'sprout')] } });
    render(<WordQuestPageClient />);
    await waitFor(() => expect(h.questProps.length).toBeGreaterThan(0));
    const results = [
      { word: 'burrow', correct: false, kind: 'recognise' },
      { word: 'burrow', correct: true, kind: 'recognise' },
    ];
    let outcome: QuestOutcome | undefined;
    await act(async () => {
      outcome = await last().onFinish(results);
    });
    expect(h.startSession).toHaveBeenCalledWith('daily_quest');
    expect(h.record).toHaveBeenCalledWith({ type: 'daily_quest', sessionId: 'sess-1', cardsReviewed: 2, cardsCorrect: 1, wordResults: results });
    expect(outcome?.xp).toBe(25);
    expect(outcome?.streak).toBe(4);
    expect(outcome?.after?.burrow).toBe('sprout');
    expect(outcome?.tree).toMatchObject({ userId: 'stu-1', before: { points: 0 }, after: { points: 1, stage: 'seed' } });
  });

  it('reports an unsaved quest when the session cannot start', async () => {
    h.memory.data = { today: '', dueCount: 0, lessons: [], words: [] };
    h.startSession.mockResolvedValueOnce({ success: false, sessionId: '' });
    render(<WordQuestPageClient />);
    await waitFor(() => expect(h.questProps.length).toBeGreaterThan(0));
    let outcome: QuestOutcome | undefined;
    await act(async () => {
      outcome = await last().onFinish([{ word: 'burrow', correct: true, kind: 'spell' }]);
    });
    expect(outcome).toEqual({ xp: null, streak: null, after: null });
    expect(h.record).not.toHaveBeenCalled();
  });

  it('shows no tree growth when the memory was unreadable at the start (no false growth from zero)', async () => {
    h.memory.isError = true;
    h.memory.refetch.mockResolvedValueOnce({ data: { words: [memWord('L2', 'burrow', '2999-01-01', 'gold')] } });
    render(<WordQuestPageClient />);
    await waitFor(() => expect(h.questProps.length).toBeGreaterThan(0));
    let outcome: QuestOutcome | undefined;
    await act(async () => {
      outcome = await last().onFinish([{ word: 'burrow', correct: true, kind: 'spell' }]);
    });
    expect(outcome?.tree).toBeNull();
    expect(outcome?.after).toBeNull();
  });

  it('shows a friendly empty state when no lesson has words', async () => {
    h.lessons = [{ id: 'L1', name: 'Empty', language: 'en', words: [] }];
    h.memory.data = { today: '', dueCount: 0, lessons: [], words: [] };
    render(<WordQuestPageClient />);
    await waitFor(() => expect(screen.getByTestId('quest-empty')).toBeTruthy());
  });
});
