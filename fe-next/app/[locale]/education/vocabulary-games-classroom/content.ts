import { PRO_COPY_PARAMS as P } from '@/lib/education/proFeatures';
import { dictionaryFloor } from '@/lib/seo/dictionaryStats';
import type { DepthSection } from '@/components/education/EducationDepthSections';
export type { DepthSection };

export type LocaleContent = {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  twitterDescription: string;
  heroTag: string;
  heroH1: {
    line1: string;
    highlight: string;
    line2: string;
    line3: string;
  };
  heroSubtitle: string;
  ctaSubLabel: string;
  /** Secondary hero button + related-links nav. Previously hardcoded English. */
  duelCta: { label: string; note: string };
  related: { label: string; esl: string; teachers: string; hub: string };
  whyTitle: string;
  whyPoints: [string, string, string, string];
  /**
   * Mechanism blocks — the thing a 3,000-word teacher-blog listicle cannot write,
   * because it needs the constants. `__tests__/depthSections.test.ts` pins every
   * figure to its source module.
   */
  depth: DepthSection[];
  /**
   * Copy around the derived format table. `{count}`, `{live}` and `{practice}` are
   * substituted at render time from the registries in lib/education/playFormats.ts —
   * the number is never written here, because it changes when a mode ships.
   */
  playFormats: {
    heading: string;
    intro: string;
    liveLabel: string;
    practiceLabel: string;
  };
  faqTitle: string;
  faqs: Array<{ q: string; a: string }>;
  features: Array<{ icon: string; text: string }>;
  compareRows: Array<readonly [string, string, string, string, string]>;
  useCases: Array<{ tag: string; title: string; desc: string }>;
  ctaHeading: string;
  ctaSubtitle: string;
  ctaPrimaryButtonLabel: string;
  ctaSecondaryButtonLabel: string;
  metadataLabels: {
    languages: string;
    gradeLevel: string;
    accounts: string;
    duration: string;
  };
  sections: {
    whatYouGet: string;
    comparison: string;
    comparisonSubtitle: string;
    howTeachersUse: string;
  };
  /**
   * The zero-signup path, above the fold.
   *
   * This page lost a blind comparison against a printable-worksheet listicle purely
   * on friction: that page asks for nothing, and ours pitched a platform. The product
   * already HAS a no-account path — `/education/classroom-game` opens a class-code
   * join (display name, no email) instead of dumping the teacher into consumer
   * multiplayer. The copy promises exactly that and nothing more: no account, no
   * email, a class code.
   */
  noAccount: {
    heading: string;
    body: string;
    cta: string;
    note: string;
  };
  /**
   * What a teacher can do with that guest board TODAY, before creating anything.
   *
   * Every activity is tied to something in the code: quick play (guest auto-join),
   * the six-character room code (utils/utils.ts), the create-room language picker
   * (CreateRoomModal LANGUAGES) with a per-language dictionary, the host's mode
   * selector (components/GameModeSelector.tsx — classic, word-hunt, wheel-rush,
   * blast) and the daily board. No printables, and nothing that needs an account.
   *
   * Deliberately NOT shaped like esl-word-games' `workflow`, which is a timed 0:00
   * walkthrough of the signed-in teacher flow. Same reader, different question, so
   * the two pages stay distinguishable — see `__tests__/variantDifferentiation.test.ts`.
   */
  lessonPlan: {
    heading: string;
    intro: string;
    activities: Array<{ title: string; body: string }>;
  };
};

export const EDUCATION_LOCALES = ['en', 'he', 'es', 'sv', 'ja', 'ru'] as const;
export type EducationLocale = (typeof EDUCATION_LOCALES)[number];

