/**
 * Bot Configuration Constants
 * Centralized configuration for AI bot players
 *
 * Extracted from botManager.js for better separation of concerns
 */

export type BotDifficulty = 'easy' | 'medium' | 'hard';
export type BotPersonality = 'aggressive' | 'methodical' | 'streaky' | 'steady';

export interface TimingConfig {
  minDelay: number;
  maxDelay: number;
  startDelay: number;
  typingSpeed: number;
}

export interface WordsConfig {
  maxWordLength: number;
  wordsPerMinute: number;
  focusOnShort: boolean;
  missChance: number;
  wrongWordChance: number;
}

export interface BotName {
  name: string;
}

export interface LanguageBotNames {
  easy: BotName[];
  medium: BotName[];
  hard: BotName[];
  botSuffix: string;
}

export interface PersonalityConfig {
  delayMultiplier: number;
  burstChance: number;
  comboFocus: boolean;
  pauseChance?: number;
}

export interface BotConfigType {
  TIMING: Record<BotDifficulty, TimingConfig>;
  WORDS: Record<BotDifficulty, WordsConfig>;
  NAMES: Record<string, LanguageBotNames>;
  PLAYER_NAMES: Record<string, BotName[]>;
  PERSONALITIES: Record<BotPersonality, PersonalityConfig>;
}

