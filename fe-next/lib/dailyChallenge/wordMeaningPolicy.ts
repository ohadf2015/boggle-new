/**
 * Which daily-word meanings are safe to show on the results card.
 *
 * @module lib/dailyChallenge/wordMeaningPolicy
 */

/**
 * Unicode range each non-Latin language's meaning MUST contain at least one of.
 * A stored meaning that can't possibly match the puzzle's script (e.g. an English
 * gloss for an unrelated word attached to a Hebrew target) is the wrong definition
 * and must not be shown. Latin-script languages (en/es/sv) have no entry — there's
 * nothing to disambiguate, so anything non-empty passes.
 */
const REQUIRED_SCRIPT: Record<string, RegExp> = {
  he: /[֐-׿]/,                       // Hebrew
  ru: /[Ѐ-ӿ]/,                       // Cyrillic
  ja: /[぀-ヿ一-鿿ｦ-ﾟ]/, // Hiragana / Katakana / Kanji
};

/**
 * Whether `meaning` is safe to render on the results card for a puzzle in
 * `language`. Guards against a mismatched-script definition (the "Hebrew word,
 * English gazelle definition" bug) slipping through from stale/legacy DB rows:
 * for a non-Latin language the meaning must contain at least one character of
 * that language's script, else it's hidden.
 */
export function isMeaningDisplayableForLanguage(
  language: string,
  meaning: string | null | undefined
): boolean {
  const trimmed = (meaning ?? '').trim();
  if (trimmed === '') return false;
  const script = REQUIRED_SCRIPT[language];
  if (!script) return true; // Latin-script language: nothing to disambiguate
  return script.test(trimmed);
}
