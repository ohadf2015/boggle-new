// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }));

import { getRejoinIntent } from '@/utils/socketRejoin';
import { useMultiplayerJoin } from './useMultiplayerJoin';

function makeSocket() {
  return { connected: true, emit: vi.fn(), on: vi.fn(), off: vi.fn(), once: vi.fn(), connect: vi.fn() };
}

const options = (socket: ReturnType<typeof makeSocket>) => ({
  socket: socket as never,
  gameCode: 'ABCD12',
  username: 'Tester',
  roomName: 'Room',
  hostUsername: 'Tester',
  language: 'en' as const,
  t: (k: string) => k,
  isSupabaseEnabled: true,
  user: { id: 'user-1' },
  profile: null,
  loading: false,
  authLoadingStartTime: null,
  guestAvatar: { emoji: '🙂', color: '#FF6B6B' },
  setGuestAvatar: vi.fn(),
  setUsername: vi.fn(),
  setError: vi.fn(),
  setIsJoining: vi.fn(),
});

const joinPayload = (socket: ReturnType<typeof makeSocket>) =>
  socket.emit.mock.calls.find(([ev]) => ev === 'join')?.[1] as Record<string, unknown> | undefined;

/** The server seats a visit from a link checker's network only when it was a tap. */
describe('useMultiplayerJoin — a tapped join says so', () => {
  beforeEach(() => vi.clearAllMocks());

  it('GIVEN a tap on the join sheet THEN join carries tapped, and so does the rejoin after a dropped connection', async () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useMultiplayerJoin(options(socket) as never));
    await act(async () => { await result.current(false, null, 'ABCD12', undefined, 'Tester', { tapped: true }); });
    expect(joinPayload(socket)).toMatchObject({ gameCode: 'ABCD12', tapped: true });
    expect(getRejoinIntent()).toMatchObject({ gameCode: 'ABCD12', tapped: true });
  });

  it('GIVEN an invite link that joins by itself THEN join carries no tapped', async () => {
    const socket = makeSocket();
    const { result } = renderHook(() => useMultiplayerJoin(options(socket) as never));
    await act(async () => { await result.current(false, null, 'ABCD12', undefined, 'Tester'); });
    expect(joinPayload(socket)).toBeDefined();
    expect(joinPayload(socket)).not.toHaveProperty('tapped');
  });
});
