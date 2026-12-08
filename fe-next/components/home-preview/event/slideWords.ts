import type { Language } from '@/types';

/** One tile's paint: background and letter color (hex). */
export interface TilePaint {
  bg: string;
  fg: string;
}

/**
 * Tile colors that say what the word means: a rainbow in rainbow colors, fire in flame
 * colors, the sea in blues, a panda in black and white. `spread` themes are a gradient, so a
 * short word still runs from one end to the other; the rest repeat their pattern letter by letter.
 */
export const SLIDE_THEMES = {
  rainbow: { spread: true, tiles: [
    { bg: '#FF4D4D', fg: '#000000' }, { bg: '#FF9F1C', fg: '#000000' }, { bg: '#FFCB3D', fg: '#000000' },
    { bg: '#3DDC84', fg: '#000000' }, { bg: '#4D9DFF', fg: '#000000' }, { bg: '#5B3FE0', fg: '#FFFFFF' },
    { bg: '#C15CFF', fg: '#000000' },
  ] },
  fire: { spread: true, tiles: [
    { bg: '#D62828', fg: '#FFFFFF' }, { bg: '#F77F00', fg: '#000000' }, { bg: '#FCBF49', fg: '#000000' },
  ] },
  ocean: { spread: true, tiles: [
    { bg: '#03045E', fg: '#FFFFFF' }, { bg: '#0077B6', fg: '#FFFFFF' }, { bg: '#00B4D8', fg: '#000000' },
    { bg: '#90E0EF', fg: '#000000' },
  ] },
  night: { spread: false, tiles: [
    { bg: '#1B1F3B', fg: '#FFCB3D' }, { bg: '#2E3270', fg: '#FFFFFF' },
  ] },
  sun: { spread: false, tiles: [
    { bg: '#FFD60A', fg: '#000000' }, { bg: '#FFA200', fg: '#000000' },
  ] },
  gold: { spread: false, tiles: [
    { bg: '#FFD700', fg: '#000000' }, { bg: '#E0A800', fg: '#000000' },
  ] },
  ice: { spread: false, tiles: [
    { bg: '#B9F2FF', fg: '#0A2463' }, { bg: '#E8FBFF', fg: '#0A2463' }, { bg: '#7FDBFF', fg: '#0A2463' },
  ] },
  forest: { spread: false, tiles: [
    { bg: '#2D6A4F', fg: '#FFFFFF' }, { bg: '#52B788', fg: '#000000' }, { bg: '#1B4332', fg: '#B7E4C7' },
  ] },
  love: { spread: false, tiles: [
    { bg: '#FF2E63', fg: '#000000' }, { bg: '#FF8FB1', fg: '#000000' },
  ] },
  magic: { spread: true, tiles: [
    { bg: '#5A189A', fg: '#FFFFFF' }, { bg: '#9D4EDD', fg: '#FFFFFF' }, { bg: '#F72585', fg: '#000000' },
  ] },
  storm: { spread: false, tiles: [
    { bg: '#2B2D42', fg: '#FFCB3D' }, { bg: '#4A4E69', fg: '#FFCB3D' },
  ] },
  snow: { spread: false, tiles: [
    { bg: '#FFFFFF', fg: '#1E6FD9' }, { bg: '#DCEBFF', fg: '#1E3A8A' },
  ] },
  candy: { spread: false, tiles: [
    { bg: '#FF8FB1', fg: '#000000' }, { bg: '#FFCB3D', fg: '#000000' }, { bg: '#7FDBFF', fg: '#000000' },
  ] },
  dragon: { spread: false, tiles: [
    { bg: '#1B9E4B', fg: '#000000' }, { bg: '#C1121F', fg: '#FFFFFF' },
  ] },
  space: { spread: false, tiles: [
    { bg: '#0B0C10', fg: '#FFFFFF' }, { bg: '#E63946', fg: '#000000' },
  ] },
  galaxy: { spread: true, tiles: [
    { bg: '#10002B', fg: '#FFFFFF' }, { bg: '#3C096C', fg: '#FFFFFF' }, { bg: '#7B2CBF', fg: '#FFFFFF' },
    { bg: '#C77DFF', fg: '#000000' },
  ] },
  brain: { spread: false, tiles: [
    { bg: '#FF99C8', fg: '#000000' }, { bg: '#FFC6DD', fg: '#000000' },
  ] },
  victory: { spread: false, tiles: [
    { bg: '#FFD700', fg: '#000000' }, { bg: '#111111', fg: '#FFD700' },
  ] },
  party: { spread: false, tiles: [
    { bg: '#FF4D4D', fg: '#000000' }, { bg: '#FFCB3D', fg: '#000000' }, { bg: '#3DDC84', fg: '#000000' },
    { bg: '#4D9DFF', fg: '#000000' }, { bg: '#C15CFF', fg: '#000000' },
  ] },
  piano: { spread: false, tiles: [
    { bg: '#FFFFFF', fg: '#000000' }, { bg: '#111111', fg: '#FFFFFF' },
  ] },
  cherry: { spread: false, tiles: [
    { bg: '#D00000', fg: '#FFFFFF' }, { bg: '#2D6A4F', fg: '#FFFFFF' },
  ] },
  lemon: { spread: false, tiles: [
    { bg: '#FFF44F', fg: '#000000' }, { bg: '#F5E000', fg: '#000000' },
  ] },
  sky: { spread: false, tiles: [
    { bg: '#87CEEB', fg: '#000000' }, { bg: '#FFFFFF', fg: '#0B4F8A' },
  ] },
  grass: { spread: false, tiles: [
    { bg: '#70E000', fg: '#000000' }, { bg: '#38B000', fg: '#000000' },
  ] },
  flower: { spread: false, tiles: [
    { bg: '#FF70A6', fg: '#000000' }, { bg: '#FFD670', fg: '#000000' },
  ] },
  earth: { spread: false, tiles: [
    { bg: '#0077B6', fg: '#FFFFFF' }, { bg: '#38B000', fg: '#000000' },
  ] },
  coffee: { spread: false, tiles: [
    { bg: '#6F4E37', fg: '#FFFFFF' }, { bg: '#C8A27A', fg: '#000000' },
  ] },
  pizza: { spread: false, tiles: [
    { bg: '#FFC300', fg: '#000000' }, { bg: '#D62828', fg: '#FFFFFF' },
  ] },
  tiger: { spread: false, tiles: [
    { bg: '#FF8C00', fg: '#000000' }, { bg: '#111111', fg: '#FF8C00' },
  ] },
  peach: { spread: false, tiles: [
    { bg: '#FFB38A', fg: '#000000' }, { bg: '#FFD3B5', fg: '#000000' },
  ] },
  mint: { spread: false, tiles: [
    { bg: '#98FFC8', fg: '#000000' }, { bg: '#3EB489', fg: '#000000' },
  ] },
  pumpkin: { spread: false, tiles: [
    { bg: '#FF7518', fg: '#000000' }, { bg: '#2D6A4F', fg: '#FFFFFF' },
  ] },
  grape: { spread: false, tiles: [
    { bg: '#6F2DA8', fg: '#FFFFFF' }, { bg: '#9B5DE5', fg: '#000000' },
  ] },
  butterfly: { spread: false, tiles: [
    { bg: '#FF9F1C', fg: '#000000' }, { bg: '#C15CFF', fg: '#000000' }, { bg: '#4D9DFF', fg: '#000000' },
  ] },
} as const satisfies Record<string, { spread: boolean; tiles: readonly TilePaint[] }>;

