import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { QuestTask } from '@/lib/education/wordQuest/questPlan';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, fallback?: unknown, params?: Record<string, unknown>) => {
      const p = (typeof fallback === 'object' ? fallback : params) as Record<string, unknown> | undefined;
      return p ? `${key}(${Object.values(p).join(',')})` : key;
    },
    language: 'en',
  }),
}));

import { QuestChoiceTask } from '../QuestChoiceTask';
import { QuestFillTask } from '../QuestFillTask';

const task = (over: Partial<QuestTask>): QuestTask => ({
  id: 'q0',
  type: 'fill',
  word: 'owl',
  source: 'new',
  definition: 'a bird that hunts at night',
  sentence: 'An ___ hooted.',
  options: [],
  answerIndex: -1,
  decoys: ['x', 'z'],
  retry: 0,
  ...over,
});

const onAnswer = vi.fn();
const onNext = vi.fn();
const onSpendStar = vi.fn();
beforeEach(() => [onAnswer, onNext, onSpendStar].forEach((f) => f.mockReset()));

const slotText = () => screen.getAllByTestId(/^quest-slot-/).map((s) => s.textContent).join('');
const tap = (ch: string) => fireEvent.click(screen.getAllByTestId('quest-tile').find((el) => el.textContent === ch)!);

describe('Word Detective', () => {
  const detective = task({ type: 'detective', options: ['a loud noise', 'a bird that hunts at night', 'a kind of fish'], answerIndex: 1 });

  it('shows the sentence with the word in place, never the blank', () => {
    render(<QuestChoiceTask task={detective} language="en" onAnswer={onAnswer} onNext={onNext} />);
    const sentence = screen.getByTestId('quest-sentence');
    expect(sentence.textContent).toBe('An owl hooted.');
    expect(sentence.querySelector('mark')?.textContent).toBe('owl');
  });

  it('reports the pick, reveals the definition, then moves on', () => {
    render(<QuestChoiceTask task={detective} language="en" onAnswer={onAnswer} onNext={onNext} />);
    fireEvent.click(screen.getByTestId('quest-option-0'));
    expect(onAnswer).toHaveBeenCalledWith(false);
    expect(screen.getByTestId('quest-option-1').dataset.state).toBe('right');
    expect(screen.getByTestId('quest-reveal').textContent).toContain('a bird that hunts at night');
    fireEvent.click(screen.getByTestId('quest-option-1'));
    expect(onAnswer).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('quest-next'));
    expect(onNext).toHaveBeenCalled();
  });

  it('a meaning task shows the word itself, with no sentence', () => {
    render(<QuestChoiceTask task={{ ...detective, type: 'meaning' }} language="en" onAnswer={onAnswer} onNext={onNext} />);
    expect(screen.getByTestId('quest-meaning')).toBeTruthy();
    expect(screen.queryByTestId('quest-sentence')).toBeNull();
  });
});

describe('Fill the sentence', () => {
  const renderFill = (t: QuestTask, stars = 3, language: 'en' | 'he' = 'en') =>
    render(<QuestFillTask task={t} language={language} stars={stars} onSpendStar={onSpendStar} onAnswer={onAnswer} onNext={onNext} />);

  it('gives the first letter and deals the rest plus two decoys', () => {
    renderFill(task({}));
    expect(slotText()).toBe('o');
    expect(screen.getAllByTestId('quest-tile').map((t) => t.textContent).sort()).toEqual(['l', 'w', 'x', 'z']);
    expect(screen.getByTestId('quest-fill-prompt').textContent).toBe('An  hooted.');
  });

  it('a clean build is reported as spelling', () => {
    renderFill(task({}));
    tap('w');
    tap('l');
    fireEvent.click(screen.getByTestId('quest-check'));
    expect(onAnswer).toHaveBeenCalledWith({ correct: true, kind: 'spell', hintsUsed: 0 });
  });

  it('a wrong build shows the right word and reports a miss', () => {
    renderFill(task({}));
    tap('x');
    tap('l');
    fireEvent.click(screen.getByTestId('quest-check'));
    expect(onAnswer).toHaveBeenCalledWith({ correct: false, kind: 'spell', hintsUsed: 0 });
    expect(slotText()).toBe('owl');
  });

  it('tapping a placed letter sends it back', () => {
    renderFill(task({}));
    tap('x');
    fireEvent.click(screen.getByTestId('quest-slot-1'));
    expect(slotText()).toBe('o');
  });

  it('a hint costs a star, locks the next letter and drops the credit to recognise', () => {
    renderFill(task({ word: 'nocturnal', decoys: ['d', 'i'] }));
    fireEvent.click(screen.getByTestId('quest-hint'));
    expect(onSpendStar).toHaveBeenCalledTimes(1);
    expect(slotText()).toBe('no');
    for (const ch of 'cturnal') tap(ch);
    fireEvent.click(screen.getByTestId('quest-check'));
    expect(onAnswer).toHaveBeenCalledWith({ correct: true, kind: 'recognise', hintsUsed: 1 });
  });

  it('no stars, no hint', () => {
    renderFill(task({}), 0);
    expect((screen.getByTestId('quest-hint') as HTMLButtonElement).disabled).toBe(true);
  });

  it('hinting every letter is not counted as an answer', () => {
    renderFill(task({}));
    fireEvent.click(screen.getByTestId('quest-hint'));
    fireEvent.click(screen.getByTestId('quest-hint'));
    fireEvent.click(screen.getByTestId('quest-check'));
    expect(onAnswer).toHaveBeenCalledWith({ correct: false, kind: 'spell', hintsUsed: 2 });
  });

  it('builds from the keyboard: letters, backspace and enter', () => {
    renderFill(task({}));
    fireEvent.keyDown(window, { key: 'w' });
    fireEvent.keyDown(window, { key: 'x' });
    fireEvent.keyDown(window, { key: 'Backspace' });
    fireEvent.keyDown(window, { key: 'L' });
    expect(slotText()).toBe('owl');
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onAnswer).toHaveBeenCalledWith({ correct: true, kind: 'spell', hintsUsed: 0 });
  });

  it('keeps spaces fixed in a multi-word answer', () => {
    renderFill(task({ word: 'ice cream', sentence: 'We ate ___.', decoys: ['b', 'd'] }));
    expect(screen.getAllByTestId(/^quest-slot-/)).toHaveLength(8);
    expect(screen.getAllByTestId('quest-tile')).toHaveLength(7 + 2);
  });

  it('lays a Hebrew word out right to left, typed without final forms', () => {
    renderFill(task({ word: 'שלום', sentence: 'אמרתי ___.', decoys: ['ס', 'פ'] }), 3, 'en');
    expect(screen.getByTestId('quest-slots').getAttribute('dir')).toBe('rtl');
    for (const key of ['ל', 'ו', 'מ']) fireEvent.keyDown(window, { key });
    fireEvent.click(screen.getByTestId('quest-check'));
    expect(onAnswer).toHaveBeenCalledWith({ correct: true, kind: 'spell', hintsUsed: 0 });
  });

  it('falls back to the meaning, then to a plain unscramble, when there is no sentence', () => {
    const { unmount } = renderFill(task({ sentence: null }));
    expect(screen.getByTestId('quest-fill-prompt').textContent).toContain('wordQuest.fill.buildMeaning');
    unmount();
    renderFill(task({ sentence: null, definition: null }));
    expect(screen.getByTestId('quest-fill-prompt').textContent).toBe('wordQuest.fill.unscramble');
  });
});
