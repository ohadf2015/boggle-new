import type { Look, V2Lang } from './types';

/** Bots are opponents with a character, and the screens always label them as bots. */
export interface Persona {
  name: Record<V2Lang, string>;
  look: Look;
  /** 0 plays the obvious word, 1 goes for the rare or the long one. */
  skill: number;
  /** Typical seconds before an answer goes in. */
  pace: number;
  /** How often it finds nothing in time. */
  blank: number;
  /** How restless it is in the lobby, 0 to 1. */
  lively: number;
}

export const PERSONAS: readonly Persona[] = [
  { name: { en: 'Pip', he: 'פיפ' }, look: { color: 1, hat: 1 }, skill: 0.25, pace: 7, blank: 0.03, lively: 0.9 },
  { name: { en: 'Momo', he: 'מומו' }, look: { color: 2, hat: 2 }, skill: 0.55, pace: 12, blank: 0.05, lively: 0.4 },
  { name: { en: 'Zuzu', he: 'זוזו' }, look: { color: 3, hat: 3 }, skill: 0.75, pace: 18, blank: 0.12, lively: 0.65 },
  { name: { en: 'Taki', he: 'טאקי' }, look: { color: 4, hat: 4 }, skill: 0.4, pace: 5, blank: 0.02, lively: 1 },
  { name: { en: 'Luli', he: 'לולי' }, look: { color: 5, hat: 5 }, skill: 0.7, pace: 15, blank: 0.06, lively: 0.3 },
  { name: { en: 'Boba', he: 'בובה' }, look: { color: 6, hat: 6 }, skill: 0.5, pace: 10, blank: 0.08, lively: 0.7 },
  { name: { en: 'Nunu', he: 'נונו' }, look: { color: 7, hat: 7 }, skill: 0.85, pace: 20, blank: 0.18, lively: 0.5 },
];
