/** An admin restriction (suspension, contact block) stops DMs, friend asks and challenges before anything is written. */
vi.mock('../../utils/logger', () => {
  const l = { info: vi.fn(), error: vi.fn(), debug: vi.fn(), warn: vi.fn() };
  return { __esModule: true, default: l, ...l };
});
vi.mock('../friendsRelations', () => ({
  __esModule: true,
  areFriends: vi.fn(async () => true),
  isBlocked: vi.fn(async () => false),
  isValidUserId: vi.fn(() => true),
  pairFilter: vi.fn(() => ''),
}));
vi.mock('../socialRestrictionGate', () => ({ __esModule: true, isAdminRestricted: vi.fn(async () => true) }));
const from = vi.fn();
vi.mock('../supabaseServer', () => ({ __esModule: true, getSupabase: vi.fn(() => ({ from })) }));
vi.mock('../../redis', () => ({ __esModule: true, invalidateFriendshipStatus: vi.fn() }));
vi.mock('../pushNotificationTriggers', () => ({ __esModule: true, notifyChallengeResult: vi.fn() }));
vi.mock('../../utils/socialHelpers', () => ({ __esModule: true, broadcastToUser: vi.fn() }));

import { vi, describe, it, expect, beforeEach } from 'vitest';
import { sendMessage } from '../friendsMessaging';
import { sendFriendRequest } from '../friendsManager';
import { sendChallenge } from '../friendsChallenges';
import { isAdminRestricted } from '../socialRestrictionGate';

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';

describe('admin restrictions on social sends', () => {
  beforeEach(() => from.mockClear());

  it('GIVEN the sender is restricted WHEN sending a DM THEN it is refused and nothing is written', async () => {
    const r = await sendMessage(A, B, 'hi');
    expect(r).toMatchObject({ success: false, errorCode: 'USER_BLOCKED' });
    expect(isAdminRestricted).toHaveBeenCalledWith(A, B, 'message');
    expect(from).not.toHaveBeenCalledWith('friend_messages');
  });

  it('GIVEN the sender is restricted WHEN sending a friend request THEN it is refused', async () => {
    const r = await sendFriendRequest(A, B);
    expect(r).toMatchObject({ success: false, errorCode: 'USER_BLOCKED' });
    expect(isAdminRestricted).toHaveBeenCalledWith(A, B, 'friend_request');
    expect(from).not.toHaveBeenCalled();
  });

  it('GIVEN the sender is restricted WHEN sending a challenge THEN it is refused', async () => {
    const r = await sendChallenge(A, B, { challengeId: 'c1', challengeType: 'new_game' });
    expect(r).toMatchObject({ success: false, errorCode: 'USER_BLOCKED' });
    expect(isAdminRestricted).toHaveBeenCalledWith(A, B, 'challenge');
    expect(from).not.toHaveBeenCalled();
  });
});
