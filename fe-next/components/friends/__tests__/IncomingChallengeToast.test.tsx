import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const t = (key: string, a?: unknown, b?: unknown) => {
  const params = (typeof a === 'object' ? a : b) as Record<string, string> | undefined;
  return params ? `${key}|${Object.values(params).join(',')}` : key;
};
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t, language: 'he' }) }));
vi.mock('@/components/Avatar', () => ({
  default: ({ customAvatar, userId }: { customAvatar?: { hair?: string }; userId?: string }) => (
    <span data-testid="avatar" data-has-custom={customAvatar ? 'yes' : 'no'} data-userid={userId ?? ''} data-hair={customAvatar?.hair ?? ''} />
  ),
}));
const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: toastMock }));
const nav = vi.hoisted(() => ({ pathname: '/he/daily', push: vi.fn() }));
vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: nav.push }) }));
const inGame = vi.hoisted(() => ({ value: false }));
vi.mock('@/lib/inGameSurface', () => ({ useInGameSurface: () => inGame.value }));
const auth = vi.hoisted(() => ({ isAuthenticated: true, profile: { id: 'me' } as { id: string } | null }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
const pending = vi.hoisted(() => ({ list: [] as unknown[], fetch: vi.fn() }));
const realtime = vi.hoisted(() => ({ cb: null as null | ((n: { related_entity_type: string | null }) => void), userId: '' }));
vi.mock('@/lib/supabaseRealtimeNotifications', () => ({
  subscribeToNotifications: (userId: string, cb: typeof realtime.cb) => {
    realtime.userId = userId;
    realtime.cb = cb;
    return () => { realtime.cb = null; };
  },
}));
vi.mock('@/hooks/useFriends', () => ({ useFriends: () => { throw new Error('the global toast must not start the friends poll'); } }));
vi.mock('@/utils/friendsHeadToHead', () => ({ getPendingChallenges: pending.fetch }));

type Handler = (data: unknown) => void;
function makeSocket() {
  const handlers = new Map<string, Set<Handler>>();
  return {
    handlers,
    on: vi.fn((ev: string, fn: Handler) => { if (!handlers.has(ev)) handlers.set(ev, new Set()); handlers.get(ev)!.add(fn); }),
    off: vi.fn((ev: string, fn: Handler) => { handlers.get(ev)?.delete(fn); }),
    emit: vi.fn(),
    fire(ev: string, data: unknown) { [...(handlers.get(ev) ?? [])].forEach((fn) => fn(data)); },
  };
}
let socket = makeSocket();
let hasSocket = true;
vi.mock('@/utils/SocketContext', () => ({ useSocketOptional: () => (hasSocket ? { socket, isConnected: true } : null) }));

import IncomingChallengeToast, { challengeFromSocket } from '../IncomingChallengeToast';
import { clearRejoinIntent, setRejoinIntent } from '@/utils/socketRejoin';

async function renderToast() {
  const r = render(<IncomingChallengeToast />);
  await act(async () => {});
  return r;
}

const challenge = (over: Record<string, unknown> = {}) => ({
  id: 'ch-1',
  challengerId: 'maya-id',
  challengerUsername: 'maya',
  challengerDisplayName: 'Maya',
  challengerAvatarEmoji: '',
  challengerAvatarColor: '',
  challengeId: 'ROOM1',
  challengeCode: 'ROOM1',
  status: 'pending',
  createdAt: new Date().toISOString(),
  ...over,
});

beforeEach(() => {
  vi.clearAllMocks();
  socket = makeSocket();
  hasSocket = true;
  try { sessionStorage.clear(); } catch { /* jsdom */ }
  nav.pathname = '/he/daily';
  inGame.value = false;
  auth.isAuthenticated = true;
  auth.profile = { id: 'me' };
  pending.list = [];
  pending.fetch.mockImplementation(async () => pending.list);
  try { localStorage.clear(); } catch { /* jsdom */ }
});

describe('IncomingChallengeToast — challenge received', () => {
  it('Given a fresh pending challenge, When rendered on any page, Then shows who challenged with Join and Not now', async () => {
    pending.list = [challenge()];
    await renderToast();
    expect(screen.getByText('friends.challenges.toast.title|Maya')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'friends.challenges.acceptAndPlay' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'friends.challenges.toast.notNow' })).toBeTruthy();
  });

  it('Given a page with no socket, When a friend-challenge row lands in realtime, Then refetches pending challenges (no polling)', async () => {
    hasSocket = false;
    await renderToast();
    expect(realtime.userId).toBe('me');
    expect(pending.fetch).toHaveBeenCalledTimes(1);
    expect(pending.fetch).toHaveBeenCalledWith('me');
    act(() => realtime.cb?.({ related_entity_type: 'rival_ping:gg' }));
    expect(pending.fetch).toHaveBeenCalledTimes(1);
    pending.list = [challenge()];
    await act(async () => realtime.cb?.({ related_entity_type: 'friend_challenge' }));
    expect(pending.fetch).toHaveBeenCalledTimes(2);
    expect(screen.getByText('friends.challenges.toast.title|Maya')).toBeTruthy();
  });

  it('Given Join tapped, When the server accepts, Then navigates to the room in my language', async () => {
    pending.list = [challenge()];
    await renderToast();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'friends.challenges.acceptAndPlay' }));
    });
    expect(socket.emit).toHaveBeenCalledWith('friends:acceptChallenge', { challengeId: 'ch-1' });
    await act(async () => {
      socket.fire('friends:challengeAccepted', { challengeId: 'ch-1', roomCode: 'ROOM1', fromUserId: 'maya-id', toUserId: 'me' });
    });
    expect(nav.push).toHaveBeenCalledWith('/he/multiplayer?room=ROOM1');
    expect(nav.push).toHaveBeenCalledTimes(1);
  });

  it('Given a page without a socket (home), When Join tapped, Then goes to the room and accepts once the room page connects', async () => {
    hasSocket = false;
    pending.list = [challenge()];
    const { unmount } = await renderToast();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'friends.challenges.acceptAndPlay' }));
    });
    expect(nav.push).toHaveBeenCalledWith('/he/multiplayer?room=ROOM1');
    unmount();

    hasSocket = true;
    nav.pathname = '/he/multiplayer';
    await renderToast();
    expect(socket.emit).toHaveBeenCalledWith('friends:acceptChallenge', { challengeId: 'ch-1' });
    expect(screen.queryByText('friends.challenges.toast.title|Maya')).toBeNull();
  });

  it('Given Not now tapped, Then the card goes away and stays away on remount', async () => {
    pending.list = [challenge()];
    const { unmount } = await renderToast();
    fireEvent.click(screen.getByRole('button', { name: 'friends.challenges.toast.notNow' }));
    expect(screen.queryByText('friends.challenges.toast.title|Maya')).toBeNull();
    unmount();
    await renderToast();
    expect(screen.queryByText('friends.challenges.toast.title|Maya')).toBeNull();
  });

  it('Given a round on screen, Then the invite card still appears so an in-app friend can Join without only getting a push', async () => {
    pending.list = [challenge()];
    inGame.value = true;
    await renderToast();
    expect(screen.getByText('friends.challenges.toast.title|Maya')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'friends.challenges.acceptAndPlay' })).toBeTruthy();
  });

  it('Given a connected socket, When friends:challengeReceived fires, Then the card appears without a pending-list refetch', async () => {
    await renderToast();
    expect(screen.queryByTestId('incoming-challenge-toast')).toBeNull();
    await act(async () => {
      socket.fire('friends:challengeReceived', {
        challengeId: 'ch-live',
        fromUserId: 'maya-id',
        fromUsername: 'maya',
        fromDisplayName: 'Maya',
        challengeType: 'join_room',
        roomCode: 'RHCA28',
        createdAt: Date.now(),
      });
    });
    expect(pending.fetch).toHaveBeenCalledTimes(1);
    expect(screen.getByText('friends.invitedByTitle|Maya')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'friends.challenges.acceptAndPlay' })).toBeTruthy();
  });

  it('Given a live socket invite, When the realtime refetch returns that row without a profile, Then the card keeps the sender name and face', async () => {
    await renderToast();
    await act(async () => {
      socket.fire('friends:challengeReceived', {
        challengeId: 'ch-live',
        fromUserId: 'maya-id',
        fromUsername: 'maya',
        fromDisplayName: 'Maya',
        fromAvatar: { image: 'https://x/maya.png', customAvatar: { hair: 'bun' } },
        challengeType: 'join_room',
        roomCode: 'RHCA28',
        createdAt: Date.now(),
      });
    });
    pending.list = [challenge({ id: 'ch-live', challengerUsername: '', challengerDisplayName: undefined, challengeType: 'join_room' })];
    await act(async () => realtime.cb?.({ related_entity_type: 'friend_challenge' }));
    expect(screen.getByText('friends.invitedByTitle|Maya')).toBeTruthy();
    expect(screen.getByTestId('avatar').getAttribute('data-hair')).toBe('bun');
  });

  it('Given a challenge older than the live window, Then no card (it stays on /friends)', async () => {
    pending.list = [challenge({ createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() })];
    await renderToast();
    expect(screen.queryByText('friends.challenges.toast.title|Maya')).toBeNull();
  });

  it('Given a signed-out visitor, Then renders nothing and registers no listeners', async () => {
    auth.isAuthenticated = false;
    auth.profile = null;
    pending.list = [challenge()];
    const { container } = await renderToast();
    expect(container.innerHTML).toBe('');
    expect(socket.on).not.toHaveBeenCalled();
  });
});

