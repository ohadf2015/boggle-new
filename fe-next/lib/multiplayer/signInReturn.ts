const KEY = 'lexiclash_signin_from_room';

/** Read once per page load: the page may ask again while it starts up. */
let returnedTo: string | null | undefined;

/** Google and Discord leave the page: this tab remembers the room it signs in from. */
export function rememberSignInRoom(code: string | null | undefined): void {
  try {
    if (code) sessionStorage.setItem(KEY, code);
    else sessionStorage.removeItem(KEY);
  } catch { /* storage blocked */ }
}

/** True when this page load is the way back to `code` from a sign-in. */
export function isSignInReturn(code: string): boolean {
  if (returnedTo === undefined) {
    try {
      returnedTo = sessionStorage.getItem(KEY);
      sessionStorage.removeItem(KEY);
    } catch { returnedTo = null; }
  }
  return returnedTo === code;
}
