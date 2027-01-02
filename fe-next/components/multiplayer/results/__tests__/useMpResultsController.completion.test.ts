// @vitest-environment jsdom
/**
 * t_d96d8d58: every MP participant who hits Results must get trackGameEnd
 * (first_game_played then game_completed). HostView/PlayerView often unmount
 * before useGameEndTelemetry sees the rising edge.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

const trackGameEnd = vi.fn();
const recordMpGame = vi.fn();

vi.mock('@/utils/growthTracking', () => ({
  trackGameEnd: (...args: unknown[]) => trackGameEnd(...args),
}));

vi.mock('@/lib/multiplayer/mpSessionGames', () => ({
  readMpSessionGames: () => 0,
  recordMpGame: (...args: unknown[]) => recordMpGame(...args),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }),
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: false, user: null }),
}));
vi.mock('@/hooks/useIsGuest', () => ({ useIsGuest: () => true }));
vi.mock('@/components/results/useResultsSocketEvents', () => ({
  useResultsSocketEvents: () => ({ showWordFeedback: false }),
}));
vi.mock('@/hooks/useResultsSideEffects', () => ({
  useResultsSideEffects: () => ({}),
}));
vi.mock('@/hooks/useQuickReactions', () => ({
  useQuickReactions: () => ({}),
}));
vi.mock('@/hooks/useCrazyGamesLifecycle', () => ({
  useCrazyGamesLifecycle: () => undefined,
}));
vi.mock('@/components/CrazyGamesSDK', () => ({
  useCrazyGames: () => ({ submitLeaderboardScore: vi.fn() }),
}));
vi.mock('@/hooks/useFirstWinCelebration', () => ({
  useFirstWinCelebration: () => undefined,
}));
vi.mock('@/hooks/useGameKeyboardShortcuts', () => ({
  useGameKeyboardShortcuts: () => undefined,
}));
vi.mock('@/hooks/useMpExit', () => ({
  useMpExit: () => vi.fn(),
}));
vi.mock('@/hooks/useLobbyAdGate', () => ({
  useLobbyAdGate: () => ({ showAd: false }),
}));
vi.mock('@/utils/guestManager', () => ({
  getGuestStatsSummary: () => ({ gamesPlayed: 1 }),
}));
vi.mock('@/hooks/gameState/store', () => ({
  useGameMode: () => 'classic',
  useGameModeConfirmed: () => true,
  useHostSelectedGameMode: () => 'classic',
  useGameActions: () => ({}),
}));
vi.mock('@/lib/results/shouldShowDailyInvite', () => ({
  shouldShowDailyInvite: () => false,
}));
vi.mock('../useMpNextRound', () => ({
  useMpNextRound: () => ({ isStartingNextRound: false }),
}));

let mockPlayerData: { username: string; score: number; wordsFoundCount: number } | null = null;
vi.mock('@/hooks/useResultsData', () => ({
  useResultsData: () => ({
    sortedScores: mockPlayerData ? [mockPlayerData] : [],
    isCurrentUserWinner: !!mockPlayerData,
    currentPlayerRank: 1,
    currentPlayerData: mockPlayerData,
    currentPlayerValidWords: mockPlayerData ? [{ word: 'hello', score: 8, validated: true }] : [],
    normalizeUsername: (u: string) => u,
    winner: mockPlayerData,
  }),
}));

import { useMpResultsController } from '../useMpResultsController';

describe('useMpResultsController — MP completion emit (t_d96d8d58)', () => {
  beforeEach(() => {
    trackGameEnd.mockClear();
    recordMpGame.mockClear();
    mockPlayerData = { username: 'alice', score: 42, wordsFoundCount: 5 };
  });

  it('GIVEN results open before final scores arrive WHEN they arrive THEN the game is recorded once with the real numbers', async () => {
    mockPlayerData = null;
    const props = {
      finalScores: [] as never,
      gameCode: 'ABCD',
      username: 'alice',
      socket: null,
      isHost: false,
      gameDuration: 90,
      gameSessionId: 778,
    };
    const { rerender } = renderHook((p: typeof props) => useMpResultsController(p), { initialProps: props });
    await new Promise((r) => setTimeout(r, 20));
    expect(trackGameEnd).not.toHaveBeenCalled();

    mockPlayerData = { username: 'alice', score: 42, wordsFoundCount: 5 };
    rerender({ ...props, finalScores: [mockPlayerData] as never });
    await waitFor(() => expect(trackGameEnd).toHaveBeenCalledTimes(1));
    expect(trackGameEnd.mock.calls[0][1]).toBe(42);
    expect(trackGameEnd.mock.calls[0][2]).toBe(5);
  });

  it('GIVEN a teacher previewing a class game with bots WHEN results mount THEN it is not recorded as their first game', async () => {
    renderHook(() =>
      useMpResultsController({
        finalScores: [
          { username: 'alice', score: 0, isHost: true },
          { username: 'Word Pup Bot', score: 30, isBot: true },
        ] as never,
        classroomSummary: { teacherName: 'alice', totalWords: 4 } as never,
        gameCode: 'ABCD',
        username: 'alice',
        socket: null,
        isHost: true,
        gameDuration: 90,
      }),
    );

    await waitFor(() => expect(recordMpGame).toHaveBeenCalledWith('classic'));
    expect(trackGameEnd).not.toHaveBeenCalled();
  });

  it('calls trackGameEnd once with MP extras and roundId when results mount', async () => {
    renderHook(() =>
      useMpResultsController({
        finalScores: [{ username: 'alice', score: 42, wordsFoundCount: 5 } as never],
        gameCode: 'ABCD',
        username: 'alice',
        socket: null,
        isHost: false,
        gameDuration: 90,
        gameSessionId: 777,
        seriesRoundNumber: 1,
      }),
    );

    await waitFor(() => expect(recordMpGame).toHaveBeenCalledWith('classic'));
    await waitFor(() => expect(trackGameEnd).toHaveBeenCalledTimes(1));

    const [mode, score, wordCount, completed, duration, extras] = trackGameEnd.mock.calls[0];
    expect(mode).toBe('classic');
    expect(score).toBe(42);
    expect(wordCount).toBe(5);
    expect(completed).toBe(true);
    expect(duration).toBe(90);
    expect(extras).toMatchObject({
      isMultiplayer: true,
      engineMode: 'multiplayer',
      role: 'player',
      gameCode: 'ABCD',
      roundId: 'mp:777',
      isWinner: true,
    });
  });

  it('keeps the room code out of roundId when the server gave the round no session', async () => {
    renderHook(() =>
      useMpResultsController({
        finalScores: [{ username: 'alice', score: 42, wordsFoundCount: 5 } as never],
        gameCode: 'ABCD',
        username: 'alice',
        socket: null,
        isHost: false,
        gameDuration: 90,
        seriesRoundNumber: 2,
      }),
    );
    await waitFor(() => expect(trackGameEnd).toHaveBeenCalledTimes(1));
    const { roundId } = trackGameEnd.mock.calls[0][5] as { roundId: string };
    expect(roundId).toMatch(/^mp:[0-9a-f]{3}:2$/);
  });
});
