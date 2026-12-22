import { createHmac } from 'crypto';

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Players can write `friend_challenges` rows themselves, so the code is the proof that we sent one:
 * it follows from the row's id and players through a key only the server has.
 */
export function challengeRoomCode(rowId: string, challengerId: string, friendId: string): string {
  const secret = process.env.BOOST_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error('No secret available for challenge room codes');
  const mac = createHmac('sha256', secret).update(`friend-challenge:${rowId}:${challengerId}:${friendId}`).digest();
  return Array.from(mac.subarray(0, 6), (byte) => CHARS[byte % CHARS.length]).join('');
}
