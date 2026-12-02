import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { QuestPlan } from '@/lib/education/wordQuest/questPlan';

const motion = vi.hoisted(() => ({ reduced: false }));
vi.mock('@/lib/education/motion/useEduReducedMotion', () => ({ useEduReducedMotion: () => motion.reduced }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/contexts/SoundEffectsContext', () => ({ useSoundEffects: () => ({}) }));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn() } }));

import { WordQuest } from '../WordQuest';

const task = (id: string, word: string) => ({
  id, type: 'meaning' as const, word, source: 'new' as const, definition: `${word} def`, sentence: null,
  options: [`${word} def`, 'x', 'y'], answerIndex: 0, decoys: [], retry: 0,
});
const PLAN: QuestPlan = {
  lessonId: 'L', language: 'en',
  words: [{ word: 'owl', source: 'new', before: 'seed' }, { word: 'bat', source: 'new', before: 'seed' }],
  tasks: [task('a', 'owl'), task('b', 'bat')],
};

describe('WordQuest task transitions', () => {
  it.each([false, true])('reduced=%s: one live task at a time, and the next one takes taps straight away', (reduced) => {
    motion.reduced = reduced;
    render(<WordQuest plan={PLAN} onExit={vi.fn()} onFinish={vi.fn(async () => ({ xp: 1, streak: 1, after: null }))} />);
    fireEvent.click(screen.getByTestId('quest-start'));
    fireEvent.click(screen.getByTestId('quest-option-0'));
    fireEvent.click(screen.getByTestId('quest-next'));
    const slides = screen.getAllByTestId('quest-task-slide');
    expect(slides).toHaveLength(1);
    expect(slides[0].textContent).toContain('bat');
    fireEvent.click(screen.getByTestId('quest-option-0'));
    expect(screen.getByTestId('quest-next')).toBeTruthy();
  });
});