export type SlideTheme = keyof typeof SLIDE_THEMES;

export interface SlideWord {
  word: string;
  theme: SlideTheme;
}

const w = (word: string, theme: SlideTheme): SlideWord => ({ word, theme });

/**
 * Friendly, common words the home slide spells out as it opens: a new one on every visit, each
 * painted in the colors of what it means. Kept apart from the daily puzzles on purpose: a puzzle
 * word would be a spoiler. Every entry is 4 to 7 letters: long enough to feel like a word, short enough to fit a phone.
 */
export const SLIDE_WORDS: Record<Language, readonly SlideWord[]> = {
  en: [
    w('RAINBOW', 'rainbow'), w('FIRE', 'fire'), w('LAVA', 'fire'), w('OCEAN', 'ocean'), w('WAVE', 'ocean'),
    w('MOON', 'night'), w('STARS', 'night'), w('SUNNY', 'sun'), w('GOLD', 'gold'), w('CROWN', 'gold'),
    w('DIAMOND', 'ice'), w('FROST', 'ice'), w('FOREST', 'forest'), w('LEAF', 'forest'), w('LOVE', 'love'),
    w('MAGIC', 'magic'), w('THUNDER', 'storm'), w('SNOW', 'snow'), w('CANDY', 'candy'), w('DRAGON', 'dragon'),
    w('ROCKET', 'space'), w('GALAXY', 'galaxy'), w('BRAIN', 'brain'), w('WINNER', 'victory'), w('PARTY', 'party'),
    w('PIANO', 'piano'), w('ZEBRA', 'piano'), w('PANDA', 'piano'), w('CHERRY', 'cherry'), w('LEMON', 'lemon'),
    w('BANANA', 'lemon'), w('CLOUD', 'sky'), w('FROG', 'grass'), w('FLOWER', 'flower'), w('EARTH', 'earth'),
    w('COFFEE', 'coffee'), w('PIZZA', 'pizza'), w('TIGER', 'tiger'), w('PEACH', 'peach'), w('MINT', 'mint'),
    w('PUMPKIN', 'pumpkin'), w('GRAPE', 'grape'),
  ],
  he: [
    w('צבעוני', 'rainbow'), w('להבה', 'fire'), w('מדורה', 'fire'), w('גלים', 'ocean'), w('דולפין', 'ocean'),
    w('לילה', 'night'), w('כוכב', 'night'), w('זריחה', 'sun'), w('מטבע', 'gold'), w('גביע', 'gold'),
    w('אוצר', 'gold'), w('יהלום', 'ice'), w('קרחון', 'ice'), w('עצים', 'forest'), w('עלים', 'forest'),
    w('אהבה', 'love'), w('קוסם', 'magic'), w('חלום', 'magic'), w('סערה', 'storm'), w('חורף', 'snow'),
    w('סוכריה', 'candy'), w('דרקון', 'dragon'), w('רקטה', 'space'), w('גלקסיה', 'galaxy'), w('גאון', 'brain'),
    w('אלוף', 'victory'), w('מסיבה', 'party'), w('פסנתר', 'piano'), w('זברה', 'piano'), w('פנדה', 'piano'),
    w('דובדבן', 'cherry'), w('תפוח', 'cherry'), w('לימון', 'lemon'), w('בננה', 'lemon'), w('עננים', 'sky'),
    w('שמיים', 'sky'), w('צפרדע', 'grass'), w('פרחים', 'flower'), w('עולם', 'earth'), w('שוקולד', 'coffee'),
    w('פיצה', 'pizza'), w('טיגריס', 'tiger'), w('אפרסק', 'peach'), w('נענע', 'mint'), w('דלעת', 'pumpkin'),
    w('ענבים', 'grape'), w('פרפר', 'butterfly'),
  ],
  sv: [
    w('SPELA', 'party'), w('ORDEN', 'magic'), w('MAGI', 'magic'), w('MODIG', 'victory'), w('SMART', 'brain'),
    w('DRÖM', 'magic'), w('IDAG', 'sun'), w('HJÄRNA', 'brain'), w('GENI', 'brain'), w('PUSSEL', 'party'),
    w('VINNARE', 'victory'), w('RAKET', 'space'), w('STJÄRNA', 'night'), w('GULD', 'gold'), w('ÄVENTYR', 'forest'),
    w('SEGER', 'victory'), w('GLÄDJE', 'party'), w('DIAMANT', 'ice'), w('DRAKE', 'dragon'), w('MÅNE', 'night'),
    w('LÅGA', 'fire'), w('VÅGOR', 'ocean'), w('SNÖBOLL', 'snow'), w('SOLSKEN', 'sun'),
  ],
  es: [
    w('JUGAR', 'party'), w('PALABRA', 'magic'), w('MAGIA', 'magic'), w('SUERTE', 'grass'), w('GENIO', 'brain'),
    w('SUEÑO', 'magic'), w('BRILLO', 'sun'), w('CEREBRO', 'brain'), w('RETO', 'fire'), w('ENIGMA', 'magic'),
    w('GANADOR', 'victory'), w('COHETE', 'space'), w('VALOR', 'victory'), w('VIAJE', 'sky'), w('ALEGRÍA', 'party'),
    w('DRAGÓN', 'dragon'), w('LUNA', 'night'), w('MUNDO', 'earth'), w('FUEGO', 'fire'), w('TESORO', 'gold'),
    w('OLAS', 'ocean'), w('NIEVE', 'snow'), w('VERANO', 'sun'),
  ],
  ja: [
    w('ことばあそび', 'magic'), w('まほうつかい', 'magic'), w('ほしぞら', 'night'), w('にじいろ', 'rainbow'),
    w('たいよう', 'sun'), w('ひまわり', 'sun'), w('たからもの', 'gold'), w('きらきら', 'gold'),
    w('ともだち', 'love'), w('しあわせ', 'love'), w('ぼうけん', 'forest'), w('おおぞら', 'sky'),
    w('ゆきだるま', 'snow'), w('なみのり', 'ocean'), w('うみがめ', 'ocean'), w('ようがん', 'fire'),
    w('がんばる', 'fire'), w('にこにこ', 'sun'), w('さくらんぼ', 'cherry'), w('どらごん', 'dragon'),
    w('ろけっと', 'space'),
  ],
  fr: [
    w('JOUER', 'party'), w('MOTS', 'magic'), w('MAGIE', 'magic'), w('CHANCE', 'grass'), w('GÉNIE', 'brain'),
    w('RÊVE', 'magic'), w('ÉTOILE', 'night'), w('FUSÉE', 'space'), w('TRÉSOR', 'gold'), w('COURAGE', 'fire'),
    w('DRAGON', 'dragon'), w('LUNE', 'night'), w('SOLEIL', 'sun'), w('VOYAGE', 'sky'), w('ÉNIGME', 'magic'),
    w('CERVEAU', 'brain'), w('MONDE', 'earth'), w('DIAMANT', 'ice'), w('GAGNANT', 'victory'), w('JOIE', 'party'),
    w('FLAMME', 'fire'), w('VAGUE', 'ocean'), w('NEIGE', 'snow'),
  ],
  de: [
    w('SPIELEN', 'party'), w('WORT', 'magic'), w('MAGIE', 'magic'), w('GLÜCK', 'grass'), w('GENIE', 'brain'),
    w('TRAUM', 'magic'), w('STERN', 'night'), w('RAKETE', 'space'), w('SIEGER', 'victory'), w('SCHATZ', 'gold'),
    w('MUTIG', 'fire'), w('DRACHE', 'dragon'), w('MOND', 'night'), w('SONNE', 'sun'), w('REISE', 'sky'),
    w('RÄTSEL', 'magic'), w('GEHIRN', 'brain'), w('WELT', 'earth'), w('DIAMANT', 'ice'), w('FREUDE', 'party'),
    w('FEUER', 'fire'), w('MEER', 'ocean'), w('SCHNEE', 'snow'),
  ],
  ru: [
    w('СЛОВО', 'magic'), w('ИГРА', 'party'), w('МАГИЯ', 'magic'), w('УДАЧА', 'grass'), w('ГЕНИЙ', 'brain'),
    w('МЕЧТА', 'magic'), w('ЗВЕЗДА', 'night'), w('РАКЕТА', 'space'), w('ПОБЕДА', 'victory'), w('ЗОЛОТО', 'gold'),
    w('РАДУГА', 'rainbow'), w('АЛМАЗ', 'ice'), w('ДРАКОН', 'dragon'), w('ЛУНА', 'night'), w('СОЛНЦЕ', 'sun'),
    w('РАДОСТЬ', 'party'), w('ЗАГАДКА', 'magic'), w('ЧЕМПИОН', 'victory'), w('ПУТЬ', 'sky'), w('ОГОНЬ', 'fire'),
    w('МОРЕ', 'ocean'), w('СНЕГ', 'snow'),
  ],
};

/** The paint for each letter of a word in a theme. */
export function paintTiles(theme: SlideTheme, count: number): TilePaint[] {
  const { spread, tiles } = SLIDE_THEMES[theme];
  return Array.from({ length: count }, (_, i) => {
    if (!spread || count < 2) return tiles[i % tiles.length];
    // A gradient theme runs end to end, whatever the word's length.
    return tiles[Math.round((i * (tiles.length - 1)) / (count - 1))];
  });
}

export interface SlidePick {
  letters: string[];
  tiles: TilePaint[];
  theme: SlideTheme;
}

/** A new word for every visit, with its colors; `random` is injectable for tests. */
export function pickSlideWord(lang: string, random: () => number = Math.random): SlidePick {
  const list = SLIDE_WORDS[(lang in SLIDE_WORDS ? lang : 'en') as Language];
  const entry = list[Math.floor(random() * list.length) % list.length];
  const letters = Array.from(entry.word);
  return { letters, tiles: paintTiles(entry.theme, letters.length), theme: entry.theme };
}
