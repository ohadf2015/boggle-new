/** English entry points over the shared Wiktionary verifier. */

import {
  parseWiktionaryResponse as parse,
  verifyWordOnWiktionary,
  processWiktionaryVerificationQueue,
  getVerifiedWordsForPromotionByLang,
  type ProcessQueueOptions,
  type ProcessQueueResult,
  type WiktionaryResponse,
  type WiktionaryVerificationResult,
} from './wiktionaryVerifier';

export type { ProcessQueueOptions, ProcessQueueResult, WiktionaryVerificationResult };

export const parseWiktionaryResponse = (body: WiktionaryResponse, word: string) => parse(body, 'en', word);

export const verifyWordOnWiktionaryEn = (word: string) => verifyWordOnWiktionary(word, 'en');

export const processWiktionaryEnVerificationQueue = (options?: ProcessQueueOptions) =>
  processWiktionaryVerificationQueue('en', options);

export const getVerifiedEnglishWordsForPromotion = (limit?: number) =>
  getVerifiedWordsForPromotionByLang('en', limit);
