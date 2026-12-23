import { isIdentityTaken, noteClassSave } from '@/lib/education/classSave';

interface GuestAuth {
  getSession: () => Promise<{ data: { session: { user: { id: string; is_anonymous?: boolean } } | null } }>;
}

/** A class guest's session was there before Google, so it never means the sign-in worked. */
export function isFullSession<S extends { user: { is_anonymous?: boolean } }>(session: S | null | undefined): session is S {
  return !!session && session.user.is_anonymous !== true;
}

/** True for a class guest: they stay who they are, and the student page tells them what happened. */
export async function guestSaveFailed(auth: GuestAuth | undefined, error: { code?: string; message?: string }): Promise<boolean> {
  const user = (await auth?.getSession())?.data.session?.user;
  if (user?.is_anonymous !== true) return false;
  noteClassSave(isIdentityTaken(error) ? 'exists' : 'failed', user.id);
  return true;
}
