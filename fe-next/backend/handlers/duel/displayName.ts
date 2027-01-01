import { getSupabase } from '@/backend/modules/supabase/client';
import logger from '@/backend/utils/logger';
import { isProfaneJoinName } from '@/lib/education/joinNameModeration';
import { USERNAME_SOCKET_MAX } from '@/shared/constants/namePattern';
import type { DuelSocket } from './types';

const UNKNOWN = 'Anonymous';

async function profileName(userId: string): Promise<string> {
  const { data, error } = (await getSupabase()
    ?.from('profiles')
    .select('display_name, username')
    .eq('id', userId)
    .maybeSingle()) ?? { data: null, error: null };
  if (error) logger.warn('DUEL', `Name lookup failed for ${userId}: ${error.message}`);
  const name = String(data?.display_name || data?.username || '').trim();
  if (!name || isProfaneJoinName(name)) return UNKNOWN;
  return Array.from(name).slice(0, USERNAME_SOCKET_MAX).join('');
}

/**
 * The name classmates see comes from the player's profile, never from the
 * handshake. It loads beside the connection, so a slow database does not hold
 * the connection up: whoever shows the name first awaits `nameReady`.
 */
export function loadDuelName(socket: DuelSocket): void {
  socket.data.displayName = UNKNOWN;
  socket.data.nameReady = profileName(socket.data.userId).then(
    (name) => { socket.data.displayName = name; },
    (error) => { logger.warn('DUEL', `Name lookup failed for ${socket.data.userId}: ${(error as Error).message}`); },
  );
}
