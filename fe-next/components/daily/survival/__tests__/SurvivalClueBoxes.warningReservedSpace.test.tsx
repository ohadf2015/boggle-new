/**
 * Layout-stability guard for the "matches target length" warning.
 *
 * BUG: submitting a target-length word in Word Hunt MP shifted the layout —
 * the warning row mounts/unmounts with no reserved height, so when it appears
 * (word reaches target length) and disappears (on submit) the clue box height
 * changes and the grid below jumps.
 *
 * FIX: the warning lives in the status line under the clues, which always renders
 * with a min-height floor, so toggling the warning never reflows siblings.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { SurvivalClueBoxes } from '../SurvivalClueBoxes';
import type { AccumulatedClue } from '../types';

vi.mock('framer-motion', () => ({
  m: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, exit, transition, whileHover, whileTap, ...domProps } = props;
      return <div {...domProps}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

describe('SurvivalClueBoxes - warning reserved space (no layout shift)', () => {
  const baseProps = {
    currentHint: { level: 0, hint: '_ _ _ _ _', revealed: 0, unlockCost: 0 },
    targetWord: '?????',
    attempts: [],
    accumulatedClues: new Map<number, AccumulatedClue>(),
    revealedLetters: new Set<number>(),
    latestAttemptFeedback: null,
    showFeedbackOverlay: false,
    isClueGaining: false,
    skipAnimations: true,
    gameDir: 'ltr' as const,
    t: (key: string) => key,
  };

  it('shows the warning in the status line, which is always rendered', () => {
    const { rerender } = render(
      <SurvivalClueBoxes {...baseProps} matchesTargetLength={false} />
    );
    expect(screen.getByTestId('clue-status-row')).toBeInTheDocument();
    expect(screen.queryByTestId('match-target-warning')).not.toBeInTheDocument();

    rerender(<SurvivalClueBoxes {...baseProps} matchesTargetLength={true} />);
    expect(screen.getByTestId('clue-status-row')).toContainElement(screen.getByTestId('match-target-warning'));
  });

  it('the status line carries a min-height floor so it occupies space when empty', () => {
    render(<SurvivalClueBoxes {...baseProps} matchesTargetLength={false} />);
    expect(screen.getByTestId('clue-status-row').className).toMatch(/min-h-/);
  });
});
