// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';

type Fn = (...args: unknown[]) => void;
const listeners = new Map<string, Fn[]>();
const fakeSocket = {
  connected: false, id: 'sock-1', auth: {},
  on: vi.fn((event: string, fn: Fn) => { listeners.set(event, [...(listeners.get(event) ?? []), fn]); }),
  off: vi.fn((event: string, fn?: Fn) => { listeners.set(event, fn ? (listeners.get(event) ?? []).filter((f) => f !== fn) : []); }),
  emit: vi.fn(), connect: vi.fn(),
};
const fire = (event: string, data?: unknown) => act(() => (listeners.get(event) ?? []).forEach((fn) => fn(data)));

vi.mock('@/utils/SocketContext', () => ({
  getSharedSocket: () => fakeSocket,
  getSharedSocketIfExists: () => null,
  releaseSharedSocket: vi.fn(),
  getSocketURL: () => 'http://localhost',
}));
const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: toastMock }));

import { useMultiplayerSocket } from '../useMultiplayerSocket';

const noop = () => {};
const onUpdateUsers = vi.fn();
const options = {
  language: 'en' as const, gameCode: 'ABCD', username: 'Ada', roomName: 'Ada', isActive: true, isHost: false, roomLanguage: 'en' as const,
  onJoined: noop, onUpdateUsers, onActiveRooms: noop, onJoinedAsSpectator: noop, onSpectatorList: noop, onSpectatorUpgraded: noop,
  onError: noop, onGameStart: noop, onGameReset: noop, onHostLeftRoomClosing: noop, onSessionMigrated: noop,
  onRateLimited: noop, onHostTransferred: noop, t: (k: string) => `t:${k}`,
};

describe('a player renamed in the lobby', () => {
  beforeEach(() => { listeners.clear(); vi.clearAllMocks(); });

  it('updates the page roster, so their own seat shows the new name', () => {
    renderHook(() => useMultiplayerSocket(options));
    const users = [{ username: 'Ada Lovelace' }];
    fire('playerListUpdate', { users });
    expect(onUpdateUsers).toHaveBeenCalledWith(users);
  });
});
