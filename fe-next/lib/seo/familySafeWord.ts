/**
 * Words that are in the dictionary but should not get a page of their own on a
 * site children and classrooms use. Google's publisher policies read a word page
 * titled after one of these as adult or derogatory content on family content.
 *
 * A short explicit list, not the chat profanity filter: that one also blocks
 * everyday words like "god" and "bloody", which are fine word pages.
 */
const NOT_ON_A_FAMILY_SITE = new RegExp(
  '^(' +
    [
      // sexual violence and hate
      'rape[sd]?', 'rapists?', 'raping', 'nazis?', 'nazism', 'kkk',
      // slurs
      'nigg(er|a|ers|as)', 'fag(s|got|gots)?', 'dykes?', 'kikes?', 'spics?', 'chinks?', 'retards?', 'trann(y|ies)', 'whores?', 'sluts?',
      // sexual
      'porn', 'porno', 'pornography', 'dildos?', 'orgasms?', 'cum', 'jizz', 'penis(es)?', 'vaginas?', 'cocks?', 'dicks?', 'puss(y|ies)', 'tits', 'boobs?',
      // swearing
      'fuck(s|ed|er|ers|ing)?', 'shit(s|ty)?', 'cunts?', 'bitch(es)?', 'bastards?', 'twats?', 'wankers?', 'arse(hole)?s?', 'assholes?',
      // adult and crude words a child or classroom visitor should not land on
      'sex(es|y|ier|iest|ual|ually|ed)?', 'an(al|us|uses)', 'nude[s]?', 'nudity', 'nudists?', 'xxx+', 'horny', 'hornier', 'horniest',
      'erotic(a|ally|ism)?', 'fetish(es|ism)?', 'piss(es|ed|ing)?', 'crap(s|py|pier)?', 'damn(s|ed|ing|it)?',
      'semen', 'condoms?', 'viagra', 'incest', 'molest(s|ed|er|ers)?', 'bondage', 'bdsm', 'hentai', 'milfs?',
      'prostitut(e|es|ion)', 'brothels?', 'hookers?', 'strippers?', 'nymphos?', 'perverts?', 'voyeurs?',
    ].join('|') +
    ')$',
);

/** True when a word can have its own public page or appear in a public word list. */
export function isFamilySafeWord(word: string): boolean {
  return !NOT_ON_A_FAMILY_SITE.test(word.trim().toLowerCase());
}
