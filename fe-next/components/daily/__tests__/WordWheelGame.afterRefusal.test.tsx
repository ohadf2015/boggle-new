import React from 'react';
import { render, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/utils/growthTracking', () => ({
  trackGameStart: vi.fn(),
  trackGameEnd: vi.fn(),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (k: string) => k }),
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
    playBoardShuffleSound: vi.fn(),
    playButtonClickSound: vi.fn(),
    playWordLengthSound: vi.fn(),
  }),
}));

vi.mock('@/hooks/useEquippedCosmetic', () => ({
  useEquippedCosmetic: () => null,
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
  scoreWord: () => 5,
}));

vi.mock('@/components/mascot/GameMascotReactions', () => ({ GameMascotReactions: () => null }));
import WordWheelGame from '../WordWheelGame';
import type { WordWheelPuzzle } from '@/utils/dailyChallenge/wordWheelGeneration';

const puzzle: WordWheelPuzzle = {
  centerLetter: 'A',
  outerLetters: ['B', 'C', 'D', 'E', 'F', 'G'],
  validWords: ['CAB'],
  language: 'en',
} as unknown as WordWheelPuzzle;

beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch;
});

const mountGame = (onValidateWord: (w: string) => Promise<boolean | null>) =>
  render(
    <WordWheelGame puzzle={puzzle} duration={60} onComplete={vi.fn()} onValidateWord={onValidateWord} onEffect={vi.fn()} language="en" />,
  );
const tap = (l: string) => fireEvent.click(document.querySelector(`[data-wheel-letter="${l}"]`)!);
const line = () => [...document.querySelectorAll('[data-testid="built-letter-tile"]')].map(e => e.textContent).join('');
const submit = async () => {
  await act(async () => { fireEvent.click(document.querySelector('[data-testid="inline-submit-chip"]')!); });
};
const spellAndSubmit = async (word: string) => {
  [...word].forEach(tap);
  await submit();
};

describe('WordWheelGame after a refused word', () => {
  it('tapping a letter of the refused word starts a new word with it, in plain colour', async () => {
    mountGame(async () => false);
    await spellAndSubmit('CAB');
    expect(line()).toBe('CAB');
    expect(document.querySelector('[data-testid="built-letter-tile"]')!.className).toContain('text-neo-red');

    tap('A');
    expect(line()).toBe('A');
    expect(document.querySelector('[data-testid="built-letter-tile"]')!.className).not.toContain('text-neo-red');
    tap('C');
    expect(line()).toBe('AC');
  });

  it('typing a letter of the refused word does the same', async () => {
    mountGame(async () => false);
    await spellAndSubmit('CAB');
    act(() => { fireEvent.keyDown(window, { key: 'b' }); });
    expect(line()).toBe('B');
    act(() => { fireEvent.keyDown(window, { key: 'a' }); });
    expect(line()).toBe('BA');
  });

  it('still lets the player add or remove the last letter', async () => {
    mountGame(async () => false);
    await spellAndSubmit('CAB');
    tap('D');
    expect(line()).toBe('CABD');
    act(() => { fireEvent.keyDown(window, { key: 'Backspace' }); });
    act(() => { fireEvent.keyDown(window, { key: 'Backspace' }); });
    expect(line()).toBe('CA');
    tap('A');
    expect(line()).toBe('C');
  });

  it('a letter tapped while the word is being checked belongs to the next word', async () => {
    let answer!: (v: boolean) => void;
    mountGame(() => new Promise<boolean>((r) => { answer = r; }));
    await spellAndSubmit('CAB');
    tap('D');
    await act(async () => { answer(true); });
    expect(line()).toBe('D');
    expect(document.querySelectorAll('[data-testid="found-word"]')).toHaveLength(1);
  });
});
