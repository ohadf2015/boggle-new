import { getAdminCookieSession } from '@/lib/auth/adminAuth';

/**
 * Server-side admin check via the Supabase cookie session. Fails closed: no
 * session, non-admin, query error or a thrown exception all return false.
 */
export async function isAdminSession(): Promise<boolean> {
  try {
    return (await getAdminCookieSession()).ok;
  } catch {
    return false;
  }
}
