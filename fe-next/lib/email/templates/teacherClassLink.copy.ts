import type { TeacherLocale } from '@/lib/education/types';

export interface ClassLinkCopy {
  subject: (cls: string) => string;
  preheader: string;
  kicker: string;
  headline: string;
  greeting: (n: string) => string;
  lead: (cls: string) => string;
  scan: string;
  orOpen: string;
  stepsTitle: string;
  steps: [string, string, string];
  cta: string;
  secondary: string;
  signoff: string;
  footnote: string;
  /** Sent by itself right after the class was made. */
  footnoteAuto: string;
  dir: 'ltr' | 'rtl';
}

export const CLASS_LINK_COPY: Record<TeacherLocale, ClassLinkCopy> = {
  en: {
    subject: (cls) => `Your class link for ${cls}`,
    preheader: 'Open this in class: the code, a QR to scan and how to run your first round.',
    kicker: 'For teachers',
    headline: 'Your class link is ready',
    greeting: (n) => (n ? `Hi ${n},` : 'Hi there,'),
    lead: (cls) => `Open this email in class with ${cls}. Students join in under a minute, no accounts needed.`,
    scan: 'Students scan to join',
    orOpen: 'Or they open',
    stepsTitle: 'Your first lesson in 3 steps',
    steps: [
      'Put the code on the board, or show this QR on the projector.',
      'Students scan it or open the link, then type their name.',
      'When their names show up, press Start. A round takes about 2 minutes.',
    ],
    cta: 'Open my class game',
    secondary: 'Print join slips for the class',
    signoff: 'Have a great first lesson! Ohad from LexiClash',
    footnote: 'You get this because you asked for your class link on LexiClash.',
    footnoteAuto: 'You get this because you just made a class on LexiClash.',
    dir: 'ltr',
  },
  he: {
    subject: (cls) => `הקישור לכיתה ${cls}`,
    preheader: 'לפתוח בשיעור: הקוד, QR לסריקה ואיך מריצים את הסיבוב הראשון.',
    kicker: 'למורים',
    headline: 'הקישור לכיתה מוכן',
    greeting: (n) => (n ? `היי ${n},` : 'היי,'),
    lead: (cls) => `פותחים את המייל הזה בשיעור עם ${cls}. התלמידים מצטרפים תוך פחות מדקה, בלי חשבון.`,
    scan: 'התלמידים סורקים כדי להצטרף',
    orOpen: 'או פותחים',
    stepsTitle: 'השיעור הראשון ב-3 צעדים',
    steps: [
      'כותבים את הקוד על הלוח, או מציגים את ה-QR הזה במקרן.',
      'התלמידים סורקים אותו או פותחים את הקישור, וכותבים את השם שלהם.',
      'כשהשמות מופיעים, לוחצים על התחלה. סיבוב לוקח בערך 2 דקות.',
    ],
    cta: 'לפתוח את המשחק של הכיתה',
    secondary: 'להדפיס פתקי הצטרפות לכיתה',
    signoff: 'שיעור ראשון מוצלח! אוהד מ-LexiClash',
    footnote: 'קיבלתם את המייל כי ביקשתם את הקישור לכיתה ב-LexiClash.',
    footnoteAuto: 'קיבלתם את המייל כי יצרתם עכשיו כיתה ב-LexiClash.',
    dir: 'rtl',
  },
  es: {
    subject: (cls) => `El enlace de tu clase ${cls}`,
    preheader: 'Ábrelo en clase: el código, un QR para escanear y cómo jugar la primera ronda.',
    kicker: 'Para docentes',
    headline: 'El enlace de tu clase está listo',
    greeting: (n) => (n ? `Hola, ${n}:` : 'Hola:'),
    lead: (cls) => `Abre este correo en clase con ${cls}. Los alumnos entran en menos de un minuto, sin cuenta.`,
    scan: 'Los alumnos escanean para entrar',
    orOpen: 'O abren',
    stepsTitle: 'Tu primera clase en 3 pasos',
    steps: [
      'Escribe el código en la pizarra o muestra este QR en el proyector.',
      'Los alumnos lo escanean o abren el enlace y escriben su nombre.',
      'Cuando aparezcan sus nombres, pulsa Empezar. Una ronda dura unos 2 minutos.',
    ],
    cta: 'Abrir el juego de mi clase',
    secondary: 'Imprimir fichas para entrar',
    signoff: '¡Que vaya genial la primera clase! Ohad, de LexiClash',
    footnote: 'Te llega porque pediste el enlace de tu clase en LexiClash.',
    footnoteAuto: 'Te llega porque acabas de crear una clase en LexiClash.',
    dir: 'ltr',
  },
  sv: {
    subject: (cls) => `Din klasslänk för ${cls}`,
    preheader: 'Öppna den på lektionen: koden, en QR att skanna och hur första rundan går till.',
    kicker: 'För lärare',
    headline: 'Din klasslänk är klar',
    greeting: (n) => (n ? `Hej ${n},` : 'Hej,'),
    lead: (cls) => `Öppna mejlet på lektionen med ${cls}. Eleverna är med på under en minut, utan konto.`,
    scan: 'Eleverna skannar för att gå med',
    orOpen: 'Eller öppnar',
    stepsTitle: 'Din första lektion i 3 steg',
    steps: [
      'Skriv koden på tavlan, eller visa den här QR-koden på projektorn.',
      'Eleverna skannar den eller öppnar länken och skriver sitt namn.',
      'När namnen dyker upp trycker du på Starta. En runda tar ungefär 2 minuter.',
    ],
    cta: 'Öppna klassens spel',
    secondary: 'Skriv ut lappar till klassen',
    signoff: 'Lycka till med första lektionen! Ohad på LexiClash',
    footnote: 'Du får det här för att du bad om din klasslänk på LexiClash.',
    footnoteAuto: 'Du får det här för att du just skapade en klass på LexiClash.',
    dir: 'ltr',
  },
  ja: {
    subject: (cls) => `${cls}のクラスリンク`,
    preheader: '授業で開いてください：コード、読み取り用QR、最初のラウンドの進め方。',
    kicker: '先生向け',
    headline: 'クラスリンクの準備ができました',
    greeting: (n) => (n ? `${n}さん、こんにちは。` : 'こんにちは。'),
    lead: (cls) => `${cls}の授業でこのメールを開いてください。生徒はアカウントなしで1分以内に参加できます。`,
    scan: '生徒はQRを読み取って参加',
    orOpen: 'またはこちらを開く',
    stepsTitle: '最初の授業は3ステップ',
    steps: [
      'コードを黒板に書くか、このQRをプロジェクターに映します。',
      '生徒はQRを読み取るかリンクを開き、名前を入力します。',
      '名前がそろったら「スタート」を押します。1ラウンドは約2分です。',
    ],
    cta: 'クラスのゲームを開く',
    secondary: '参加用カードを印刷する',
    signoff: '最初の授業がうまくいきますように！ LexiClashのOhadより',
    footnote: 'LexiClashでクラスリンクをリクエストされたため、このメールをお送りしています。',
    footnoteAuto: 'LexiClashでクラスを作成されたため、このメールをお送りしています。',
    dir: 'ltr',
  },
  ru: {
    subject: (cls) => `Ссылка на класс ${cls}`,
    preheader: 'Откройте на уроке: код, QR для сканирования и как провести первый раунд.',
    kicker: 'Для учителей',
    headline: 'Ссылка на класс готова',
    greeting: (n) => (n ? `Здравствуйте, ${n}!` : 'Здравствуйте!'),
    lead: (cls) => `Откройте это письмо на уроке с классом ${cls}. Ученики подключаются меньше чем за минуту, без аккаунта.`,
    scan: 'Ученики сканируют, чтобы войти',
    orOpen: 'Или открывают',
    stepsTitle: 'Первый урок за 3 шага',
    steps: [
      'Напишите код на доске или покажите этот QR на проекторе.',
      'Ученики сканируют его или открывают ссылку и вводят имя.',
      'Когда появятся имена, нажмите «Начать». Раунд длится около 2 минут.',
    ],
    cta: 'Открыть игру класса',
    secondary: 'Распечатать карточки для входа',
    signoff: 'Удачного первого урока! Охад из LexiClash',
    footnote: 'Вы получили это письмо, потому что запросили ссылку на класс в LexiClash.',
    footnoteAuto: 'Вы получили это письмо, потому что только что создали класс в LexiClash.',
    dir: 'ltr',
  },
};
