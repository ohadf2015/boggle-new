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

/**
 * The same bar for the other languages, blocked on every locale because any word opens at any address.
 * Left out on purpose: words that are also everyday ones, like Hebrew כוס (a glass) and Spanish "concha" (a shell).
 */
const NOT_ON_A_FAMILY_SITE_OTHER_LANGUAGES = new Set([
  // Hebrew
  'זונה', 'זונות', 'שרמוטה', 'שרמוטות', 'זין', 'זיון', 'זיונים', 'לזיין', 'מזדיין', 'מזדיינת', 'מזוין', 'כוסאמק', 'כוסעמק', 'קוקסינל', 'חרא',
  'סקס', 'פורנו', 'אונס', 'אנס', 'נאצי', 'נאצים',
  // Spanish
  'puta', 'putas', 'puto', 'putos', 'mierda', 'mierdas', 'joder', 'jodido', 'jodida', 'coño', 'coños', 'cabrón', 'cabron', 'cabrona', 'cabrones',
  'pendejo', 'pendeja', 'pendejos', 'gilipollas', 'maricón', 'maricon', 'maricones', 'marica', 'maricas', 'follar', 'polla', 'pollas', 'verga', 'vergas',
  'chingar', 'chingada', 'chingado', 'culero', 'hijueputa', 'hijoputa', 'sexo', 'sexos',
  // Swedish
  'fitta', 'fittan', 'fittor', 'kuk', 'kuken', 'kukar', 'knulla', 'knullar', 'knullade', 'horor', 'horunge', 'rövhål', 'porr', 'våldta', 'våldtäkt', 'nazist', 'nazister',
  // Japanese
  'まんこ', 'おまんこ', 'ちんこ', 'ちんぽ', 'マンコ', 'チンコ', 'チンポ', 'せっくす', 'セックス', 'レイプ', 'れいぷ', 'ポルノ', 'ぽるの', 'ファック', 'オナニー', '強姦',
]);

/** Crude in one language and ordinary in another: "hora" is an hour in Spanish. */
const NOT_ON_A_FAMILY_SITE_IN: Record<string, readonly string[]> = { sv: ['hora', 'horan'] };

/** True when a word can have its own public page or appear in a public word list. */
export function isFamilySafeWord(word: string, locale?: string): boolean {
  const w = word.trim().toLowerCase().normalize('NFC').replace(/[\u0591-\u05C7]/g, '');
  if (NOT_ON_A_FAMILY_SITE.test(w) || NOT_ON_A_FAMILY_SITE_OTHER_LANGUAGES.has(w)) return false;
  return !(locale && NOT_ON_A_FAMILY_SITE_IN[locale]?.includes(w));
}
