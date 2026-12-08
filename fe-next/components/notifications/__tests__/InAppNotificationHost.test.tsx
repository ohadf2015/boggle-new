import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LIVE_NOTICE_EVENT } from '@/shared/liveNotice';

const t = (key: string, a?: unknown, b?: unknown) => {
  const params = (typeof a === 'object' ? a : b) as Record<string, string> | undefined;
  return params ? `${key}|${Object.values(params).join(',')}` : key;
};
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t, language: 'he' }) }));
const nav = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: nav.push }), usePathname: () => '/he' }));
const auth = vi.hoisted(() => ({ isAuthenticated: true, profile: { id: 'me' } as { id: string } | null }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
const realtime = vi.hoisted(() => ({ cb: null as null | ((n: Record<string, unknown>) => void) }));
vi.mock('@/lib/supabaseRealtimeNotifications', () => ({
  subscribeToNotifications: (_userId: string, cb: (n: Record<string, unknown>) => void) => {
    realtime.cb = cb;
    return () => { realtime.cb = null; };
  },
}));
const accept = vi.hoisted(() => vi.fn(async () => ({ success: true })));
vi.mock('@/utils/friends', () => ({ acceptFriendRequest: accept }));
vi.mock('@/components/Avatar', () => ({
  default: ({ userId, customAvatar }: { userId?: string; customAvatar?: unknown }) => (
    <div data-testid="avatar-face" data-user-id={userId} data-has-config={customAvatar ? '1' : '0'} />
  ),
}));

type Handler = (data: unknown) => void;
function makeSocket() {
  const handlers = new Map<string, Set<Handler>>();
  return {
    on: vi.fn((ev: string, fn: Handler) => { if (!handlers.has(ev)) handlers.set(ev, new Set()); handlers.get(ev)!.add(fn); }),
    off: vi.fn((ev: string, fn: Handler) => { handlers.get(ev)?.delete(fn); }),
    fire(ev: string, data: unknown) { [...(handlers.get(ev) ?? [])].forEach((fn) => fn(data)); },
  };
}
let socket = makeSocket();
let hasSocket = true;
vi.mock('@/utils/SocketContext', () => ({ useSocketOptional: () => (hasSocket ? { socket, isConnected: true } : null) }));

const send = vi.hoisted(() => vi.fn());
vi.mock('@/lib/friends/sendChallengeWithAck', () => ({ sendChallengeWithAck: (...a: unknown[]) => send(...a) }));
const hot = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: hot }));

import InAppNotificationHost from '../InAppNotificationHost';

beforeEach(() => {
  vi.clearAllMocks();
  socket = makeSocket();
  hasSocket = true;
  auth.isAuthenticated = true;
  auth.profile = { id: 'me' };
  realtime.cb = null;
});

describe('InAppNotificationHost', () => {
  it('Given a live gift notice, Then shows title, body, Open and Not now', () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, {
      id: 'g1',
      type: 'gift_received',
      title: 'You got a gift',
      body: 'Maya sent you 50 coins',
      deepLink: '/friends',
    }));
    expect(screen.getByTestId('in-app-notice')).toHaveAttribute('data-notice-type', 'gift_received');
    expect(screen.getByText('You got a gift')).toBeTruthy();
    expect(screen.getByText('Maya sent you 50 coins')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'friends.open' }));
    expect(nav.push).toHaveBeenCalledWith('/he/friends');
    expect(screen.queryByTestId('in-app-notice')).toBeNull();
  });

  it('Given a friend request socket event, Then Accept writes the friendship and opens Friends', async () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire('friends:requestReceived', { requestId: 'req-1', fromUserId: 'maya-id', fromName: 'Maya' }));
    expect(screen.getByText('friends.requestReceivedToast|Maya')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'friends.acceptRequest' }));
    await waitFor(() => expect(accept).toHaveBeenCalledWith('req-1'));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith('/he/friends?tab=friends'));
  });

  it('Given a game invite live notice, Then ignores it (IncomingChallengeToast owns that card)', () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, {
      id: 'inv',
      type: 'game_invite',
      title: 'Maya invited you',
      body: 'Join the room',
      deepLink: '/multiplayer?room=ABCD',
    }));
    expect(screen.queryByTestId('in-app-notice')).toBeNull();
  });

  it('Given a tower-wreck history row on a page without a socket, Then Realtime still shows the banner', () => {
    hasSocket = false;
    render(<InAppNotificationHost />);
    act(() => realtime.cb?.({
      id: 'n-9',
      title: 'Your tower was wrecked',
      body: 'Fish stole a floor',
      notification_type: 'social',
      action_url: '/word-tower',
      related_entity_type: null,
    }));
    expect(screen.getByTestId('in-app-notice')).toBeTruthy();
    expect(screen.getByText('Your tower was wrecked')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'friends.open' }));
    expect(nav.push).toHaveBeenCalledWith('/he/word-tower');
  });

  it('Given a gift with a sender avatar, Then shows that face, and falls back to the sender id when the config is missing', () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, {
      id: 'g-av',
      type: 'gift_received',
      title: 'You got a gift',
      body: 'Maya sent you 50 coins',
      deepLink: '/friends',
      senderId: 'maya-id',
      avatar: { base: 'round', skinColor: '#FFDBB4' },
    }));
    const face = screen.getByTestId('avatar-face');
    expect(screen.getByTestId('in-app-notice-avatar')).toBeTruthy();
    expect(face).toHaveAttribute('data-user-id', 'maya-id');
    expect(face).toHaveAttribute('data-has-config', '1');
  });

  it('Given a friend accept with only a sender id, Then still renders an avatar slot for the initials fallback', () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, {
      id: 'fa1',
      type: 'friend_accepted',
      title: 'Maya accepted',
      body: 'You are friends now',
      deepLink: '/friends?tab=friends',
      senderId: 'maya-id',
    }));
    expect(screen.getByTestId('avatar-face')).toHaveAttribute('data-user-id', 'maya-id');
    expect(screen.getByTestId('avatar-face')).toHaveAttribute('data-has-config', '0');
  });

  it('Given a notice with no sender, Then does not invent an avatar', () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, {
      id: 's1',
      type: 'season_start',
      title: 'New season',
      body: 'Play today',
      deepLink: '/ranked',
    }));
    expect(screen.getByTestId('in-app-notice')).toBeTruthy();
    expect(screen.queryByTestId('in-app-notice-avatar')).toBeNull();
  });

  it('Given a signed-out visitor, Then renders nothing', () => {
    auth.isAuthenticated = false;
    auth.profile = null;
    const { container } = render(<InAppNotificationHost />);
    expect(container.innerHTML).toBe('');
  });
});

