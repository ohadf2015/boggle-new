import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import type { QuestPlan, QuestTask } from '@/lib/education/wordQuest/questPlan';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, fallback?: unknown, params?: Record<string, unknown>) => {
      const p = (typeof fallback === 'object' ? fallback : params) as Record<string, unknown> | undefined;
      return p ? `${key}(${Object.values(p).join(',')})` : key;
    },
    language: 'en',
  }),
}));
const sfx = { playComboSound: vi.fn(), playWordRejectedSound: vi.fn(), playQuestCompleteSound: vi.fn(), setGameActive: vi.fn() };
vi.mock('@/contexts/SoundEffectsContext', () => ({ useSoundEffects: () => sfx }));
const capture = vi.fn();
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: (...a: unknown[]) => capture(...a) } }));

import { WordQuest } from '../WordQuest';

const base = { source: 'new' as const, sentence: null, decoys: [], retry: 0 };
const meaning = (id: string, word: string, definition: string): QuestTask => ({
  ...base, id, type: 'meaning', word, definition, options: [definition, 'wrong one', 'wrong two'], answerIndex: 0,
});
const PLAN: QuestPlan = {
  lessonId: 'L1',
  language: 'en',
  words: [
    { word: 'owl', source: 'new', before: 'seed' },
    { word: 'bat', source: 'due', before: 'sprout' },
    { word: 'fox', source: 'due', before: 'plant' },
    { word: 'elk', source: 'weak', before: 'plant' },
  ],
  tasks: [meaning('a', 'owl', 'hoots'), meaning('b', 'bat', 'flies at night'), meaning('c', 'fox', 'red hunter'), meaning('d', 'elk', 'big deer')],
};

beforeEach(() => {
  capture.mockReset();
});

const DEFINITIONS = new Set(PLAN.tasks.map((t) => t.definition));
const pick = (right: boolean) => {
  const options = screen.getAllByTestId(/^quest-option-/);
  fireEvent.click(options.find((o) => DEFINITIONS.has(o.textContent ?? '') === right)!);
};
const answer = (right: boolean) => {
  pick(right);
  fireEvent.click(screen.getByTestId('quest-next'));
};

describe('WordQuest', () => {
  it('starts from an intro that names the words, and fires one start event', () => {
    render(<WordQuest plan={PLAN} onExit={vi.fn()} onFinish={vi.fn()} />);
    expect(screen.getByTestId('quest-intro').textContent).toContain('owl');
    fireEvent.click(screen.getByTestId('quest-start'));
    expect(capture).toHaveBeenCalledWith('student_quest_started', { tasks: 4, words: 4, new_words: 1, due_words: 2 });
    expect(screen.getByTestId('quest-count').textContent).toBe('0/4');
  });

  it('brings a missed word back later and sends every answer, in order, with its kind', async () => {
    let resolve!: (v: { xp: number | null; streak: number | null; after: Record<string, 'seed' | 'sprout' | 'plant' | 'flower' | 'gold'> | null }) => void;
    const onFinish = vi.fn(() => new Promise<Parameters<typeof resolve>[0]>((r) => { resolve = r; }));
    render(<WordQuest plan={PLAN} onExit={vi.fn()} onFinish={onFinish} />);
    fireEvent.click(screen.getByTestId('quest-start'));
    answer(false);
    expect(screen.getByTestId('quest-count').textContent).toBe('1/5');
    expect(capture).toHaveBeenCalledWith('student_quest_task_answered', { task: 'meaning', kind: 'recognise', correct: false, retry: false, hints: 0 });
    answer(true);
    answer(true);
    answer(true);
    answer(true);
    expect(onFinish).toHaveBeenCalledTimes(1);
    const results = (onFinish.mock.calls[0] as unknown as [Array<{ word: string; correct: boolean; kind: string }>])[0];
    expect(results.map((r) => `${r.word}:${r.correct}:${r.kind}`)).toEqual([
      'owl:false:recognise', 'bat:true:recognise', 'fox:true:recognise', 'owl:true:recognise', 'elk:true:recognise',
    ]);
    expect(screen.getByTestId('quest-xp-pending')).toBeTruthy();

    await act(async () => resolve({ xp: 24, streak: 3, after: { owl: 'sprout', bat: 'sprout', fox: 'plant', elk: 'plant' } }));
    expect(screen.getByTestId('quest-xp').textContent).toContain('24');
    expect(screen.getByTestId('quest-streak').textContent).toContain('3');
    const owl = screen.getByTestId('quest-word-owl');
    expect(owl.dataset.grew).toBe('true');
    expect(owl.querySelector('[data-testid="quest-stage-seed"]')).toBeTruthy();
    expect(owl.querySelector('[data-testid="quest-stage-sprout"]')).toBeTruthy();
    expect(screen.getByTestId('quest-word-fox').dataset.grew).toBe('false');
    expect(capture).toHaveBeenCalledWith('student_quest_completed', { tasks: 5, correct: 4, xp_saved: true });
  });

  it('says when the XP could not be saved, and still shows the words', async () => {
    const onFinish = vi.fn(async () => ({ xp: null, streak: null, after: null }));
    render(<WordQuest plan={{ ...PLAN, tasks: PLAN.tasks.slice(0, 1) }} onExit={vi.fn()} onFinish={onFinish} />);
    fireEvent.click(screen.getByTestId('quest-start'));
    pick(true);
    await act(async () => fireEvent.click(screen.getByTestId('quest-next')));
    expect(screen.getByTestId('quest-xp-failed')).toBeTruthy();
    expect(screen.getByTestId('quest-word-owl')).toBeTruthy();
  });

  it('spends a star on a hint and earns one per right answer', () => {
    const fill: QuestTask = { ...base, id: 'f', type: 'fill', word: 'owl', definition: 'hoots', sentence: 'An ___.', options: [], answerIndex: -1, decoys: ['x', 'z'] };
    render(<WordQuest plan={{ ...PLAN, tasks: [PLAN.tasks[1], fill] }} onExit={vi.fn()} onFinish={vi.fn(async () => ({ xp: 0, streak: 0, after: null }))} />);
    fireEvent.click(screen.getByTestId('quest-start'));
    const stars = () => screen.getByTestId('quest-stars').textContent;
    const start = Number(stars());
    answer(true);
    expect(Number(stars())).toBe(start + 1);
    fireEvent.click(screen.getByTestId('quest-hint'));
    expect(Number(stars())).toBe(start);
  });
});
