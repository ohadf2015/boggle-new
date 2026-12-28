import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GUEST_SAVE_SESSION_KEY } from '@/components/progression/GuestSaveCard';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { DailyScoreboard, type DailyScoreboardProps } from '../DailyScoreboard';

type Auth = { user: { id: string; is_anonymous?: boolean } | null; loading: boolean };
const auth = vi.hoisted(() => ({ value: { user: null, loading: false } as Auth }));
const cg = vi.hoisted(() => ({ value: false }));
const calls = vi.hoisted(() => [] as string[]);
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth.value }));
vi.mock('@/components/CrazyGamesSDK', () => ({ useCrazyGames: () => ({ isOnCrazyGamesPlatform: cg.value }) }));
vi.mock('@/components/auth/GoogleSignInButton', () => ({ default: () => <div data-testid="google-btn" /> }));
vi.mock('@/hooks/useWeeklyChest', () => ({ refreshWeeklyChestStatus: async () => { calls.push('carry'); } }));
vi.mock('@/hooks/useDailyPlayedStatus', () => ({ revalidateDailyPlayedStatus: async () => { calls.push('status'); } }));

const board = (guestAsk?: DailyScoreboardProps['guestAsk']) => (
  <LanguageProvider initialLanguage="en">
    <DailyScoreboard hero={<p>hero</p>} rivals={<p>rivals</p>} primary={<button type="button">Next</button>} guestAsk={guestAsk} hook={<p>hook</p>} />
  </LanguageProvider>
);
const groups = () => [...document.querySelectorAll('[data-scoreboard-group]')].map((g) => g.getAttribute('data-scoreboard-group'));
const PLAIN = ['hero', 'rivals', 'primary', 'hook'];

describe('daily guest ask', () => {
  beforeEach(() => {
    auth.value = { user: null, loading: false };
    cg.value = false;
    calls.length = 0;
    sessionStorage.clear();
    localStorage.clear();
  });

  it('Given a guest whose finish counts, Then the ask sits right under the next game, above the race, and offers the streak', () => {
    render(board({ counted: true }));
    expect(groups()).toEqual(['hero', 'primary', 'guest-ask', 'rivals', 'hook']);
    expect(screen.getByTestId('next-unlock-guest')).toHaveTextContent('Count today toward your streak');
  });

  it('Given a finish that carries nothing over, Then the streak is not promised', () => {
    render(board({ counted: false }));
    expect(screen.getByTestId('next-unlock-guest')).not.toHaveTextContent(/streak/i);
  });

  it('Given an anonymous classroom user, Then they are asked like any guest', () => {
    auth.value = { user: { id: 'a', is_anonymous: true }, loading: false };
    render(board({ counted: true }));
    expect(screen.getByTestId('next-unlock-guest')).toBeInTheDocument();
  });

  it.each([
    ['a signed-in player', () => { auth.value = { user: { id: 'u' }, loading: false }; }],
    ['auth still loading', () => { auth.value = { user: null, loading: true }; }],
    ['CrazyGames', () => { cg.value = true; }],
    ['the frequency cap', () => { sessionStorage.setItem(GUEST_SAVE_SESSION_KEY, '1'); }],
  ])('Given %s, Then there is no ask and the layout is the usual one', (_name, arrange) => {
    arrange();
    render(board({ counted: true }));
    expect(groups()).toEqual(PLAIN);
    expect(screen.queryByTestId('next-unlock-guest')).toBeNull();
  });

  it('Given a practice round (no ask passed), Then there is no ask', () => {
    render(board());
    expect(groups()).toEqual(PLAIN);
  });

  it('When the guest signs up here, Then the ask goes and the streak is read again after the guest days are carried over', async () => {
    const { rerender } = render(board({ counted: true }));
    auth.value = { user: { id: 'u' }, loading: false };
    rerender(board({ counted: true }));
    expect(groups()).toEqual(PLAIN);
    await waitFor(() => expect(calls).toEqual(['carry', 'status', 'status']));
  });

  it('Given a player who was signed in all along, Then nothing extra is fetched', () => {
    auth.value = { user: { id: 'u' }, loading: false };
    render(board({ counted: true }));
    expect(calls).toEqual([]);
  });
});
