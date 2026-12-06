import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MpRoundHud } from '../MpRoundHud';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key }),
}));

const PROPS = {
  remainingTime: 20,
  totalTime: 90,
  score: 84,
  gain: null,
  rank: 2,
  total: 3,
  comboLevel: 0,
  onExit: () => {},
};

describe('MpRoundHud timer fit', () => {
  it('Given the 760px round column, Then the timer bar fills its own HUD cell instead of a viewport-width size that spills over the rank chip and score', () => {
    render(<MpRoundHud {...PROPS} />);
    const bar = screen.getByRole('progressbar').parentElement as HTMLElement;
    expect(bar.className).not.toMatch(/\d+vw/);
    expect(bar.className).toContain('w-full');
    const cell = bar.closest('[data-testid="mp-hud-bar"] > div') as HTMLElement;
    expect(cell.className).toContain('justify-self-stretch');
  });
});
