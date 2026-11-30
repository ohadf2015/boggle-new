/**
 * The level strip above the practice picker. It replaced a bare bar with
 * "XP 264 / 0" floating at the far end of the row: in RTL the digits and the
 * slash were reordered by the bidi algorithm, so a student at 0 of 264 XP read
 * "264 / 0" above an empty bar and the bar looked broken.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import PracticeLevelStrip from './PracticeLevelStrip';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key}(${Object.values(params).join(',')})` : key,
    language: 'he',
    dir: 'rtl',
  }),
}));

vi.mock('@/components/education/StreakBonusIndicator', () => ({
  default: ({ currentStreak }: { currentStreak: number }) => (
    <span data-testid="streak">{currentStreak}</span>
  ),
}));

describe('PracticeLevelStrip', () => {
  it('shows the level in a badge', () => {
    render(<PracticeLevelStrip totalXp={0} streak={0} />);
    expect(screen.getByTestId('practice-level-badge')).toHaveTextContent('1');
  });

  it('prints progress as "earned / needed" in an isolated left-to-right run', () => {
    render(<PracticeLevelStrip totalXp={0} streak={0} />);
    const xp = screen.getByTestId('practice-level-xp');
    expect(xp).toHaveAttribute('dir', 'ltr');
    expect(xp.textContent).toMatch(/^0\s*\/\s*\d+/);
  });

  it('fills the bar from the XP earned in this level', () => {
    render(<PracticeLevelStrip totalXp={0} streak={0} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(Number(bar.getAttribute('aria-valuemax'))).toBeGreaterThan(0);
  });

  it('names the next level the bar is filling towards', () => {
    render(<PracticeLevelStrip totalXp={0} streak={0} />);
    expect(screen.getByTestId('practice-level-next')).toHaveTextContent('education.xp.nextLevel');
    expect(screen.getByTestId('practice-level-next')).toHaveTextContent('2');
  });

  it('shows the streak only when there is one', () => {
    const { rerender } = render(<PracticeLevelStrip totalXp={0} streak={0} />);
    expect(screen.queryByTestId('streak')).toBeNull();
    rerender(<PracticeLevelStrip totalXp={0} streak={3} />);
    expect(screen.getByTestId('streak')).toHaveTextContent('3');
  });

  it('shows the max-level label instead of a fraction at the cap', () => {
    render(<PracticeLevelStrip totalXp={999_999_999} streak={0} />);
    expect(screen.queryByTestId('practice-level-xp')).toBeNull();
    expect(screen.getByTestId('practice-level-next')).toHaveTextContent('education.xp.maxLevel');
  });
});