describe('InAppNotificationHost live challenge result', () => {
  const result = (over: Record<string, unknown> = {}) => ({
    id: 'live-1',
    type: 'challenge_result',
    title: 'You won 120–80! 🏆',
    body: 'Friend challenge vs Milo',
    deepLink: '/friends',
    senderId: 'milo-id',
    avatar: null,
    ...over,
  });

  it('shows the live result with the sender avatar and a Rematch button', () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, result()));
    expect(screen.getByTestId('in-app-notice')).toHaveAttribute('data-notice-type', 'challenge_result');
    expect(screen.getByText('You won 120–80! 🏆')).toBeTruthy();
    expect(screen.getByTestId('in-app-notice-avatar')).toBeTruthy();
    expect(screen.getByTestId('avatar-face')).toHaveAttribute('data-user-id', 'milo-id');
    expect(screen.getByTestId('in-app-notice-rematch')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'friends.open' })).toBeNull();
  });

  it('Rematch sends a new-game challenge to the opponent and opens the room', async () => {
    send.mockResolvedValue({ ok: true, data: { challengeId: 'c2', roomCode: 'ROOM42' } });
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, result()));
    fireEvent.click(screen.getByTestId('in-app-notice-rematch'));
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    expect(send.mock.calls[0][1]).toEqual(expect.objectContaining({ friendUserId: 'milo-id', challengeType: 'new_game' }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith('/he/multiplayer?room=ROOM42'));
    expect(screen.queryByTestId('in-app-notice')).toBeNull();
  });

  it('a failed Rematch keeps the banner and reports the error', async () => {
    send.mockResolvedValue({ ok: false, code: 'NOT_FRIENDS' });
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, result()));
    fireEvent.click(screen.getByTestId('in-app-notice-rematch'));
    await waitFor(() => expect(hot.error).toHaveBeenCalled());
    expect(nav.push).not.toHaveBeenCalled();
    expect(screen.getByTestId('in-app-notice')).toBeTruthy();
  });

  it('does not double up when the Realtime history row repeats the live notice', () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, result()));
    fireEvent.click(screen.getByRole('button', { name: 'friends.challenges.toast.close' }));
    expect(screen.queryByTestId('in-app-notice')).toBeNull();
    act(() => realtime.cb?.({
      id: 'row-77',
      title: 'You won 120–80! 🏆',
      body: 'Friend challenge vs Milo',
      notification_type: 'social',
      action_url: '/friends',
      related_entity_type: 'challenge_result',
      sender_id: 'milo-id',
    }));
    expect(screen.queryByTestId('in-app-notice')).toBeNull();
  });

  it('a history row tagged as a challenge result shows the Rematch banner on a page without a socket', () => {
    hasSocket = false;
    render(<InAppNotificationHost />);
    act(() => realtime.cb?.({
      id: 'row-78',
      title: 'You lost 80–120.',
      body: 'Friend challenge vs Milo',
      notification_type: 'social',
      action_url: '/friends',
      related_entity_type: 'challenge_result',
      sender_id: 'milo-id',
    }));
    expect(screen.getByTestId('in-app-notice')).toHaveAttribute('data-notice-type', 'challenge_result');
    expect(screen.getByTestId('in-app-notice-rematch')).toBeTruthy();
  });

  it('does not content-dedupe other banner types: a different type with the same text still shows', () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, result()));
    fireEvent.click(screen.getByRole('button', { name: 'friends.challenges.toast.close' }));
    act(() => socket.fire(LIVE_NOTICE_EVENT, result({ id: 'gift-1', type: 'gift_received', senderId: 'nia-id' })));
    expect(screen.getByTestId('in-app-notice')).toHaveAttribute('data-notice-type', 'gift_received');
    fireEvent.click(screen.getByRole('button', { name: 'friends.challenges.toast.close' }));
    act(() => socket.fire(LIVE_NOTICE_EVENT, result({ id: 'gift-2', type: 'gift_received', senderId: 'nia-id' })));
    expect(screen.getByTestId('in-app-notice')).toHaveAttribute('data-notice-type', 'gift_received');
  });

  it('never banners a notice whose sender is the viewer', () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, result({ senderId: 'me' })));
    expect(screen.queryByTestId('in-app-notice')).toBeNull();
  });

  it('a result without a sender has no Rematch button (keeps Open)', () => {
    render(<InAppNotificationHost />);
    act(() => socket.fire(LIVE_NOTICE_EVENT, result({ senderId: undefined })));
    expect(screen.queryByTestId('in-app-notice-rematch')).toBeNull();
    expect(screen.getByRole('button', { name: 'friends.open' })).toBeTruthy();
  });
});
