import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act, screen } from '@testing-library/react';

vi.mock('@/hooks/useDevicePerformance', () => ({
  useDevicePerformance: () => ({ isLowEnd: false, prefersReducedMotion: false, enableGlowEffects: true, enableComplexAnimations: true }),
}));
vi.mock('@/lib/pixiFx/SharedFxApp', () => ({ SharedFxApp: { spawnBurst: vi.fn(), isInitialized: () => true } }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k }) }));
const confetti = vi.fn();
vi.mock('@/utils/confettiUtils', () => ({ fireConfetti: () => confetti() }));
vi.mock('@/components/ui/CelebrationMascot', () => ({ CelebrationMascotWithEntrance: () => <span data-testid="mascot" /> }));

import { LevelUpCelebration, ROLL_AT_MS } from '../LevelUpCelebration';

describe('Level-up screen', () => {
  beforeEach(() => { vi.useFakeTimers(); confetti.mockClear(); });
  afterEach(() => { vi.useRealTimers(); });

  it('Given a new level, Then the coin shows the old level first and rolls over to the new one with confetti', () => {
    render(<LevelUpCelebration level={39} show autoDismissAfter={0} />);
    expect(screen.getByTestId('level-up-number').textContent).toBe('38');
    act(() => { vi.advanceTimersByTime(ROLL_AT_MS + 10); });
    expect(screen.getAllByTestId('level-up-number').some((n) => n.textContent === '39')).toBe(true);
    expect(confetti).toHaveBeenCalled();
  });

  it('Then the mascot sits in the coin\'s box, never over the title, the reached line or the share button', () => {
    const brag = <button type="button">brag</button>;
    render(<LevelUpCelebration level={39} show autoDismissAfter={0} action={brag} />);
    const mascot = screen.getByTestId('mascot');
    const coin = mascot.closest('.level-badge');
    expect(coin).not.toBeNull();
    for (const el of [screen.getByText('levelUp.reached'), screen.getByRole('button', { name: 'brag' })]) {
      expect(coin!.contains(el)).toBe(false);
    }
    expect(screen.getByTestId('level-up-sticker').textContent).toBe('levelUp.title');
  });

  it('Given level 1, Then the coin never rolls from level 0', () => {
    render(<LevelUpCelebration level={1} show autoDismissAfter={0} />);
    expect(screen.getByTestId('level-up-number').textContent).toBe('1');
  });
});
