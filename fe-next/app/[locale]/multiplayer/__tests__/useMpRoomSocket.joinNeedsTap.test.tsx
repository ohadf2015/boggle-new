/**
 * JOIN_NEEDS_TAP: the server seats nobody and asks for a tap (a visit from the
 * network Facebook's link checkers use). It is not an error to the visitor, and
 * a reconnect must not re-send the join by itself.
 */
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

type Options = {
  onError: (d: { code?: string; message?: string; details?: { gameCode?: string } }) => void;
  onJoined: (d: { isHost: boolean; gameCode: string }) => void;
};
let captured: Options | null = null;
vi.mock('@/hooks/useMultiplayerSocket', () => ({
  useMultiplayerSocket: (opts: Options) => {
    captured = opts;
    return {
      socket: { emit: vi.fn() }, isConnected: true, roomsLoading: false, attemptingReconnect: false,
      setAttemptingReconnect: vi.fn(), refreshRooms: vi.fn(), signalIntentionalLeave: vi.fn(),
      isPaused: false, pauseGame: vi.fn(), resumeGame: vi.fn(), extendTime: vi.fn(), endRoundNow: vi.fn(),
      skipTargetWord: vi.fn(), classroomAccessibility: null, classroomLive: null,
      classroomLevel: 'core', classroomWordBank: [],
    };
  },
}));
const { clearSession, forgetStoredRoom } = vi.hoisted(() => ({ clearSession: vi.fn(), forgetStoredRoom: vi.fn() }));
vi.mock('@/utils/session', () => ({
  saveSession: vi.fn(), clearSession, clearSessionPreservingUsername: vi.fn(), forgetStoredRoom,
}));
vi.mock('@/utils/profileStorage', () => ({ setStoredUsername: vi.fn() }));
const { trackGrowthEvent, toast } = vi.hoisted(() => ({
  trackGrowthEvent: vi.fn(),
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock('@/utils/growthTracking', () => ({
  trackInviteRoomDead: vi.fn(), trackInviteConsumed: vi.fn(),
  trackGrowthEvent: (...args: unknown[]) => trackGrowthEvent(...args),
}));
vi.mock('react-hot-toast', () => ({ default: toast }));

import { useMpRoomSocket, type MpRoomSocketContext } from '../useMpRoomSocket';
import type { ClassroomContext } from '@/lib/education/classroomRoomGone';
import { setRejoinIntent, getRejoinIntent } from '@/utils/socketRejoin';

function ctx(context: ClassroomContext, overrides: Partial<MpRoomSocketContext> = {}, isHost = false): MpRoomSocketContext {
  return {
    language: 'en', gameCode: 'ABC123', username: 'me', roomName: '', isActive: false, isHost,
    roomLanguage: null, prefilledRoomCode: '', t: (k: string) => k,
    setIsHost: vi.fn(), setIsActive: vi.fn(), setIsPrivate: vi.fn(), setRoomVisibility: vi.fn(), setError: vi.fn(), setIsJoining: vi.fn(),
    setShouldAutoJoin: vi.fn(), setPrefilledRoomCode: vi.fn(), setRoomLanguage: vi.fn(), setUsername: vi.fn(),
    setGameCode: vi.fn(), setRoomName: vi.fn(), setActiveRooms: vi.fn(), setIsSpectator: vi.fn(), setSpectators: vi.fn(),
    setPlayersInRoom: vi.fn(), setPlayersInRoomThrottled: Object.assign(vi.fn(), { cancel: vi.fn() }),
    setPendingGameStart: vi.fn(), setGameStartTime: vi.fn(), setShowResults: vi.fn(), setResultsData: vi.fn(),
    setHostLeftState: vi.fn(), onMatchStart: vi.fn(), roomWaitHold: vi.fn(),
    classroomContext: context,
    classroomDecisionRef: { current: { context, isHost } },
    exitClassroomStudentToHub: vi.fn(),
    offerQuickPlayRecovery: vi.fn(),
    onJoinNeedsTap: vi.fn(),
    ...overrides,
  };
}

describe('useMpRoomSocket — the server asks for a tap', () => {
  beforeEach(() => {
    captured = null;
    toast.mockClear();
    toast.error.mockClear();
    clearSession.mockClear();
  });

  it('GIVEN an invite join WHEN answered JOIN_NEEDS_TAP THEN hands the code to the entry, quietly', () => {
    setRejoinIntent({ gameCode: 'ABC123', username: 'me' });
    const c = ctx('arcade', { prefilledRoomCode: 'ABC123' });
    renderHook(() => useMpRoomSocket(c));
    act(() => { captured!.onError({ code: 'JOIN_NEEDS_TAP', message: 'Tap to join this room' }); });

    expect(c.onJoinNeedsTap).toHaveBeenCalledWith('ABC123');
    expect(c.setIsJoining).toHaveBeenCalledWith(false);
    // The link must not join again by itself, now or on a reconnect.
    expect(c.setPrefilledRoomCode).toHaveBeenCalledWith('');
    expect(c.setShouldAutoJoin).toHaveBeenCalledWith(false);
    expect(getRejoinIntent()).toBeNull();
    // Not an error, and the room is not gone.
    expect(c.setError).toHaveBeenCalledWith('');
    expect(toast.error).not.toHaveBeenCalled();
    expect(c.offerQuickPlayRecovery).not.toHaveBeenCalled();
  });
});
