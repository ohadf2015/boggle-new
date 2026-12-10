import { render, screen } from '@testing-library/react';
import { BlastStuckNotice } from '../BlastStuckNotice';

const t = (k: string) => k;

describe('BlastStuckNotice', () => {
  it('offers Shuffle while the board is dead and still playable', () => {
    render(<BlastStuckNotice noWordsRemaining isComplete={false} isDeadEnd={false} onShuffle={() => {}} t={t} />);
    expect(screen.getByTestId('blast-stuck-notice')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /blast.shuffle/ })).toBeInTheDocument();
  });

  it('is gone once the board is ending, so a Shuffle that can no longer do anything is never on screen', () => {
    render(<BlastStuckNotice noWordsRemaining isComplete={false} isDeadEnd onShuffle={() => {}} t={t} />);
    expect(screen.queryByTestId('blast-stuck-notice')).toBeNull();
  });

  it('floats over the stage instead of pushing the board up when it appears', () => {
    render(<BlastStuckNotice noWordsRemaining isComplete={false} isDeadEnd={false} onShuffle={() => {}} t={t} />);
    expect(screen.getByTestId('blast-stuck-notice').className).toMatch(/\babsolute\b/);
  });

  it('docks in the flow on a short phone, where floating would cover the word chip under the board', () => {
    render(<BlastStuckNotice noWordsRemaining isComplete={false} isDeadEnd={false} onShuffle={() => {}} t={t} />);
    expect(screen.getByTestId('blast-stuck-notice').className).toContain('[@media(max-height:740px)]:static');
  });
});
