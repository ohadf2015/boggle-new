/** What the page says. Every line describes the game as it is played: shared/v2/blast. */
export type Blast3dLang = 'en' | 'he';

interface Copy {
  title: string;
  description: string;
  keywords: string;
  h1: [string, string];
  lead: string;
  daily: string;
  friends: string;
  free: string;
  heroAlt: string;
  howTitle: string;
  steps: { title: string; body: string }[];
  dayTitle: string;
  day: string;
  bossAlt: string;
  blocksTitle: string;
  blocks: { title: string; body: string }[];
  partyTitle: string;
  party: string;
  partyAlt: string;
  faqTitle: string;
  faqs: { q: string; a: string }[];
  other: string;
}

export const COPY: Record<Blast3dLang, Copy> = {
  en: {
    title: 'Blast 3D: Free 3D Word Game with a Daily Climb | LexiClash',
    description:
      'Swipe words on a 3D tower of letter blocks and watch them burst. Six waves, two bosses and the same tower for everyone each day. Free in your browser, no download and no sign up.',
    keywords: '3d word game, 3d word puzzle, daily word game, word blast 3d, letter blocks game, multiplayer word game, word game with bosses',
    h1: ['Word blocks', 'that go boom'],
    lead: 'Swipe a word on a 3D board. The blocks burst, bombs take their neighbours along and new letters drop in.',
    daily: 'Play today’s climb',
    friends: 'Play with friends',
    free: 'Free, in your browser. No sign up.',
    heroAlt: 'A bomb going off in a tower of 3D letter blocks in Blast 3D',
    howTitle: 'Six steps, two bosses',
    steps: [
      { title: 'Swipe a word', body: 'Any direction, three letters or more. Longer words are worth much more.' },
      { title: 'Hit the goal', body: 'You get seven moves a wave, nine against a boss. Moves you save earn stars and points.' },
      { title: 'Pick a charm', body: 'One of three after every wave: double long words, make bombs, break stones and more.' },
      { title: 'Beat the boss', body: 'The first one throws stones on your tower. The second only feels words of four letters or more.' },
    ],
    dayTitle: 'Same tower for everyone',
    day: 'A new one every day, one try that counts, and a table to climb.',
    bossAlt: 'The boss of Blast 3D, a grumpy purple block, behind the letter tower',
    blocksTitle: 'Blocks worth hunting for',
    blocks: [
      { title: 'Bomb', body: 'Use it in a word and it clears the blocks around it.' },
      { title: 'Gem', body: 'Five extra points, or ten with the right charm.' },
      { title: 'Gift', body: 'Doubles your word or sweeps whole columns.' },
      { title: 'Stone', body: 'Blocks the way until you pop a word right next to it.' },
    ],
    partyTitle: 'Or race your friends',
    party: 'In Blast Arena everybody has a tower of their own for 100 seconds. Long words throw stones at whoever leads, and a hot bomb goes from hand to hand. Up to eight players, by link.',
    partyAlt: 'Four players side by side above the letter tower in Blast Arena',
    faqTitle: 'Good to know',
    faqs: [
      { q: 'Is Blast 3D free?', a: 'Yes. It opens in your browser on a phone or a computer, with nothing to download and no account needed.' },
      { q: 'What happens when I run out of moves?', a: 'You have two hearts. The first one buys you a new set of moves and your points stay. When both are gone the climb ends and your score counts.' },
      { q: 'Is the daily the same for everyone?', a: 'Everybody who plays in the same language starts the day with the same tower and the same letters. One try counts, and a new tower comes every day.' },
      { q: 'Can I play with friends?', a: 'Yes. Open a room, send the link and pick Blast Arena. Empty seats can be filled with bots.' },
      { q: 'Which languages does it have?', a: 'English and Hebrew.' },
      { q: 'How is it different from Word Blast?', a: 'Word Blast is our flat, fast game about keeping a combo alive. Blast 3D has no clock in the daily: you have a few moves, a goal and a boss, so one clever word beats three quick ones.' },
    ],
    other: 'Prefer combos against the clock? Try Word Blast',
  },
  he: {
    title: 'פיצוץ 3D: משחק מילים תלת ממדי יומי בחינם | LexiClash',
    description:
      'מחליקים מילים על מגדל קוביות תלת ממדי והן מתפוצצות. שישה גלים, שני בוסים ואותו מגדל לכולם בכל יום. חינם בדפדפן, בלי הורדה ובלי הרשמה.',
    keywords: 'משחק מילים תלת ממדי, משחק מילים יומי, משחק מילים בעברית, משחק קוביות אותיות, משחק מילים עם חברים, פיצוץ מילים',
    h1: ['קוביות מילים', 'שמתפוצצות'],
    lead: 'מחליקים מילה על לוח תלת ממדי. הקוביות מתפוצצות, פצצות לוקחות איתן את השכנות ואותיות חדשות נופלות.',
    daily: 'לטיפוס של היום',
    friends: 'לשחק עם חברים',
    free: 'חינם, בדפדפן. בלי הרשמה.',
    heroAlt: 'פצצה מתפוצצת בתוך מגדל קוביות אותיות תלת ממדי',
    howTitle: 'שישה שלבים, שני בוסים',
    steps: [
      { title: 'מחליקים מילה', body: 'לכל כיוון, משלוש אותיות ומעלה. מילים ארוכות שוות הרבה יותר.' },
      { title: 'מגיעים ליעד', body: 'שבעה מהלכים בכל גל, תשעה מול בוס. מהלכים שנשארו שווים כוכבים ונקודות.' },
      { title: 'בוחרים קמע', body: 'אחד מתוך שלושה אחרי כל גל: מכפיל מילים ארוכות, יוצר פצצות, מרוויח מאבנים ועוד.' },
      { title: 'מנצחים את הבוס', body: 'הראשון זורק אבנים על המגדל. על השני משפיעות רק מילים של ארבע אותיות ומעלה.' },
    ],
    dayTitle: 'אותו מגדל לכולם',
    day: 'מגדל חדש בכל יום, ניסיון אחד שנחשב וטבלה לטפס בה.',
    bossAlt: 'הבוס, קובייה סגולה וזועפת, מאחורי מגדל האותיות',
    blocksTitle: 'קוביות ששווה לחפש',
    blocks: [
      { title: 'פצצה', body: 'משתמשים בה במילה והיא מנקה את הקוביות שסביבה.' },
      { title: 'אבן חן', body: 'חמש נקודות נוספות, או עשר עם הקמע הנכון.' },
      { title: 'מתנה', body: 'מכפילה את המילה או מנקה עמודות שלמות.' },
      { title: 'אבן', body: 'חוסמת את הדרך עד שמפוצצים מילה ממש לידה.' },
    ],
    partyTitle: 'או תחרות מול חברים',
    party: 'בזירת הפיצוצים לכל אחד מגדל משלו ל־100 שניות. מילים ארוכות זורקות אבנים על מי שמוביל, ופצצה חמה עוברת מיד ליד. עד שמונה שחקנים, עם קישור.',
    partyAlt: 'ארבעה שחקנים זה לצד זה מעל מגדל האותיות',
    faqTitle: 'טוב לדעת',
    faqs: [
      { q: 'המשחק בחינם?', a: 'כן. הוא נפתח בדפדפן בטלפון או במחשב, בלי להוריד כלום ובלי לפתוח חשבון.' },
      { q: 'מה קורה כשנגמרים המהלכים?', a: 'יש שני לבבות. הראשון נותן סט מהלכים חדש והנקודות נשארות. כששניהם נגמרים הטיפוס מסתיים והניקוד נחשב.' },
      { q: 'המגדל היומי זהה לכולם?', a: 'כל מי שמשחק באותה שפה מתחיל את היום עם אותו מגדל ואותן אותיות. ניסיון אחד נחשב, ובכל יום מגיע מגדל חדש.' },
      { q: 'אפשר לשחק עם חברים?', a: 'כן. פותחים חדר, שולחים את הקישור ובוחרים בזירת הפיצוצים. אפשר למלא מקומות ריקים בבוטים.' },
      { q: 'באילו שפות אפשר לשחק?', a: 'בעברית ובאנגלית.' },
    ],
    other: '',
  },
};
