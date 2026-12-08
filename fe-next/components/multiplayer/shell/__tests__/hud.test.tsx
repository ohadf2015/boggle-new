import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ShellBadgeTimer } from '../MpTimer';
import { MpScoreChip } from '../MpScoreChip';
import { MpRankChip } from '../MpRankChip';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string, p?: Record<string, unknown>) => (p ? `${k}:${JSON.stringify(p)}` : k),
  }),
}));
vi.mock('@/components/ui/CircularTimer', () => ({
  default: (props: Record<string, unknown>) => (
    <div data-testid="ring" data-size={String(props.size)} data-key={String(props.timerKey)} data-color={String(props.colorFamily)} data-hide-label={String(props.hideLabel)} />
  ),
}));

describe('ShellBadgeTimer', () => {
  it('keeps the ring seeded across ordinary 1Hz ticks (resync only on drift)', () => {
    const { rerender } = render(<ShellBadgeTimer remainingTime={60} totalTime={60} />);
    const k0 = screen.getByTestId('ring').getAttribute('data-key');
    rerender(<ShellBadgeTimer remainingTime={59} totalTime={60} />);
    expect(screen.getByTestId('ring').getAttribute('data-key')).toBe(k0);
    rerender(<ShellBadgeTimer remainingTime={90} totalTime={120} />);
    expect(screen.getByTestId('ring').getAttribute('data-key')).not.toBe(k0);
  });
});

describe('MpScoreChip', () => {
  it('shows the value and bumps once per new gain id', () => {
    const { rerender } = render(<MpScoreChip value={10} size="md" />);
    const chip = screen.getByTestId('mp-score-chip');
    expect(chip.getAttribute('data-bump')).toBe('');
    rerender(<MpScoreChip value={15} size="md" gain={{ id: 'g1', points: 5 }} />);
    expect(screen.getByTestId('mp-score-chip').getAttribute('data-bump')).toBe('g1');
    expect(screen.getByTestId('mp-score-gain').textContent).toBe('+5');
  });

  it('never shows a gain chip for zero or negative points', () => {
    render(<MpScoreChip value={0} size="md" gain={{ id: 'g2', points: 0 }} />);
    expect(screen.queryByTestId('mp-score-gain')).toBeNull();
  });
});

describe('MpRankChip', () => {
  it('renders #rank/total', () => {
    render(<MpRankChip rank={2} total={4} />);
    expect(screen.getByTestId('mp-rank-chip').textContent).toContain('#2');
    expect(screen.getByTestId('mp-rank-chip').textContent).toContain('/4');
  });

  it('renders a dash while unranked', () => {
    render(<MpRankChip rank={0} total={4} />);
    expect(screen.getByTestId('mp-rank-chip').textContent).toContain('–');
  });

  it('re-keys the flip when flipKey changes', () => {
    const { rerender } = render(<MpRankChip rank={2} total={4} flipKey="a" />);
    const before = screen.getByTestId('mp-rank-value');
    rerender(<MpRankChip rank={3} total={4} flipKey="b" />);
    expect(screen.getByTestId('mp-rank-value')).not.toBe(before);
  });
});

void act;
