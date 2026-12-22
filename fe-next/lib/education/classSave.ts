import { stripLocalePrefix } from '@/lib/perf/heavyGamePath';
import { isClassroomLivePathname } from './classroomLivePath';

/**
 * A class guest tapped Google in a live room and it has to wait until they leave:
 * `exists`: that Google account already has its own LexiClash account.
 * `later`: Google opens as a full page in this browser, which would drop them from the room.
 */
export type ClassSave = 'exists' | 'later';

const KEY = 'lc_class_save';

export function readClassSave(): ClassSave | null {
  try {
    const value = sessionStorage.getItem(KEY);
    return value === 'exists' || value === 'later' ? value : null;
  } catch {
    return null;
  }
}

export function noteClassSave(value: ClassSave): void {
  try { sessionStorage.setItem(KEY, value); } catch { /* storage blocked: the card still says what happened */ }
}

export function clearClassSave(): void {
  try { sessionStorage.removeItem(KEY); } catch { /* storage blocked: nothing was stored */ }
}

/** Swapping accounts on these pages loses the seat: the server knows the player by the old one. */
export function isLiveRoomPage(): boolean {
  if (typeof window === 'undefined') return false;
  const { pathname } = window.location;
  return isClassroomLivePathname(pathname) || stripLocalePrefix(pathname).startsWith('/multiplayer');
}

/** Google is already the sign-in of another account (Supabase `identity_already_exists`). */
export function isIdentityTaken(error: { code?: string; message?: string } | null | undefined): boolean {
  return error?.code === 'identity_already_exists' || /already linked to another user/i.test(error?.message ?? '');
}