describe('IncomingChallengeToast — my challenge was accepted', () => {
  const accepted = { challengeId: 'ch-9', roomCode: 'NEW1', challengeType: 'new_game', fromUserId: 'me', toUserId: 'maya-id', toUsername: 'maya' };

  it('Given I am browsing, When my challenge is accepted, Then I am routed into the room', () => {
    render(<IncomingChallengeToast />);
    act(() => socket.fire('friends:challengeAccepted', accepted));
    expect(nav.push).toHaveBeenCalledWith('/he/multiplayer?room=NEW1');
    expect(toastMock.success).toHaveBeenCalledWith('friends.challenges.friendAccepted|maya');
  });

  it('Given I am mid-round, When accepted, Then not yanked: a Join card appears instead', () => {
    inGame.value = true;
    render(<IncomingChallengeToast />);
    act(() => socket.fire('friends:challengeAccepted', accepted));
    expect(nav.push).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'friends.challenges.toast.join' }));
    expect(nav.push).toHaveBeenCalledWith('/he/multiplayer?room=NEW1');
  });

  it('Given an invite to the room I am hosting, When accepted, Then I stay put', () => {
    nav.pathname = '/he/multiplayer';
    render(<IncomingChallengeToast />);
    act(() => socket.fire('friends:challengeAccepted', { ...accepted, challengeType: 'join_room' }));
    expect(nav.push).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'friends.challenges.toast.join' })).toBeNull();
    expect(toastMock.success).toHaveBeenCalled();
  });

  it('Given I am the one who accepted, Then the echo neither toasts nor routes', () => {
    render(<IncomingChallengeToast />);
    act(() => socket.fire('friends:challengeAccepted', { ...accepted, fromUserId: 'maya-id', toUserId: 'me' }));
    expect(nav.push).not.toHaveBeenCalled();
    expect(toastMock.success).not.toHaveBeenCalled();
  });

  it('Given my challenge was declined, Then only I (the challenger) get a toast', () => {
    render(<IncomingChallengeToast />);
    act(() => socket.fire('friends:challengeDeclined', { fromUserId: 'maya-id', toUserId: 'me', toUsername: 'me' }));
    expect(toastMock).not.toHaveBeenCalled();
    act(() => socket.fire('friends:challengeDeclined', { fromUserId: 'me', toUserId: 'maya-id', toUsername: 'maya' }));
    expect(toastMock).toHaveBeenCalledWith('friends.challengeDeclinedToast|maya', expect.anything());
  });

  it('registers exactly one listener per challenge event', () => {
    render(<IncomingChallengeToast />);
    // challengeResult is no longer listened to here: InAppNotificationHost shows the result banner.
    for (const ev of ['friends:challengeAccepted', 'friends:challengeDeclined']) {
      expect(socket.handlers.get(ev)?.size).toBe(1);
    }
  });
});

