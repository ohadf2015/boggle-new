import type { TeacherLocale } from '@/lib/education/types';
import { parseHostMode } from '@/lib/education/teacherHostHref';
import { REPEAT_CLASS_CAMPAIGN } from '@/lib/education/repeatClass';
import { renderNeoEmail } from '@/lib/email/kit/neoEmail';
import { TEACHER_EMAIL_REPLY_TO, firstName, teacherEmailUrl } from './teacherEmailLayout';

interface Args {
  fullName: string | null;
  locale: TeacherLocale;
  className: string;
  joinCode: string;
  classroomId: string;
  gameMode: string | null;
  players: number;
  rounds: number;
  weeksAgo: number;
}

interface Copy {
  subject: (cls: string) => string;
  preheader: (n: number) => string;
  tagline: string;
  headline: string;
  greeting: (n: string) => string;
  lead: (cls: string, n: number, weeks: number) => string;
  body: string;
  students: string;
  rounds: string;
  cta: string;
  secondary: string;
  signoff: string;
  footnote: string;
  dir: 'ltr' | 'rtl';
}

const COPY: Record<TeacherLocale, Copy> = {
  en: {
    subject: (cls) => `Same class, same time: ${cls}?`,
    preheader: (n) => `Last time, ${n} students played. Their game is one tap away.`,
    tagline: 'For teachers',
    headline: 'Same class, same time?',
    greeting: (n) => (n ? `Hi ${n},` : 'Hi there,'),
    lead: (cls, n, w) => `${w > 1 ? 'Two weeks ago' : 'Last week'} at this time, ${n} students in ${cls} played LexiClash.`,
    body: 'Their game is set up the way you left it. Tap below, put the code on the board, and they are in.',
    students: 'students',
    rounds: 'rounds',
    cta: 'Start the game',
    secondary: 'Open my class',
    signoff: 'Have a good lesson! Ohad from LexiClash',
    footnote: 'You get this because you played with this class at this time recently.',
    dir: 'ltr',
  },
  he: {
    subject: (cls) => `אותה כיתה, אותה שעה: ${cls}?`,
    preheader: (n) => `בפעם הקודמת שיחקו ${n} תלמידים. המשחק שלהם במרחק לחיצה.`,
    tagline: 'למורים',
    headline: 'אותה כיתה, אותה שעה?',
    greeting: (n) => (n ? `היי ${n},` : 'היי,'),
    lead: (cls, n, w) => `${w > 1 ? 'לפני שבועיים' : 'בשבוע שעבר'} בשעה הזאת, ${n} תלמידים מ-${cls} שיחקו LexiClash.`,
    body: 'המשחק מוכן בדיוק כמו שהשארתם אותו. לוחצים למטה, כותבים את הקוד על הלוח, והם בפנים.',
    students: 'תלמידים',
    rounds: 'סיבובים',
    cta: 'להתחיל את המשחק',
    secondary: 'לכיתה שלי',
    signoff: 'שיעור מוצלח! אוהד מ-LexiClash',
    footnote: 'קיבלתם את המייל כי שיחקתם עם הכיתה הזאת בשעה הזאת לאחרונה.',
    dir: 'rtl',
  },
  es: {
    subject: (cls) => `Misma clase, misma hora: ¿${cls}?`,
    preheader: (n) => `La última vez jugaron ${n} alumnos. Su juego está a un toque.`,
    tagline: 'Para docentes',
    headline: '¿Misma clase, misma hora?',
    greeting: (n) => (n ? `Hola, ${n}:` : 'Hola:'),
    lead: (cls, n, w) => `${w > 1 ? 'Hace dos semanas' : 'La semana pasada'} a esta hora, ${n} alumnos de ${cls} jugaron a LexiClash.`,
    body: 'El juego está listo tal como lo dejaste. Toca abajo, escribe el código en la pizarra y ya están dentro.',
    students: 'alumnos',
    rounds: 'rondas',
    cta: 'Empezar el juego',
    secondary: 'Ir a mi clase',
    signoff: '¡Que vaya muy bien la clase! Ohad, de LexiClash',
    footnote: 'Te llega porque jugaste con esta clase a esta hora hace poco.',
    dir: 'ltr',
  },
  sv: {
    subject: (cls) => `Samma klass, samma tid: ${cls}?`,
    preheader: (n) => `Förra gången spelade ${n} elever. Deras spel är ett tryck bort.`,
    tagline: 'För lärare',
    headline: 'Samma klass, samma tid?',
    greeting: (n) => (n ? `Hej ${n},` : 'Hej,'),
    lead: (cls, n, w) => `${w > 1 ? 'För två veckor sedan' : 'Förra veckan'} vid den här tiden spelade ${n} elever i ${cls} LexiClash.`,
    body: 'Spelet är inställt som du lämnade det. Tryck nedan, skriv koden på tavlan, så är de med.',
    students: 'elever',
    rounds: 'rundor',
    cta: 'Starta spelet',
    secondary: 'Öppna min klass',
    signoff: 'Lycka till på lektionen! Ohad på LexiClash',
    footnote: 'Du får det här för att du nyligen spelade med den här klassen vid den här tiden.',
    dir: 'ltr',
  },
  ja: {
    subject: (cls) => `同じクラス、同じ時間：${cls}`,
    preheader: (n) => `前回は${n}人の生徒が参加しました。ゲームはワンタップで始められます。`,
    tagline: '先生向け',
    headline: '同じクラス、同じ時間に？',
    greeting: (n) => (n ? `${n}さん、こんにちは。` : 'こんにちは。'),
    lead: (cls, n, w) => `${w > 1 ? '2週間前' : '先週'}のこの時間、${cls}の生徒${n}人がLexiClashで遊びました。`,
    body: '前回の設定のままゲームを用意しました。下のボタンを押して黒板にコードを書けば、生徒はすぐ参加できます。',
    students: '生徒',
    rounds: 'ラウンド',
    cta: 'ゲームを始める',
    secondary: 'クラスを開く',
    signoff: '良い授業を！ LexiClashのOhadより',
    footnote: '最近この時間にこのクラスで遊んだため、このメールをお送りしています。',
    dir: 'ltr',
  },
  ru: {
    subject: (cls) => `Тот же класс, то же время: ${cls}?`,
    preheader: (n) => `В прошлый раз играли учеников: ${n}. Игра откроется в одно касание.`,
    tagline: 'Для учителей',
    headline: 'Тот же класс, то же время?',
    greeting: (n) => (n ? `Здравствуйте, ${n}!` : 'Здравствуйте!'),
    lead: (cls, n, w) => `${w > 1 ? 'Две недели назад' : 'На прошлой неделе'} в это время ${cls} играл в LexiClash. Учеников: ${n}.`,
    body: 'Игра настроена так же, как в прошлый раз. Нажмите ниже, напишите код на доске, и ученики сразу в игре.',
    students: 'ученики',
    rounds: 'раунды',
    cta: 'Начать игру',
    secondary: 'Открыть мой класс',
    signoff: 'Хорошего урока! Охад из LexiClash',
    footnote: 'Вы получили это письмо, потому что недавно играли с этим классом в это время.',
    dir: 'ltr',
  },
};

