import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AccumulatedScoreDisplay } from '../AccumulatedScoreDisplay';

vi.mock('@/components/motion/AdaptiveMotion', () => ({
  AdaptiveMotion: {
    div: ({ children, initial: _i, animate: _a, exit: _e, transition: _t, ...props }: React.PropsWithChildren<Record<string, unknown>>) => (
      <div {...props}>{children}</div>
    ),
  },
  AdaptiveAnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

describe('AccumulatedScoreDisplay — score delta chip', () => {
  it('Given a gain, When it shows, Then the chip sits beside the score on the inline-start side, not above it where the screen edge clips it', () => {
    render(<AccumulatedScoreDisplay currentScore={120} lastIncrement={33} isAnimating />);
    const chip = screen.getByTestId('score-increment');
    expect(chip).toHaveTextContent('+33');
    expect(chip.className).toMatch(/\bend-full\b/);
    expect(chip.className).not.toMatch(/-top-/);
  });

  it('Given the score slips as time passes, When it updates, Then no red minus chip flashes at the player', () => {
    render(<AccumulatedScoreDisplay currentScore={120} lastIncrement={-3} isAnimating />);
    expect(screen.queryByTestId('score-increment')).toBeNull();
  });
});

describe('AccumulatedScoreDisplay — counter', () => {
  it('Given a new score, When the count settles, Then the number shown is the score', async () => {
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) =>
      window.setTimeout(() => cb(performance.now()), 16),
    );
    vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id));
    render(<AccumulatedScoreDisplay currentScore={1200} lastIncrement={null} isAnimating={false} />);
    await screen.findByText('1,200', {}, { timeout: 4000 });
    vi.unstubAllGlobals();
  });
});
