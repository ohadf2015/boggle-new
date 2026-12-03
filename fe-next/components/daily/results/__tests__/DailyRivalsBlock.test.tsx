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
  name, rank, gap, total: 0, avatarEmoji: null, avatarColor: null, avatarImage: null, customAvatar: null,
});
function serve(rivals: DailyRivals | null, total = 8) {
  getWithAuth.mockResolvedValue({ ok: true, json: async () => ({ data: [], total, ...(rivals ? { rivals } : {}) }) });
}
const mount = () => render(
  <LanguageProvider initialLanguage="en"><DailyRivalsBlock justFinished="word-hunt" /></LanguageProvider>,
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

  it('who passed you, by how much, and your closest rival with the gap', async () => {
    serve({ you: { rank: 3, total: 500 }, closest: { ...p('Yoni', 2, 150), above: true, tied: false }, passedBy: [p('Dana', 1, 400)] });
    mount();
    const block = await screen.findByTestId('daily-rivals');
    expect(block).toHaveTextContent('Dana passed you');
    expect(block).toHaveTextContent('+400');
    expect(block).toHaveTextContent('150 behind Yoni');
  });

  it('when the closest rival is the one who passed you, they show once', async () => {
    serve({ you: { rank: 2, total: 500 }, closest: { ...p('Dana', 1, 400), above: true, tied: false }, passedBy: [p('Dana', 1, 400)] });
    mount();
    const block = await screen.findByTestId('daily-rivals');
    expect(block.textContent?.match(/Dana/g)?.length).toBe(2); // headline + beat action
    expect(screen.getAllByTestId('avatar')).toHaveLength(1);
  });

  it('the action to beat them is a secondary link to the same next mode the next-step card offers, never a second primary', async () => {
    serve({ you: { rank: 2, total: 500 }, closest: { ...p('Yoni', 1, 150), above: true, tied: false }, passedBy: [] });
    mount();
    const link = await screen.findByTestId('daily-rivals-beat');
    expect(link).toHaveAttribute('href', '/en/connections/daily');
    expect(link).toHaveTextContent('Beat Yoni');
    expect(document.querySelector('[data-results-primary]')).toBeNull();
  });

  it('with every mode played, the next shot is tomorrow (no link)', async () => {
    Object.assign(played.today, { wordWheel: true, wordTower: true, connections: true });
    serve({ you: { rank: 2, total: 500 }, closest: { ...p('Yoni', 1, 150), above: true, tied: false }, passedBy: [] });
    mount();
    await screen.findByTestId('daily-rivals');
    expect(screen.queryByTestId('daily-rivals-beat')).toBeNull();
    expect(screen.getByTestId('daily-rivals')).toHaveTextContent(/tomorrow/i);
    Object.assign(played.today, { wordTower: false, connections: false });
  });

  it('first place: you lead, and by how much', async () => {
    serve({ you: { rank: 1, total: 900 }, closest: { ...p('Yoni', 2, 200), above: false, tied: false }, passedBy: [] });
    mount();
    expect(await screen.findByTestId('daily-rivals')).toHaveTextContent('You lead Yoni by 200');
  });

  it('a tie says tied', async () => {
    serve({ you: { rank: 2, total: 500 }, closest: { ...p('Yoni', 1, 0), above: true, tied: true }, passedBy: [] });
    mount();
    expect(await screen.findByTestId('daily-rivals')).toHaveTextContent('Tied with Yoni');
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
    expect(screen.getByTestId('daily-rivals')).toHaveTextContent('#2 of 3 · all games');
  });

  it('a failed lookup renders nothing', async () => {
    getWithAuth.mockRejectedValue(new Error('offline'));
    mount();
    await waitFor(() => expect(getWithAuth).toHaveBeenCalled());
    expect(screen.queryByTestId('daily-rivals')).toBeNull();
  });
});
