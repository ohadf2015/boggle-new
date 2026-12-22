/**
 * Who may open the v2 socket. Admins only while v2 is being tested: a player who
 * finds the address gets the same answer as for a page that does not exist.
 * When v2 opens to everybody, this is the one place on the server to change.
 */
import { verifySocketToken } from '../../server/socketAuth';

interface ProfilesLike {
  auth: { getUser: (token: string) => Promise<{ data: { user: { id: string; email?: string | null } | null }; error: unknown }> };
  from: (table: string) => any;
}

/** The user id when they may play, otherwise null. Fails closed. */
export async function adminFromToken(token: unknown, supabase: ProfilesLike | null): Promise<string | null> {
  if (typeof token !== 'string' || !token || !supabase) return null;
  try {
    const user = await verifySocketToken(token, supabase);
    if (!user) return null;
    const { data, error } = await supabase.from('profiles').select('is_admin').eq('id', user.userId).maybeSingle();
    return !error && data?.is_admin === true ? user.userId : null;
  } catch {
    return null;
  }
}
