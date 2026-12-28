import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  user: null as { id: string } | null,
  status: {} as Record<string, unknown>,
  askDue: false,
  track: vi.fn(),
  refresh: vi.fn(async () => {}),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: h.user }) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/hooks/useDailyPlayedStatus', () => ({ useDailyPlayedStatus: () => ({ ...h.status, refresh: h.refresh }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: h.track }));
vi.mock('@/components/daily/results/DailyGuestAsk', () => ({
  useDailyGuestAskDue: () => h.askDue,
  DailyGuestAsk: ({ counted }: { counted: boolean }) => <div data-testid="guest-ask" data-counted={counted} />,
}));
vi.mock('@/components/streak/StreakFlame', () => ({ StreakFlame: () => <i data-testid="flame" /> }));

import { DayNext } from '../hud/DayNext';

const day = (today: Record<string, boolean> = {}, streak = 5, loading = false) => {
  h.status = { loading, streak: { current: streak, longest: streak }, today: { wordHunt: false, wordWheel: false, connections: false, wordTower: false, ...today } };
};

beforeEach(() => { h.user = null; h.askDue = false; h.track.mockClear(); day(); });
afterEach(cleanup);

describe('after today\'s Blast 3D', () => {
  it('shows the streak and one next game, and says which one was picked', () => {
    render(<DayNext locale="en" />);
    expect(screen.getByText('Day 5 in a row')).toBeTruthy();
    const next = screen.getByRole('link', { name: /^Next: connections\.daily\.questTitle/ });
    expect(next.getAttribute('href')).toBe('/en/connections/daily');
    fireEvent.click(next);
    expect(h.track).toHaveBeenCalledWith('cross_promo_click', expect.objectContaining({ target: 'connections', source: 'blast_3d_results' }));
  });

  it('never offers Blast 3D again, also while the server has not counted it yet', () => {
    day({ connections: true, wordWheel: true, wordHunt: false });
    render(<DayNext locale="en" />);
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/en/daily?from=home']);
  });

  it('leads to the chest when an account has cleared the day', () => {
    h.user = { id: 'u1' };
    day({ wordWheel: true });
    render(<DayNext locale="he" />);
    expect(screen.getByRole('link', { name: 'daily.dayPrize.hubReady' }).getAttribute('href')).toBe('/he/daily?from=home');
  });

  it('shows no streak and no wrong game before it knows', () => {
    day({}, 0, true);
    render(<DayNext locale="en" />);
    expect(screen.queryByTestId('flame')).toBeNull();
    expect(screen.queryByRole('link', { name: /^Next/ })).toBeNull();
  });

  it('asks a guest to sign up once, right under the next game', () => {
    h.askDue = true;
    render(<DayNext locale="he" />);
    const ask = screen.getByTestId('guest-ask');
    expect(ask.getAttribute('data-counted')).toBe('true');
    expect(ask.parentElement!.previousElementSibling).toBe(screen.getByRole('link', { name: /^Next/ }));
  });

  it('asks nothing when the ask is not due', () => {
    render(<DayNext locale="en" />);
    expect(screen.queryByTestId('guest-ask')).toBeNull();
  });
});
