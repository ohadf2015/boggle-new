import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { QuestTask } from '@/lib/education/wordQuest/questPlan';

const motion = vi.hoisted(() => ({ reduced: false }));
vi.mock('@/lib/education/motion/useEduReducedMotion', () => ({ useEduReducedMotion: () => motion.reduced }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en' }),
}));

import { QuestFillTask } from '../QuestFillTask';
import { QuestChoiceTask } from '../QuestChoiceTask';

const fill: QuestTask = {
  id: 'q0', type: 'fill', word: 'owl', source: 'new', definition: 'hoots', sentence: 'An ___.',
  options: [], answerIndex: -1, decoys: ['x', 'z'], retry: 0,
};
const animate = vi.fn();
const original = HTMLElement.prototype.animate;
beforeEach(() => {
  animate.mockReset();
  HTMLElement.prototype.animate = animate as unknown as typeof HTMLElement.prototype.animate;
});
afterEach(() => {
  HTMLElement.prototype.animate = original;
  motion.reduced = false;
});

const renderFill = () =>
  render(<QuestFillTask task={fill} language="en" stars={3} onSpendStar={vi.fn()} onAnswer={vi.fn()} onNext={vi.fn()} />);
const tap = (ch: string) => fireEvent.click(screen.getAllByTestId('quest-tile').find((el) => el.textContent === ch)!);

describe('Fill the sentence motion', () => {
  it('a tapped tile flies from the pool into its slot (transform only)', () => {
    renderFill();
    tap('w');
    expect(animate).toHaveBeenCalledTimes(1);
    const [frames, opts] = animate.mock.calls[0];
    expect(animate.mock.contexts[0]).toBe(screen.getByTestId('quest-slot-1'));
    expect(frames[0].transform).toMatch(/^translate\(/);
    expect(opts).toMatchObject({ duration: 180 });
  });

  it('a tapped slot sends its tile back to the pool, flying', () => {
    renderFill();
    tap('w');
    fireEvent.click(screen.getByTestId('quest-slot-1'));
    expect(animate).toHaveBeenCalledTimes(2);
    expect((animate.mock.contexts[1] as HTMLElement).textContent).toBe('w');
    expect(animate.mock.calls[1][0][0].transform).toMatch(/^translate\(/);
  });

  it('typed letters land without a flight (keyboard stays instant)', () => {
    renderFill();
    fireEvent.keyDown(window, { key: 'w' });
    expect(animate).not.toHaveBeenCalled();
  });

  it('with reduced motion a tile only fades in, and a wrong build does not shake', () => {
    motion.reduced = true;
    renderFill();
    tap('x');
    expect(animate.mock.calls[0][0]).toEqual([{ opacity: 0 }, { opacity: 1 }]);
    tap('l');
    fireEvent.click(screen.getByTestId('quest-check'));
    expect(screen.getByTestId('quest-slots').dataset.anim).toBeUndefined();
  });

  it('a wrong build shakes the slots when motion is allowed', () => {
    renderFill();
    tap('x');
    tap('l');
    fireEvent.click(screen.getByTestId('quest-check'));
    expect(screen.getByTestId('quest-slots').dataset.anim).toBe('shake');
  });

  it('a hint flashes the letter it reveals', () => {
    renderFill();
    fireEvent.click(screen.getByTestId('quest-hint'));
    expect(screen.getByTestId('quest-slot-1').querySelector('[data-testid="quest-hint-flash"]')).toBeTruthy();
  });
});

describe('Word Detective motion', () => {
  const detective: QuestTask = { ...fill, type: 'detective', options: ['a', 'hoots', 'c'], answerIndex: 1 };

  it('shakes a wrong pick only when motion is allowed', () => {
    const { unmount } = render(<QuestChoiceTask task={detective} language="en" onAnswer={vi.fn()} onNext={vi.fn()} />);
    fireEvent.click(screen.getByTestId('quest-option-0'));
    expect(screen.getByTestId('quest-option-0').dataset.anim).toBe('shake');
    unmount();
    motion.reduced = true;
    render(<QuestChoiceTask task={detective} language="en" onAnswer={vi.fn()} onNext={vi.fn()} />);
    fireEvent.click(screen.getByTestId('quest-option-0'));
    expect(screen.getByTestId('quest-option-0').dataset.anim).toBeUndefined();
  });
});
