import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BlastRoundOverBanner } from '../BlastRoundOverBanner';

const t = (key: string) => ({
  'blast.finale.title': "That's the board!",
  'blast.finale.subtitle': 'No words left to find',
} as Record<string, string>)[key];

describe('BlastRoundOverBanner', () => {
  it('renders nothing while inactive', () => {
    render(<BlastRoundOverBanner active={false} t={t} />);
    expect(screen.queryByTestId('blast-round-over-banner')).toBeNull();
  });

  it('announces the end of the board in friendly words, with no mascot or Sugar Crush text', () => {
    render(<BlastRoundOverBanner active t={t} />);
    const banner = screen.getByTestId('blast-round-over-banner');
    expect(banner).toHaveAttribute('role', 'status');
    expect(banner).toHaveTextContent("That's the board!");
    expect(banner).toHaveTextContent('No words left to find');
    expect(banner.textContent).not.toMatch(/sugar/i);
    expect(banner.querySelector('img')).toBeNull();
  });

  it('uses flat neo colours, not glows or gradients', () => {
    render(<BlastRoundOverBanner active t={t} />);
    const html = screen.getByTestId('blast-round-over-banner').innerHTML;
    expect(html).not.toMatch(/gradient|text-shadow|rgba\(/);
  });
});
