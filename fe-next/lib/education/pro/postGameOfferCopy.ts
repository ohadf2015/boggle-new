/**
 * Copy for the post-game teacher-report Teacher Pro offer.
 *
 * Self-contained per locale, same reason as the other Teacher Pro banners:
 * a partial catalogue must not render a raw key on the money path.
 * Missed-word lines use only the words and count passed in. Never invent stats.
 * The button label still comes from resolveProOffer, so trial vs $9 cannot drift.
 */
import { classroomProOfferCopy } from '@/lib/education/pro/classroomProOfferCopy';
import { resultsTrialCopy, trialCopyBase, TRIAL_COPY_RTL } from '@/lib/education/pro/trialCtaCopy';

export const POST_GAME_REPORT_PLACEMENT = 'post_game_report' as const;

export const POST_GAME_OFFER_DISMISS_KEY = 'lexi:postGameProOffer:dismissed';

const HERO_ALT: Record<string, string> = {
  en: 'A colorful cartoon classroom playing a word game with the LexiClash mascot',
  he: 'כיתה צבעונית מצוירת משחקת משחק מילים עם קמע לקסיקלאש',
  es: 'Un aula de dibujos de colores jugando a un juego de palabras con la mascota de LexiClash',
  sv: 'Ett färgglatt ritat klassrum som spelar ett ordspel med LexiClash-maskoten',
  ja: 'レキシクラッシュのマスコットと一緒にワードゲームをしている明るい教室のイラスト',
  ru: 'Яркий рисованный класс играет в словесную игру с талисманом LexiClash',
};

export type PostGameOfferCopy = {
  title: string;
  body: string;
  dismiss: string;
  heroAlt: string;
  dir?: 'rtl';
};

/** Trim, drop empties, keep first-seen order. The caller's list is the only source of truth. */
export function genuineMissedWords(words: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of words) {
    const word = raw.trim();
    if (!word) continue;
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(word);
  }
  return out;
}

const LRI = '\u2066';
const PDI = '\u2069';

function quote(locale: string, word: string): string {
  if (locale === 'ja') return `「${word}」`;
  if (locale === 'ru') return `«${word}»`;
  const marked = `“${word}”`;
  // Keep Latin lesson words and their quotes together in RTL sentences.
  return locale === 'he' ? `${LRI}${marked}${PDI}` : marked;
}

function ruWordsNoun(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'слово';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'слова';
  return 'слов';
}

type Templates = {
  oneTitle: (w: string) => string;
  twoTitle: (a: string, b: string) => string;
  manyTitle: (count: number) => string;
  missedBody: string;
  manyBody: (a: string, b: string) => string;
};

const TEMPLATES: Record<string, Templates> = {
  en: {
    oneTitle: (w) => `This class missed ${w}`,
    twoTitle: (a, b) => `This class missed ${a} and ${b}`,
    manyTitle: (count) => `This class missed ${count} words`,
    missedBody: 'Teacher Pro opens the full report — the words they struggled with, ready to send home.',
    manyBody: (a, b) => `Including ${a} and ${b}. Teacher Pro opens the full report, ready to send home.`,
  },
  he: {
    oneTitle: (w) => `הכיתה הזו פספסה את ${w}`,
    twoTitle: (a, b) => `הכיתה הזו פספסה את ${a} ואת ${b}`,
    manyTitle: (count) => `הכיתה הזו פספסה ${count} מילים`,
    missedBody: 'פרו למורים פותח את הדוח המלא — המילים שהתקשו בהן, מוכן לשליחה הביתה.',
    manyBody: (a, b) => `כולל ${a} ו-${b}. פרו למורים פותח את הדוח המלא, מוכן לשליחה הביתה.`,
  },
  es: {
    oneTitle: (w) => `Esta clase se perdió ${w}`,
    twoTitle: (a, b) => `Esta clase se perdió ${a} y ${b}`,
    manyTitle: (count) => `Esta clase se perdió ${count} palabras`,
    missedBody: 'Teacher Pro abre el informe completo: las palabras con las que batallaron, listo para enviar a casa.',
    manyBody: (a, b) => `Incluye ${a} y ${b}. Teacher Pro abre el informe completo, listo para enviar a casa.`,
  },
  sv: {
    oneTitle: (w) => `Den här klassen missade ${w}`,
    twoTitle: (a, b) => `Den här klassen missade ${a} och ${b}`,
    manyTitle: (count) => `Den här klassen missade ${count} ord`,
    missedBody: 'Teacher Pro öppnar hela rapporten — orden de kämpade med, redo att skicka hem.',
    manyBody: (a, b) => `Bland annat ${a} och ${b}. Teacher Pro öppnar hela rapporten, redo att skicka hem.`,
  },
  ja: {
    oneTitle: (w) => `このクラスは${w}を見逃しました`,
    twoTitle: (a, b) => `このクラスは${a}と${b}を見逃しました`,
    manyTitle: (count) => `このクラスは${count}語を見逃しました`,
    missedBody: 'Teacher Proで完全なレポートが開きます。苦戦した単語を、家庭に送れる形で。',
    manyBody: (a, b) => `${a}と${b}など。Teacher Proで完全なレポートが開きます。家庭に送れる形で。`,
  },
  ru: {
    oneTitle: (w) => `Этот класс пропустил ${w}`,
    twoTitle: (a, b) => `Этот класс пропустил ${a} и ${b}`,
    manyTitle: (count) => `Этот класс пропустил ${count} ${ruWordsNoun(count)}`,
    missedBody: 'Teacher Pro открывает полный отчёт — слова, с которыми было трудно, готовые отправить домой.',
    manyBody: (a, b) => `В том числе ${a} и ${b}. Teacher Pro открывает полный отчёт, готовый отправить домой.`,
  },
};

export function postGameOfferCopy(locale: string, missedWords: readonly string[] = []): PostGameOfferCopy {
  const base = trialCopyBase(locale);
  const dismiss = classroomProOfferCopy(locale).dismiss;
  const heroAlt = HERO_ALT[base] ?? HERO_ALT.en;
  const dir = TRIAL_COPY_RTL.has(base) ? ('rtl' as const) : undefined;
  const words = genuineMissedWords(missedWords);
  if (words.length === 0) {
    const generic = resultsTrialCopy(locale);
    return { title: generic.title, body: generic.body, dismiss, heroAlt, dir };
  }
  const pack = TEMPLATES[base] ?? TEMPLATES.en;
  const q = (w: string) => quote(base, w);
  if (words.length === 1) {
    return { title: pack.oneTitle(q(words[0])), body: pack.missedBody, dismiss, heroAlt, dir };
  }
  if (words.length === 2) {
    return { title: pack.twoTitle(q(words[0]), q(words[1])), body: pack.missedBody, dismiss, heroAlt, dir };
  }
  return {
    title: pack.manyTitle(words.length),
    body: pack.manyBody(q(words[0]), q(words[1])),
    dismiss,
    heroAlt,
    dir,
  };
}
