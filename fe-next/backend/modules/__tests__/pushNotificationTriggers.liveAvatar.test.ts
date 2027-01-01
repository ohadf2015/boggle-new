import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LIVE_NOTICE_EVENT } from '@/shared/liveNotice';

const { mockGetUserProfile, mockSendToUser, mockInsert, mockMaybeSingle } = vi.hoisted(() => ({
  mockGetUserProfile: vi.fn(),
  mockSendToUser: vi.fn(),
  mockInsert: vi.fn(),
  mockMaybeSingle: vi.fn(),
}));

vi.mock('@/lib/rivals/contact', () => ({ mayNotify: async () => true }));
vi.mock('../fcmService', () => ({ sendToUser: (...args: unknown[]) => mockSendToUser(...args) }));
vi.mock('../pushDedup', () => ({ shouldSendDirectMessagePush: vi.fn(async () => true) }));
vi.mock('../supabase', () => ({
  getSupabase: vi.fn(() => ({
    from: vi.fn((table: string) => {
      if (table === 'profiles') {
        return { select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mockMaybeSingle })) })) };
      }
      return { insert: mockInsert };
    }),
  })),
  isSupabaseConfigured: vi.fn(() => true),
}));
vi.mock('../../utils/socialHelpers', () => ({
  getUserProfile: (...args: unknown[]) => mockGetUserProfile(...args),
}));
vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));

import { notifyFriendAccepted, notifyGiftReceived, notifyAsyncChallengeResult, notifyWordTowerWreck, notifyChallengeResult } from '../pushNotificationTriggers';

const AVATAR = { base: 'round' as const, skinColor: '#FFDBB4' };

function installIo() {
  const emit = vi.fn();
  (globalThis as { __lcIo?: unknown }).__lcIo = {
    to: vi.fn(() => ({ emit })),
    sockets: { adapter: { rooms: new Map([['user:me', new Set(['s1'])]]) } },
  };
  return emit;
}

beforeEach(() => {
  vi.clearAllMocks();
  mockInsert.mockResolvedValue({ error: null });
  mockMaybeSingle.mockResolvedValue({ data: { language: 'en' }, error: null });
  mockSendToUser.mockResolvedValue(undefined);
  mockGetUserProfile.mockResolvedValue({
    username: 'maya',
    displayName: 'Maya',
    avatar: { customAvatar: AVATAR },
    isOnline: true,
  });
});

afterEach(() => {
  delete (globalThis as { __lcIo?: unknown }).__lcIo;
});

describe('live notice sender avatars', () => {
  it('attaches the cached profile avatar for a gift, a friend accept, and a challenge result', async () => {
    const emit = installIo();
    await notifyGiftReceived('me', 'Maya', 'coins', 'maya-id');
    expect(mockGetUserProfile).toHaveBeenCalledWith('maya-id');
    expect(emit).toHaveBeenCalledWith(LIVE_NOTICE_EVENT, expect.objectContaining({
      type: 'gift_received',
      senderId: 'maya-id',
      avatar: AVATAR,
    }));

    emit.mockClear();
    await notifyFriendAccepted('me', 'Maya', 'maya-id');
    expect(emit).toHaveBeenCalledWith(LIVE_NOTICE_EVENT, expect.objectContaining({
      type: 'friend_accepted',
      senderId: 'maya-id',
      avatar: AVATAR,
    }));

    emit.mockClear();
    await notifyAsyncChallengeResult('me', 'Maya', 'ch-1', true, 120, 80, 'maya-id');
    expect(mockGetUserProfile).toHaveBeenCalledWith('maya-id');
    expect(emit).toHaveBeenCalledWith(LIVE_NOTICE_EVENT, expect.objectContaining({
      type: 'async_challenge_result',
      senderId: 'maya-id',
      avatar: AVATAR,
    }));
  });

  it('does not invent an avatar when there is no sender, and falls back when the profile read fails', async () => {
    const emit = installIo();
    await notifyWordTowerWreck('me', 'Fish', 2);
    const wreck = emit.mock.calls[0][1];
    expect(wreck.senderId).toBeUndefined();
    expect(wreck.avatar).toBeUndefined();
    expect(mockGetUserProfile).not.toHaveBeenCalled();

    emit.mockClear();
    mockGetUserProfile.mockRejectedValue(new Error('redis down'));
    await notifyGiftReceived('me', 'Maya', 'coins', 'maya-id');
    expect(emit).toHaveBeenCalledWith(LIVE_NOTICE_EVENT, expect.objectContaining({
      type: 'gift_received',
      senderId: 'maya-id',
      avatar: null,
    }));
  });
});

describe('live friend-challenge result notice', () => {
  it('carries the opponent id and avatar, and puts the scores in the title', async () => {
    const emit = installIo();
    await notifyChallengeResult('me', 'Milo', 'win', 'ch-9', 'milo-id', { mine: 120, theirs: 80 });
    expect(mockGetUserProfile).toHaveBeenCalledWith('milo-id');
    expect(emit).toHaveBeenCalledWith(LIVE_NOTICE_EVENT, expect.objectContaining({
      type: 'challenge_result',
      senderId: 'milo-id',
      avatar: AVATAR,
      title: 'You won 120–80! 🏆',
      body: 'Friend challenge vs Milo',
    }));
    expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
      related_entity_type: 'challenge_result',
      sender_id: 'milo-id',
    }));
  });

  it.each([
    ['loss', 80, 120, 'You lost 80–120.'],
    ['tie', 90, 90, "It's a tie, 90–90!"],
  ] as const)('score text for %s', async (outcome, mine, theirs, title) => {
    const emit = installIo();
    await notifyChallengeResult('me', 'Milo', outcome, 'ch-9', 'milo-id', { mine, theirs });
    expect(emit.mock.calls[0][1].title).toBe(title);
  });

  it('without scores keeps the old opponent-name wording and no sender', async () => {
    const emit = installIo();
    await notifyChallengeResult('me', 'Milo', 'win', 'ch-9');
    const notice = emit.mock.calls[0][1];
    expect(notice.title).not.toMatch(/\d/);
    expect(notice.senderId).toBeUndefined();
  });
});
