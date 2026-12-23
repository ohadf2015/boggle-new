/**
 * What became of a class guest's Google sign-in, for ClassSaveSheet to pick up:
 * `exists`: that Google account already has its own LexiClash account.
 * `later`: Google opens as a full page in this browser, which would drop them from the room.
 * `failed`: Google sent them back without adding the account.
 */
export type ClassSave = 'exists' | 'later' | 'failed';

const KEY = 'lc_class_save';
const VALUES: readonly string[] = ['exists', 'later', 'failed'];

/** Kept with the guest's id: on a shared device the next student must not read it. */
export function readClassSave(guestId: string): ClassSave | null {
  try {
    const [value, owner] = (sessionStorage.getItem(KEY) ?? '').split(':');
    return owner === guestId && VALUES.includes(value) ? (value as ClassSave) : null;
  } catch {
    return null;
  }
}

export function noteClassSave(value: ClassSave, guestId: string): void {
  try { sessionStorage.setItem(KEY, `${value}:${guestId}`); } catch { /* storage blocked: the card still says what happened */ }
}

export function clearClassSave(): void {
  try { sessionStorage.removeItem(KEY); } catch { /* storage blocked: nothing was stored */ }
}

/** Google is already the sign-in of another account (Supabase `identity_already_exists`). */
export function isIdentityTaken(error: { code?: string; message?: string } | null | undefined): boolean {
  return error?.code === 'identity_already_exists' || /already linked to another user/i.test(error?.message ?? '');
}
