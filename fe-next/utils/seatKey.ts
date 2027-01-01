import { getJsonFromStorage, saveJsonToStorage } from '@/utils/storageHelpers';

const STORE_KEY = 'lexiclash_seat_keys';
// A tab can sit in one room while another tab moves on, so the last few rooms keep theirs.
const ROOMS_KEPT = 10;

const opened = new Map<string, string>();

/** This browser's own random key for its seat in `gameCode`. Kept after leaving: the seat may still be held. */
export function getSeatKey(gameCode: string): string | undefined {
  if (typeof window === 'undefined') return undefined;
  const code = gameCode.toUpperCase();
  const known = opened.get(code);
  if (known) return known;

  const read = getJsonFromStorage<unknown>(STORE_KEY, []);
  const stored = Array.isArray(read) ? (read as Array<[string, string]>) : [];
  let key = stored.find((entry) => entry?.[0] === code)?.[1];
  if (!key) {
    key = Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('');
    saveJsonToStorage(STORE_KEY, [...stored, [code, key]].slice(-ROOMS_KEPT));
  }
  opened.set(code, key);
  return key;
}