const CONTENT: Record<EducationLocale, LocaleContent> = {
  en: {
    metaTitle: 'Vocabulary Games Online Free for Classrooms | LexiClash',
    metaDescription:
      'Vocabulary games online free for students. Run a live multiplayer round on your own word lists, or a 1v1 duel. Six languages, any browser, students never create an account.',
    ogTitle: 'Vocabulary Games Online Free',
    ogDescription:
      'Vocabulary games online free for students, built for classrooms. Live multiplayer on your word lists, or a 1v1 duel. No student account.',
    twitterDescription:
      'Vocabulary games online free for students, built for classrooms. Live multiplayer, your word lists, six languages — no student account.',
    heroTag: `★ For Teachers ★ ${P.days} Days Free ★`,
    heroH1: {
      line1: 'Free',
      highlight: 'Vocabulary',
      line2: 'Games. Real Classrooms.',
      line3: 'No student sign-up.',
    },
    heroSubtitle:
      'The classroom vocabulary game teachers actually use. Live multiplayer, your word lists, six languages — students join with a code, no sign-up.',
    ctaSubLabel: `${P.days} days free with a card, then ${P.price}/mo · No student sign-up`,
    duelCta: { label: '⚔ Run a 1v1 Duel', note: 'Pair students head-to-head' },
    related: {
      label: 'Related education resources',
      esl: '→ ESL Word Games',
      teachers: '→ Games for Teachers',
      hub: '→ Education Hub',
    },
    whyTitle: 'Why teachers pick LexiClash',
    whyPoints: [
      'No student sign-up. Students join with a 6-character code, no email needed.',
      'Word-formation, not flashcards. Beats Quizlet for spelling + recall.',
      'Six languages with full dictionaries. ESL, Hebrew immersion, Spanish bilingual — all native.',
      `Students always play free. Teachers: ${P.days} days free with a card, then ${P.price} a month. No ads in the classroom.`,
    ],
    depth: [
      {
        heading: 'How big the word list behind the games is',
        answer:
          `Every language has its own validation dictionary rather than one English list translated. English recognises over ${dictionaryFloor('en', 'en')} words, Spanish over ${dictionaryFloor('es', 'en')}, Swedish over ${dictionaryFloor('sv', 'en')}, Hebrew over ${dictionaryFloor('he', 'en')} and Russian over ${dictionaryFloor('ru', 'en')}. Japanese boards are hiragana, validated against over ${dictionaryFloor('ja', 'en')} hiragana words.`,
        points: [
          'The dictionaries are independent word sets per language, not one list translated, so a Hebrew round is judged against Hebrew and laid out right-to-left.',
          'Japanese boards are kana, so the kanji compound list seeds boards but never judges a submitted word.',
          "A teacher's own lesson list drives the practice modes directly, so a class drills this week's words without leaving the rest of the language behind.",
          'Six languages ship with their own dictionary: English, Hebrew, Swedish, Japanese, Spanish, and Russian.',
        ],
      },
      {
        heading: 'One word list, both halves of the lesson',
        answer:
          'One word list drives both halves of the lesson. The class plays a shared live board together, then each student drills the same words alone across seven practice modes. Three tiers — support, core, and challenge — decide which words each child sees in that solo practice.',
        points: [
          `Students always play free. The teacher side is ${P.days} days free with a card, then ${P.price} a month, with unlimited classes and the progress reports.`,
          `One live game seats up to ${P.students} students, so a whole class fits.`,
          'Live controls during a round: pause and resume, plus thirty seconds, skip a word, and end the round.',
          'After the round the results screen shows the words the class missed, and the shareable summary stays class-level.',
        ],
      },
    ],
    playFormats: {
      heading: 'One word list, {count} ways to play it',
      intro:
        'Upload a lesson list once and it drives every format the product has: {live} modes a whole class plays live together, and {practice} drills a student runs alone on the same words. Nothing is re-entered, and a word added on Monday appears in all of them.',
      liveLabel: '{live} live class modes',
      practiceLabel: '{practice} solo practice types',
    },
    faqTitle: 'Frequently Asked Questions',
    faqs: [
      {
        q: 'What are vocabulary games?',
        a: 'Vocabulary games are short games where students use new words instead of only reading them. In LexiClash the whole class joins a live game with a code, or pairs up for 1v1 duels, and you can load your own word list. Rounds take 3–5 minutes and students never need an account.',
      },
      {
        q: 'Do students need to sign up?',
        a: 'No. Students join with a 6-character code and play in any browser: no sign-up, no email. Only the teacher has an account.',
      },
      {
        q: 'Can we use our own word lists?',
        a: 'Yes. Upload a custom word list in your teacher dashboard, then launch whole-class or 1v1 games using your curriculum vocabulary.',
      },
      {
        q: 'How long are the games?',
        a: 'Games run 3–5 minutes, perfect for warmups, transitions, or activity breaks. Customizable difficulty and time limits.',
      },
      {
        q: 'What grade levels does it support?',
        a: 'Designed for grades 4–12, ESL programs, adult learners, and bilingual classrooms. Difficulty adjusts per game.',
      },
      {
        q: 'Do you sell student data?',
        a: 'No. We never sell student data or use it for ads. Our student data page at /education/student-data lists what we store and which services help run the app.',
      },
      {
        q: 'What about offline schools?',
        a: 'LexiClash is browser-based and runs on any internet connection. Works on school WiFi, tablets, Chromebooks, and desktops.',
      },
    ],
    features: [
      { icon: '⚡', text: 'No student sign-up — a 6-character code in any browser' },
      { icon: '🎯', text: 'Three game modes: Boggle grid, Word Hunt, Word Wheel' },
      { icon: '👥', text: 'Live multiplayer a whole class per session' },
      { icon: '📚', text: 'Upload your own curriculum word lists — any unit, any subject' },
      { icon: '🌍', text: 'Six languages: English, Hebrew (RTL), Spanish, Swedish, Japanese, Russian' },
      { icon: '📊', text: 'Teacher dashboard: per-student accuracy + missed-word patterns' },
      { icon: '💸', text: `Students always play free. Teachers: ${P.days} days free with a card, then ${P.price} a month` },
    ],
    compareRows: [
      ['Free plan for teachers', `${P.days} days free, then ${P.price}/mo`, 'Limited', '✓ basic', 'Limited'],
      ['Word-formation gameplay', '✓ Boggle/Wheel/Anagram', '✗ flashcards', '✗ templates', '✗ quizzes'],
      ['Live whole-class multiplayer', '✓', '✓ paid', '✗', '✓'],
      ['6 languages incl. RTL', '✓', '✗', '✗', '✗'],
      ['Custom word lists', '✓', '✓', '✓', '✓'],
      ['Class analytics dashboard', 'Teacher Pro', '✓ paid', 'Basic', '✓ paid'],
    ],
    useCases: [
      { tag: 'WARM-UP', title: '5-minute opener', desc: 'Spin a quick Word Wheel from yesterday\'s vocabulary list to wake the class up.' },
      { tag: 'REVIEW', title: 'End-of-unit recap', desc: 'Run a whole-class Boggle round on the unit\'s 30 target words; dashboard surfaces gaps.' },
      { tag: 'ESL', title: 'Target-language practice', desc: 'Play in students\' target language — supports EN, HE, ES, SV, JA dictionaries.' },
      { tag: 'SUB DAY', title: 'Substitute teacher activity', desc: 'Zero prep — sub picks a list, projects a code, students play. Done in 10 minutes.' },
    ],
    ctaHeading: 'Ten minutes left in class?',
    ctaSubtitle: 'Pick a list. Show the code. Play. Review the dashboard. That\'s the whole loop.',
    ctaPrimaryButtonLabel: '▶ Start Classroom Game',
    ctaSecondaryButtonLabel: 'See Education Hub',
    metadataLabels: {
      languages: `${P.languages} languages`,
      gradeLevel: 'K-12 + adult ESL',
      accounts: 'no student sign-up',
      duration: '5-min sessions',
    },
    sections: {
      whatYouGet: 'What you get.',
      comparison: 'LexiClash vs the usual suspects.',
      comparisonSubtitle: 'A teacher-honest comparison. We\'re not for everyone — just for teachers who want word games without a paywall.',
      howTeachersUse: 'How teachers use it.',
    },
    noAccount: {
      heading: 'Join a class game right now — no account',
      body:
        'The button opens the classroom game in this browser. Enter a class code and a display name to jump in. Nothing asks for an email or a password. Try it before you decide whether it belongs in a lesson.',
      cta: 'Play now — no sign-up',
      note: 'No email · No password · Runs on the school Wi-Fi',
    },
    lessonPlan: {
      heading: 'Run it in your next lesson',
      intro:
        'Five things the no-account board already does, today, before you create anything. Each one needs a browser and a screen. None of them needs a printer, a login, or an evening of setup.',
      activities: [
        {
          title: 'Board on the projector, class calls it out',
          body:
            'Open the no-account game, put the board on the big screen, and take words from the room while you tap them in. One device, no student logins, and the whole class is playing inside a minute. It fits the last five minutes of a period.',
        },
        {
          title: 'One code, every phone in the room',
          body:
            'Host a room from the same lobby and read the six-character code aloud. Students open the multiplayer page in any browser, type the code and a name, and they are in. Fifty players fit in one room, which is a full class with room to spare.',
        },
        {
          title: 'Run the round in the language you teach',
          body:
            'The create-room dialog sets the language for the round, and every language is judged against its own dictionary instead of a translated English list. A Spanish or Hebrew round scores real Spanish and Hebrew words, and the Hebrew board lays out right to left.',
        },
        {
          title: 'Switch to Word Hunt when you want one answer, not a race',
          body:
            'Before the round starts, the host screen swaps Classic for Word Hunt, Wheel Rush or Blast. Word Hunt points the whole class at a single target word instead of rewarding volume, which slows the room down and leaves you something to discuss afterwards.',
        },
        {
          title: 'The daily board as a bell-ringer',
          body:
            'The daily puzzle is the same board for everyone who plays it that day, so your class can compare answers with each other and with everyone else. No account, no setup, and it changes on its own every morning.',
        },
      ],
    },
  },

  he: {
    metaTitle: 'משחקי אוצר מילים חינמיים בכיתה — ריבוי משתתפים חי, 6 שפות | LexiClash',
    metaDescription:
      'משחקי אוצר מילים חינמיים לכיתה. ריבוי משתתפים חי בכיתה שלמה, דו־קרבות אוצר מילים 1v1, ורשימות מילים מהתוכנית. 6 שפות כולל עברית. כל דפדפן. למורים: 7 ימים חינם, ואז $9 לחודש.',
    ogTitle: 'משחקי אוצר מילים חינמיים לכיתה',
    ogDescription:
      'משחקי ריבוי משתתפים חיים למורים. אתגרים לכיתה שלמה, דו־קרבות 1v1, רשימות מילים משלכם, 6 שפות. חשבונות תלמידים תמיד חינמיים.',
    twitterDescription:
      'משחק אוצר המילים שמורים באמת משתמשים בו. ריבוי משתתפים חי, דו־קרבות, הרשימות שלכם, 6 שפות — חשבונות תלמידים חינמיים תמיד.',
    heroTag: `★ למורים ★ ${P.days} ימים חינם ★`,
    heroH1: {
      line1: 'חינם',
      highlight: 'אוצר מילים',
      line2: 'משחקים. כיתות אמיתיות.',
      line3: 'בלי הרשמה לתלמידים.',
    },
    heroSubtitle:
      `משחק אוצר המילים שמורים באמת משתמשים בו. משחק חי לכל הכיתה, הרשימות שלכם, ${P.languages} שפות — התלמידים נכנסים עם קוד, בלי הרשמה.`,
    ctaSubLabel: `${P.days} ימים חינם עם כרטיס, ואז ${P.price} לחודש · בלי הרשמה לתלמידים`,
    duelCta: { label: '⚔ הפעילו דו-קרב 1 על 1', note: 'שבצו תלמידים זה מול זה' },
    related: {
      label: 'משאבי הוראה נוספים',
      esl: '→ משחקי אנגלית ESL',
      teachers: '→ משחקים למורים',
      hub: '→ מרכז ההוראה',
    },
    whyTitle: 'למה מורים בוחרים ב־LexiClash',
    whyPoints: [
      'בלי הרשמה לתלמידים. נכנסים עם קוד בן 6 תווים, בלי מייל.',
      'משחקי בניית מילים, לא כרטיסיות. עדיף מ־Quizlet לאיות ולזיכרון.',
      `${P.languages} שפות עם מילונים מלאים. ESL, הטמעת עברית, ספרדית דו־לשונית — הכל בשפת אם.`,
      `תלמידים תמיד משחקים בחינם. מורים: ${P.days} ימים חינם עם כרטיס, ואז ${P.price} לחודש.`,
    ],
    depth: [
      {
        heading: 'כמה גדול מאגר המילים שמאחורי המשחקים',
        answer:
          `לכל שפה יש מילון אימות משלה, ולא רשימה אנגלית מתורגמת. אנגלית מזהה מעל ${dictionaryFloor('en', 'he')} מילים, ספרדית מעל ${dictionaryFloor('es', 'he')}, שוודית מעל ${dictionaryFloor('sv', 'he')}, עברית מעל ${dictionaryFloor('he', 'he')} ורוסית מעל ${dictionaryFloor('ru', 'he')}. לוחות יפניים הם הירגאנה, ונבדקים מול מעל ${dictionaryFloor('ja', 'he')} מילים בהירגאנה.`,
        points: [
          'המילונים הם אוספי מילים עצמאיים לכל שפה, ולא רשימה אחת מתורגמת — סיבוב בעברית נשפט מול עברית ומוצג מימין לשמאל.',
          'לוחות יפניים הם קאנה, ולכן רשימת צירופי הקאנג\'י משמשת לבניית הלוח בלבד ולעולם לא לשיפוט מילה שנשלחה.',
          'רשימת המילים של המורה מזינה ישירות את מצבי התרגול, כך שהכיתה מתרגלת בדיוק את מילות השבוע בלי לוותר על שאר השפה.',
          'שש שפות עם מילון משלהן: אנגלית, עברית, שוודית, יפנית, ספרדית ורוסית.',
        ],
      },
      {
        heading: 'רשימת מילים אחת, שני חלקי השיעור',
        answer:
          'רשימת מילים אחת מזינה את שני חלקי השיעור. הכיתה משחקת יחד על לוח חי משותף, ואז כל תלמיד מתרגל את אותן מילים לבד בשבעה מצבי תרגול. שלוש רמות — תמיכה, ליבה ואתגר — קובעות אילו מילים כל ילד רואה בתרגול העצמאי.',
        points: [
          `תלמידים תמיד משחקים בחינם. בצד של המורה: ${P.days} ימים חינם עם כרטיס, ואז ${P.price} לחודש, עם כיתות ללא הגבלה ודוחות התקדמות.`,
          `במשחק חי אחד יש מקום לעד ${P.students} תלמידים, כך שכיתה שלמה נכנסת.`,
          'שליטה חיה במהלך סיבוב: השהיה והמשך, תוספת שלושים שניות, דילוג על מילה וסיום הסיבוב.',
          'בתום הסיבוב מסך התוצאות מציג את המילים שהכיתה פספסה, והסיכום לשיתוף נשאר ברמת הכיתה.',
        ],
      },
    ],
    playFormats: {
      heading: 'רשימת מילים אחת, {count} דרכים לשחק בה',
      intro:
        'מעלים רשימת שיעור פעם אחת והיא מזינה כל פורמט במוצר: {live} מצבים שהכיתה כולה משחקת יחד בשידור חי, ו-{practice} תרגילים שתלמיד מריץ לבד על אותן מילים. שום דבר לא מוקלד מחדש, ומילה שנוספה ביום שני מופיעה בכולם.',
      liveLabel: '{live} מצבי כיתה חיים',
      practiceLabel: '{practice} סוגי תרגול עצמאי',
    },
    faqTitle: 'שאלות נפוצות',
    faqs: [
      {
        q: 'מהם משחקי אוצר מילים?',
        a: 'משחקי אוצר מילים הם משחקים קצרים שבהם התלמידים משתמשים במילים חדשות במקום רק לקרוא אותן. ב-LexiClash כל הכיתה מצטרפת למשחק חי עם קוד, או מתחלקת לדו-קרבות אחד על אחד, ואפשר לטעון רשימת מילים משלכם. סבב אורך 3–5 דקות ותלמידים לא צריכים חשבון.',
      },
      {
        q: 'האם תלמידים צריכים להירשם?',
        a: 'לא. התלמידים נכנסים עם קוד בן 6 תווים ומשחקים מכל דפדפן: בלי הרשמה ובלי מייל. רק למורה יש חשבון.',
      },
      {
        q: 'אפשר להשתמש ברשימות המילים שלנו?',
        a: 'כן. מעלים את רשימת המילים בלוח המורה, ואז מפעילים משחקי כיתה או דו־קרבות עם הקוד שלכם.',
      },
      {
        q: 'כמה זמן נמשכים משחקים?',
        a: '3–5 דקות. מושלם לחימום, מעברים בין שיעורים, או הפסקות קטנות. אפשר להתאים את הקושי והזמן.',
      },
      {
        q: 'איזה גילאים זה מתאים?',
        a: 'כיתות 4–12, תוכניות ESL, למידה למבוגרים, וכיתות דו־לשוניות. הקושי משתנה לפי משחק.',
      },
      {
        q: 'האם אתם מוכרים את הנתונים של התלמידים?',
        a: 'לא. אנחנו אף פעם לא מוכרים נתוני תלמידים ולא משתמשים בהם לפרסום. בעמוד ‎/education/student-data מפורט מה נשמר ואילו שירותים מפעילים את האפליקציה.',
      },
      {
        q: 'מה עם בתי ספר עם WiFi בעייתי?',
        a: 'LexiClash פועל בכל דפדפן ובכל חיבור אינטרנט. עובד על WiFi בית-ספרי, טאבלטים, Chromebooks וכל מכשיר.',
      },
    ],
    features: [
      { icon: '⚡', text: 'בלי הרשמה לתלמידים — קוד בן 6 תווים בכל דפדפן' },
      { icon: '🎯', text: '3 משחקים: Boggle, Word Hunt, Word Wheel' },
      { icon: '👥', text: 'ריבוי משתתפים חי — כל הכיתה במשחק אחד' },
      { icon: '📚', text: 'העלו את רשימות המילים שלכם — כל יחידה, כל מקצוע' },
      { icon: '🌍', text: `${P.languages} שפות: אנגלית, עברית (RTL), ספרדית, שוודית, יפנית, רוסית` },
      { icon: '📊', text: 'לוח מורה: דיוק לכל תלמיד + אנליטיקה של מילים קשות' },
      { icon: '💸', text: `תלמידים תמיד משחקים בחינם. מורים: ${P.days} ימים חינם עם כרטיס, ואז ${P.price} לחודש` },
    ],
    compareRows: [
      ['תוכנית חינמית למורים', `${P.days} ימים חינם, ואז ${P.price} לחודש`, 'מוגבל', '✓ בסיסי', 'מוגבל'],
      ['משחקי יצירת מילים', '✓ Boggle/Wheel/Anagram', '✗ כרטיסיות', '✗ תבניות', '✗ חידונים'],
      ['ריבוי משתתפים חי', '✓', '✓ בתשלום', '✗', '✓'],
      ['6 שפות + RTL', '✓', '✗', '✗', '✗'],
      ['רשימות מילים משלכם', '✓', '✓', '✓', '✓'],
      ['לוח אנליטיקה למורה', 'פרו למורים', '✓ בתשלום', 'בסיסי', '✓ בתשלום'],
    ],
    useCases: [
      { tag: 'חימום', title: 'פתיחה של 5 דקות', desc: 'Word Wheel מהיר מהרשימה של אתמול — מעיר את הכיתה.' },
      { tag: 'חזרה', title: 'סיכום בסוף היחידה', desc: 'סבב Boggle על 30 המילים; לוח המורה מציג אילו מילים צריך לחזור עליהן.' },
      { tag: 'ESL', title: 'תרגול בשפת היעד', desc: 'משחק בשפת הלימוד של התלמידים — EN, HE, ES, SV, JA.' },
      { tag: 'יום חלופי', title: 'פעילות ליום ללא מורה', desc: 'ללא הכנה — בחר רשימה, שתף קוד, תלמידים משחקים. 10 דקות וסיים.' },
    ],
    ctaHeading: 'נשארו 10 דקות בשיעור?',
    ctaSubtitle: 'בוחרים רשימה, מציגים קוד, משחקים, ומציצים בלוח המורה. זה כל הסיפור.',
    ctaPrimaryButtonLabel: '▶ התחילו משחק כיתה',
    ctaSecondaryButtonLabel: 'למרכז החינוך',
    metadataLabels: {
      languages: `${P.languages} שפות`,
      gradeLevel: 'כל הגילאים',
      accounts: 'בלי הרשמה לתלמידים',
      duration: 'סשנים של 5 דקות',
    },
    sections: {
      whatYouGet: 'מה מקבלים.',
      comparison: 'LexiClash לעומת האחרים.',
      comparisonSubtitle: 'השוואה כנה. לא בשביל כולם — בשביל מורים שרוצים משחקי מילים בלי תשלומים נסתרים.',
      howTeachersUse: 'איך מורים משתמשים בזה.',
    },
    noAccount: {
      heading: 'הצטרפו למשחק כיתה עכשיו — בלי חשבון',
      body:
        'הכפתור פותח את משחק הכיתה בדפדפן. מזינים קוד כיתה ושם תצוגה כדי להיכנס. אף אחד לא מבקש אימייל או סיסמה. נסו לפני שאתם מחליטים אם זה מתאים לשיעור.',
      cta: 'שחקו עכשיו — בלי הרשמה',
      note: 'בלי אימייל · בלי סיסמה · עובד על הרשת של בית הספר',
    },
    lessonPlan: {
      heading: 'להריץ את זה בשיעור הבא',
      intro:
        'חמישה דברים שהלוח ללא חשבון כבר עושה, היום, לפני שיוצרים משהו. לכל אחד צריך דפדפן ומסך. לאף אחד לא צריך מדפסת, התחברות או ערב שלם של הגדרות.',
      activities: [
        {
          title: 'הלוח על המקרן, הכיתה קוראת בקול',
          body:
            'פתחו את המשחק ללא חשבון, העלו את הלוח למסך הגדול, וקבלו מילים מהכיתה בזמן שאתם מקלידים. מכשיר אחד, בלי התחברות של תלמידים, וכל הכיתה משחקת תוך דקה. מתאים לחמש הדקות האחרונות של השיעור.',
        },
        {
          title: 'קוד אחד, כל הטלפונים בחדר',
          body:
            'פתחו חדר מאותו לובי והקריאו את הקוד בן שש התווים. התלמידים נכנסים לעמוד המשחק מכל דפדפן, מקלידים את הקוד ושם, וזהו. חמישים שחקנים נכנסים לחדר אחד — כיתה מלאה ועוד קצת.',
        },
        {
          title: 'להריץ את הסיבוב בשפה שאתם מלמדים',
          body:
            'חלון פתיחת החדר קובע את שפת הסיבוב, וכל שפה נשפטת מול מילון משלה ולא מול רשימה אנגלית מתורגמת. סיבוב בספרדית או בעברית מזכה על מילים אמיתיות בשפה, והלוח העברי נפרס מימין לשמאל.',
        },
        {
          title: 'לעבור ל-Word Hunt כשרוצים תשובה אחת, לא מרוץ',
          body:
            'לפני תחילת הסיבוב מסך המארח מאפשר להחליף את המצב הקלאסי ב-Word Hunt, ב-Wheel Rush או ב-Blast. ב-Word Hunt כל הכיתה מחפשת מילת מטרה אחת במקום לצבור כמות, מה שמאט את הקצב ומשאיר לכם על מה לדבר אחר כך.',
        },
        {
          title: 'הלוח היומי כפתיח שיעור',
          body:
            'החידה היומית היא אותו לוח לכל מי שמשחק באותו יום, כך שהכיתה יכולה להשוות תשובות בינה לבין עצמה ומול כל השאר. בלי חשבון, בלי הגדרות, והוא מתחלף מעצמו כל בוקר.',
        },
      ],
    },
  },

  es: {
    metaTitle: 'Juegos de vocabulario gratis para el aula — Multijugador en vivo, 6 idiomas | LexiClash',
    metaDescription:
      'Juegos de vocabulario gratis para la clase. Multijugador en vivo, duelos de vocabulario 1v1, tus listas de palabras. 6 idiomas incl. hebreo y ruso. Cualquier navegador. Docentes: 7 días gratis, después $9/mes.',
    ogTitle: 'Juegos de vocabulario gratis para el aula',
    ogDescription:
      'Juegos de vocabulario en vivo para maestros. Desafíos para toda la clase, duelos 1v1, tus listas, 6 idiomas. Cuentas de estudiantes gratis para empezar.',
    twitterDescription:
      'El juego de vocabulario que los maestros usan. Multijugador en vivo, duelos, tus listas, 6 idiomas — cuentas de estudiantes gratis para empezar.',
    heroTag: `★ Para Maestros ★ ${P.days} Días Gratis ★`,
    heroH1: {
      line1: 'Juegos de',
      highlight: 'vocabulario',
      line2: 'en vivo, con toda la clase.',
      line3: 'Sin registro de estudiantes.',
    },
    heroSubtitle:
      `El juego de vocabulario que los maestros usan. Multijugador en vivo, tus listas, ${P.languages} idiomas — el alumnado entra con un código, sin registro.`,
    ctaSubLabel: `${P.days} días gratis con tarjeta, después ${P.price}/mes · Sin registro de estudiantes`,
    duelCta: { label: '⚔ Iniciar un duelo 1 vs 1', note: 'Enfrenta a los estudiantes de a dos' },
    related: {
      label: 'Recursos educativos relacionados',
      esl: '→ Juegos de palabras ESL',
      teachers: '→ Juegos para profesores',
      hub: '→ Centro educativo',
    },
    whyTitle: 'Por qué los maestros eligen LexiClash',
    whyPoints: [
      'Sin registro de estudiantes. Entran con un código de 6 caracteres, sin correo.',
      'Formar palabras, no tarjetas. Mejor que Quizlet para ortografía y memoria.',
      `${P.languages} idiomas con diccionarios completos. ESL, inmersión hebraica, bilingüe español — todo nativo.`,
      `El alumnado siempre juega gratis. Docentes: ${P.days} días gratis con tarjeta y después ${P.price} al mes.`,
    ],
    depth: [
      {
        heading: 'Qué tamaño tiene el diccionario detrás de los juegos',
        answer:
          `Cada idioma tiene su propio diccionario de validación, no una lista inglesa traducida. El inglés reconoce más de ${dictionaryFloor('en', 'es')} palabras, el español más de ${dictionaryFloor('es', 'es')}, el sueco más de ${dictionaryFloor('sv', 'es')}, el hebreo más de ${dictionaryFloor('he', 'es')} y el ruso más de ${dictionaryFloor('ru', 'es')}. El japonés valida más de ${dictionaryFloor('ja', 'es')} palabras en hiragana.`,
        points: [
          'Los diccionarios son conjuntos de palabras independientes por idioma, así que una ronda en hebreo se juzga contra el hebreo y se muestra de derecha a izquierda.',
          'Los tableros japoneses son kana, así que la lista de compuestos kanji genera tableros pero nunca juzga una palabra enviada.',
          'La lista de la docente alimenta directamente los modos de práctica, así que la clase practica justo las palabras de esta semana sin perder el resto del idioma.',
          'Seis idiomas con diccionario propio: inglés, hebreo, sueco, japonés, español y ruso.',
        ],
      },
      {
        heading: 'Una lista de palabras, las dos mitades de la clase',
        answer:
          'Una sola lista alimenta las dos mitades de la clase. El grupo juega junto en un tablero en vivo y después cada estudiante practica esas mismas palabras a solas en siete modos. Tres niveles — apoyo, base y desafío — deciden qué palabras ve cada niño en esa práctica individual.',
        points: [
          `El alumnado siempre juega gratis. Para el docente: ${P.days} días gratis con tarjeta y después ${P.price} al mes, con clases ilimitadas y los informes de progreso.`,
          `En una partida en vivo caben hasta ${P.students} estudiantes, así que entra una clase entera.`,
          'Controles en vivo durante la ronda: pausar y reanudar, treinta segundos más, saltar una palabra y terminar la ronda.',
          'Al terminar, la pantalla de resultados muestra las palabras que la clase falló, y el resumen para compartir se queda a nivel de clase.',
        ],
      },
    ],
    playFormats: {
      heading: 'Una lista de palabras, {count} formas de jugarla',
      intro:
        'Sube una lista de clase una vez y alimenta todos los formatos del producto: {live} modos que la clase entera juega en vivo y {practice} ejercicios que cada estudiante hace a solas con esas mismas palabras. Nada se vuelve a escribir, y una palabra añadida el lunes aparece en todos.',
      liveLabel: '{live} modos de clase en vivo',
      practiceLabel: '{practice} tipos de práctica individual',
    },
    faqTitle: 'Preguntas Frecuentes',
    faqs: [
      {
        q: '¿Qué son los juegos de vocabulario?',
        a: 'Los juegos de vocabulario son partidas cortas en las que los estudiantes usan palabras nuevas en lugar de solo leerlas. En LexiClash toda la clase entra a una partida en vivo con un código, o se juntan en duelos 1v1, y puedes cargar tu propia lista de palabras. Cada ronda dura 3–5 minutos y los estudiantes no necesitan cuenta.',
      },
      {
        q: '¿Necesitan registrarse los estudiantes?',
        a: 'No. Entran con un código de 6 caracteres y juegan en cualquier navegador: sin registro ni correo. Solo el docente tiene cuenta.',
      },
      {
        q: '¿Usamos nuestras propias listas de palabras?',
        a: 'Sí. Sube la lista en tu panel de maestro y lanza juegos con tu vocabulario. Todo en el mismo lugar.',
      },
      {
        q: '¿Cuánto duran?',
        a: '3–5 minutos. Perfectos para calentamientos, transiciones, descansos. La dificultad y el tiempo se ajustan.',
      },
      {
        q: '¿Qué grados soporta?',
        a: 'Desde 4to grado hasta 12vo, ESL, adultos, bilingües. La dificultad se ajusta por juego.',
      },
      {
        q: '¿Venden datos de estudiantes?',
        a: 'No. Nunca vendemos datos de alumnos ni los usamos para publicidad. La página /education/student-data (en inglés) detalla qué guardamos y qué servicios usamos.',
      },
      {
        q: '¿Si el WiFi es lento?',
        a: 'LexiClash funciona en cualquier navegador y cualquier conexión. Carga en WiFi lento y funciona en todos los dispositivos.',
      },
    ],
    features: [
      { icon: '⚡', text: 'Sin registro de estudiantes — un código de 6 caracteres en cualquier navegador' },
      { icon: '🎯', text: '3 juegos: Boggle, Word Hunt, Word Wheel' },
      { icon: '👥', text: 'Multijugador en vivo — toda la clase por sesión' },
      { icon: '📚', text: 'Carga tus listas — cualquier unidad, cualquier materia' },
      { icon: '🌍', text: `${P.languages} idiomas: inglés, hebreo (RTL), español, sueco, japonés, ruso` },
      { icon: '📊', text: 'Panel de maestro: precisión por alumno + palabras difíciles' },
      { icon: '💸', text: `El alumnado siempre juega gratis. Docentes: ${P.days} días gratis con tarjeta y después ${P.price} al mes` },
    ],
    compareRows: [
      ['Plan gratuito para docentes', `${P.days} días gratis, después ${P.price}/mes`, 'Limitado', '✓ básico', 'Limitado'],
      ['Juegos de palabras', '✓ Boggle/Wheel/Anagrama', '✗ tarjetas', '✗ plantillas', '✗ cuestionarios'],
      ['Multijugador', '✓', '✓ pago', '✗', '✓'],
      ['6 idiomas + RTL', '✓', '✗', '✗', '✗'],
      ['Tus listas', '✓', '✓', '✓', '✓'],
      ['Panel analítico', 'Teacher Pro', '✓ pago', 'Básico', '✓ pago'],
    ],
    useCases: [
      { tag: 'CALENTAMIENTO', title: 'Apertura de 5 minutos', desc: 'Word Wheel rápida de la lista de ayer — despierta la clase.' },
      { tag: 'REPASO', title: 'Fin de unidad', desc: 'Boggle con las 30 palabras de la unidad; el panel muestra qué falta.' },
      { tag: 'ESL', title: 'Práctica en idioma objetivo', desc: 'Elige el idioma de tus estudiantes — EN, HE, ES, SV, JA.' },
      { tag: 'DÍA DE SUSTITUTO', title: 'Actividad fácil', desc: 'Sin preparación — elige una lista, proyecta código, estudiantes juegan. 10 minutos.' },
    ],
    ctaHeading: '¿Diez minutos al final de la clase?',
    ctaSubtitle: 'Elige una lista. Muestra el código. Juega. Revisa el panel. Ese es todo el ciclo.',
    ctaPrimaryButtonLabel: '▶ Iniciar juego de clase',
    ctaSecondaryButtonLabel: 'Ver Hub educativo',
    metadataLabels: {
      languages: `${P.languages} idiomas`,
      gradeLevel: 'Grados 4-12 + ESL adultos',
      accounts: 'sin registro de estudiantes',
      duration: 'sesiones de 5 minutos',
    },
    sections: {
      whatYouGet: 'Lo que obtienes.',
      comparison: 'LexiClash vs. los demás.',
      comparisonSubtitle: 'Honesto. No para todos — solo para maestros que quieren juegos sin paywall.',
      howTeachersUse: 'Cómo se usa.',
    },
    noAccount: {
      heading: 'Entra a un juego de clase ahora — sin cuenta',
      body:
        'El botón abre el juego de clase en este navegador. Escribe un código de clase y un nombre para entrar. Nadie te pide correo ni contraseña. Pruébalo antes de decidir si encaja en una clase.',
      cta: 'Jugar ahora — sin registro',
      note: 'Sin correo · Sin contraseña · Funciona en el wifi del colegio',
    },
    lessonPlan: {
      heading: 'Úsalo en tu próxima clase',
      intro:
        'Cinco cosas que el tablero sin cuenta ya hace, hoy, antes de crear nada. Cada una necesita un navegador y una pantalla. Ninguna necesita impresora, inicio de sesión ni una tarde de configuración.',
      activities: [
        {
          title: 'El tablero en el proyector y la clase en voz alta',
          body:
            'Abre el juego sin cuenta, pon el tablero en la pantalla grande y recoge palabras del aula mientras tú las escribes. Un solo dispositivo, sin inicios de sesión de estudiantes, y toda la clase juega en menos de un minuto. Cabe en los últimos cinco minutos.',
        },
        {
          title: 'Un código, todos los móviles del aula',
          body:
            'Crea una sala desde el mismo vestíbulo y lee en voz alta el código de seis caracteres. Los estudiantes abren la página multijugador en cualquier navegador, escriben el código y un nombre, y ya están dentro. Caben cincuenta jugadores en una sala.',
        },
        {
          title: 'Juega la ronda en el idioma que enseñas',
          body:
            'La ventana de crear sala fija el idioma de la ronda, y cada idioma se valida con su propio diccionario en lugar de una lista inglesa traducida. Una ronda en español o hebreo puntúa palabras reales, y el tablero hebreo se dispone de derecha a izquierda.',
        },
        {
          title: 'Cambia a Word Hunt cuando quieras una respuesta, no una carrera',
          body:
            'Antes de empezar la ronda, la pantalla del anfitrión cambia el modo clásico por Word Hunt, Wheel Rush o Blast. Word Hunt apunta a toda la clase hacia una única palabra objetivo en vez de premiar el volumen, lo que baja el ritmo y deja algo que comentar después.',
        },
        {
          title: 'El tablero diario como actividad de entrada',
          body:
            'El reto diario es el mismo tablero para todos los que juegan ese día, así que tu clase puede comparar respuestas entre sí y con el resto del mundo. Sin cuenta, sin preparación, y cambia solo cada mañana.',
        },
      ],
    },
  },

  sv: {
    metaTitle: 'Gratis ordförråd spel för klassrummet — Live multiplayer, 6 språk | LexiClash',
    metaDescription:
      'Gratis ordförråd spel för klassrummet. Live multiplayer, 1v1 ordförrådsdueller, dina ordlistor. 6 språk inkl. hebreiska och ryska. Vilken webbläsare som helst. Lärare: 7 dagar gratis, sedan $9/mån.',
    ogTitle: 'Gratis ordförråd spel för klassrummet',
    ogDescription:
      'Live multiplayer ordförråd spel för lärare. Helklassutmaningar, 1v1 dueller, dina ordlistor, 6 språk. Studentkonton alltid gratis.',
    twitterDescription:
      'Ordförråds spelet som lärare faktiskt använder. Live multiplayer, dueller, dina ordlistor, 6 språk — studentkonton alltid gratis.',
    heroTag: `★ För Lärare ★ ${P.days} Dagar Gratis ★`,
    heroH1: {
      line1: 'Ordspel och',
      highlight: 'glosträning',
      line2: 'för hela klassen.',
      line3: 'Ingen elevregistrering.',
    },
    heroSubtitle:
      `Ordförrådsspelet som lärare använder. Live multiplayer, dina ordlistor, ${P.languages} språk — eleverna ansluter med en kod, utan registrering.`,
    ctaSubLabel: `${P.days} dagar gratis med kort, sedan ${P.price}/mån · Ingen elevregistrering`,
    duelCta: { label: '⚔ Kör en 1-mot-1-duell', note: 'Ställ elever mot varandra' },
    related: {
      label: 'Relaterade lärarresurser',
      esl: '→ ESL-ordspel',
      teachers: '→ Spel för lärare',
      hub: '→ Utbildningshubben',
    },
    whyTitle: 'Varför lärare väljer LexiClash',
    whyPoints: [
      'Ingen elevregistrering. Eleverna ansluter med en kod på 6 tecken, utan mejl.',
      'Ordbildning, inte flashkort. Bättre än Quizlet för stavning och minne.',
      `${P.languages} språk med kompletta ordböcker. ESL, hebreisk nedsänkning, spansk tvåspråkig — allt modersmål.`,
      `Eleverna spelar alltid gratis. Lärare: ${P.days} dagar gratis med kort, sedan ${P.price} i månaden.`,
    ],
    depth: [
      {
        heading: 'Hur stor ordlistan bakom spelen är',
        answer:
          `Varje språk har sin egen valideringsordlista i stället för en översatt engelsk lista. Engelska känner igen över ${dictionaryFloor('en', 'sv')} ord, spanska över ${dictionaryFloor('es', 'sv')}, svenska över ${dictionaryFloor('sv', 'sv')}, hebreiska över ${dictionaryFloor('he', 'sv')} och ryska över ${dictionaryFloor('ru', 'sv')}. Japanska bräden valideras mot över ${dictionaryFloor('ja', 'sv')} hiraganaord.`,
        points: [
          'Ordlistorna är fristående ordmängder per språk, inte en översatt lista, så en hebreisk runda bedöms mot hebreiska och visas från höger till vänster.',
          'Japanska bräden är kana, så listan med kanjisammansättningar bygger bräden men bedömer aldrig ett inskickat ord.',
          'Lärarens egen ordlista driver övningslägena direkt, så klassen övar precis veckans ord utan att lämna resten av språket.',
          'Sex språk med egen ordlista: engelska, hebreiska, svenska, japanska, spanska och ryska.',
        ],
      },
      {
        heading: 'En ordlista, lektionens båda halvor',
        answer:
          'En enda ordlista driver lektionens båda halvor. Klassen spelar tillsammans på ett delat direktbräde, och sedan övar varje elev samma ord på egen hand i sju övningslägen. Tre nivåer — stöd, bas och utmaning — avgör vilka ord varje barn möter i den egna övningen.',
        points: [
          `Eleverna spelar alltid gratis. För läraren: ${P.days} dagar gratis med kort, sedan ${P.price} i månaden, med obegränsat antal klasser och framstegsrapporter.`,
          `Ett livespel rymmer upp till ${P.students} elever, så hela klassen får plats.`,
          'Direktkontroller under rundan: pausa och återuppta, trettio sekunder till, hoppa över ett ord och avsluta rundan.',
          'Efter rundan visar resultatskärmen orden klassen missade, och sammanfattningen som delas stannar på klassnivå.',
        ],
      },
    ],
    playFormats: {
      heading: 'En ordlista, {count} sätt att spela den',
      intro:
        'Ladda upp en lektionslista en gång så driver den alla format produkten har: {live} lägen som hela klassen spelar live tillsammans och {practice} övningar som en elev kör på egen hand med samma ord. Inget skrivs in igen, och ett ord som lagts till på måndagen dyker upp i alla.',
      liveLabel: '{live} direktlägen för klassen',
      practiceLabel: '{practice} egna övningstyper',
    },
    faqTitle: 'Vanliga Frågor',
    faqs: [
      {
        q: 'Vad är ordförrådsspel?',
        a: 'Ordförrådsspel är korta spel där eleverna använder nya ord i stället för att bara läsa dem. I LexiClash går hela klassen med i ett livespel med en kod, eller möts i 1v1-dueller, och du kan ladda in din egen ordlista. En runda tar 3–5 minuter och eleverna behöver inget konto.',
      },
      {
        q: 'Måste studenter registrera sig?',
        a: 'Nej. Eleverna ansluter med en kod på 6 tecken och spelar i valfri webbläsare: ingen registrering, ingen mejl. Bara läraren har ett konto.',
      },
      {
        q: 'Kan vi använda våra egna ordlistor?',
        a: 'Ja. Ladda upp i ditt panel och starta spel med ditt ordförråd.',
      },
      {
        q: 'Hur lång tid tar ett spel?',
        a: '3–5 minuter. Perfekt för uppvärmning, övergångar, pauser. Svårighetsgrad och tid går att ändra.',
      },
      {
        q: 'Vilka åldrar passar det?',
        a: 'Från årskurs 4 upp till vuxna, ESL-program, tvåspråkiga klassrum. Svårigheten justeras per spel.',
      },
      {
        q: 'Säljer ni elevdata?',
        a: 'Nej. Vi säljer aldrig elevdata och använder den inte för reklam. Sidan /education/student-data (på engelska) visar vad vi sparar och vilka tjänster vi använder.',
      },
      {
        q: 'Fungerar det med dåligt WiFi?',
        a: 'LexiClash fungerar i vilken webbläsare som helst och vilken anslutning som helst. Jobbar bra på skolans WiFi, tablets, Chromebooks, datorer.',
      },
    ],
    features: [
      { icon: '⚡', text: 'Ingen elevregistrering — en kod på 6 tecken i valfri webbläsare' },
      { icon: '🎯', text: '3 spel: Boggle, Word Hunt, Word Wheel' },
      { icon: '👥', text: 'Live multiplayer — hela klassen per spel' },
      { icon: '📚', text: 'Dina ordlistor — vilken enhet, vilket ämne som helst' },
      { icon: '🌍', text: `${P.languages} språk: engelska, hebreiska (RTL), spanska, svenska, japanska, ryska` },
      { icon: '📊', text: 'Lärarpanel: precision per elev + vilka ord som är svåra' },
      { icon: '💸', text: `Eleverna spelar alltid gratis. Lärare: ${P.days} dagar gratis med kort, sedan ${P.price} i månaden` },
    ],
    compareRows: [
      ['Gratisplan för lärare', `${P.days} dagar gratis, sedan ${P.price}/mån`, 'Begränsad', '✓ grund', 'Begränsad'],
      ['Ordbildningsspel', '✓ Boggle/Wheel/Anagram', '✗ kort', '✗ mallar', '✗ quiz'],
      ['Live multiplayer', '✓', '✓ betald', '✗', '✓'],
      ['6 språk + RTL', '✓', '✗', '✗', '✗'],
      ['Dina ordlistor', '✓', '✓', '✓', '✓'],
      ['Analyspanel', 'Teacher Pro', '✓ betald', 'Grund', '✓ betald'],
    ],
    useCases: [
      { tag: 'UPPVÄRMNING', title: '5-minutersöppnare', desc: 'Snabbt Word Wheel från gårdagens lista — väcker klassen.' },
      { tag: 'REPETITION', title: 'Slut på enhet', desc: 'Boggle på enhetens 30 ord; panelen visar vad som saknas.' },
      { tag: 'ESL', title: 'Målspråkspraktik', desc: 'Deras målspråk — EN, HE, ES, SV, JA.' },
      { tag: 'VIKARD', title: 'Vikaraktivitet', desc: 'Noll förberedelse — välj lista, dela kod, eleverna spelar. 10 minuter.' },
    ],
    ctaHeading: 'Tio minuter kvar i lektionen?',
    ctaSubtitle: 'Välj en lista. Visa koden. Spela. Granska panelen. Det är hela loopen.',
    ctaPrimaryButtonLabel: '▶ Starta klassrumsspel',
    ctaSecondaryButtonLabel: 'Se utbildningshub',
    metadataLabels: {
      languages: `${P.languages} språk`,
      gradeLevel: 'Årskurs 4-12 + vuxen ESL',
      accounts: 'ingen elevregistrering',
      duration: '5-minuterssessioner',
    },
    sections: {
      whatYouGet: 'Det du får.',
      comparison: 'LexiClash vs. de andra.',
      comparisonSubtitle: 'Ärlig jämförelse. Inte för alla — bara för lärare som vill ha ordspel utan paywall.',
      howTeachersUse: 'Hur det fungerar.',
    },
    noAccount: {
      heading: 'Gå med i ett klasspel nu — utan konto',
      body:
        'Knappen öppnar klasspelet i webbläsaren. Ange en klasskod och ett visningsnamn för att hoppa in. Ingen frågar efter e-post eller lösenord. Testa innan du avgör om det hör hemma på en lektion.',
      cta: 'Spela nu — ingen registrering',
      note: 'Ingen e-post · Inget lösenord · Fungerar på skolans wifi',
    },
    lessonPlan: {
      heading: 'Kör det på nästa lektion',
      intro:
        'Fem saker som spelplanen utan konto redan klarar, i dag, innan du skapar något. Var och en kräver en webbläsare och en skärm. Ingen kräver skrivare, inloggning eller en kväll av inställningar.',
      activities: [
        {
          title: 'Spelplanen på projektorn, klassen ropar ut orden',
          body:
            'Öppna spelet utan konto, lägg upp spelplanen på storbildsskärmen och ta emot ord från klassen medan du skriver in dem. En enhet, inga elevinloggningar, och hela klassen spelar inom en minut. Det ryms på lektionens sista fem minuter.',
        },
        {
          title: 'En kod, varje mobil i rummet',
          body:
            'Skapa ett rum från samma lobby och läs upp koden på sex tecken. Eleverna öppnar multiplayer-sidan i vilken webbläsare som helst, skriver koden och ett namn, och är inne. Femtio spelare får plats i ett rum — en hel klass med marginal.',
        },
        {
          title: 'Kör rundan på språket du undervisar i',
          body:
            'Dialogrutan för att skapa rum bestämmer rundans språk, och varje språk bedöms mot sin egen ordbok i stället för en översatt engelsk lista. En runda på spanska eller hebreiska ger poäng för riktiga ord, och den hebreiska spelplanen läggs ut från höger till vänster.',
        },
        {
          title: 'Byt till Word Hunt när du vill ha ett svar, inte en kapplöpning',
          body:
            'Innan rundan startar byter värdskärmen det klassiska läget mot Word Hunt, Wheel Rush eller Blast. Word Hunt riktar hela klassen mot ett enda målord i stället för att belöna mängd, vilket sänker tempot och ger något att prata om efteråt.',
        },
        {
          title: 'Dagens spelplan som lektionsstart',
          body:
            'Dagens pussel är samma spelplan för alla som spelar det den dagen, så klassen kan jämföra svar med varandra och med alla andra. Inget konto, ingen förberedelse, och det byts av sig självt varje morgon.',
        },
      ],
    },
  },

  ja: {
    metaTitle: '無料の教室向け語彙ゲーム — ライブマルチプレイヤー、6言語 | LexiClash',
    metaDescription:
      '無料で使える教室向けの語彙ゲーム。ライブマルチプレイヤー、1v1デュエル、自分の単語リスト。英語、スペイン語、ヘブライ語、スウェーデン語、日本語、ロシア語の6言語に対応。どのブラウザでも動作。先生は7日間無料、その後は月$9。',
    ogTitle: '無料の教室向け語彙ゲーム',
    ogDescription:
      '先生向けのライブ語彙ゲーム。クラス全体チャレンジ、1v1デュエル、自分の単語リスト、6言語。学生アカウントはいつも無料。',
    twitterDescription:
      '先生が実際に使う教室向け語彙ゲーム。ライブマルチプレイヤー、デュエル、あなたのリスト、6言語 — 学生アカウントはいつも無料。',
    heroTag: `★ 先生向け ★ ${P.days}日間無料 ★`,
    heroH1: {
      line1: '無料の',
      highlight: '語彙',
      line2: 'ゲーム。本物の教室。',
      line3: '生徒の登録は不要。',
    },
    heroSubtitle:
      `クラスルームでそのまま使える、先生のための語彙ゲームです。生徒はいつも無料。ライブマルチプレイヤーで自分の単語リストを使え、${P.languages}言語に対応。生徒はコードで参加でき、登録はいりません。参加リンクは Google Classroom にも貼れます。`,
    ctaSubLabel: `カード登録で${P.days}日間無料、その後は月${P.price} · 生徒の登録不要`,
    duelCta: { label: '⚔ 1対1のデュエルを開始', note: '生徒どうしを対戦させる' },
    related: {
      label: '関連する教育リソース',
      esl: '→ ESL 英単語ゲーム',
      teachers: '→ 先生向けゲーム',
      hub: '→ 教育ハブ',
    },
    whyTitle: 'クラスルームでLexiClashが選ばれる理由',
    whyPoints: [
      '生徒の登録は不要。6文字のコードで参加でき、メールもいりません。',
      '単語を作るゲーム。フラッシュカードじゃない。スペリングと記憶で Quizlet より優れている。',
      `${P.languages}言語、完全な辞書付き。ESL、ヘブライ語コース、スペイン語バイリンガル — すべてネイティブ。`,
      `生徒はいつでも無料。先生はカード登録で${P.days}日間無料、その後は月${P.price}。授業中に広告は出ません。`,
    ],
    depth: [
      {
        heading: 'ゲームを支える辞書の規模',
        answer:
          `各言語には英語を翻訳したものではなく、それぞれ独自の判定辞書があります。英語は${dictionaryFloor('en', 'ja')}語以上、スペイン語は${dictionaryFloor('es', 'ja')}語以上、スウェーデン語は${dictionaryFloor('sv', 'ja')}語以上、ヘブライ語は${dictionaryFloor('he', 'ja')}語以上、ロシア語は${dictionaryFloor('ru', 'ja')}語以上を認識します。日本語の盤はひらがなで、${dictionaryFloor('ja', 'ja')}語以上のひらがな語で判定されます。`,
        points: [
          '辞書は言語ごとに独立した語彙集合で、翻訳した一つのリストではありません。ヘブライ語のラウンドはヘブライ語で判定され、右から左に表示されます。',
          '日本語の盤はかなです。漢字熟語のリストは盤の生成にのみ使われ、提出された単語の判定には使われません。',
          '先生自身の単語リストが練習モードを直接動かすので、クラスはその週の単語をそのまま練習できます。',
          `${P.languages}言語がそれぞれの辞書を備えています：英語、ヘブライ語、スウェーデン語、日本語、スペイン語、ロシア語。`,
        ],
      },
      {
        heading: '単語リスト1つで、授業の両方の場面を',
        answer:
          '1つの単語リストが授業の両方の場面を動かします。クラスは共有のライブ盤で一緒に遊び、そのあと各生徒が同じ単語を7つの練習モードで一人で練習します。サポート・コア・チャレンジの3段階が、その生徒が個人練習で出会う単語を決めます。',
        points: [
          `生徒はいつでも無料です。先生はカード登録で${P.days}日間無料、その後は月${P.price}で、クラス数無制限と進捗レポートが使えます。`,
          `1つのライブゲームに最大${P.students}人が入れるので、クラス全員で遊べます。`,
          'ラウンド中の操作は4つ：一時停止と再開、30秒追加、単語をスキップ、ラウンド終了。',
          'ラウンド後、結果画面にクラスが取りこぼした単語が表示されます。共有用のまとめはクラス単位で、生徒名は含みません。',
        ],
      },
    ],
    playFormats: {
      heading: '単語リスト1つ、遊び方は{count}通り',
      intro:
        'レッスンのリストを一度アップロードすれば、製品のすべての形式がそれで動きます。クラス全体が一緒にライブで遊ぶ{live}つのモードと、生徒が同じ単語で一人で取り組む{practice}種類のドリルです。入力し直す必要はなく、月曜に追加した単語はそのすべてに現れます。',
      liveLabel: 'ライブのクラスモード{live}種類',
      practiceLabel: '個人練習{practice}種類',
    },
    faqTitle: 'よくある質問',
    faqs: [
      {
        q: '語彙ゲームとは何ですか？',
        a: '語彙ゲームは、新しい単語を読むだけでなく実際に使う短いゲームです。LexiClashでは、クラス全員がコードで参加するライブゲームや1対1の対戦ができ、自分の単語リストも読み込めます。1ラウンドは3〜5分で、生徒のアカウントは不要です。',
      },
      {
        q: '生徒は登録が必要ですか？',
        a: 'いいえ。生徒は6文字のコードで参加し、どのブラウザでも遊べます。登録もメールも不要です。アカウントが必要なのは先生だけです。',
      },
      {
        q: '自分の単語リストが使えますか？',
        a: 'はい。教師用ダッシュボードにアップロードして、そのリストでクラスゲームや 1v1 デュエルができます。',
      },
      {
        q: 'ゲームは何分ですか？',
        a: '3～5分。ウォームアップ、時間つなぎ、休憩に最適。難易度と時間は変更できます。',
      },
      {
        q: 'どの学年向け？',
        a: '4年生～12年生、ESL、大人の学習者、バイリンガルクラス向け。ゲームごとに難易度が変わります。',
      },
      {
        q: '学生のデータを売っていますか？',
        a: 'いいえ。生徒のデータを販売したり、広告に使ったりすることはありません。保存する内容と利用サービスは /education/student-data(英語)に記載しています。',
      },
      {
        q: 'WiFi が不安定な環境では？',
        a: 'LexiClash はブラウザで動きます。学校の WiFi でも、タブレット、Chromebook、パソコンでもサポートしています。',
      },
    ],
    features: [
      { icon: '⚡', text: '生徒の登録不要 — どのブラウザでも6文字のコードで参加' },
      { icon: '🎯', text: '3つのゲーム：Boggle、Word Hunt、Word Wheel' },
      { icon: '👥', text: 'ライブマルチプレイヤー — 1セッション最大30人' },
      { icon: '📚', text: 'あなたの単語リスト — どの単元、どの科目でも' },
      { icon: '🌍', text: `${P.languages}言語：英語、ヘブライ語（RTL）、スペイン語、スウェーデン語、日本語、ロシア語` },
      { icon: '📊', text: '先生用ダッシュボード：生徒ごとの成績 + 苦手な単語がわかる' },
      { icon: '💸', text: `生徒はいつでも無料。先生はカード登録で${P.days}日間無料、その後は月${P.price}` },
    ],
    compareRows: [
      ['先生向け無料プラン', `${P.days}日間無料、その後は月${P.price}`, '限定的', '✓ 基本', '限定的'],
      ['単語ゲーム', '✓ Boggle/Wheel/Anagram', '✗ カード', '✗ テンプレート', '✗ クイズ'],
      ['ライブマルチプレイヤー', '✓', '✓ 有料', '✗', '✓'],
      [`${P.languages}言語 + RTL`, '✓', '✗', '✗', '✗'],
      ['自分のリスト', '✓', '✓', '✓', '✓'],
      ['ダッシュボード', 'Teacher Pro', '✓ 有料', '基本', '✓ 有料'],
    ],
    useCases: [
      { tag: 'ウォームアップ', title: '5分のオープナー', desc: '昨日の単語リストから Word Wheel — クラスを起こします。' },
      { tag: 'レビュー', title: '単元の終わり', desc: '単元の30語でクラス Boggle。ダッシュボードで足りない部分がわかります。' },
      { tag: 'ESL', title: 'ターゲット言語', desc: '生徒の言語で — EN、HE、ES、SV、JA対応。' },
      { tag: '代講', title: '代講用', desc: '準備なし — リスト選んで、コード見せて、生徒がプレイ。10分で終了。' },
    ],
    ctaHeading: '授業の終わりに10分残った？',
    ctaSubtitle: 'リストを選択。コードを表示。プレイ。ダッシュボードを確認。それが全体のループです。',
    ctaPrimaryButtonLabel: '▶ クラスルームゲームを開始',
    ctaSecondaryButtonLabel: '教育ハブを見る',
    metadataLabels: {
      languages: `${P.languages}言語`,
      gradeLevel: '4-12年生 + 成人ESL',
      accounts: '生徒の登録不要',
      duration: '5分間のセッション',
    },
    sections: {
      whatYouGet: 'あなたが得るもの。',
      comparison: 'LexiClash vs. 他のアプリ。',
      comparisonSubtitle: '正直な比較。みんなに向いているわけじゃない — paywall なしの単語ゲームを求めてる先生だけ。',
      howTeachersUse: '先生はどう使うか。',
    },
    noAccount: {
      heading: 'クラスゲームに今すぐ参加 — アカウント不要',
      body:
        'ボタンを押すと、このブラウザでクラスゲームが開きます。クラスコードと表示名を入力して参加できます。メールもパスワードも聞かれません。授業に合うかどうかは、遊んでから決めてください。',
      cta: '今すぐプレイ — 登録なし',
      note: 'メール不要 · パスワード不要 · 学校のWi-Fiで動きます',
    },
    lessonPlan: {
      heading: '次の授業でそのまま使う',
      intro:
        'アカウントなしのボードが、今日すでにできること5つ。何かを作る前に試せます。必要なのはブラウザと画面だけで、印刷もログインも準備の夜も要りません。',
      activities: [
        {
          title: 'ボードをプロジェクターに、クラスは声で答える',
          body:
            'アカウントなしのゲームを開き、ボードを大画面に映して、教室から出た単語を先生が入力します。端末は1台、生徒のログインはゼロ、1分でクラス全体が参加できます。授業の最後の5分にちょうど収まります。',
        },
        {
          title: 'コード1つで、教室中のスマホが参加',
          body:
            `同じロビーからルームを作り、6文字のコードを読み上げます。生徒はどのブラウザからでもマルチプレイヤーのページを開き、コードと名前を入力すれば参加完了です。1つのルームに${P.students}人まで入るので、1クラスなら余裕があります。`,
        },
        {
          title: '教えている言語でラウンドを回す',
          body:
            'ルーム作成の画面でラウンドの言語を決めます。各言語は翻訳された英語リストではなく、その言語専用の辞書で判定されます。スペイン語やヘブライ語のラウンドは本物の単語で得点し、ヘブライ語のボードは右から左に並びます。',
        },
        {
          title: '競争ではなく1つの答えが欲しいときはWord Huntへ',
          body:
            'ラウンドを始める前に、ホスト画面でクラシックからWord Hunt、Wheel Rush、Blastに切り替えられます。Word Huntは量を稼ぐのではなく、クラス全員を1つの目標語に向けます。テンポが落ち着き、あとで話し合う材料が残ります。',
        },
        {
          title: 'デイリーのボードを授業の導入に',
          body:
            'デイリーパズルはその日に遊ぶ全員が同じボードなので、クラス内でも世界中とでも答えを比べられます。アカウントも準備も不要で、毎朝ひとりでに入れ替わります。',
        },
      ],
    },
  },

  ru: {
    metaTitle: 'Бесплатные словарные игры для класса — Живой мультиплеер, 6 языков | LexiClash',
    metaDescription:
      'Бесплатные словарные игры для класса. Живой мультиплеер, дуэли 1v1, ваши списки слов. Английский, испанский, иврит, шведский, японский, русский. Любой браузер. Учителю: 7 дней бесплатно, затем $9/мес.',
    ogTitle: 'Бесплатные словарные игры для класса',
    ogDescription:
      'Живые словарные игры для учителей. Конкурсы для целого класса, дуэли 1v1, ваши списки, 6 языков. Ученические аккаунты бесплатны.',
    twitterDescription:
      'Словарная игра, которую действительно используют учителя. Живой мультиплеер, дуэли, ваши списки, 6 языков — ученические аккаунты бесплатны.',
    heroTag: `★ Для учителей ★ ${P.days} дней бесплатно ★`,
    heroH1: {
      line1: 'Бесплатные',
      highlight: 'словарные',
      line2: 'игры. Реальные классы.',
      line3: 'Ученикам не нужна регистрация.',
    },
    heroSubtitle:
      `Словарная игра, которую действительно используют учителя. Живой мультиплеер, ваши списки, ${P.languages} языков — ученики входят по коду, без регистрации.`,
    ctaSubLabel: `${P.days} дней бесплатно с картой, затем ${P.price}/мес. · Без регистрации учеников`,
    duelCta: { label: '⚔ Запустить дуэль 1 на 1', note: 'Ставьте учеников друг против друга' },
    related: {
      label: 'Похожие материалы для учителей',
      esl: '→ Игры со словами ESL',
      teachers: '→ Игры для учителей',
      hub: '→ Образовательный центр',
    },
    whyTitle: 'Почему учителя выбирают LexiClash',
    whyPoints: [
      'Без регистрации учеников. Вход по коду из 6 символов, без почты.',
      'Словообразование, не карточки. Лучше Quizlet для орфографии и запоминания.',
      `${P.languages} языков со скомплектованными словарями. ESL, иврит погружение, испанский билингвизм — всё на родном языке.`,
      `Ученики всегда играют бесплатно. Учителю: ${P.days} дней бесплатно с картой, затем ${P.price} в месяц. Без рекламы на уроке.`,
    ],
    depth: [
      {
        heading: 'Насколько велик словарь за играми',
        answer:
          `У каждого языка свой словарь проверки, а не переведённый английский список. Английский распознаёт более ${dictionaryFloor('en', 'ru')} слов, испанский более ${dictionaryFloor('es', 'ru')}, шведский более ${dictionaryFloor('sv', 'ru')}, иврит более ${dictionaryFloor('he', 'ru')} и русский более ${dictionaryFloor('ru', 'ru')}. Японские доски — хирагана, и проверка идёт по более чем ${dictionaryFloor('ja', 'ru')} слов хираганой.`,
        points: [
          'Словари — независимые наборы слов для каждого языка, а не один переведённый список: раунд на иврите проверяется по ивриту и отображается справа налево.',
          'Японские доски — кана, поэтому список кандзи-сочетаний только генерирует доски и никогда не судит отправленное слово.',
          'Собственный список учителя напрямую питает режимы практики, поэтому класс отрабатывает именно слова этой недели.',
          'Шесть языков со своим словарём: английский, иврит, шведский, японский, испанский и русский.',
        ],
      },
      {
        heading: 'Один список слов на обе половины урока',
        answer:
          'Один список слов питает обе половины урока. Класс играет вместе на общей живой доске, а затем каждый ученик отрабатывает те же слова один в семи режимах практики. Три уровня — поддержка, база и вызов — решают, какие слова видит каждый ребёнок в этой практике.',
        points: [
          `Ученики всегда играют бесплатно. Для учителя: ${P.days} дней бесплатно с картой, затем ${P.price} в месяц, с неограниченным числом классов и отчётами о прогрессе.`,
          `В одной живой игре помещается до ${P.students} учеников, так что играет весь класс.`,
          'Управление во время раунда: пауза и продолжение, плюс тридцать секунд, пропуск слова и завершение раунда.',
          'После раунда экран результатов показывает слова, которые класс не нашёл, а сводка для обмена остаётся на уровне класса.',
        ],
      },
    ],
    playFormats: {
      heading: 'Один список слов, {count} способов играть',
      intro:
        'Загрузите список урока один раз — и он питает все форматы продукта: {live} режимов, в которые класс играет вживую вместе, и {practice} тренировок, которые ученик проходит один по тем же словам. Ничего не вводится заново, а слово, добавленное в понедельник, появляется во всех.',
      liveLabel: '{live} живых режимов для класса',
      practiceLabel: '{practice} видов самостоятельной практики',
    },
    faqTitle: 'Часто задаваемые вопросы',
    faqs: [
      {
        q: 'Что такое игры для изучения слов?',
        a: 'Игры для изучения слов — это короткие игры, в которых ученики используют новые слова, а не только читают их. В LexiClash весь класс заходит в живую игру по коду или играет дуэли 1 на 1, а список слов можно загрузить свой. Раунд длится 3–5 минут, аккаунт ученикам не нужен.',
      },
      {
        q: 'Нужна ли регистрация ученикам?',
        a: 'Нет. Ученики входят по коду из 6 символов и играют в любом браузере: без регистрации и почты. Аккаунт нужен только учителю.',
      },
      {
        q: 'Можем ли мы использовать собственные списки слов?',
        a: 'Да. Загрузите список в панель учителя и запустите игры в классе или дуэли 1v1 с вашей лексикой.',
      },
      {
        q: 'Как долго длятся игры?',
        a: '3–5 минут. Идеально для разминки, переходов или перерывов. Сложность и время настраиваются.',
      },
      {
        q: 'Какие классы поддерживаются?',
        a: 'Для классов 4–12, программ ESL, взрослых учащихся и двуязычных классов. Сложность адаптируется в каждой игре.',
      },
      {
        q: 'Вы продаёте данные учеников?',
        a: 'Нет, никогда. Мы соответствуем стандартам защиты данных учащихся. Полная приватность гарантирована.',
      },
      {
        q: 'Что если WiFi слабый?',
        a: 'LexiClash работает в любом браузере и при любом подключении. Работает на школьном WiFi, планшетах, Chromebook и компьютерах.',
      },
    ],
    features: [
      { icon: '⚡', text: 'Без регистрации учеников — код из 6 символов в любом браузере' },
      { icon: '🎯', text: '3 игры: Boggle, Word Hunt, Word Wheel' },
      { icon: '👥', text: 'Живой мультиплеер — весь класс за сеанс' },
      { icon: '📚', text: 'Загружайте свои списки — любая тема, любой предмет' },
      { icon: '🌍', text: `${P.languages} языков: английский, иврит (RTL), испанский, шведский, японский, русский` },
      { icon: '📊', text: 'Панель учителя: точность каждого ученика + анализ пропущенных слов' },
      { icon: '💸', text: `Ученики всегда играют бесплатно. Учителю: ${P.days} дней бесплатно с картой, затем ${P.price} в месяц` },
    ],
    compareRows: [
      ['Бесплатный план для учителя', `${P.days} дней бесплатно, затем ${P.price}/мес.`, 'Ограничено', '✓ базовое', 'Ограничено'],
      ['Словообразующие игры', '✓ Boggle/Wheel/Anagram', '✗ карточки', '✗ шаблоны', '✗ викторины'],
      ['Живой мультиплеер', '✓', '✓ платно', '✗', '✓'],
      ['6 языков + RTL', '✓', '✗', '✗', '✗'],
      ['Собственные списки', '✓', '✓', '✓', '✓'],
      ['Аналитическая панель', 'Teacher Pro', '✓ платно', 'Базовое', '✓ платно'],
    ],
    useCases: [
      { tag: 'РАЗМИНКА', title: '5-минутный старт', desc: 'Быстрый Word Wheel из вчерашнего списка — разбудит класс.' },
      { tag: 'ПОВТОРЕНИЕ', title: 'Конец модуля', desc: 'Boggle с 30 словами модуля; панель показывает, что нужно повторить.' },
      { tag: 'ESL', title: 'Практика на целевом языке', desc: 'Игра на языке учеников — EN, HE, ES, SV, JA, RU.' },
      { tag: 'ЗАМЕНА', title: 'Деятельность для замены', desc: 'Ноль подготовки — выбери список, покажи код, ученики играют. 10 минут.' },
    ],
    ctaHeading: 'Осталось 10 минут урока?',
    ctaSubtitle: 'Выбери список. Покажи код. Играйте. Посмотри панель. Это весь цикл.',
    ctaPrimaryButtonLabel: '▶ Начать классовую игру',
    ctaSecondaryButtonLabel: 'Образовательный центр',
    metadataLabels: {
      languages: `${P.languages} языков`,
      gradeLevel: '4–12 классы + взрослый ESL',
      accounts: 'без регистрации учеников',
      duration: '5-минутные сеансы',
    },
    sections: {
      whatYouGet: 'Что вы получите.',
      comparison: 'LexiClash против других.',
      comparisonSubtitle: 'Честное сравнение. Не для всех — только для учителей, которые хотят словесные игры без платёжных стен.',
      howTeachersUse: 'Как учителя его используют.',
    },
    noAccount: {
      heading: 'Присоединитесь к игре класса прямо сейчас — без аккаунта',
      body:
        'Кнопка открывает игру для класса в этом браузере. Введите код класса и имя, чтобы войти. Никто не просит почту или пароль. Попробуйте, прежде чем решать, место ли этому на уроке.',
      cta: 'Играть сейчас — без регистрации',
      note: 'Без почты · Без пароля · Работает на школьном Wi-Fi',
    },
    lessonPlan: {
      heading: 'Проведите это на следующем уроке',
      intro:
        'Пять вещей, которые поле без аккаунта умеет уже сегодня, до того как вы что-то создадите. Каждой нужен браузер и экран. Ни одной не нужен принтер, вход в систему или вечер настроек.',
      activities: [
        {
          title: 'Поле на проекторе, класс говорит вслух',
          body:
            'Откройте игру без аккаунта, выведите поле на большой экран и принимайте слова из класса, набирая их сами. Одно устройство, никаких входов для учеников, и через минуту играет весь класс. Помещается в последние пять минут урока.',
        },
        {
          title: 'Один код — каждый телефон в классе',
          body:
            'Создайте комнату из того же лобби и прочитайте вслух код из шести символов. Ученики открывают страницу многопользовательской игры в любом браузере, вводят код и имя — и они внутри. В одной комнате помещается пятьдесят игроков, то есть целый класс с запасом.',
        },
        {
          title: 'Проведите раунд на том языке, который преподаёте',
          body:
            'Окно создания комнаты задаёт язык раунда, и каждый язык проверяется по собственному словарю, а не по переведённому английскому списку. Раунд на испанском или иврите засчитывает настоящие слова, а поле на иврите разворачивается справа налево.',
        },
        {
          title: 'Переключитесь на Word Hunt, когда нужен один ответ, а не гонка',
          body:
            'Перед началом раунда экран ведущего меняет классический режим на Word Hunt, Wheel Rush или Blast. Word Hunt направляет весь класс к одному целевому слову вместо погони за количеством: темп падает, а после раунда остаётся что обсудить.',
        },
        {
          title: 'Ежедневное поле как разминка в начале урока',
          body:
            'Ежедневная головоломка — одно и то же поле для всех, кто играет в этот день, поэтому класс может сравнивать ответы между собой и со всем миром. Без аккаунта, без подготовки, и каждое утро оно меняется само.',
        },
      ],
    },
  },
};

export function getVocabClassroomContent(locale: string): LocaleContent {
  const normalizedLocale = locale.toLowerCase().split('-')[0];

  if (normalizedLocale === 'en' || !EDUCATION_LOCALES.includes(normalizedLocale as EducationLocale)) {
    return CONTENT.en;
  }

  return CONTENT[normalizedLocale as EducationLocale];
}
