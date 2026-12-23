/** Nothing rude on a screen that teenagers share: names, answers and the words bots say. */
import { isProfaneToken } from '../utils/chatProfanity';
import { isProfane } from '../utils/profanityFilter';
import type { GlobeWords } from '../../shared/v2/globe/types';
import { cleanName } from '../../shared/v2/people';
import type { ClueData } from '../../shared/v2/rarest/types';

const FINALS: Record<string, string> = { כ: 'ך', מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' };
/** Answers come without final letters; the lists are spelled with them. */
export const withFinal = (w: string): string => (FINALS[w.slice(-1)] ? w.slice(0, -1) + FINALS[w.slice(-1)] : w);

/** Rude in a chat, ordinary in a word game: a glass, a weapon, balls. */
const FINE = new Set(['god', 'balls', 'butt', 'cock', 'snatch', 'כוס', 'זין', 'cono', 'hora', 'puto', 'verga', 'kuk', 'subba', 'polla', 'zorra']);
const ROOT = /fuck|cunt|nigg(?:er|a)|whore|slut|faggot|ejacul|masturb|blowjob|dildo|^shit(?!ak)|^porn|^coons?$|^boob|^prick$|^rape[ds]?$/;

export function isRude(word: string): boolean {
  const w = word.toLowerCase();
  if (ROOT.test(w)) return true;
  if (FINE.has(w) || (w.length > 2 && FINE.has(w.slice(1)))) return false;
  return isProfane(w) || isProfaneToken(w) || isProfaneToken(withFinal(w));
}

const DIGITS: Record<string, string> = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };

export function isRudeName(name: string): boolean {
  const plain = cleanName(name).toLowerCase();
  const spelled = plain.replace(/[013457]/g, (d) => DIGITS[d]);
  const joined = spelled.replace(/[^\p{L}]/gu, '');
  const once = joined.replace(/(\p{L})\1{2,}/gu, '$1');
  return [...plain.split(/[^\p{L}\p{N}]+/u), ...spelled.split(/[^\p{L}]+/u), joined, once].some((w) => w !== '' && (isRude(w) || (isProfaneToken(w) && !FINE.has(w) && !FINE.has(w.slice(1)))));
}

export const cleanWords = (g: GlobeWords): GlobeWords => ({ ...g, words: g.words.split(' ').filter((w) => !isRude(w)).join(' ') });

export const cleanClues = (clues: ClueData[]): ClueData[] =>
  clues.map((c) => ({ ...c, crowd: Object.fromEntries(Object.entries(c.crowd).filter(([w]) => !isRude(w))) }));
