const KEY = 'lexiclash_signin_from_room';

/** Google and Discord leave the page: this tab remembers the room it signs in from. */
export function rememberSignInRoom(code: string | null | undefined): void {
  try {
    if (code) sessionStorage.setItem(KEY, code);
    else sessionStorage.removeItem(KEY);
  } catch { /* storage blocked */ }
}

/** True once, when this page load is the way back to `code` from a sign-in. */
export function takeSignInReturn(code: string): boolean {
  try {
    const saved = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return saved === code;
  } catch { return false; }
}
