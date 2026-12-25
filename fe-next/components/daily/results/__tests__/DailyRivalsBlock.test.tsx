import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { DailyRivalsBlock } from '../DailyRivalsBlock';
import type { DailyRivals } from '@/lib/daily/dailyRivals';

const getWithAuth = vi.fn();
vi.mock('@/utils/authFetch', () => ({ getWithAuth: (...a: unknown[]) => getWithAuth(...a) }));
vi.mock('@/utils/dailyChallenge/guestPlayer', () => ({ getGuestFingerprint: async () => 'fp-1' }));
vi.mock('@/utils/dailyChallenge/dateUtils', () => ({ getDailyChallengeDate: () => '2026-12-03' }));
vi.mock('@/components/Avatar', () => ({ default: () => <span data-testid="avatar" /> }));

const played = { today: { wordHunt: true, wordWheel: false, wordTower: false, connections: false }, loading: false };
vi.mock('@/hooks/useDailyPlayedStatus', () => ({ useDailyPlayedStatus: () => played }));

const p = (name: string, rank: number, gap: number) => ({
  name, rank, gap, total: 0, avatarColor: null, customAvatar: null,
});
function serve(rivals: DailyRivals | null, total = 8) {
  getWithAuth.mockResolvedValue({ ok: true, json: async () => ({ data: [], total, ...(rivals ? { rivals } : {}) }) });
}
const mount = (justFinished: 'word-hunt' | 'word-wheel' | 'connections' = 'word-hunt') => render(
  <LanguageProvider initialLanguage="en"><DailyRivalsBlock justFinished={justFinished} /></LanguageProvider>,
);

