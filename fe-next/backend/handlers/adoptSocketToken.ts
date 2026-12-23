import type { Socket } from 'socket.io';
import { verifySocketToken, markSocketIdentity } from '@/server/socketAuth';
import { getSupabase } from '../modules/supabase/client.js';
import { clearSocketSocialContextCache } from '../utils/socialPolicyServer';

const PERSONAL_KEYS = ['verifiedEmail', 'rankedMatchTicket', 'classroomLevel', 'classroomIsTeacher'];

function claimedUserId(token: string): unknown {
  try {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).sub;
  } catch {
    return undefined;
  }
}

/**
 * The connection's account is read when it opens, but people sign in, out and over to someone else on an open page.
 * Create and join therefore say who is there now. A token that fails to verify never changes who that is.
 */
export async function adoptSocketToken(socket: Socket, { authToken, signedOut }: { authToken?: string; signedOut?: boolean }): Promise<void> {
  const data = socket.data as Record<string, unknown>;
  // The same person's token needs no second check: it changes nothing.
  if (authToken && data.verifiedUserId && claimedUserId(authToken) === data.verifiedUserId) return;
  const user = authToken ? await verifySocketToken(authToken, getSupabase()) : null;
  const before = data.verifiedUserId;
  if (user ? user.userId === before : authToken || !signedOut || !before) return;
  if (before) {
    socket.leave(`user:${before}`);
    for (const key of PERSONAL_KEYS) delete data[key];
  }
  clearSocketSocialContextCache(socket);
  markSocketIdentity(data, authToken, user);
  if (user) socket.join(`user:${user.userId}`);
}
