import type { Socket } from 'socket.io';
import { verifySocketToken, markSocketIdentity } from '@/server/socketAuth';
import { getSupabase } from '../modules/supabase/client.js';

// A socket can connect before the login loads; the token sent with the event then verifies it the way connect auth would.
export async function adoptSocketToken(socket: Socket, token: string | undefined): Promise<void> {
  if (!token || socket.data?.verifiedUserId) return;
  const user = await verifySocketToken(token, getSupabase());
  if (!user) return;
  markSocketIdentity(socket.data as Record<string, unknown>, token, user);
  socket.join(`user:${user.userId}`);
}
