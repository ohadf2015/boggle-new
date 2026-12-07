/**
 * Spanish entry points over the shared Wiktionary verifier, plus recovery of words
 * that exist only under their accented / ñ title.
 */

import ky from 'ky';
import logger from '../utils/logger';
import {
  USER_AGENT,
  enforceWiktionaryRateLimit,
  fetchDefinition,
  parseWiktionaryResponse,
  verifyWordOnWiktionary,
  processWiktionaryVerificationQueue,
  getVerifiedWordsForPromotionByLang,
  type ProcessQueueOptions,
  type ProcessQueueResult,
  type WiktionaryResponse,
  type WiktionaryVerificationResult,
} from './wiktionaryVerifier';

export type { ProcessQueueOptions, ProcessQueueResult };

const ES_DIACRITIC_MAP: Record<string, string> = {
  'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n',
};

/**
 * Fold Spanish diacritics to the board-spellable bare form: accents stripped
 * AND ñ→n. Players spell "puñetazo" as "punetazo" (boards carry no ñ tile), so
 * this is the canonical key we use to prove a search hit is the SAME word with
 * diacritics restored — never a different word the search merely surfaced.
 */
export function foldEsDiacritics(word: string): string {
  return word
    .toLowerCase()
    .split('')
    .map((c) => ES_DIACRITIC_MAP[c] || c)
    .join('');
}

export const parseWiktionaryEsResponse = (body: WiktionaryResponse, word: string) =>
  parseWiktionaryResponse(body, 'es', word);

const OPENSEARCH_MAX_CANDIDATES = 5;

/**
 * On a not_found, resolve the diacritic-restored canonical title via MediaWiki
 * opensearch (which is accent/ñ-insensitive) and re-verify it through the SAME
 * definition endpoint. Returns a successful result ONLY when a surfaced title
 * folds back to the exact input word — guaranteeing we recover the same word
 * with diacritics restored, not a different word. Returns null otherwise.
 */
async function resolveViaOpenSearch(
  word: string
): Promise<WiktionaryVerificationResult | null> {
  // Only restorable when the input is already the bare form (no diacritics to
  // collapse). An accented input was looked up verbatim already.
  if (foldEsDiacritics(word) !== word) return null;

  let titles: string[] = [];
  try {
    await enforceWiktionaryRateLimit();
    const searchUrl =
      `https://en.wiktionary.org/w/api.php?action=opensearch&format=json&namespace=0` +
      `&limit=${OPENSEARCH_MAX_CANDIDATES}&search=${encodeURIComponent(word)}`;
    const body = await ky
      .get(searchUrl, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        timeout: 10000,
        retry: 0,
      })
      .json<[string, string[], string[], string[]]>();
    titles = Array.isArray(body?.[1]) ? body[1] : [];
  } catch (error) {
    logger.warn('WiktionaryEs', `opensearch failed for "${word}"`, {
      error: error instanceof Error ? error.message : 'Unknown',
    });
    return null;
  }

  const candidate = titles
    .map((t) => t.toLowerCase())
    .find((t) => t !== word && foldEsDiacritics(t) === word);
  if (!candidate) return null;

  try {
    const body = await fetchDefinition(candidate);
    const result = parseWiktionaryEsResponse(body, candidate);
    return result.status === 'verified' || result.status === 'rejected_type' || result.status === 'needs_review'
      ? result
      : null;
  } catch {
    return null;
  }
}

export const verifyWordOnWiktionaryEs = (word: string) =>
  verifyWordOnWiktionary(word, 'es', resolveViaOpenSearch);

export const processWiktionaryEsVerificationQueue = (options?: ProcessQueueOptions) =>
  processWiktionaryVerificationQueue('es', options, verifyWordOnWiktionaryEs);

export const getVerifiedSpanishWordsForPromotion = (limit?: number) =>
  getVerifiedWordsForPromotionByLang('es', limit);
