import React from 'react';
import { render, screen } from '@testing-library/react';
import { SurvivalClueBoxes } from '../SurvivalClueBoxes';
import type { AccumulatedClue } from '../types';

const { playHintRevealSound, hapticClueRevealed } = vi.hoisted(() => ({ playHintRevealSound: vi.fn(), hapticClueRevealed: vi.fn() }));
vi.mock('@/contexts/SoundEffectsContext', () => ({ useSoundEffects: () => ({ playHintRevealSound }) }));
vi.mock('@/utils/haptics', () => ({ hapticClueRevealed }));
vi.mock('framer-motion', () => ({
  m: {
    div: ({ children, initial: _i, animate: _a, exit: _e, transition: _t, whileHover: _h, whileTap: _w, ...rest }: React.PropsWithChildren<Record<string, unknown>>) => <div {...rest}>{children}</div>,
    span: ({ children, initial: _i, animate: _a, exit: _e, transition: _t, ...rest }: React.PropsWithChildren<Record<string, unknown>>) => <span {...rest}>{children}</span>,
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

const base = {
  currentHint: { level: 0, hint: '_ _ _ _ _', revealed: 0, unlockCost: 0 },
  targetWord: 'APPLE',
  attempts: [],
  accumulatedClues: new Map<number, AccumulatedClue>(),
  latestAttemptFeedback: null,
  showFeedbackOverlay: false,
  isClueGaining: false,
  gameDir: 'ltr' as const,
  t: (key: string) => key,
};

describe('SurvivalClueBoxes hint unlocked', () => {
  beforeEach(() => { playHintRevealSound.mockClear(); hapticClueRevealed.mockClear(); });

  it('Given a hint opens a slot, Then that slot bursts once with a sound and a haptic, and its neighbours do not', () => {
    const { rerender } = render(<SurvivalClueBoxes {...base} revealedLetters={new Set()} skipAnimations={false} />);
    rerender(<SurvivalClueBoxes {...base} revealedLetters={new Set([2])} skipAnimations={false} />);
    expect(screen.getByTestId('clue-burst-2')).toBeTruthy();
    expect(screen.queryByTestId('clue-burst-0')).toBeNull();
    expect(playHintRevealSound).toHaveBeenCalledTimes(1);
    expect(hapticClueRevealed).toHaveBeenCalledTimes(1);

    rerender(<SurvivalClueBoxes {...base} revealedLetters={new Set([2])} skipAnimations={false} attempts={[]} />);
    expect(playHintRevealSound).toHaveBeenCalledTimes(1);
  });

  it('Given reduced motion, Then the slot still unlocks with sound but no burst', () => {
    const { rerender } = render(<SurvivalClueBoxes {...base} revealedLetters={new Set()} skipAnimations />);
    rerender(<SurvivalClueBoxes {...base} revealedLetters={new Set([1])} skipAnimations />);
    expect(screen.queryByTestId('clue-burst-1')).toBeNull();
    expect(playHintRevealSound).toHaveBeenCalledTimes(1);
  });

  it('Given a yellow marker moves, Then nothing celebrates', () => {
    const feedback = [{ letter: 'P', position: 0, feedback: 'yellow' as const }];
    const { rerender } = render(<SurvivalClueBoxes {...base} revealedLetters={new Set()} skipAnimations={false} />);
    rerender(<SurvivalClueBoxes {...base} revealedLetters={new Set()} skipAnimations={false} attempts={[{ word: 'P', feedback, timestamp: 1 }]} />);
    expect(playHintRevealSound).not.toHaveBeenCalled();
  });
});
