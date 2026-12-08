/**
 * The clue panel is one solid card: a header with the goal and a tries meter, the letter row,
 * one status line, and the revealed hints inside the card, with no empty row reserved above it.
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { SurvivalClueBoxes } from '../SurvivalClueBoxes';
import { MAX_ATTEMPTS } from '../constants';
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

const guess = (word: string): TargetAttempt => ({
  word,
  feedback: Array.from(word).map((letter, position) => ({ letter, position, feedback: 'gray' as const })),
  isDiscovery: false,
} as unknown as TargetAttempt);

const baseProps = {
  currentHint: { level: 0, hint: '_ _ _ _ _', revealed: 0, unlockCost: 0 },
  targetWord: 'PLANE',
  attempts: [] as TargetAttempt[],
  accumulatedClues: new Map<number, AccumulatedClue>(),
  revealedLetters: new Set<number>(),
  latestAttemptFeedback: null,
  showFeedbackOverlay: false,
  isClueGaining: false,
  skipAnimations: true,
  gameDir: 'ltr' as const,
  t: (key: string) => key,
};

describe('SurvivalClueBoxes - panel', () => {
  it('Given a fresh run, Then no empty row is reserved above the goal', () => {
    render(<SurvivalClueBoxes {...baseProps} explainRules />);
    expect(screen.queryByTestId('match-target-warning-slot')).toBeNull();
  });

  it('Given two guesses spent, Then the tries meter shows every try with two used', () => {
    render(<SurvivalClueBoxes {...baseProps} attempts={[guess('CRANE'), guess('BLAME')]} />);
    const meter = screen.getByTestId('hunt-tries-meter');
    expect(meter.querySelectorAll('[data-pip]')).toHaveLength(MAX_ATTEMPTS);
    expect(meter.querySelectorAll('[data-pip="used"]')).toHaveLength(2);
  });

  it('Given a word of the hidden length, Then the warning takes the status line, which keeps its height', () => {
    const { rerender } = render(<SurvivalClueBoxes {...baseProps} explainRules matchesTargetLength={false} />);
    const row = screen.getByTestId('clue-status-row');
    expect(row.className).toMatch(/min-h-/);
    rerender(<SurvivalClueBoxes {...baseProps} explainRules matchesTargetLength />);
    expect(screen.getByTestId('clue-status-row')).toContainElement(screen.getByTestId('match-target-warning'));
  });

  it('Given a guess flashing or a same-length word, Then the card never pulses its opacity', () => {
    const { container, rerender } = render(<SurvivalClueBoxes {...baseProps} matchesTargetLength />);
    expect((container.firstChild as HTMLElement).className).not.toMatch(/animate-pulse/);
    rerender(<SurvivalClueBoxes {...baseProps} showFeedbackOverlay latestAttemptFeedback={guess('CRANE').feedback} />);
    expect((container.firstChild as HTMLElement).className).not.toMatch(/animate-pulse/);
  });

  it('Given hints to show, Then they sit inside the card', () => {
    const { container } = render(<SurvivalClueBoxes {...baseProps} footer={<span data-testid="hint-chip">hint</span>} />);
    expect(container.firstChild).toContainElement(screen.getByTestId('hint-chip'));
  });
});