describe('challengeFromSocket — built avatar', () => {
  const built = {
    gender: 'male' as const,
    base: 'round' as const,
    skinColor: '#FFDBB4',
    hair: 'spiky' as const,
    hairColor: '#2C1B18',
    eyes: 'round' as const,
    eyeColor: '#4A6FA5',
    noseStyle: 'button' as const,
    eyebrows: 'none' as const,
    mouth: 'smile' as const,
    accessory: 'none' as const,
    accessoryColor: '#000000',
    bgColor: '#1a1a2e',
    shirtColor: '#4A90D9',
  };

  it('maps fromAvatar.customAvatar onto challengerCustomAvatar', () => {
    const c = challengeFromSocket({
      challengeId: 'ch-live',
      fromUserId: 'milo-1',
      fromUsername: 'milo',
      fromDisplayName: 'Milo',
      fromAvatar: { emoji: '😊', color: '#4F46E5', customAvatar: built },
      challengeType: 'join_room',
      roomCode: 'RHCA28',
      createdAt: Date.now(),
    });
    expect(c.challengerCustomAvatar).toEqual(built);
    expect(c.challengerId).toBe('milo-1');
  });
});

describe('IncomingChallengeToast — built avatar face', () => {
  it('Given a live room invite with a built avatar, Then the card renders that custom face not a generated placeholder', async () => {
    const built = {
      gender: 'male',
      base: 'round',
      skinColor: '#FFDBB4',
      hair: 'spiky',
      hairColor: '#2C1B18',
      eyes: 'round',
      eyeColor: '#4A6FA5',
      noseStyle: 'button',
      eyebrows: 'none',
      mouth: 'smile',
      accessory: 'none',
      accessoryColor: '#000000',
      bgColor: '#1a1a2e',
      shirtColor: '#4A90D9',
    };
    await renderToast();
    await act(async () => {
      socket.fire('friends:challengeReceived', {
        challengeId: 'ch-live',
        fromUserId: 'milo-1',
        fromUsername: 'milo',
        fromDisplayName: 'Milo',
        fromAvatar: { emoji: '😊', color: '#4F46E5', customAvatar: built },
        challengeType: 'join_room',
        roomCode: 'RHCA28',
        createdAt: Date.now(),
      });
    });
    const face = screen.getByTestId('avatar');
    expect(face.getAttribute('data-has-custom')).toBe('yes');
    expect(face.getAttribute('data-hair')).toBe('spiky');
    expect(face.getAttribute('data-userid')).toBe('milo-1');
  });
});

