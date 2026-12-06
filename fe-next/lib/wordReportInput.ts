/**
 * Input validation for the two unauthenticated "report a word" endpoints
 * (/api/invalid-word/record and /api/appeal-word).
 *
 * Both write through a service-role RPC into `invalid_word_submissions`, which is
 * keyed on (word, language) and reviewed by admins. Without validation any
 * anonymous caller could create unlimited rows with arbitrary language strings
 * and multi-KB "words", bloating the table and flooding the admin review queue.
 */

/** Languages the game ships (mirrors `Language` in shared/types/game.ts). */
export const REPORTABLE_LANGUAGES: readonly string[] = ['he', 'en', 'sv', 'ja', 'es', 'ru', 'fr', 'de'];

/** Longest word any dictionary or board can produce is far below this. */
export const MAX_REPORTED_WORD_LENGTH = 32;

// Letters (any script), combining marks, and the apostrophe/hyphen/prolonged-sound
// marks real words use. No digits, whitespace, control chars, markup or punctuation.
const WORD_RE = /^[\p{L}\p{M}'’\-ー]+$/u;

/** Returns the normalized word, or null when it is not a plausible single word. */
export function normalizeReportedWord(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const word = raw.toLowerCase().trim();
  if (word.length === 0 || word.length > MAX_REPORTED_WORD_LENGTH) return null;
  return WORD_RE.test(word) ? word : null;
}

/** Returns the normalized language code, or null when it is not a shipped language. */
export function normalizeReportedLanguage(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const lang = raw.toLowerCase().trim();
  return REPORTABLE_LANGUAGES.includes(lang) ? lang : null;
}
