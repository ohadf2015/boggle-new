import type { Language } from '@/types';

/**
 * Friendly, common words the home slide spells out as it opens: a new one on every visit.
 * Kept apart from the daily puzzles on purpose: the wheel's letters spell nothing, and a
 * puzzle word would be a spoiler. Every entry is 2 to 7 letters, so the row fits a phone.
 */
export const SLIDE_WORDS: Record<Language, readonly string[]> = {
  en: [
    'PLAY', 'WORDS', 'SPARK', 'BRAVE', 'MAGIC', 'QUEST', 'LUCKY', 'SMART', 'DREAM', 'SHINE',
    'TODAY', 'BRAIN', 'FOCUS', 'CLEVER', 'GENIUS', 'PUZZLE', 'LETTER', 'WINNER', 'STREAK', 'ROCKET',
    'GALAXY', 'RAINBOW', 'VICTORY', 'COURAGE', 'THUNDER', 'DIAMOND', 'FREEDOM', 'JOURNEY',
  ],
  he: [
    'מילים', 'אתגר', 'ניצחון', 'חכמה', 'גאון', 'כוכב', 'קסם', 'הצלחה', 'שמחה', 'אלוף',
    'מנצח', 'חידה', 'אותיות', 'יהלום', 'רקטה', 'קשת', 'זהב', 'חלום', 'מסע', 'אומץ',
    'דרקון', 'פרפר', 'ירח', 'שמש', 'בוקר', 'עולם', 'אוצר', 'הרפתקה',
  ],
  sv: [
    'SPELA', 'ORDEN', 'MAGI', 'MODIG', 'SMART', 'DRÖM', 'IDAG', 'HJÄRNA', 'GENI', 'PUSSEL',
    'VINNARE', 'RAKET', 'STJÄRNA', 'GULD', 'ÄVENTYR', 'SEGER', 'GLÄDJE', 'DIAMANT', 'DRAKE', 'MÅNE',
  ],
  es: [
    'JUGAR', 'PALABRA', 'MAGIA', 'SUERTE', 'GENIO', 'SUEÑO', 'BRILLO', 'CEREBRO', 'RETO', 'ENIGMA',
    'GANADOR', 'COHETE', 'VALOR', 'VIAJE', 'ALEGRÍA', 'DRAGÓN', 'LUNA', 'MUNDO', 'FUEGO', 'TESORO',
  ],
  ja: [
    'ことば', 'ゆめ', 'ほし', 'まほう', 'ちから', 'ひかり', 'たから', 'えがお', 'にじ', 'そら',
    'あさひ', 'さくら', 'ゆうき', 'しあわせ', 'ぼうけん', 'ともだち', 'きぼう', 'つばさ',
  ],
  fr: [
    'JOUER', 'MOTS', 'MAGIE', 'CHANCE', 'GÉNIE', 'RÊVE', 'ÉTOILE', 'FUSÉE', 'TRÉSOR', 'COURAGE',
    'DRAGON', 'LUNE', 'SOLEIL', 'VOYAGE', 'ÉNIGME', 'CERVEAU', 'MONDE', 'DIAMANT', 'GAGNANT', 'JOIE',
  ],
  de: [
    'SPIELEN', 'WORT', 'MAGIE', 'GLÜCK', 'GENIE', 'TRAUM', 'STERN', 'RAKETE', 'SIEGER', 'SCHATZ',
    'MUTIG', 'DRACHE', 'MOND', 'SONNE', 'REISE', 'RÄTSEL', 'GEHIRN', 'WELT', 'DIAMANT', 'FREUDE',
  ],
  ru: [
    'СЛОВО', 'ИГРА', 'МАГИЯ', 'УДАЧА', 'ГЕНИЙ', 'МЕЧТА', 'ЗВЕЗДА', 'РАКЕТА', 'ПОБЕДА', 'ЗОЛОТО',
    'РАДУГА', 'АЛМАЗ', 'ДРАКОН', 'ЛУНА', 'СОЛНЦЕ', 'РАДОСТЬ', 'ЗАГАДКА', 'ЧЕМПИОН', 'ПУТЬ',
  ],
};

/** A new word for every visit; `random` is injectable for tests. */
export function pickSlideWord(lang: string, random: () => number = Math.random): string[] {
  const list = SLIDE_WORDS[(lang in SLIDE_WORDS ? lang : 'en') as Language];
  const word = list[Math.floor(random() * list.length) % list.length];
  return Array.from(word);
}
