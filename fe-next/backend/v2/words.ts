/** Is this a word? Uses the dictionaries the server already holds, minus words we do not put on a big screen. */
import { ensureLanguageLoaded, isValidWord } from '../dictionary';
import { isProfane } from '../utils/profanityFilter';
import type { V2Lang } from '../../shared/v2/types';

const FINALS: Record<string, string> = { כ: 'ך', מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' };

export function isPlayableWord(word: string, lang: V2Lang): boolean {
  if (isProfane(word)) return false;
  if (isValidWord(word, lang) === true) return true;
  // Answers are compared without final letters; the dictionary may be spelled with them.
  const last = word[word.length - 1];
  return lang === 'he' && !!FINALS[last] && isValidWord(word.slice(0, -1) + FINALS[last], lang) === true;
}

export const loadWords = (lang: V2Lang): Promise<void> => ensureLanguageLoaded(lang);
