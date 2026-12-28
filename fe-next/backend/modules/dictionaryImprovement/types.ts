/**
 * Shared types for the proactive dictionary-improvement layer.
 * See docs/2026-06-04-dictionary-extensive-improvement-spec.md.
 */

export type LangCode = 'en' | 'he' | 'sv' | 'ja' | 'es' | 'ru';

export const DICTIONARY_LANGS: readonly LangCode[] = ['en', 'he', 'sv', 'ja', 'es', 'ru'];

/** A normalized candidate word headed for the verify→promote gates. */
export interface Candidate {
  /** Normalized, acceptable-form word (what would be stored/validated). */
  word: string;
  lang: LangCode;
  /** Lower = more frequent; undefined = unknown frequency. */
  freqRank?: number;
  /** Provenance: 'freq' | 'jmdict' | 'llm' | 'morph' | ... */
  source?: string;
}
