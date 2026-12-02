/**
 * Single source of truth for valid username / room-name characters.
 *
 * The client (utils/consts.ts) and the server (shared/schemas/socketSchemas.ts)
 * used to carry two different patterns: the client allowed any Unicode letter,
 * the server enumerated script ranges by hand. Every name in a script nobody had
 * hit yet (Greek, Korean, Vietnamese, Thai, Arabic...) passed the client and was
 * rejected by the socket handler, which is why this allowlist had already been
 * patched five times from Sentry reports. Both sides now import this.
 *
 * Any letter or number from any script, plus space, dot, underscore, hyphen.
 * \p{M} (combining marks) is required, not optional: Devanagari/Thai/Arabic
 * spell ordinary names with marks, and iOS hands back decomposed (NFD) Latin, so
 * "André" can arrive as "e" + U+0301 and would fail a letters-only class.
 * Dangerous characters (control, zero-width, BOM, bidi overrides) are rejected
 * separately by NAME_UNSAFE_PATTERN — \p{L} does not cover them.
 */
export const NAME_VALID_PATTERN = /^[\p{L}\p{M}\p{N}\s._-]+$/u;

/**
 * Longest username the socket contract accepts (UsernameSchema). Lives here, next
 * to the pattern, because the same drift bit us twice: the client only ever
 * length-checked names a human typed (USERNAME_MAX_LENGTH), while account display
 * names arrived from OAuth and blew past this server-side.
 */
export const USERNAME_SOCKET_MAX = 30;

/** Control chars, zero-width joiners/spaces, BOM, and bidi overrides (display spoofing). */
export const NAME_UNSAFE_PATTERN = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/;

/** Real names stack at most a few marks on one letter (pointed Hebrew, Arabic tashkeel, Vietnamese). */
export const MAX_COMBINING_MARKS_PER_CHAR = 3;

/**
 * Display-safe copy of a name: at most MAX_COMBINING_MARKS_PER_CHAR marks per base character, and no
 * leading marks. A name that stacks dozens of marks on one letter (zalgo) passes NAME_VALID_PATTERN
 * but renders as a column of glyphs that overflows its box and covers the page.
 */
export function limitCombiningMarks(name: string): string {
  let out = '';
  let run = 0;
  let hasBase = false;
  for (const ch of name) {
    if (/\p{M}/u.test(ch)) {
      if (hasBase && run < MAX_COMBINING_MARKS_PER_CHAR) {
        out += ch;
        run++;
      }
    } else {
      out += ch;
      hasBase = true;
      run = 0;
    }
  }
  return out;
}