describe('DailyRivalsBlock', () => {
  beforeEach(() => { getWithAuth.mockReset(); played.today.wordWheel = false; });
  afterEach(() => { vi.useRealTimers(); });

  it('asks the combined board for this player\'s rivals, as a guest by fingerprint', async () => {
    serve({ you: { rank: 3, total: 500 }, closest: null, passedBy: [] });
    mount();
    await waitFor(() => expect(getWithAuth).toHaveBeenCalled());
    expect(getWithAuth.mock.calls[0][0]).toBe('/api/daily/leaderboard?date=2026-12-03&lang=all&limit=1&rivals=1&fp=fp-1');
  });

  it('a ladder: the rival above with their total, you below with yours, and the gap to pass between', async () => {
    serve({ you: { rank: 3, total: 500 }, closest: { ...p('Yoni', 2, 150), total: 650, above: true, tied: false }, passedBy: [] });
    mount();
    expect(await screen.findByTestId('daily-rivals-rival')).toHaveTextContent(/2.*Yoni.*650/);
    expect(screen.getByTestId('daily-rivals-you')).toHaveTextContent(/3.*You.*500/);
    expect(screen.getByTestId('daily-rivals-gap')).toHaveTextContent('150 to pass');
    expect(screen.getAllByTestId('avatar')).toHaveLength(2);
  });

  it('after the wheel, says its places cover all daily games: the card above ranks the wheel alone', async () => {
    const lead = { you: { rank: 1, total: 500 }, closest: { ...p('Yoni', 2, 150), above: false, tied: false }, passedBy: [] };
    serve(lead, 5);
    const { unmount } = mount('word-wheel');
    expect(await screen.findByTestId('daily-rivals-group')).toHaveTextContent(/all of today's daily games/);
    unmount();
    mount('word-hunt');
    await screen.findByTestId('daily-rivals');
    expect(screen.queryByTestId('daily-rivals-group')).toBeNull();
  });

  it('who passed you heads the card', async () => {
    serve({ you: { rank: 3, total: 500 }, closest: { ...p('Yoni', 2, 150), above: true, tied: false }, passedBy: [p('Dana', 1, 400), p('Avi', 2, 100)] });
    mount();
    const block = await screen.findByTestId('daily-rivals');
    expect(block).toHaveTextContent('Dana passed you');
    expect(block).toHaveTextContent(/1 more/);
  });

  it('a guest who never picked a name reads as a guest, not "Guest Player"', async () => {
    serve({ you: { rank: 2, total: 500 }, closest: { ...p('Guest Player', 1, 992), above: true, tied: false }, passedBy: [] });
    mount();
    const row = await screen.findByTestId('daily-rivals-rival');
    expect(row).not.toHaveTextContent('Guest Player');
    expect(row).toHaveTextContent('Guest');
  });

  it('the button names the next unplayed game and links to it, never a second primary', async () => {
    serve({ you: { rank: 2, total: 500 }, closest: { ...p('Yoni', 1, 150), above: true, tied: false }, passedBy: [] });
    mount();
    const link = await screen.findByTestId('daily-rivals-beat');
    expect(link).toHaveAttribute('href', '/en/connections/daily');
    expect(link).toHaveTextContent(/^Pass them in /);
    expect(document.querySelector('[data-results-primary]')).toBeNull();
  });

  it('with every mode played, the card offers no button: Word Tower is not a way up the daily board', async () => {
    Object.assign(played.today, { wordWheel: true, wordTower: false, connections: true });
    serve({ you: { rank: 2, total: 500 }, closest: { ...p('Yoni', 1, 150), above: true, tied: false }, passedBy: [] });
    mount();
    expect(await screen.findByTestId('daily-rivals-gap')).toHaveTextContent('150 to pass');
    expect(screen.queryByTestId('daily-rivals-beat')).toBeNull();
    expect(screen.queryByTestId('daily-rivals-hint')).toBeNull();
    expect(document.querySelector('a[href*="word-tower"]')).toBeNull();
    Object.assign(played.today, { connections: false });
  });

  it('first place: you on top, by how much you lead, nothing to chase', async () => {
    serve({ you: { rank: 1, total: 900 }, closest: { ...p('Yoni', 2, 200), total: 700, above: false, tied: false }, passedBy: [] });
    mount();
    expect(await screen.findByTestId('daily-rivals-gap')).toHaveTextContent('+200 lead');
    const rows = screen.getAllByTestId(/daily-rivals-(you|rival)/);
    expect(rows[0]).toHaveAttribute('data-testid', 'daily-rivals-you');
    expect(screen.queryByTestId('daily-rivals-beat')).toBeNull();
  });

  it('a tie says tied', async () => {
    serve({ you: { rank: 2, total: 500 }, closest: { ...p('Yoni', 1, 0), above: true, tied: true }, passedBy: [] });
    mount();
    expect(await screen.findByTestId('daily-rivals-gap')).toHaveTextContent('Tied');
  });

  it('alone on the board: says so, invents nobody', async () => {
    serve({ you: { rank: 1, total: 500 }, closest: null, passedBy: [] }, 1);
    mount();
    const block = await screen.findByTestId('daily-rivals');
    expect(block).toHaveTextContent(/only one/i);
    expect(screen.queryByTestId('avatar')).toBeNull();
  });

  it('not on the board yet: retries once the result has had time to land, then stays out', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    serve({ you: null, closest: null, passedBy: [] });
    mount();
    await act(async () => { await vi.advanceTimersByTimeAsync(10_000); });
    expect(getWithAuth.mock.calls.length).toBe(3);
    expect(screen.queryByTestId('daily-rivals')).toBeNull();
  });

  it('holds its height while loading, so the next step does not jump down when it lands', async () => {
    let answer: (v: unknown) => void = () => {};
    getWithAuth.mockReturnValue(new Promise((r) => { answer = r; }));
    mount();
    expect(screen.getByTestId('daily-rivals-pending')).toHaveClass('min-h-[118px]');
    await waitFor(() => expect(getWithAuth).toHaveBeenCalled());
    await act(async () => answer({ ok: true, json: async () => ({ data: [], total: 3, rivals: { you: { rank: 2, total: 5 }, closest: { ...p('Yoni', 1, 9), above: true, tied: false }, passedBy: [] } }) }));
    expect(await screen.findByTestId('daily-rivals', {}, { timeout: 5000 })).toHaveClass('min-h-[118px]');
    expect(screen.getByTestId('daily-rivals')).toHaveTextContent('#2 of 3');
  });

  it('a failed lookup renders nothing', async () => {
    getWithAuth.mockRejectedValue(new Error('offline'));
    mount();
    await waitFor(() => expect(getWithAuth).toHaveBeenCalled());
    expect(screen.queryByTestId('daily-rivals')).toBeNull();
  });
});
