/**
 * Who may play v2: everybody, guests too. Setting V2_CLOSED=1 on the server
 * leaves it to admins at once, for the page and the live connection alike.
 */
import { isV2Open } from '../../lib/v2/open';
import { verifySocketToken } from '../../server/socketAuth';

interface ProfilesLike {
  auth: { getUser: (token: string) => Promise<{ data: { user: { id: string; email?: string | null } | null }; error: unknown }> };
  from: (table: string) => any;
}

/** The user id of an admin, otherwise null. Fails closed. */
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

/** The account id behind a token, or null for a guest. */
export async function userFromToken(token: unknown, supabase: ProfilesLike | null): Promise<string | null> {
  if (typeof token !== 'string' || !token) return null;
  return (await verifySocketToken(token, supabase))?.userId ?? null;
}

export async function mayPlay(token: unknown, admin: (token: unknown) => Promise<string | null>): Promise<boolean> {
  return isV2Open() || (await admin(token)) !== null;
}
