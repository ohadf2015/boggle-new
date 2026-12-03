/**
 * When a word's letters land on the hidden word, the panel says in a few words what they mean.
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { SurvivalClueBoxes } from '../SurvivalClueBoxes';
import type { LetterFeedback } from '@/utils/wordHuntFeedback';
import type { AccumulatedClue, TargetAttempt } from '../types';

vi.mock('framer-motion', () => ({
  m: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, exit, transition, whileHover, whileTap, ...domProps } = props;
      return <div {...domProps}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

const t = (key: string, params?: Record<string, string | number>) =>
  params ? `${key}:${JSON.stringify(params)}` : key;

const fb = (word: string, marks: string): LetterFeedback[] =>
  [...word].map((letter, position) => ({
    letter,
    position,
    feedback: marks[position] === 'g' ? 'green' : marks[position] === 'y' ? 'yellow' : 'gray',
  }));

const baseProps = {
  currentHint: { level: 0, hint: '_ _ _ _ _ _', revealed: 0, unlockCost: 0 },
  targetWord: 'PLANET',
  attempts: [] as TargetAttempt[],
  accumulatedClues: new Map<number, AccumulatedClue>(),
  revealedLetters: new Set<number>(),
  isClueGaining: false,
  skipAnimations: true,
  gameDir: 'ltr' as const,
  explainRules: true,
  t,
};

const caption = () => screen.getByTestId('clue-caption').textContent;

describe('SurvivalClueBoxes clue caption', () => {
  it('Given one letter in the right spot, Then it names the letter as placed', () => {
    render(<SurvivalClueBoxes {...baseProps} latestAttemptFeedback={fb('PIG', 'g..')} showFeedbackOverlay />);
    expect(caption()).toBe('wordHunt.survival.clueCaption.oneGreen:{"letter":"P"}');
  });

  it('Given one letter in the word but elsewhere, Then it says the letter is in it', () => {
    render(<SurvivalClueBoxes {...baseProps} latestAttemptFeedback={fb('ADD', 'y..')} showFeedbackOverlay />);
    expect(caption()).toBe('wordHunt.survival.clueCaption.oneYellow:{"letter":"A"}');
  });

  it('Given several letters, Then it counts them and how many are placed', () => {
    render(<SurvivalClueBoxes {...baseProps} latestAttemptFeedback={fb('PLAN', 'gyy.')} showFeedbackOverlay />);
    expect(caption()).toBe('wordHunt.survival.clueCaption.many:{"count":3,"green":1}');
  });

  it('Given several letters none placed, Then it says so', () => {
    render(<SurvivalClueBoxes {...baseProps} latestAttemptFeedback={fb('TAN', 'yyy')} showFeedbackOverlay />);
    expect(caption()).toBe('wordHunt.survival.clueCaption.manyNoneInPlace:{"count":3}');
  });

  it('Given no letter of the word is in it, Then it says those letters are ruled out', () => {
    render(<SurvivalClueBoxes {...baseProps} latestAttemptFeedback={fb('SOX', '...')} showFeedbackOverlay />);
    expect(caption()).toBe('wordHunt.survival.clueCaption.none');
  });

  it('Given the flash is over, Then the caption is gone', () => {
    render(<SurvivalClueBoxes {...baseProps} latestAttemptFeedback={fb('PIG', 'g..')} showFeedbackOverlay={false} />);
    expect(screen.queryByTestId('clue-caption')).toBeNull();
  });

  it('leaves multiplayer without a caption', () => {
    render(<SurvivalClueBoxes {...baseProps} explainRules={false} latestAttemptFeedback={fb('PIG', 'g..')} showFeedbackOverlay />);
    expect(screen.queryByTestId('clue-caption')).toBeNull();
  });
});
