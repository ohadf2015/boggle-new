/**
 * The $0 card on the plan page for everyone without the old free plan: what a teacher gets
 * before adding a card (lib/education/teacherPlanRule.ts). Self-contained per locale, same
 * reason as the other money-path copy.
 */
import { TRIAL_COPY_RTL, trialCopyBase } from '@/lib/education/pro/trialCtaCopy';

export type SampleGameCardCopy = {
  name: string;
  /** Beside the $0. */
  per: string;
  note: string;
  features: [string, string, string];
  cta: string;
  dir?: 'rtl';
};

const COPY: Record<string, Omit<SampleGameCardCopy, 'dir'>> = {
  en: {
    name: 'Sample game',
    per: 'no card',
    note: 'Your own class needs Teacher Pro. Students always play free.',
    features: ['A sample class game, played as one of the students', 'A look at what the report would say', 'All the regular word games, solo or with friends'],
    cta: 'Play a sample game',
  },
  he: {
    name: 'משחק לדוגמה',
    per: 'בלי כרטיס',
    note: 'לכיתה שלכם צריך פרו למורים. התלמידים תמיד משחקים בחינם.',
    features: ['משחק כיתה לדוגמה, כאילו אתם אחד התלמידים', 'הצצה למה שהדוח היה אומר', 'כל משחקי המילים הרגילים, לבד או עם חברים'],
    cta: 'לשחק משחק לדוגמה',
  },
  es: {
    name: 'Partida de muestra',
    per: 'sin tarjeta',
    note: 'Para tu propia clase hace falta Teacher Pro. Los alumnos siempre juegan gratis.',
    features: ['Una partida de clase de muestra, jugada como un alumno más', 'Un vistazo a lo que diría el informe', 'Todos los juegos de palabras normales, a solas o con amigos'],
    cta: 'Jugar una partida de muestra',
  },
  sv: {
    name: 'Provspel',
    per: 'utan kort',
    note: 'För din egen klass behövs Teacher Pro. Eleverna spelar alltid gratis.',
    features: ['Ett klasspel på prov, som om du vore en av eleverna', 'En titt på vad rapporten skulle säga', 'Alla vanliga ordspel, ensam eller med vänner'],
    cta: 'Spela ett provspel',
  },
  ja: {
    name: 'サンプルゲーム',
    per: 'カード不要',
    note: 'ご自分のクラスで使うにはTeacher Proが必要です。生徒はいつでも無料です。',
    features: ['生徒の一人として遊ぶ、お試しのクラスゲーム', 'レポートの内容をひと足先にチェック', '通常の単語ゲームはすべて、一人でも友だちとでも'],
    cta: 'サンプルゲームで遊ぶ',
  },
  ru: {
    name: 'Пробная игра',
    per: 'без карты',
    note: 'Для своего класса нужен Teacher Pro. Ученики всегда играют бесплатно.',
    features: ['Пробная игра с классом, где вы один из учеников', 'Взгляд на то, что показал бы отчёт', 'Все обычные игры в слова, в одиночку или с друзьями'],
    cta: 'Сыграть пробную игру',
  },
};

export const SAMPLE_GAME_CARD_LOCALES = Object.keys(COPY);

export function sampleGameCardCopy(locale: string): SampleGameCardCopy {
  const l = trialCopyBase(locale);
  return { ...(COPY[l] ?? COPY.en), ...(TRIAL_COPY_RTL.has(l) ? { dir: 'rtl' as const } : {}) };
}
