/**
 * Tests for Game Session Logger Module
 * Verifies guest and authenticated game session logging
 */

import { vi, type Mock, type MockInstance } from 'vitest';
import {
  logGameSession,
  updateGameSession,
  _resetSupabaseForTesting,
  type GameSessionData,
  type GameSessionUpdateData,
} from '../gameSessionLogger';

const { updateSpy, insertSpy, saved, makeGuest } = vi.hoisted(() => ({
  updateSpy: vi.fn(), insertSpy: vi.fn(), saved: vi.fn(), makeGuest: vi.fn(),
}));
vi.mock('../guestTracker', () => ({ getOrCreateGuestSession: makeGuest }));

// Mock Supabase
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    from: vi.fn(() => ({
      insert: vi.fn((row: unknown) => {
        insertSpy(row);
        return {
        select: vi.fn(() => ({
          single: vi.fn(() => saved() ?? { data: { id: 'mock-session-id' }, error: null }),
        })),
        };
      }),
      update: vi.fn((row: unknown) => {
        updateSpy(row);
        return { eq: vi.fn(() => ({ error: null })) };
      }),
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn(() => ({ data: [], error: null })),
          })),
        })),
        order: vi.fn(() => ({ data: [], error: null })),
      })),
    })),
  })),
}));

// Mock environment variables
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key';

describe('Game Session Logger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    _resetSupabaseForTesting();
  });

  describe('logGameSession', () => {
    const noGuestRow = { data: null, error: { code: '23503', message: 'violates foreign key constraint' } };
    const roomGame: GameSessionData = {
      guestSessionId: 'guest-new', mode: 'multiplayer', language: 'he', score: 40, startedAt: new Date(),
    };

    it('makes the missing guest row and saves the game again', async () => {
      saved.mockReturnValueOnce(noGuestRow);
      expect(await logGameSession(roomGame)).toBe('mock-session-id');
      expect(makeGuest).toHaveBeenCalledExactlyOnceWith({ sessionId: 'guest-new', language: 'he' });
      expect(insertSpy).toHaveBeenCalledTimes(2);
    });

    it('tries only once more, and gives up quietly', async () => {
      saved.mockReturnValueOnce(noGuestRow).mockReturnValueOnce(noGuestRow);
      expect(await logGameSession(roomGame)).toBeNull();
      expect(insertSpy).toHaveBeenCalledTimes(2);
    });

    it('makes no guest row for a signed-in player or another kind of error', async () => {
      saved.mockReturnValueOnce(noGuestRow);
      expect(await logGameSession({ ...roomGame, guestSessionId: null, userId: 'user-1' })).toBeNull();
      saved.mockReturnValueOnce({ data: null, error: { code: '57014', message: 'timeout' } });
      expect(await logGameSession(roomGame)).toBeNull();
      expect(makeGuest).not.toHaveBeenCalled();
    });

    it('should log guest game session with guestSessionId', async () => {
      const sessionData: GameSessionData = {
        guestSessionId: 'guest-123',
        mode: 'singleplayer',
        language: 'en',
        score: 100,
        wordsFound: [
          { word: 'test', timestamp: Date.now(), points: 10, length: 4 },
        ],
        durationSeconds: 120,
        completed: true,
        startedAt: new Date(),
      };

      const sessionId = await logGameSession(sessionData);

      expect(sessionId).toBe('mock-session-id');
    });

    it('should log authenticated user game session', async () => {
      const sessionData: GameSessionData = {
        userId: 'user-123',
        mode: 'multiplayer',
        language: 'he',
        score: 150,
        wordsFound: [],
        durationSeconds: 180,
        completed: true,
        roomCode: 'ABC123',
        playerCount: 4,
        finalRank: 1,
        startedAt: new Date(),
      };

      const sessionId = await logGameSession(sessionData);

      expect(sessionId).toBe('mock-session-id');
    });

    it('should return null when neither userId nor guestSessionId provided (check_player_id constraint)', async () => {
      const sessionData: GameSessionData = {
        mode: 'singleplayer',
        language: 'en',
        startedAt: new Date(),
      };

      const sessionId = await logGameSession(sessionData);

      expect(sessionId).toBeNull();
    });

    it('should prefer userId and clear guestSessionId when both are set (XOR constraint)', async () => {
      const { createClient } = await import('@supabase/supabase-js');
      const mockInsert = vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(() => ({ data: { id: 'mock-session-id' }, error: null })),
        })),
      }));
      (createClient as Mock).mockReturnValueOnce({
        from: vi.fn(() => ({ insert: mockInsert })),
      });

      const sessionData: GameSessionData = {
        userId: 'user-abc',
        guestSessionId: 'guest-xyz',
        mode: 'multiplayer',
        language: 'en',
        startedAt: new Date(),
      };

      const sessionId = await logGameSession(sessionData);

      expect(sessionId).toBe('mock-session-id');
      const insertedRow = (mockInsert.mock.calls as unknown[][])[0]![0] as Record<string, unknown>;
      expect(insertedRow.user_id).toBe('user-abc');
      expect(insertedRow.guest_session_id).toBeNull();
    });

    it('should log daily challenge session for guest', async () => {
      const sessionData: GameSessionData = {
        guestSessionId: 'guest-456',
        mode: 'daily_challenge',
        language: 'en',
        score: 75,
        dailyPuzzleNumber: 42,
        targetWord: 'HELLO',
        targetFound: true,
        attemptsUsed: 3,
        lifeRemaining: 2,
        tokensEarned: 10,
        startedAt: new Date(),
      };

      const sessionId = await logGameSession(sessionData);

      expect(sessionId).toBe('mock-session-id');
    });
  });

  describe('logGameSession durations', () => {
    it('rounds fractional durationSeconds on insert', async () => {
      await logGameSession({ guestSessionId: 'g-1', mode: 'singleplayer', language: 'en', durationSeconds: 12.7, startedAt: new Date() });

      expect(insertSpy).toHaveBeenCalledWith(expect.objectContaining({ duration_seconds: 13 }));
    });
  });

  describe('updateGameSession', () => {
    it('should update session with completion data', async () => {
      const updates: GameSessionUpdateData = {
        score: 200,
        completed: true,
        durationSeconds: 240,
        completedAt: new Date(),
      };

      const success = await updateGameSession('session-123', updates);

      expect(success).toBe(true);
    });

    it('rounds fractional durationSeconds (duration_seconds is an integer column)', async () => {
      await updateGameSession('session-789', { durationSeconds: 66.16000000000012 });

      expect(updateSpy).toHaveBeenCalledWith({ duration_seconds: 66 });
    });

    it('rounds every integer column, not just duration', async () => {
      await updateGameSession('session-789', {
        score: 10.4,
        attemptsUsed: 2.6,
        lifeRemaining: 33.879999999999775,
        lifeGained: 1.5,
        tokensEarned: 7.2,
        tokensSpent: 1.9,
        cluesUsed: 0.4,
        finalRank: 2.2,
      });

      expect(updateSpy).toHaveBeenCalledWith({
        score: 10,
        attempts_used: 3,
        life_remaining: 34,
        life_gained: 2,
        tokens_earned: 7,
        tokens_spent: 2,
        clues_used: 0,
        final_rank: 2,
      });
    });

    it('should update daily challenge progress', async () => {
      const updates: GameSessionUpdateData = {
        targetFound: true,
        attemptsUsed: 5,
        lifeRemaining: 1,
        tokensEarned: 15,
      };

      const success = await updateGameSession('session-456', updates);

      expect(success).toBe(true);
    });
  });
});
