/** Is this a word? Uses the dictionaries the server already holds, minus words we do not put on a big screen. */
import { ensureLanguageLoaded, isValidWord } from '../dictionary';
import { isRude, withFinal } from './clean';
import type { V2Lang } from '../../shared/v2/types';

export function isPlayableWord(word: string, lang: V2Lang): boolean {
  if (isRude(word)) return false;
  if (isValidWord(word, lang) === true) return true;
  // Answers are compared without final letters; the dictionary may be spelled with them.
  const spelled = withFinal(word);
  return lang === 'he' && spelled !== word && isValidWord(spelled, lang) === true;
}

export const loadWords = (lang: V2Lang): Promise<void> => ensureLanguageLoaded(lang);