// Bot configuration constants
export const BOT_CONFIG: BotConfigType = {
  // Timing ranges in milliseconds (simulates human thinking/typing)
  // Medium and hard bots are intentionally slower to feel more realistic
  // Bumped again — players still found easy/medium/hard bots too sharp at
  // the old timings for a casual round.
  TIMING: {
    easy: {
      minDelay: 2500,    // Minimum time between words
      maxDelay: 6500,    // Maximum time between words
      startDelay: 2500,  // Initial delay before first word
      typingSpeed: 190,  // Base ms per character "typing"
    },
    medium: {
      minDelay: 2200,    // Thinks quickly
      maxDelay: 5500,    // Occasional pauses
      startDelay: 2200,  // Scans board then starts
      typingSpeed: 170,  // Faster typing
    },
    hard: {
      minDelay: 1400,    // Fast word recognition
      maxDelay: 4000,    // Brief thinking pauses
      startDelay: 1400,  // Quick scan
      typingSpeed: 110,  // Expert typing speed
    }
  },

  // Word selection configuration
  // Lowered another notch across the board — bots found too many words too
  // fast and with too few mistakes at the old rates.
  WORDS: {
    easy: {
      maxWordLength: 6,       // Find short-medium words
      wordsPerMinute: 5,      // Decent pace
      focusOnShort: true,     // Prefer 3-4 letter words
      missChance: 0.16,       // 16% chance to "miss" a word
      wrongWordChance: 0.12,  // 12% chance to submit a wrong word
    },
    medium: {
      maxWordLength: 7,
      wordsPerMinute: 8,      // Competitive pace
      focusOnShort: false,
      missChance: 0.09,       // Fewer mistakes
      wrongWordChance: 0.07,  // 7% wrong word chance
    },
    hard: {
      maxWordLength: 10,      // Experts find long words
      wordsPerMinute: 11,     // Fast and aggressive
      focusOnShort: false,
      missChance: 0.06,       // Rarely misses
      wrongWordChance: 0.05,  // Few mistakes
    }
  },

  // Bot names by language and difficulty
  NAMES: {
    en: {
      easy: [
        { name: 'Rookie' },
        { name: 'Newbie' },
        { name: 'Learner' },
        { name: 'Novice' },
        { name: 'Beginner' },
        { name: 'Sprout' },
        { name: 'Curious Cat' },
        { name: 'Word Pup' },
        { name: 'Tiny Thinker' },
        { name: 'Baby Steps' },
      ],
      medium: [
        { name: 'Wordsmith' },
        { name: 'Hunter' },
        { name: 'Puzzle Pro' },
        { name: 'Grid Gazer' },
        { name: 'Word Warrior' },
        { name: 'Scrabbler' },
        { name: 'Vocab Vulture' },
        { name: 'Alpha Hunter' },
        { name: 'Letter Lasso' },
        { name: 'Boggle Buddy' },
      ],
      hard: [
        { name: 'Word Wizard' },
        { name: 'Lexicon Lord' },
        { name: 'Dictionary Demon' },
        { name: 'Spelling Sage' },
        { name: 'Letter Legend' },
        { name: 'Word Whiz' },
        { name: 'Boggle Boss' },
        { name: 'Grid Genius' },
        { name: 'Mind Master' },
        { name: 'Brain Blitz' },
      ],
      botSuffix: 'Bot',
    },
    he: {
      easy: [
        { name: 'טירון' },
        { name: 'מתחיל' },
        { name: 'חניך' },
        { name: 'פיפי' },
        { name: 'מושי' },
        { name: 'קטנצ׳יק' },
        { name: 'שושי' },
        { name: 'גוגו' },
        { name: 'ביבי' },
        { name: 'נוני' },
      ],
      medium: [
        { name: 'שחקן' },
        { name: 'לוחם' },
        { name: 'חכמולי' },
        { name: 'צייד' },
        { name: 'שועל' },
        { name: 'נמר' },
        { name: 'זאב' },
        { name: 'נשר' },
        { name: 'ג׳וקר' },
        { name: 'פיראט' },
      ],
      hard: [
        { name: 'מומחה' },
        { name: 'גאון' },
        { name: 'מאסטר' },
        { name: 'קוסם' },
        { name: 'מלך המילים' },
        { name: 'נינג׳ה' },
        { name: 'סמוראי' },
        { name: 'אליפון' },
        { name: 'מכונה' },
        { name: 'ויקינג' },
      ],
      botSuffix: 'Bot',
    },
    sv: {
      easy: [
        { name: 'Nansen' },
        { name: 'Lansen' },
        { name: 'Snansen' },
        { name: 'Gulansen' },
        { name: 'Lilansen' },
        { name: 'Transen' },
        { name: 'Pransen' },
        { name: 'Blansen' },
        { name: 'Knansen' },
        { name: 'Dransen' },
      ],
      medium: [
        { name: 'Ordansen' },
        { name: 'Skansen' },
        { name: 'Klansen' },
        { name: 'Jansen' },
        { name: 'Spansen' },
        { name: 'Svansen' },
        { name: 'Bokansen' },
        { name: 'Plansen' },
        { name: 'Glansen' },
        { name: 'Mansen' },
      ],
      hard: [
        { name: 'Mästansen' },
        { name: 'Vikingansen' },
        { name: 'Drakeansen' },
        { name: 'Lejonansen' },
        { name: 'Örnansen' },
        { name: 'Björnansen' },
        { name: 'Tigeransen' },
        { name: 'Enhörningansen' },
        { name: 'Falkenansen' },
        { name: 'Trollkarlansen' },
      ],
      botSuffix: 'Bot',
    },
    ja: {
      easy: [
        { name: 'ルーキー' },
        { name: 'ビギナー' },
        { name: 'コネコ' },
        { name: 'コイヌ' },
        { name: 'ヒヨコ' },
        { name: 'サクラ' },
        { name: 'モモ' },
        { name: 'ユキ' },
        { name: 'ハナ' },
        { name: 'ソラ' },
      ],
      medium: [
        { name: 'ハンター' },
        { name: 'キツネ' },
        { name: 'タヌキ' },
        { name: 'ニンジャ' },
        { name: 'サムライ' },
        { name: 'リュウ' },
        { name: 'トラ' },
        { name: 'オオカミ' },
        { name: 'カッパ' },
        { name: 'テング' },
      ],
      hard: [
        { name: 'マスター' },
        { name: 'チャンピオン' },
        { name: 'ウィザード' },
        { name: 'ショーグン' },
        { name: 'ドラゴン' },
        { name: 'フェニックス' },
        { name: 'ライジン' },
        { name: 'スサノオ' },
        { name: 'アマテラス' },
        { name: 'ツクヨミ' },
      ],
      botSuffix: 'Bot',
    },
    es: {
      easy: [
        { name: 'Novato' },
        { name: 'Brote' },
        { name: 'Aprendiz' },
        { name: 'Principiante' },
        { name: 'Gatito Curioso' },
        { name: 'Cachorro' },
        { name: 'Pequeñín' },
        { name: 'Pasito' },
        { name: 'Chispita' },
        { name: 'Semilla' },
      ],
      medium: [
        { name: 'Forjador' },
        { name: 'Cazador' },
        { name: 'Acertijo' },
        { name: 'Explorador' },
        { name: 'Guerrero' },
        { name: 'Estratega' },
        { name: 'Buitre Verbal' },
        { name: 'Lobo Alfa' },
        { name: 'Lazo Letras' },
        { name: 'Compi Boggle' },
      ],
      hard: [
        { name: 'Mago Verbal' },
        { name: 'Rey del Léxico' },
        { name: 'Demonio Léxico' },
        { name: 'Sabio Ortógrafo' },
        { name: 'Leyenda Letras' },
        { name: 'Genio Verbal' },
        { name: 'Jefe Boggle' },
        { name: 'Genio Cuadrícula' },
        { name: 'Maestro Mental' },
        { name: 'Tormenta Mental' },
      ],
      botSuffix: 'Bot',
    },
  },

  // Random player names - for players who don't set their own name
  // Style: [Funny Adjective] + [Food/Animal] - "Sneaky Pickle", "Giggly Goose"
  PLAYER_NAMES: {
    en: [
      // Adjective + Food
      { name: 'Sneaky Pickle' },
      { name: 'Disco Potato' },
      { name: 'Cosmic Banana' },
      { name: 'Fluffy Waffle' },
      { name: 'Crispy Taco' },
      { name: 'Squishy Mochi' },
      { name: 'Twisty Pretzel' },
      { name: 'Chunky Cookie' },
      { name: 'Gooey Donut' },
      { name: 'Zesty Avocado' },
      { name: 'Chewy Noodle' },
      { name: 'Crunchy Falafel' },
      { name: 'Zany Zucchini' },
      // Adjective + Animal
      { name: 'Silly Salmon' },
      { name: 'Giggly Goose' },
      { name: 'Wacky Walrus' },
      { name: 'Peppy Penguin' },
      { name: 'Loopy Llama' },
      { name: 'Dizzy Dragon' },
      { name: 'Funky Flamingo' },
      { name: 'Bouncy Bear' },
      { name: 'Zippy Zebra' },
      { name: 'Sassy Sloth' },
      { name: 'Quirky Quokka' },
      { name: 'Jolly Jellyfish' },
      { name: 'Rowdy Raccoon' },
      { name: 'Fizzy Fox' },
      { name: 'Happy Hippo' },
      { name: 'Kooky Koala' },
    ],
    he: [
      // Adjective + Food (Hebrew)
      { name: 'מלפפון חמקמק' },
      { name: 'תפוח אדמה דיסקו' },
      { name: 'בננה קוסמית' },
      { name: 'וופל פלאפי' },
      { name: 'טאקו קריספי' },
      { name: 'מוצי סקוושי' },
      { name: 'בייגלה מפותל' },
      { name: 'עוגייה צאנקית' },
      { name: 'דונאט דביק' },
      { name: 'אבוקדו זסטי' },
      { name: 'נודל לעיס' },
      { name: 'פלאפל קריספי' },
      // Adjective + Animal (Hebrew)
      { name: 'סלמון סילי' },
      { name: 'אווז צחקני' },
      { name: 'כלב ים משוגע' },
      { name: 'פינגווין פפי' },
      { name: 'למה לופי' },
      { name: 'דרקון מסוחרר' },
      { name: 'פלמינגו פאנקי' },
      { name: 'דוב קופצני' },
      { name: 'זברה זיפי' },
      { name: 'עצלן חצוף' },
      { name: 'קואלה משונה' },
      { name: 'מדוזה עליזה' },
      { name: 'רקון רועש' },
      { name: 'שועל פיזי' },
      { name: 'היפו שמח' },
    ],
    sv: [
      // Adjective + Food (Swedish)
      { name: 'Smyg Gurka' },
      { name: 'Disco Potatis' },
      { name: 'Kosmisk Banan' },
      { name: 'Fluffig Våffla' },
      { name: 'Krispig Taco' },
      { name: 'Mjuk Mochi' },
      { name: 'Vriden Kringla' },
      { name: 'Chunky Kaka' },
      { name: 'Kladdig Munk' },
      { name: 'Pigg Avokado' },
      { name: 'Seg Nudel' },
      // Adjective + Animal (Swedish)
      { name: 'Fånig Lax' },
      { name: 'Fnissig Gås' },
      { name: 'Galen Valross' },
      { name: 'Pigg Pingvin' },
      { name: 'Loopy Lama' },
      { name: 'Yr Drake' },
      { name: 'Funky Flamingo' },
      { name: 'Studsig Björn' },
      { name: 'Snabb Zebra' },
      { name: 'Fräck Sengångare' },
      { name: 'Knasig Koala' },
      { name: 'Glad Manet' },
      { name: 'Vild Tvättbjörn' },
      { name: 'Fräsig Räv' },
      { name: 'Glad Flodhäst' },
    ],
    ja: [
      // Adjective + Food (Japanese)
      { name: 'こっそりピクルス' },
      { name: 'ディスコポテト' },
      { name: 'コズミックバナナ' },
      { name: 'ふわふわワッフル' },
      { name: 'カリカリタコス' },
      { name: 'もちもちモチ' },
      { name: 'ねじねじプレッツェル' },
      { name: 'ザクザククッキー' },
      { name: 'とろとろドーナツ' },
      { name: 'ピリピリアボカド' },
      { name: 'もちもちヌードル' },
      // Adjective + Animal (Japanese)
      { name: 'おバカサーモン' },
      { name: 'くすくすガチョウ' },
      { name: 'おかしなセイウチ' },
      { name: 'ペッピーペンギン' },
      { name: 'ルーピーラマ' },
      { name: 'くるくるドラゴン' },
      { name: 'ファンキーフラミンゴ' },
      { name: 'ぴょんぴょんクマ' },
      { name: 'びゅんびゅんシマウマ' },
      { name: 'おませなナマケモノ' },
      { name: 'へんてこコアラ' },
      { name: 'ハッピークラゲ' },
      { name: 'やんちゃアライグマ' },
      { name: 'シュワシュワキツネ' },
      { name: 'ハッピーカバ' },
    ],
    es: [
      // Adjective + Food (Spanish)
      { name: 'Pepino Astuto' },
      { name: 'Patata Disco' },
      { name: 'Banana Cósmica' },
      { name: 'Waffle Esponjoso' },
      { name: 'Taco Crujiente' },
      { name: 'Mochi Blandito' },
      { name: 'Pretzel Retorcido' },
      { name: 'Galleta Gordita' },
      { name: 'Dona Pegajosa' },
      { name: 'Aguacate Picante' },
      { name: 'Fideo Chicle' },
      { name: 'Falafel Crujiente' },
      // Adjective + Animal (Spanish)
      { name: 'Salmón Bobo' },
      { name: 'Ganso Risueño' },
      { name: 'Morsa Loca' },
      { name: 'Pingüino Animado' },
      { name: 'Llama Chiflada' },
      { name: 'Dragón Mareado' },
      { name: 'Flamenco Funky' },
      { name: 'Oso Saltarín' },
      { name: 'Cebra Veloz' },
      { name: 'Perezoso Sassy' },
      { name: 'Koala Raro' },
      { name: 'Medusa Alegre' },
      { name: 'Mapache Ruidoso' },
      { name: 'Zorro Chispeante' },
      { name: 'Hippo Feliz' },
    ],
  },

  // Bot personality traits (affects behavior patterns)
  PERSONALITIES: {
    // Aggressive bots submit words faster with smaller gaps
    aggressive: {
      delayMultiplier: 0.75,
      burstChance: 0.3,      // Chance to submit multiple words quickly
      comboFocus: true,      // Tries to maintain combo
    },
    // Methodical bots take their time but are more consistent
    methodical: {
      delayMultiplier: 1.25,
      burstChance: 0.1,
      comboFocus: false,
    },
    // Streaky bots have periods of intense activity followed by pauses
    streaky: {
      delayMultiplier: 1.0,
      burstChance: 0.5,      // Higher burst chance
      pauseChance: 0.2,      // Sometimes takes long pauses
      comboFocus: true,
    },
    // Steady bots maintain consistent pacing
    steady: {
      delayMultiplier: 1.0,
      burstChance: 0.15,
      comboFocus: false,
    }
  }
};

// Cache TTL configuration
export const CACHE_CONFIG = {
  PLAYER_WORDS_TTL: 5 * 60 * 1000,        // 5 minutes
  MAX_PLAYER_WORDS_CACHE_SIZE: 10,         // Limit languages cached
  BLACKLIST_TTL: 10 * 60 * 1000,           // 10 minutes
} as const;

// Default export for backward compatibility
const botConfigDefault = {
  BOT_CONFIG,
  CACHE_CONFIG,
};
export default botConfigDefault;
