import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const track = vi.hoisted(() => vi.fn());
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: track }));

import { markDaily } from '@/components/v2/dailyMark';
import { DailyBeta3d } from '../DailyBeta3d';

const t = (k: string) => k;
afterEach(() => { cleanup(); localStorage.clear(); track.mockClear(); });

describe('the 3D beta games on the daily page', () => {
  it('offers the two games that work alone, marked as beta', () => {
    render(<DailyBeta3d lang="he" day="2026-12-24" t={t} />);
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/he/v2?daily=run', '/he/v2?daily=rarest']);
    expect(screen.getByText('daily.hub.beta3d.tag')).toBeTruthy();
    fireEvent.click(screen.getAllByRole('link')[0]);
    expect(track).toHaveBeenCalledWith('daily_beta_selected', { mode: 'run', played: false });
  });

  it('shows what is done today, and forgets it tomorrow', () => {
    markDaily('2026-12-24', 'run');
    const { rerender } = render(<DailyBeta3d lang="en" day="2026-12-24" t={t} />);
    expect(screen.getAllByText('daily.hub.beta3d.done')).toHaveLength(1);
    rerender(<DailyBeta3d lang="en" day="2026-12-25" t={t} />);
    expect(screen.queryByText('daily.hub.beta3d.done')).toBeNull();
  });

  it('is not there in a language the games do not speak', () => {
    const { container } = render(<DailyBeta3d lang="sv" day="2026-12-24" t={t} />);
    expect(container.firstChild).toBeNull();
  });
});
