/**
 * The lobby roster is seeded from the `joined` payload. Every server `joined`
 * emit carries `users: getGameUsers(gameCode)`, but PageClient's onJoined
 * ignored it, so the lobby mounted empty (and a joiner's roster read
 * "PLAYERS 0") until the next `updateUsers` broadcast landed.
 */
import { renderHook } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

type Options = { onJoined: (d: Record<string, unknown>) => void; onJoinedAsSpectator: (d: Record<string, unknown>) => void; onError: (d: Record<string, unknown>) => void; onUpdateUsers: (u: unknown[]) => void };
let captured: Options | null = null;
vi.mock('@/hooks/useMultiplayerSocket', () => ({
  useMultiplayerSocket: (opts: Options) => {
    captured = opts;
    return {
      socket: null, isConnected: true, roomsLoading: false, attemptingReconnect: false,
      setAttemptingReconnect: vi.fn(), refreshRooms: vi.fn(), signalIntentionalLeave: vi.fn(),
      isPaused: false, pauseGame: vi.fn(), resumeGame: vi.fn(), extendTime: vi.fn(), endRoundNow: vi.fn(),
      skipTargetWord: vi.fn(), classroomAccessibility: null, classroomLive: null,
      classroomLevel: 'core', classroomWordBank: [],
    };
  },
}));
vi.mock('@/utils/session', () => ({ saveSession: vi.fn(), clearSession: vi.fn(), clearSessionPreservingUsername: vi.fn() }));
vi.mock('@/utils/profileStorage', () => ({ setStoredUsername: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

import { useMpRoomSocket, type MpRoomSocketContext } from '../useMpRoomSocket';

function ctx(overrides: Partial<MpRoomSocketContext> = {}): MpRoomSocketContext {
  const noop = vi.fn();
  return {
    language: 'en', gameCode: 'ABC123', username: 'me', roomName: '', isActive: false, isHost: false,
    roomLanguage: null, prefilledRoomCode: '', t: (k: string) => k,
    setIsHost: noop, setIsActive: noop, setIsPrivate: noop, setRoomVisibility: noop, setError: noop, setIsJoining: noop,
    setShouldAutoJoin: noop, setPrefilledRoomCode: noop, setRoomLanguage: noop, setUsername: noop,
    setGameCode: noop, setRoomName: noop, setActiveRooms: noop, setIsSpectator: noop, setSpectators: noop,
    setPlayersInRoom: vi.fn(), setPlayersInRoomThrottled: Object.assign(vi.fn(), { cancel: vi.fn() }),
    setPendingGameStart: noop, setGameStartTime: noop, setShowResults: noop, setResultsData: noop,
    setHostLeftState: noop, onMatchStart: noop, roomWaitHold: noop,
    classroomContext: 'arcade', classroomDecisionRef: { current: { context: 'arcade', isHost: false } },
    exitClassroomStudentToHub: noop,
    ...overrides,
  };
}

describe('useMpRoomSocket — onJoined seeds the roster', () => {
  beforeEach(() => { captured = null; });

  it('applies data.users immediately, cancelling any stale throttled update', () => {
    const c = ctx();
    renderHook(() => useMpRoomSocket(c));
    const users = [{ username: 'host', isHost: true }, { username: 'me' }];
    captured!.onJoined({ gameCode: 'ABC123', isHost: false, username: 'me', users });
    expect(c.setPlayersInRoomThrottled.cancel).toHaveBeenCalled();
    expect(c.setPlayersInRoom).toHaveBeenCalledWith(users);
  });

  describe('Given the pupil already pressed Stop', () => {
    const late = () => {
      const socket = { connected: true, active: true, emit: vi.fn(), connect: vi.fn() };
      const c = ctx({
        setIsActive: vi.fn(), setIsSpectator: vi.fn(), setError: vi.fn(), roomWaitHold: vi.fn(), onSessionWaiting: vi.fn(),
        leavingRef: { current: true }, socketRef: { current: socket as never },
      });
      renderHook(() => useMpRoomSocket(c));
      return { c, socket };
    };
    const seat = { gameCode: 'ABC123', isHost: false, username: 'me 2', roomName: '', language: 'en' };

    it.each(['onJoined', 'onJoinedAsSpectator'] as const)('a late %s gives the seat back and shows no room', (answer) => {
      const { c, socket } = late();
      captured![answer](seat);
      expect(c.setIsActive).not.toHaveBeenCalled();
      expect(c.setIsSpectator).not.toHaveBeenCalled();
      expect(socket.emit).toHaveBeenCalledWith('leaveRoom', { gameCode: 'ABC123', username: 'me 2' });
    });

    it.each(['CLASSROOM_NOT_OPEN', 'GAME_NOT_FOUND', 'SOMETHING_ELSE'])('a late %s refusal changes nothing', (code) => {
      const { c } = late();
      captured!.onError({ code, message: code });
      expect(c.setError).not.toHaveBeenCalled();
      expect(c.roomWaitHold).not.toHaveBeenCalled();
      expect(c.onSessionWaiting).not.toHaveBeenCalled();
    });
  });

  it('keeps the current roster when the payload has no users', () => {
    const c = ctx();
    renderHook(() => useMpRoomSocket(c));
    captured!.onJoined({ gameCode: 'ABC123', isHost: true, username: 'me' });
    expect(c.setPlayersInRoom).not.toHaveBeenCalled();
    expect(c.setIsActive).toHaveBeenCalledWith(true);
  });

  it('Given joined says the room is private, Then the lobby is told; an older server defaults to public', () => {
    const setRoomVisibility = vi.fn();
    renderHook(() => useMpRoomSocket(ctx({ setRoomVisibility })));
    captured!.onJoined({ gameCode: 'ABC123', isHost: true, username: 'me', visibility: 'private' });
    expect(setRoomVisibility).toHaveBeenLastCalledWith('private');
    captured!.onJoined({ gameCode: 'ABC123', isHost: true, username: 'me' });
    expect(setRoomVisibility).toHaveBeenLastCalledWith('public');
  });

  it('updateUsers still flows through the throttle', () => {
    const c = ctx();
    renderHook(() => useMpRoomSocket(c));
    captured!.onUpdateUsers([{ username: 'x' }]);
    expect(c.setPlayersInRoomThrottled).toHaveBeenCalledWith([{ username: 'x' }]);
  });
});
