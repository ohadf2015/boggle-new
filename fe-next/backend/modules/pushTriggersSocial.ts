import { resolveRivalDisplayName } from '@/lib/pushDisplayName';
import { translatePush } from '../utils/pushTranslations';
import { mascotImageUrl } from '../services/pushNotificationService';
import { shouldSendDirectMessagePush } from './pushDedup';
import { FRIEND_CHALLENGE_ENTITY, getUserLocale, triggerPush, type DeliveryMode } from './pushTriggersCore';

/**
 * Notify user of incoming friend request
 */
export async function notifyFriendRequest(
  toUserId: string,
  fromUsername: string,
  fromUserId?: string
): Promise<void> {
  const locale = await getUserLocale(toUserId);
  const sender = resolveRivalDisplayName([fromUsername], locale);
  return triggerPush(toUserId, 'friend_request', {
    title: translatePush(locale, 'friendRequest.title'),
    body: translatePush(locale, 'friendRequest.body', { sender }),
    imageUrl: mascotImageUrl('waving'),
    data: {
      type: 'friend_request',
      deepLink: '/friends?tab=requests',
    },
  }, 'both', fromUserId);
}

/**
 * Notify user their friend request was accepted
 */
export async function notifyFriendAccepted(
  toUserId: string,
  acceptorUsername: string,
  acceptorUserId?: string
): Promise<void> {
  const locale = await getUserLocale(toUserId);
  const sender = resolveRivalDisplayName([acceptorUsername], locale);
  return triggerPush(toUserId, 'friend_accepted', {
    title: translatePush(locale, 'friendAccepted.title'),
    body: translatePush(locale, 'friendAccepted.body', { sender }),
    imageUrl: mascotImageUrl('waving'),
    data: {
      type: 'friend_accepted',
      deepLink: '/friends?tab=friends',
    },
  }, 'both', acceptorUserId);
}

/**
 * Notify user of a game invite
 */
export async function notifyGameInvite(
  toUserId: string,
  inviterUsername: string,
  roomCode: string,
  inviterUserId?: string
): Promise<void> {
  const locale = await getUserLocale(toUserId);
  const sender = resolveRivalDisplayName([inviterUsername], locale);
  return triggerPush(toUserId, 'game_invite', {
    title: translatePush(locale, 'gameInvite.title'),
    body: translatePush(locale, 'gameInvite.body', { sender }),
    imageUrl: mascotImageUrl('play'),
    data: {
      type: 'game_invite',
      deepLink: `/multiplayer?room=${roomCode}`,
    },
  }, 'both', inviterUserId, FRIEND_CHALLENGE_ENTITY);
}

/**
 * Notify user of a new direct message (N-1).
 *
 * Push is coalesced via `shouldSendDirectMessagePush`: first message from a
 * given sender pushes; subsequent messages within the 60s window only land in
 * the in-app notifications row (so history stays complete) without firing a
 * second banner. Caller-side `modeOverride='in_app_only'` (recipient online)
 * skips the dedup gate since no push is being attempted anyway.
 */
export async function notifyDirectMessage(
  toUserId: string,
  fromUsername: string,
  messagePreview: string,
  fromUserId?: string,
  modeOverride?: 'both' | 'in_app_only'
): Promise<void> {
  const preview = messagePreview.length > 50
    ? messagePreview.substring(0, 47) + '...'
    : messagePreview;

  const deepLink = fromUserId
    ? `/friends?tab=messages&friendUserId=${fromUserId}`
    : '/friends?tab=messages';

  // Decide the actual delivery mode. Coalesce only when we'd otherwise push.
  let mode: DeliveryMode = modeOverride ?? 'both';
  if (mode === 'both' && fromUserId) {
    const allow = await shouldSendDirectMessagePush(toUserId, fromUserId);
    if (!allow) mode = 'in_app_only';
  }

  const locale = await getUserLocale(toUserId);
  return triggerPush(toUserId, 'direct_message', {
    title: translatePush(locale, 'directMessage.title', { sender: fromUsername }),
    body: translatePush(locale, 'directMessage.body', { preview }),
    imageUrl: mascotImageUrl('spectating'),
    data: {
      type: 'direct_message',
      deepLink,
    },
  }, mode, fromUserId);
}
