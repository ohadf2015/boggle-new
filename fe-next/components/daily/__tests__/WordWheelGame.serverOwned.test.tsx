/** MP Word Wheel reuses the solo wheel: server points, server clock, reconnect resume, embedded frame. */
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const trackGameStart = vi.fn();
const trackGameEnd = vi.fn();
vi.mock('@/utils/growthTracking', () => ({
  trackGameStart: (...a: unknown[]) => trackGameStart(...a),
  trackGameEnd: (...a: unknown[]) => trackGameEnd(...a),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (k: string) => k }),
  useLanguageSafe: () => ({ language: 'en', t: (k: string) => k }),
}));

vi.mock('@/contexts/SoundEffectsContext', () => ({
  useSoundEffects: () => ({
    playTileSelectSound: vi.fn(),
    playWordAcceptedSound: vi.fn(),
    playWordRejectedSound: vi.fn(),
    playComboSound: vi.fn(),
    playLegendaryWordSound: vi.fn(),
    playEpicVictorySound: vi.fn(),
    playCountdownBeep: vi.fn(),
    playButtonClickSound: vi.fn(),
    playWordLengthSound: vi.fn(),
  }),
}));

vi.mock('@/hooks/useWordWheelKeyboard', () => ({
  useWordWheelKeyboard: () => ({ keyboardFocused: false }),
}));

vi.mock('../WordWheelPixiRing', () => ({
  __esModule: true,
  default: () => <div data-testid="pixi-ring-stub" />,
}));

vi.mock('next/dynamic', () => ({
  __esModule: true,
  default: () => () => <div data-testid="dynamic-stub" />,
}));

vi.mock('@/utils/dailyChallenge/wordWheelGeneration', () => ({
  isValidWordWheelWord: () => true,
}));

vi.mock('@/utils/dailyChallenge/wordWheelScoring', () => ({
  scoreWord: (w: string) => w.length,
}));

vi.mock('@/components/mascot/GameMascotReactions', () => ({ GameMascotReactions: () => null }));
import WordWheelGame from '../WordWheelGame';
import type { WordWheelPuzzle } from '@/utils/dailyChallenge/wordWheelGeneration';

const puzzle: WordWheelPuzzle = {
  centerLetter: 'A',
  outerLetters: ['B', 'C', 'D', 'E', 'F', 'G'],
  allLetters: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  validWords: ['CAB'],
  language: 'en',
} as unknown as WordWheelPuzzle;

const renderGame = (props: Partial<React.ComponentProps<typeof WordWheelGame>> = {}) =>
  render(
    <WordWheelGame
      puzzle={puzzle}
      duration={60}
      onComplete={vi.fn()}
      onValidateWord={vi.fn().mockResolvedValue(true)}
      onEffect={vi.fn()}
      language="en"
      {...props}
    />,
  );

beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch;
});
afterEach(() => { vi.clearAllMocks(); });

const spell = (word: string) => {
  for (const l of word) fireEvent.click(document.querySelector(`[data-wheel-letter="${l}"]`)!);
};
const mp = { lessonHud: true, hideCompetitive: true } as const;

describe('WordWheelGame driven by a server (MP Word Wheel)', () => {
  it('scores an accepted word with the points the server credited', async () => {
    const onValidateWord = vi.fn().mockResolvedValue(true);
    renderGame({ ...mp, onValidateWord, pointsFor: (w: string) => (w === 'CAB' ? 13 : undefined) });
    spell('CAB');
    fireEvent.click(screen.getByTestId('inline-submit-chip'));
    await waitFor(() => expect(screen.getByTestId('hud-score')).toHaveAttribute('aria-label', 'common.score: 13'));
    expect(onValidateWord).toHaveBeenCalledWith('CAB');
  });

  it('resumes a reconnect with the words and score the server already holds', () => {
    const onValidateWord = vi.fn().mockResolvedValue(true);
    renderGame({ ...mp, onValidateWord, initialWords: ['CAB'], initialScore: 9 });
    expect(screen.getByTestId('hud-score')).toHaveAttribute('aria-label', 'common.score: 9');
    expect(screen.getAllByText('CAB').length).toBeGreaterThan(0);
    spell('CAB');
    fireEvent.click(screen.getByTestId('inline-submit-chip'));
    expect(onValidateWord).not.toHaveBeenCalled();
  });

  it('shows the server clock instead of running its own', () => {
    vi.useFakeTimers();
    try {
      renderGame({ ...mp, remainingTime: 42 });
      act(() => { vi.advanceTimersByTime(5000); });
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
    } finally {
      vi.useRealTimers();
    }
  });

  it('ends the round when the server clock reaches zero', () => {
    const onComplete = vi.fn();
    const { rerender } = renderGame({ ...mp, remainingTime: 3, onComplete });
    rerender(
      <WordWheelGame puzzle={puzzle} duration={60} onComplete={onComplete} onValidateWord={vi.fn()} onEffect={vi.fn()} language="en" {...mp} remainingTime={0} />,
    );
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('embedded: no desktop shell of its own (the MP frame owns the rails)', () => {
    renderGame({ ...mp, embedded: true });
    expect(screen.queryByTestId('game-shell')).toBeNull();
    expect(screen.getByTestId('wheel-cluster')).toBeInTheDocument();
  });

  it('renders the caller live slot under the HUD', () => {
    renderGame({ ...mp, liveSlot: <div data-testid="live-slot">room</div> });
    expect(screen.getByTestId('live-slot')).toBeInTheDocument();
  });
});