describe('IncomingChallengeToast — challenger already in the challenge room', () => {
  it('Given I wait in that room, When my friend accepts, Then I get a line and no Join card back to where I am', async () => {
    nav.pathname = '/he/multiplayer';
    setRejoinIntent({ gameCode: 'ROOM1', username: 'me' });
    try {
      await renderToast();
      act(() => socket.fire('friends:challengeAccepted', { challengeId: 'ch-1', roomCode: 'ROOM1', challengeType: 'new_game', fromUserId: 'me', toUsername: 'maya' }));
      expect(toastMock.success).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('button', { name: 'friends.challenges.toast.join' })).toBeNull();
      expect(nav.push).not.toHaveBeenCalled();
    } finally {
      clearRejoinIntent();
    }
  });

  it('Given I am in another room, When my friend accepts and I tap Join, Then I go to that room', async () => {
    nav.pathname = '/he/multiplayer';
    setRejoinIntent({ gameCode: 'OTHER', username: 'me' });
    try {
      await renderToast();
      act(() => socket.fire('friends:challengeAccepted', { challengeId: 'ch-1', roomCode: 'ROOM1', challengeType: 'new_game', fromUserId: 'me', toUsername: 'maya' }));
      fireEvent.click(screen.getByRole('button', { name: 'friends.challenges.toast.join' }));
      expect(nav.push).toHaveBeenCalledWith('/he/multiplayer?room=ROOM1');
    } finally {
      clearRejoinIntent();
    }
  });
});