/** Opens the class's game, in last time's mode, ready to start. */
export function repeatClassGameUrl(locale: TeacherLocale, classroomId: string, gameMode: string | null): string {
  const mode = parseHostMode(gameMode);
  return teacherEmailUrl(locale, '/education/classroom-game', REPEAT_CLASS_CAMPAIGN, { classroomId, ...(mode ? { mode } : {}) });
}

export function teacherRepeatClassReminder({ fullName, locale, className, joinCode, classroomId, gameMode, players, rounds, weeksAgo }: Args) {
  const lang: TeacherLocale = COPY[locale] ? locale : 'en';
  const c = COPY[lang];

  const html = renderNeoEmail({
    lang,
    dir: c.dir,
    preheader: c.preheader(players),
    accent: 'cyan',
    art: 'streak',
    kicker: c.tagline,
    headline: c.headline,
    greeting: c.greeting(firstName(fullName)),
    blocks: [
      { type: 'p', text: c.lead(className, players, weeksAgo), strong: true },
      { type: 'stats', items: [{ value: String(players), label: c.students }, { value: String(rounds), label: c.rounds }] },
      { type: 'p', text: c.body },
      { type: 'tiles', word: joinCode },
    ],
    cta: { label: c.cta, href: repeatClassGameUrl(lang, classroomId, gameMode) },
    secondary: { label: c.secondary, href: teacherEmailUrl(lang, '/teacher', REPEAT_CLASS_CAMPAIGN) },
    signoff: c.signoff,
    footnote: c.footnote,
  });

  return { subject: c.subject(className), html, replyTo: TEACHER_EMAIL_REPLY_TO };
}
