import { mayNotify } from '@/lib/rivals/contact';
import type { Server } from 'socket.io';
import * as friendsManager from './friendsManager';
import { getSupabase } from './supabaseServer';
import { notifyFriendRequest, notifyFriendAccepted } from './pushNotificationTriggers';
import { getUserProfile } from '../utils/socialHelpers';
import { resolveUserSocialCapabilities } from '../utils/socialPolicyServer';
import { actorAcceptedChallengeFrom } from './challengeInvite';
import logger from '../utils/logger';
import { flagSocialAbuse } from '@/lib/moderation/socialAbuse';

export type FriendAction = 'request' | 'accept' | 'unfriend' | 'block' | 'unblock';
export const FRIEND_ACTIONS: readonly FriendAction[] = ['request', 'accept', 'unfriend', 'block', 'unblock'];

export interface FriendActionResult {
  success: boolean;
  code?: string;
  /** True when the request instantly became a friendship (mutual add, or the
   * actor already played the target's challenge). The client tracks
   * friend_added — not friend_request_sent — for that outcome. */
  autoAccepted?: boolean;
}

/** Friendship created. Server capture so the viral metric is observed even
 * when the client SDK is consent-gated or bot-filtered. `$host` is required:
 * posthog-node does not set it. */
function captureFriendAdded(distinctId: string, via: 'auto_accept' | 'challenge_invite' | 'accept'): void {
  void import('../../lib/posthog')
    .then(({ getPostHogServer }) => {
      getPostHogServer()?.capture({
        distinctId,
        event: 'growth:friend_added',
        properties: {
          via,
          surface: 'friends_api',
          source: 'server',
          $host: 'www.lexiclash.live',
        },
      });
    })
    .catch(() => {});
}

// Next routes and the socket server share one process but not one module graph; server/socketSetup publishes io here.
function emitToUser(userId: string, event: string, data: Record<string, unknown>): void {
  const io = (globalThis as { __lcIo?: Server }).__lcIo;
  if (!io) {
    logger.warn('FRIENDS', `socket server not reachable; ${event} for ${userId} not delivered live`);
    return;
  }
  io.to(`user:${userId}`).emit(event, { ...data, timestamp: Date.now() });
}

async function nameOf(userId: string): Promise<string> {
  const profile = await getUserProfile(userId);
  return profile?.displayName || profile?.username || '';
}

/**
 * The one write path for friendships. `target` is a user id, except for 'accept' where it is the request id.
 * Client listeners only refetch on these events, so payloads carry ids, not profiles.
 */
export async function runFriendAction(
  actorId: string,
  action: FriendAction,
  target: string,
): Promise<FriendActionResult> {
  if (action === 'request' || action === 'accept') {
    const caps = await resolveUserSocialCapabilities(actorId);
    if (!caps.friendManagement) return { success: false, code: 'SOCIAL_RESTRICTED' };
  }

  switch (action) {
    case 'request': {
      if (target === actorId) return { success: false, code: 'CANNOT_ADD_SELF' };
      const result = await friendsManager.sendFriendRequest(actorId, target);
      if (!result.success) return { success: false, code: result.errorCode || 'SERVER_ERROR' };
      const ids = { requestId: result.request?.requestId, fromUserId: actorId, toUserId: target };
      const actorName = await nameOf(actorId);
      if (result.autoAccepted) {
        emitToUser(target, 'friends:requestAccepted', ids);
        emitToUser(actorId, 'friends:requestAccepted', ids);
        notifyFriendAccepted(target, actorName, actorId).catch(() => {});
        captureFriendAdded(actorId, 'auto_accept');
        return { success: true, autoAccepted: true };
      }
      // The share was the invite. One tap at the value peak closes the
      // friendship — but only if the challenger is allowed to have friends
      // (Families Policy: never auto-friend a child or unknown-age account).
      const invited = result.request?.requestId
        ? await actorAcceptedChallengeFrom(actorId, target)
        : false;
      const targetOk = invited
        ? (await resolveUserSocialCapabilities(target)).friendManagement
        : false;
      if (invited && targetOk && result.request?.requestId) {
        const accepted = await friendsManager.acceptFriendRequest(result.request.requestId, target);
        if (accepted.success) {
          emitToUser(target, 'friends:requestAccepted', ids);
          emitToUser(actorId, 'friends:requestAccepted', ids);
          notifyFriendAccepted(target, actorName, actorId).catch(() => {});
          captureFriendAdded(actorId, 'challenge_invite');
          return { success: true, autoAccepted: true };
        }
      }
      const db = getSupabase();
      const named = !!db && (await mayNotify(db, actorId, target).catch(() => false));
      emitToUser(target, 'friends:requestReceived', { ...ids, ...(named ? { fromName: actorName } : {}) });
      emitToUser(actorId, 'friends:requestSent', ids);
      notifyFriendRequest(target, actorName, actorId).catch(() => {});
      void flagSocialAbuse(getSupabase(), actorId, 'friend_requests');
      // Plain request keeps the exact { success: true } shape (callers/tests rely on it).
      return { success: true };
    }

    case 'accept': {
      const result = await friendsManager.acceptFriendRequest(target, actorId);
      if (!result.success) return { success: false, code: result.errorCode || 'SERVER_ERROR' };
      const { data: row } = (await getSupabase()
        ?.from('friends')
        .select('user_id, friend_id')
        .eq('id', target)
        .maybeSingle()) ?? { data: null };
      if (row?.user_id) {
        const ids = { requestId: target, fromUserId: row.user_id, toUserId: actorId };
        emitToUser(row.user_id, 'friends:requestAccepted', ids);
        emitToUser(actorId, 'friends:requestAccepted', ids);
        notifyFriendAccepted(row.user_id, await nameOf(actorId), actorId).catch(() => {});
      }
      captureFriendAdded(actorId, 'accept');
      return { success: true };
    }

    case 'unfriend': {
      const result = await friendsManager.unfriend(actorId, target);
      if (!result.success) return { success: false, code: 'SERVER_ERROR' };
      emitToUser(target, 'friends:friendRemoved', { friendUserId: actorId });
      emitToUser(actorId, 'friends:friendRemoved', { friendUserId: target });
      return { success: true };
    }

    case 'block': {
      const result = await friendsManager.blockUser(actorId, target);
      if (!result.success) return { success: false, code: result.errorCode || 'SERVER_ERROR' };
      // Never reveal the block: a former friend only learns the friendship ended.
      if (result.wasFriends) emitToUser(target, 'friends:friendRemoved', { friendUserId: actorId });
      emitToUser(actorId, 'friends:friendRemoved', { friendUserId: target });
      return { success: true };
    }

    case 'unblock': {
      const result = await friendsManager.unblockUser(actorId, target);
      if (!result.success) return { success: false, code: result.errorCode || 'SERVER_ERROR' };
      return { success: true };
    }
  }
}
