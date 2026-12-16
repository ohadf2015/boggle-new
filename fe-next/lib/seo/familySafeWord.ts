import { isProfane } from '@/backend/utils/profanityFilter';

/**
 * Words that are in the dictionary but should not get a page of their own on a
 * site children and classrooms use. Google's publisher policies read a word page
 * titled after one of these as adult or derogatory content on family content.
 * The profanity list covers swear words; this covers the rest.
 */
const NOT_ON_A_FAMILY_SITE = /^(rape[sd]?|rapists?|raping|nazis?|nazism|porn|porno|pornography|dildos?|orgasms?)$/;

/** True when a word can have its own public page or appear in a public word list. */
export function isFamilySafeWord(word: string): boolean {
  const w = word.trim().toLowerCase();
  return !isProfane(w) && !NOT_ON_A_FAMILY_SITE.test(w);
}
