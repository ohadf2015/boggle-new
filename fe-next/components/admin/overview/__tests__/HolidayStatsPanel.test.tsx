import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const h = vi.hoisted(() => ({ json: vi.fn() }));
vi.mock('@/lib/admin/adminJsonCache', () => ({ cachedAdminJson: h.json }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (_k: string, f: string) => f, language: 'en' }) }));

import { HolidayStatsPanel } from '../HolidayStatsPanel';

describe('HolidayStatsPanel', () => {
  beforeEach(() => {
    h.json.mockReset();
  });

  it('shows each game with starts, finishes and players', async () => {
    h.json.mockResolvedValue({
      totals: { started: 8, finished: 4, players: 5, signedIn: 2 },
      games: [{ game: 'arcade-spin', started: 4, finished: 2, players: 3, signedIn: 1 }],
      days: [{ day: '2026-12-05', started: 8, finished: 4, players: 5 }],
      season: { eventDays: 7, dailyBoard: 6, arcadeCoins: 40 },
    });
    render(<HolidayStatsPanel authToken="t" />);
    expect((await screen.findByTestId('holiday-game-arcade-spin')).textContent).toBe('arcade-spin423');
    expect(screen.getByTestId('holiday-started').textContent).toContain('8');
  });

  it('shows a retry, not zeros, when the lookup fails', async () => {
    h.json.mockRejectedValue(new Error('x'));
    render(<HolidayStatsPanel authToken="t" />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByTestId('holiday-started')).toBeNull();
  });
});
