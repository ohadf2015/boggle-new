/**
 * Friend Challenge Handler
 * Handles game challenge invites between friends
 */

import { randomUUID } from 'crypto';
import type { Server, Socket } from 'socket.io';
import { checkRateLimit } from '../utils/rateLimiter';
import { emitError, ErrorCodes } from '../utils/errorHandler';
import logger from '../utils/logger';
import * as friendsManager from '../modules/friendsManager';
import { challengeRoomCode } from '../modules/challengeRoomCode';
import { notifyGameInvite, notifyChallengeAccepted, notifyChallengeDeclined } from '../modules/pushNotificationTriggers';
import { getSupabase } from '../modules/supabaseServer';
import { getAuthUserId, broadcastToUser, getUserProfile } from '../utils/socialHelpers';
import { getPostHogServer } from '@/lib/posthog';

// Rate limit weights
const RATE_WEIGHTS = {
  SEND_CHALLENGE: 2, // Prevent spam invites
  ACCEPT_CHALLENGE: 1,
  DECLINE_CHALLENGE: 1,
  GET_CHALLENGES: 1,
  CANCEL_CHALLENGE: 1,
};

/** Marks the challenge accepted and tells both players; a repeat tells only the one who asked. */
export async function acceptAndAnnounce(io: Server, socket: Socket, challengeId: string, authUserId: string): Promise<void> {
  try {
    const result = await friendsManager.acceptChallenge(challengeId, authUserId);

    if (!result.success) {
      socket.emit('friends:error', {
        code: result.errorCode || 'SERVER_ERROR',
        message: 'Failed to accept challenge',
      });
      return;
    }

    // Get challenge details to notify challenger
    const supabase = getSupabase();
    if (!supabase) {
      socket.emit('friends:error', {
        code: 'SERVER_ERROR',
        message: 'Database unavailable',
      });
      return;
    }

    const { data: challenge } = await supabase
      .from('friend_challenges')
      .select('*')
      .eq('id', challengeId)
      .single();

    if (!challenge) {
      socket.emit('friends:error', {
        code: 'CHALLENGE_NOT_FOUND',
        message: 'Challenge not found',
      });
      return;
    }

    // Get profiles
    const challengerProfile = await getUserProfile(challenge.challenger_id);
    const challengedProfile = await getUserProfile(challenge.challenged_id);

    if (!challengerProfile || !challengedProfile) {
      socket.emit('friends:error', {
        code: 'USER_NOT_FOUND',
        message: 'User profile not found',
      });
      return;
    }

    const acceptedData = {
      challengeId,
      fromUserId: challenge.challenger_id,
      fromUsername: challengerProfile.username,
      fromDisplayName: challengerProfile.displayName,
      fromAvatar: challengerProfile.avatar,
      toUserId: challenge.challenged_id,
      toUsername: challengedProfile.username,
      challengeType: challenge.challenge_type as 'new_game' | 'join_room',
      roomCode: result.roomCode!,
      status: 'accepted' as const,
      createdAt: new Date(challenge.created_at).getTime(),
      expiresAt: new Date(challenge.expires_at).getTime(),
    };

    // Notify challenger via Socket.IO + push (N-3)
    if (!result.alreadyAccepted) {
      broadcastToUser(io, challenge.challenger_id, 'friends:challengeAccepted', acceptedData);
      notifyChallengeAccepted(
        challenge.challenger_id,
        challengedProfile.displayName || challengedProfile.username,
        result.roomCode!,
        authUserId
      ).catch(() => {});
    }

    // Confirm to challenged user with room code
    socket.emit('friends:challengeAccepted', acceptedData);

    logger.info('CHALLENGE', `Challenge accepted: ${challengeId} by ${authUserId}`);
  } catch (error) {
    logger.error('CHALLENGE_HANDLER', `Error accepting challenge: ${(error as Error).message}`);
    socket.emit('friends:error', {
      code: 'SERVER_ERROR',
      message: 'Failed to accept challenge',
    });
  }
}

/**
 * Register friend challenge socket event handlers
 */
