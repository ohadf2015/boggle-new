/**
 * PLAY WITH FRIENDS (entry redesign 2026-12): one tap makes a PRIVATE room in
 * the player's language and puts them in its lobby, where the invite link is
 * the primary action. The old path was Create → sheet → Start Battle.
 */
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, string>) => (p?.name ? `${p.name} Room` : k) }),
}));
const storedName = vi.fn(() => 'Guesty');
vi.mock('@/utils/profileStorage', () => ({ getOrCreateStoredUsername: (lang: string) => storedName(lang) }));

import { useFriendsRoom } from '../useFriendsRoom';

function setup(over: Partial<Parameters<typeof useFriendsRoom>[0]> = {}) {
  const input = {
    handleJoin: vi.fn(),
    isJoining: false,
    isAuthenticated: false,
    displayName: '',
    defaultLanguage: 'he' as const,
    setGameCode: vi.fn(),
    setUsername: vi.fn(),
    setRoomName: vi.fn(),
    setHostUsername: vi.fn(),
    cgShowInvite: vi.fn(),
    openCreate: vi.fn(),
    ...over,
  };
  const hook = renderHook((p: typeof input) => useFriendsRoom(p), { initialProps: input });
  return { input, ...hook };
}

describe('useFriendsRoom', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    storedName.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it('Given a guest, When they tap, Then a private room in their language is created in one call', () => {
    const { input, result } = setup();
    act(() => result.current.handlePlayWithFriends());
    expect(input.handleJoin).toHaveBeenCalledTimes(1);
    const [isHost, lang, code, roomName, name, opts] = input.handleJoin.mock.calls[0];
    expect(isHost).toBe(true);
    expect(lang).toBe('he');
    expect(code).toMatch(/^[A-Z2-9]{6}$/);
    expect(roomName).toBe('Guesty Room');
    expect(name).toBe('Guesty');
    expect(opts).toEqual({ visibility: 'private' });
    expect(storedName).toHaveBeenCalledWith('he');
    expect(input.setGameCode).toHaveBeenCalledWith(code);
    expect(input.setHostUsername).toHaveBeenCalledWith('Guesty');
    expect(input.setUsername).toHaveBeenCalledWith('Guesty');
    expect(input.setRoomName).toHaveBeenCalledWith('Guesty Room');
    expect(input.cgShowInvite).toHaveBeenCalledWith(code);
    expect(input.openCreate).not.toHaveBeenCalled();
  });

  it('Given a signed-in player, Then their display name hosts the room', () => {
    const { input, result } = setup({ isAuthenticated: true, displayName: 'Ohad' });
    act(() => result.current.handlePlayWithFriends());
    expect(input.handleJoin.mock.calls[0][4]).toBe('Ohad');
    expect(storedName).not.toHaveBeenCalled();
  });

  it('Given a signed-in player with no name yet, Then the create sheet opens instead (it asks for one)', () => {
    const { input, result } = setup({ isAuthenticated: true, displayName: '' });
    act(() => result.current.handlePlayWithFriends());
    expect(input.handleJoin).not.toHaveBeenCalled();
    expect(input.openCreate).toHaveBeenCalledTimes(1);
  });

  it('Given a join already in flight, When tapped again, Then nothing new is created', () => {
    const { input, result } = setup({ isJoining: true });
    act(() => result.current.handlePlayWithFriends());
    expect(input.handleJoin).not.toHaveBeenCalled();
  });

  it('marks itself pending at once and ignores a second tap before the join starts', () => {
    const { input, result } = setup();
    act(() => result.current.handlePlayWithFriends());
    expect(result.current.isFriendsPending).toBe(true);
    act(() => result.current.handlePlayWithFriends());
    expect(input.handleJoin).toHaveBeenCalledTimes(1);
  });

  it('clears pending when the join settles', () => {
    const { input, result, rerender } = setup();
    act(() => result.current.handlePlayWithFriends());
    rerender({ ...input, isJoining: true });
    expect(result.current.isFriendsPending).toBe(true);
    rerender({ ...input, isJoining: false });
    expect(result.current.isFriendsPending).toBe(false);
  });

  it('clears pending after 8s even if the join never started (socket down), so the card never sticks', () => {
    const { result } = setup();
    act(() => result.current.handlePlayWithFriends());
    act(() => vi.advanceTimersByTime(8000));
    expect(result.current.isFriendsPending).toBe(false);
  });
});