export function registerFriendChallengeHandlers(io: Server, socket: Socket): void {

  // ==================== Send Challenge ====================
  socket.on('friends:sendChallenge', async (data: {
    friendUserId: string;
    challengeType: 'new_game' | 'join_room';
    roomCode?: string;
    gameSettings?: {
      language?: string;
      timerSeconds?: number;
      mode?: string;
    };
    message?: string;
  }) => {
    const authUserId = getAuthUserId(socket);
    if (!checkRateLimit(authUserId || socket.id, RATE_WEIGHTS.SEND_CHALLENGE)) {
      socket.emit('rateLimited');
      return;
    }
    if (!authUserId) {
      emitError(socket, ErrorCodes.AUTH_REQUIRED, { message: 'Must be authenticated to send challenges' });
      return;
    }

    // Validate input
    if (!data?.friendUserId || !data?.challengeType) {
      socket.emit('friends:error', {
        code: 'VALIDATION_FAILED',
        message: 'Friend user ID and challenge type are required',
      });
      return;
    }

    if (data.challengeType === 'join_room' && !data.roomCode) {
      socket.emit('friends:error', {
        code: 'VALIDATION_FAILED',
        message: 'Room code is required for join_room challenges',
      });
      return;
    }

    try {
      // Generate or use provided room code
      const rowId = randomUUID();
      const roomCode = data.challengeType === 'new_game'
        ? challengeRoomCode(rowId, authUserId, data.friendUserId)
        : data.roomCode!;

      // Send challenge via manager
      const result = await friendsManager.sendChallenge(
        authUserId,
        data.friendUserId,
        {
          rowId,
          challengeId: roomCode,
          challengeType: data.challengeType,
          gameSettings: data.gameSettings,
          message: data.message,
        }
      );

      if (!result.success) {
        socket.emit('friends:error', {
          code: result.errorCode || 'SERVER_ERROR',
          message: 'Failed to send challenge',
        });
        return;
      }

      // Track challenge_sent event
      getPostHogServer()?.capture({
        distinctId: authUserId,
        event: 'challenge_sent',
        properties: {
          challengeType: data.challengeType,
        },
      });

      // Get profiles for both users
      const fromProfile = await getUserProfile(authUserId);
      const toProfile = await getUserProfile(data.friendUserId);

      if (!fromProfile || !toProfile) {
        socket.emit('friends:error', {
          code: 'USER_NOT_FOUND',
          message: 'User profile not found',
        });
        return;
      }

      // Build challenge data
      const challengeData = {
        challengeId: result.challenge!.challengeId,
        fromUserId: authUserId,
        fromUsername: fromProfile.username,
        fromDisplayName: fromProfile.displayName,
        fromAvatar: fromProfile.avatar,
        toUserId: data.friendUserId,
        toUsername: toProfile.username,
        challengeType: data.challengeType,
        roomCode,
        gameSettings: data.gameSettings,
        message: data.message,
        status: 'pending' as const,
        createdAt: Date.now(),
        expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      };

      // Notify recipient via Socket.IO (online) + push (offline)
      broadcastToUser(io, data.friendUserId, 'friends:challengeReceived', challengeData);
      notifyGameInvite(data.friendUserId, fromProfile.displayName || fromProfile.username, roomCode, authUserId).catch(() => {});

      // Confirm to sender
      socket.emit('friends:challengeSent', challengeData);

      logger.info('CHALLENGE', `Challenge sent from ${authUserId} to ${data.friendUserId} (type: ${data.challengeType})`);
    } catch (error) {
      logger.error('CHALLENGE_HANDLER', `Error sending challenge: ${(error as Error).message}`);
      socket.emit('friends:error', {
        code: 'SERVER_ERROR',
        message: 'Failed to send challenge',
      });
    }
  });

  // ==================== Accept Challenge ====================
  socket.on('friends:acceptChallenge', async (data: { challengeId: string }) => {
    const authUserId = getAuthUserId(socket);
    if (!checkRateLimit(authUserId || socket.id, RATE_WEIGHTS.ACCEPT_CHALLENGE)) {
      socket.emit('rateLimited');
      return;
    }
    if (!authUserId) {
      emitError(socket, ErrorCodes.AUTH_REQUIRED);
      return;
    }

    if (!data?.challengeId) {
      socket.emit('friends:error', {
        code: 'VALIDATION_FAILED',
        message: 'Challenge ID is required',
      });
      return;
    }

    await acceptAndAnnounce(io, socket, data.challengeId, authUserId);
  });

  // ==================== Decline Challenge ====================
  socket.on('friends:declineChallenge', async (data: { challengeId: string }) => {
    const authUserId = getAuthUserId(socket);
    if (!checkRateLimit(authUserId || socket.id, RATE_WEIGHTS.DECLINE_CHALLENGE)) {
      socket.emit('rateLimited');
      return;
    }
    if (!authUserId) {
      emitError(socket, ErrorCodes.AUTH_REQUIRED);
      return;
    }

    if (!data?.challengeId) {
      socket.emit('friends:error', {
        code: 'VALIDATION_FAILED',
        message: 'Challenge ID is required',
      });
      return;
    }

    try {
      // Get challenge details before declining
      const supabase = getSupabase();
      if (!supabase) {
        socket.emit('friends:error', {
          code: 'SERVER_ERROR',
          message: 'Database unavailable',
        });
        return;
      }

      const { data: challenge } = await supabase
        .from('friend_challenges')
        .select('challenger_id, challenged_id')
        .eq('id', data.challengeId)
        .single();

      if (!challenge) {
        socket.emit('friends:error', {
          code: 'CHALLENGE_NOT_FOUND',
          message: 'Challenge not found',
        });
        return;
      }

      const result = await friendsManager.declineChallenge(data.challengeId, authUserId);

      if (!result.success) {
        socket.emit('friends:error', {
          code: 'SERVER_ERROR',
          message: 'Failed to decline challenge',
        });
        return;
      }

      // Get profiles
      const challengerProfile = await getUserProfile(challenge.challenger_id);
      const challengedProfile = await getUserProfile(challenge.challenged_id);

      if (!challengerProfile || !challengedProfile) {
        socket.emit('friends:error', {
          code: 'USER_NOT_FOUND',
          message: 'User profile not found',
        });
        return;
      }

      const declinedData = {
        challengeId: data.challengeId,
        fromUserId: challenge.challenger_id,
        fromUsername: challengerProfile.username,
        toUserId: challenge.challenged_id,
        toUsername: challengedProfile.username,
        status: 'declined' as const,
        timestamp: Date.now(),
      };

      // Notify challenger via Socket.IO + push (N-4)
      broadcastToUser(io, challenge.challenger_id, 'friends:challengeDeclined', declinedData);
      notifyChallengeDeclined(
        challenge.challenger_id,
        challengedProfile?.displayName || challengedProfile?.username || '',
        authUserId
      ).catch(() => {});

      // Confirm to challenged user
      socket.emit('friends:challengeDeclined', declinedData);

      logger.info('CHALLENGE', `Challenge declined: ${data.challengeId} by ${authUserId}`);
    } catch (error) {
      logger.error('CHALLENGE_HANDLER', `Error declining challenge: ${(error as Error).message}`);
      socket.emit('friends:error', {
        code: 'SERVER_ERROR',
        message: 'Failed to decline challenge',
      });
    }
  });
}
