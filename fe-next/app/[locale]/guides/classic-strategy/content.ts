export type GuideContent = {
  title: string;
  heading?: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  quickTips: string[];
  scoringTable: { length: number; points: number }[];
  sections: Array<{ title?: string; content: string }>;
  faq: Array<{ question: string; answer: string }>;
  ctaText: string;
  ctaLink: string;
  backToGuides: string;
};

const scoringTable = [
  { length: 3, points: 10 },
  { length: 4, points: 20 },
  { length: 5, points: 50 },
  { length: 6, points: 100 },
  { length: 7, points: 200 },
  { length: 8, points: 500 },
];

export const contentByLocale: Record<string, GuideContent> = {
  en: {
    title: 'How I Went from 30 Points to 200+ in Classic Mode (And How You Can Too)',
    heading: 'Classic Mode Strategy: How to Find More Words',
    subtitle: 'How to scan the grid, when to take short words, and where the long ones tend to hide.',
    category: 'Strategy',
    readTime: '8 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'I build LexiClash and play its grid modes.',
    quickTips: [
      'Start from the corners. They have the fewest neighbours, so they are the easiest place to trace from.',
      'Train your eyes to spot UN-, RE-, PRE- and -ING, -TION, -ED. Word parts are easier to see than whole words.',
      'Take the short words first. It gets the score moving and teaches you where the letters are.',
      'Look at the board for a few seconds before touching anything, 15 if the round is long enough.',
      'Mixed groups of vowels and consonants hold most of the words. A lonely Q in a corner? Skip it.',
      'Check the diagonals. They are the easiest connections to forget.',
      'Last 30 seconds? Submit every 3-letter word your eyes land on.',
    ],
    scoringTable,
    sections: [
      {
        title: 'So You Want to Get Good at Classic',
        content: `Classic mode gives you a grid and a clock. You connect adjacent tiles to spell words: horizontal, vertical or diagonal. Each tile gets used once per word, minimum 3 letters. That is the whole rulebook.

Longer words are worth more, and the steps get steep. A 3-letter word is 10 points, 4 letters is 20, 5 is 50, 6 is 100, 7 is 200, and anything from 8 letters up is 500.

So the jump from 30 points to 200 is smaller than it sounds. Three little words are 30. Add two 5-letter words and five 4-letter ones and you are past 200. You don't need a bigger vocabulary for that as much as a steady way of reading the board. Staring and hoping works now and then. Scanning in a fixed order works more often, and that is what the rest of this guide is about.`,
      },
      {
        title: 'Start with the Corners',
        content: `If you change one thing about how you play, start with the corners.

A corner tile touches only 3 other tiles. A tile in the middle touches 8. Starting from a corner leaves far fewer paths to get confused by, so you can follow a word to its end without losing your place.

After the corners, go along the edges. Edge tiles connect to 5 neighbours, which is still manageable. It is tempting to jump straight from the corners to the middle, but the edges are worth the stop, and in multiplayer they are easy for everyone else to skip too.

Leave the middle for last. It has the most connections and therefore the most possible words, but also the most ways to forget which direction you were going. By the time you get there, the corner and edge passes have shown you where the letters are.

The full sweep feels slow the first few times. It speeds up with repetition, because the order never changes and you stop deciding where to look next.`,
      },
      {
        title: 'Use Prefixes and Suffixes',
        content: `Strong players often describe it the same way: look for word parts before you look for words.

Scan for beginnings such as UN-, RE-, PRE-, OUT- and OVER-. When you spot one on the board, trace forward from it. What can come after UN? UNDO, UNIT, UNDER. After a while your eyes check this without being asked.

The same works backwards with endings: -ING, -ED, -ER, -TION, -LY, -NESS, -ABLE, -MENT. See an -ING cluster? Trace back from it and ask which verbs could lead into it.

Then there is bridge building. Say RE- sits on the left side of the board and -ING on the right. Can you connect them through the middle? Many words of six letters and more are built exactly like this, a familiar start and a familiar end with a few letters between them. At 100 points for six letters and 200 for seven, one bridge can be worth more than a handful of short words.

And keep an eye on S. A word you already found may have an S sitting right next to its last letter. That gives you a plural or a verb form for one extra tile, and the longer version often scores a step higher.`,
      },
      {
        title: 'Split the Round into 3 Phases',
        content: `Pacing goes wrong in two ways. Either the whole round goes into hunting one big word, or it goes into tiny words and the good ones stay on the board. Splitting the clock into three parts helps with both.

First 30% of the clock: take what you see. THE? Submit. ATE? Submit. Don't debate whether a 3-letter word is worth it. You are banking points and learning the layout at the same time.

Middle 40%: slow down. This is the hunting phase. Use the beginnings and endings, look at clusters you haven't touched, try odd diagonal paths. Words of five letters and more usually need this kind of time, and one of them is worth five short ones or more.

Last 30%: speed up again. Go back to corners you only glanced at. Start from tiles you haven't used. Submit whatever looks like a word. An occasional wrong guess barely costs you anything, while a word you never submitted scores nothing. Just don't mash random tiles, because a long run of invalid words does get penalised.

The middle phase is where it is easiest to get stuck. If ten seconds pass without anything new, move your eyes to a different part of the board on purpose.`,
      },
      {
        title: 'Training Your Eyes to See Clusters',
        content: `This part takes practice. The goal is to stop reading single letters and start seeing chunks.

Take TH. Instead of "T, H", train yourself to run through THE, THEN, THEM, THIN, THIS, THAT. The same goes for IN, ER, AN, ON, ST and RE. These pairs are so common in English that each one should bring a small list of words with it. It feels forced in the beginning and gets quicker the more rounds you play.

Vowel groups are useful too. A and I together: AID, AIR, AIM, RAIN, MAIN, PAIR. O and U together: OUT, OUR, POUR, TOUR, FOUR. When two or three vowels sit next to each other, check which consonants surround them before you move on.

Consonant blends at the start of words: BL, BR, CL, CR, DR, FL, FR, GL, GR, PL, PR, SC, SH, SK, SL, SM, SN, SP, ST, SW, TR. When you spot one, trace forward. There is often something there.

Then there are dead zones. QX next to each other. ZJ. VV. Sometimes a chunk of the board is simply no use, and noticing that quickly saves you the time you would spend trying to turn "QXVZ" into a word.`,
      },
      {
        title: 'Submit First, Ask Questions Later',
        content: `Should you submit a short word right away, or keep tracing to see if it becomes a longer one?

Submit it. You see CAT, so tap it in. Then check whether CATS, CATCH or CATER works. The short word is safe and you lose nothing by extending it, because the longer version counts as a separate word.

The exception is a long word you can already see from start to finish. CAT is 10 points and CATCHER is 200, so if the whole path is clear, take the big one first. What costs points is half-seeing a long word, tracing it, losing it, and having three easy words unsubmitted when the clock runs out.

In multiplayer, two players who find the same word both get credit for it. Somebody else finding it first is no reason to skip it.

There is no benefit to holding a word back. The clock doesn't care about your plans.`,
      },
      {
        title: 'Common Mistakes and How to Avoid Them',
        content: `Tunnel vision is the big one. Picture a board that almost spells BEAUTIFUL. You can lose twenty seconds to it before you notice that the F and the U don't touch. If you have been staring at the same spot for five seconds, leave.

Skipping short words. Three-letter words look too small to bother with, but they keep the score moving and show you where the letters are. Ten of them are 100 points, the same as one 6-letter word. You want both kinds in a round.

Ignoring diagonals. Most of us read left to right and top to bottom, so diagonal links are easy to miss. If you only check rows and columns, you are ignoring half of the connections a middle tile has.

Not reading the board first. Some boards are full of vowels and give you lots of short words. Others have odd consonant clusters that hide a few long ones. A few seconds is usually enough to tell which kind you have, and you can play accordingly.

Panicking at the end. With 30 seconds left it is easy to freeze or to start tapping at random. Neither helps. Go back to the last phase: sweep the areas you skipped, submit quickly, and stay calm.`,
      },
    ],
    faq: [
      {
        question: 'What is the best starting strategy for Classic mode in LexiClash?',
        answer: 'Corners first. They have the fewest connections, so paths are easy to follow. Then the edges, then the middle. Spend the first few seconds just looking at the board before you start tapping.',
      },
      {
        question: 'How does scoring work in LexiClash Classic mode?',
        answer: 'Points depend on word length. 3 letters is 10 points, 4 is 20, 5 is 50, 6 is 100, 7 is 200, and 8 or more is 500. Finding words in quick succession adds a small combo bonus on top.',
      },
      {
        question: 'How can I find longer words on the grid?',
        answer: 'Look for word parts instead of whole words. Spot UN- or RE- on the board? Trace forward. See -ING or -TION? Trace backwards. Then try to bridge a beginning to an ending through the middle tiles. Many words of six letters and more are found this way.',
      },
      {
        question: 'Is it better to submit short words or look for long words?',
        answer: 'Both, starting with the short ones. They are quick and they teach you the board. Then go hunting, because length pays: one 5-letter word (50 points) equals five 3-letter words, and one 7-letter word (200 points) equals twenty.',
      },
    ],
    ctaText: 'Go try this stuff right now',
    ctaLink: '/quick-play',
    backToGuides: 'Back to Guides',
  },
  he: {
    title: 'איך עליתי מ-30 נקודות ל-200+ במצב קלאסי (ואיך גם אתם יכולים)',
    heading: 'אסטרטגיה למצב קלאסי: איך למצוא יותר מילים',
    subtitle: 'איך לסרוק את הלוח, מתי לקחת מילים קצרות, ואיפה הארוכות נוטות להסתתר.',
    category: 'אסטרטגיה',
    readTime: '8 דקות קריאה',
    authorName: 'חנון המילים',
    authorBio: 'אני בונה את LexiClash ומשחק במצבי הלוח שלו.',
    quickTips: [
      'התחילו מהפינות. יש להן הכי מעט שכנים, ולכן הכי קל להתחיל מהן מילה.',
      'אמנו את העיניים לזהות מ-, ה-, ל- בהתחלה ו-ים, -ות, -ה בסוף. חלקי מילים קל יותר לראות ממילים שלמות.',
      'קחו קודם את המילים הקצרות. הניקוד מתחיל לזוז ואתם לומדים איפה כל אות.',
      'הסתכלו על הלוח כמה שניות לפני שנוגעים במשהו, ואפילו 15 אם הסיבוב ארוך מספיק.',
      'רוב המילים נמצאות באזורים שבהם תנועות ועיצורים מעורבבים. ק בודדת בפינה? דלגו.',
      'בדקו גם אלכסונים. אלה החיבורים שהכי קל לשכוח.',
      '30 שניות אחרונות? הגישו כל מילה בת 3 אותיות שהעין נופלת עליה.',
    ],
    scoringTable,
    sections: [
      {
        title: 'אז רוצים להיות טובים בקלאסי',
        content: `מצב קלאסי נותן לכם לוח ושעון. מחברים אריחים סמוכים כדי לאיית מילים: לרוחב, לאורך או באלכסון. בכל אריח משתמשים פעם אחת למילה, והמינימום הוא 3 אותיות. אלה כל הכללים.

מילים ארוכות שוות יותר, והקפיצות גדלות מהר. מילה בת 3 אותיות שווה 10 נקודות, 4 אותיות שוות 20, 5 שוות 50, 6 שוות 100, 7 שוות 200, ומ-8 אותיות ומעלה מקבלים 500.

לכן הדרך מ-30 נקודות ל-200 קצרה יותר ממה שנדמה. שלוש מילים קטנות הן 30. הוסיפו שתי מילים בנות 5 אותיות וחמש בנות 4, ועברתם את ה-200. בשביל זה צריך פחות אוצר מילים ענק ויותר דרך קבועה לקרוא את הלוח. לבהות ולקוות עובד לפעמים. לסרוק בסדר קבוע עובד יותר, ועל זה המדריך.`,
      },
      {
        title: 'להתחיל מהפינות',
        content: `אם משנים דבר אחד בצורת המשחק, כדאי להתחיל מהפינות.

אריח פינה נוגע רק ב-3 אריחים אחרים. אריח במרכז נוגע ב-8. כשמתחילים מפינה יש הרבה פחות נתיבים מבלבלים, וקל לעקוב אחרי מילה עד הסוף בלי לאבד את המקום.

אחרי הפינות עוברים לשוליים. אריחי שוליים מתחברים ל-5 שכנים, וזה עדיין נוח. מפתה לקפוץ מהפינות ישר למרכז, אבל השוליים שווים עצירה, ובמשחק מרובה משתתפים קל גם לאחרים לדלג עליהם.

את המרכז משאירים לסוף. יש בו הכי הרבה חיבורים ולכן הכי הרבה מילים אפשריות, אבל גם הכי קל לשכוח בו לאן הייתם בדרך. עד שתגיעו אליו, הסריקות הקודמות כבר הראו לכם איפה האותיות.

בפעמים הראשונות הסריקה המלאה מרגישה איטית. היא מתקצרת עם החזרות, כי הסדר תמיד אותו סדר ולא צריך להחליט כל פעם לאן להסתכל.`,
      },
      {
        title: 'להשתמש בתחיליות ובסיומות',
        content: `שחקנים חזקים מתארים את זה לעתים קרובות באותה צורה: קודם מחפשים חלקי מילים, ורק אחר כך מילים.

סרקו התחלות נפוצות: מ-, ה-, ל-, ת-. כשמזהים אחת כזאת על הלוח, ממשיכים ממנה קדימה. מה יכול לבוא אחרי מ? מכתב, מנוחה, מלכה. אחרי כמה זמן העיניים בודקות את זה לבד.

אותו דבר עובד הפוך עם סיומות: -ים, -ות, -ה, -ת, -ון, -ית. רואים -ים? לכו ממנה אחורה ובדקו איזה שם עצם מוביל אליה.

ואז מגיע בניית הגשרים. נניח שיש מ בצד אחד של הלוח ו-ים בצד השני. אפשר לחבר ביניהן דרך האמצע? מספרים, מכתבים. הרבה מילים בנות 6 אותיות ומעלה בנויות ככה: התחלה מוכרת, סוף מוכר וכמה אותיות באמצע. שש אותיות שוות 100 נקודות ושבע שוות 200, כך שגשר אחד יכול להיות שווה יותר מכמה מילים קצרות.

ושימו לב לאות י. היא מופיעה בהתחלה, באמצע ובסיומות, ולכן כדאי לבדוק מה יש סביבה בכל סריקה.`,
      },
      {
        title: 'לחלק את הסיבוב לשלושה שלבים',
        content: `הקצב משתבש בשתי דרכים. או שכל הסיבוב הולך על ציד של מילה ענקית אחת, או שהוא הולך על מילים זעירות והטובות נשארות על הלוח. חלוקה של השעון לשלושה חלקים עוזרת בשני המקרים.

30% ראשונים: לוקחים מה שרואים. בית? להגיש. שמש? להגיש. לא מתלבטים אם מילה בת 3 אותיות שווה את זה. אתם צוברים נקודות ולומדים את הלוח בו-זמנית.

40% אמצעיים: מאטים. זה שלב הציד. משתמשים בהתחלות ובסיומות, מסתכלים על אזורים שלא נגעתם בהם ומנסים אלכסונים מוזרים. מילים בנות 5 אותיות ומעלה בדרך כלל דורשות את הזמן הזה, ואחת כזאת שווה לפחות חמש קצרות.

30% אחרונים: מאיצים שוב. חוזרים לפינות שרק הצצתם בהן, מתחילים מאריחים שלא השתמשתם בהם ומגישים כל מה שנראה כמו מילה. ניחוש שגוי פה ושם כמעט לא עולה כלום, ומילה שלא הוגשה שווה אפס. רק לא ללחוץ על אריחים סתם, כי רצף ארוך של מילים לא תקינות כן גורר קנס.

הכי קל להיתקע בשלב האמצעי. אם עברו עשר שניות בלי שום דבר חדש, העבירו את העיניים בכוונה לחלק אחר של הלוח.`,
      },
      {
        title: 'לאמן את העיניים לראות אשכולות',
        content: `החלק הזה דורש תרגול. המטרה היא להפסיק לקרוא אותיות בודדות ולהתחיל לראות גושים.

קחו ש ו-ת. במקום לקרוא "ש, ת", התרגלו לעבור על שתיים, שתייה, שתול, שתלן. אותו דבר עם ב-ר, מ-ת, כ-ל. הצירופים האלה נפוצים מאוד בעברית, וכדאי שכל אחד מהם יביא איתו רשימה קטנה של מילים. בהתחלה זה מרגיש מאולץ, ומשתפר ככל שמשחקים.

גם אותיות תנועה עוזרות. א ליד י: איש, אישה, אילן. ו ליד א: ואדי, מבוא, בואו. כששתיים או שלוש מהן יושבות זו ליד זו, בדקו אילו עיצורים נמצאים מסביב לפני שממשיכים.

צירופי עיצורים בתחילת מילים: בר, גר, דר, כל, מש, נש, פר, שמ, תר. כשמזהים אחד כזה, ממשיכים קדימה. לעתים קרובות יש שם משהו.

ויש גם אזורים מתים: צ ליד ז, ט ליד ץ. לפעמים חלק מהלוח פשוט לא שימושי, ומי שמזהה את זה מהר חוסך את הזמן שהיה הולך על ניסיון להוציא ממנו מילה.`,
      },
      {
        title: 'תגישו קודם, תשאלו שאלות אחר כך',
        content: `להגיש מילה קצרה מיד, או להמשיך לעקוב ולראות אם היא הופכת לארוכה יותר?

להגיש. רואים שיר? הכניסו אותו. אחר כך בדקו אם יש שם גם שירה או שירים. המילה הקצרה כבר אצלכם, ולא מפסידים כלום כשמאריכים, כי הגרסה הארוכה נספרת כמילה נפרדת.

היוצא מן הכלל הוא מילה ארוכה שאתם כבר רואים מההתחלה ועד הסוף. ספר שווה 10 נקודות וספרייה שווה 100, אז אם כל הנתיב ברור, קחו קודם את הגדולה. מה שעולה נקודות הוא לראות חצי מילה, לעקוב אחריה, לאבד אותה, ולהישאר עם שלוש מילים קלות שלא הוגשו כשהזמן נגמר.

במרובה משתתפים, שני שחקנים שמצאו את אותה מילה מקבלים עליה נקודות. אם מישהו אחר הקדים אתכם, זאת לא סיבה לוותר עליה.

אין שום רווח בלהחזיק מילה. לשעון לא אכפת מהתוכניות שלכם.`,
      },
      {
        title: 'טעויות נפוצות ואיך להימנע מהן',
        content: `ראיית מנהרה היא הטעות הגדולה. דמיינו לוח שכמעט יש בו מילה בת שמונה אותיות. אפשר לשרוף עליה עשרים שניות לפני ששמים לב ששתי אותיות בכלל לא נוגעות זו בזו. אם אתם בוהים באותה נקודה חמש שניות, עזבו אותה.

דילוג על מילים קצרות. מילים בנות 3 אותיות נראות קטנות מדי, אבל הן מזיזות את הניקוד ומראות לכם איפה האותיות. עשר כאלה הן 100 נקודות, כמו מילה אחת בת 6 אותיות. כדאי שיהיו בסיבוב משני הסוגים.

התעלמות מאלכסונים. אנחנו רגילים לקרוא שורות, ולכן קל לפספס חיבורים אלכסוניים. מי שבודק רק שורות ועמודות מתעלם מחצי מהחיבורים של אריח במרכז.

לא לקרוא את הלוח קודם. יש לוחות מלאים בתנועות שנותנים הרבה מילים קצרות, ויש כאלה עם צירופי עיצורים מוזרים שמסתירים כמה ארוכות. בדרך כלל כמה שניות מספיקות כדי להבין באיזה לוח מדובר ולהתאים את המשחק.

פאניקה בסוף. כשנשארות 30 שניות קל לקפוא או להתחיל ללחוץ סתם. שני הדברים לא עוזרים. חזרו לשלב האחרון: סרקו אזורים שדילגתם עליהם, הגישו מהר והישארו רגועים.`,
      },
    ],
    faq: [
      {
        question: 'מהי אסטרטגיית ההתחלה הטובה ביותר למצב קלאסי בלקסיקלאש?',
        answer: 'קודם הפינות. יש להן הכי מעט חיבורים ולכן קל לעקוב אחרי נתיבים. אחר כך השוליים, ובסוף המרכז. הקדישו את השניות הראשונות רק להסתכלות על הלוח לפני שמתחילים ללחוץ.',
      },
      {
        question: 'איך עובד הניקוד במצב קלאסי של לקסיקלאש?',
        answer: 'הניקוד תלוי באורך המילה. 3 אותיות שוות 10 נקודות, 4 שוות 20, 5 שוות 50, 6 שוות 100, 7 שוות 200, ו-8 ומעלה שוות 500. מציאת מילים ברצף מהיר מוסיפה בונוס קומבו קטן.',
      },
      {
        question: 'איך אפשר למצוא מילים ארוכות יותר על הלוח?',
        answer: 'חפשו חלקי מילים במקום מילים שלמות. רואים מ או ה בהתחלה? המשיכו קדימה. רואים -ים או -ות? לכו אחורה. אחר כך נסו לגשר בין התחלה לסוף דרך אריחי האמצע. הרבה מילים בנות 6 אותיות ומעלה נמצאות ככה.',
      },
      {
        question: 'עדיף להגיש מילים קצרות או לחפש מילים ארוכות?',
        answer: 'גם וגם, ומתחילים בקצרות. הן מהירות ומלמדות אתכם את הלוח. אחר כך יוצאים לציד, כי האורך משתלם: מילה אחת בת 5 אותיות (50 נקודות) שווה כמו חמש מילים בנות 3, ומילה בת 7 אותיות (200 נקודות) כמו עשרים.',
      },
    ],
    ctaText: 'יאללה לנסות את זה עכשיו',
    ctaLink: '/quick-play',
    backToGuides: 'חזרה למדריכים',
  },
  sv: {
    title: 'Hur Jag Gick Från 30 Poäng till 200+ i Klassiskt Läge (Och Hur Du Också Kan)',
    heading: 'Strategi för klassiskt läge: så hittar du fler ord',
    subtitle: 'Så skannar du rutnätet, tar de korta orden i rätt läge och hittar var de långa brukar gömma sig.',
    category: 'Strategi',
    readTime: '8 min läsning',
    authorName: 'Ordnörden',
    authorBio: 'Jag bygger LexiClash och spelar dess rutnätslägen.',
    quickTips: [
      'Börja i hörnen. De har minst antal grannar, så det är lättast att följa ett ord därifrån.',
      'Träna ögonen att hitta FÖR-, UT-, O- och -ING, -NING, -AR. Orddelar är lättare att se än hela ord.',
      'Ta de korta orden först. Då börjar poängen röra sig och du lär dig var bokstäverna ligger.',
      'Titta på brädet några sekunder innan du rör något, gärna 15 om rundan är tillräckligt lång.',
      'De flesta ord finns där vokaler och konsonanter är blandade. Ett ensamt Q i ett hörn? Hoppa över det.',
      'Kolla diagonalerna. De är lättast att glömma.',
      'Sista 30 sekunderna? Skicka varje trebokstavsord du får syn på.',
    ],
    scoringTable,
    sections: [
      {
        title: 'Så du vill bli bra på klassiskt läge',
        content: `Klassiskt läge ger dig ett rutnät och en klocka. Du kopplar ihop intilliggande brickor till ord: vågrätt, lodrätt eller diagonalt. Varje bricka används en gång per ord, och ordet måste ha minst 3 bokstäver. Det är hela regelboken.

Längre ord är värda mer, och stegen blir snabbt större. Ett ord på 3 bokstäver ger 10 poäng, 4 bokstäver ger 20, 5 ger 50, 6 ger 100, 7 ger 200 och från 8 bokstäver får du 500.

Därför är vägen från 30 poäng till 200 kortare än den låter. Tre små ord är 30. Lägg till två ord på 5 bokstäver och fem på 4, så är du över 200. Det kräver mindre av ordförrådet än av ett stadigt sätt att läsa brädet. Att stirra och hoppas fungerar ibland. Att skanna i en fast ordning fungerar oftare, och det är vad resten av guiden handlar om.`,
      },
      {
        title: 'Börja med hörnen',
        content: `Om du bara ändrar en sak i ditt spel, börja med hörnen.

En hörnbricka rör bara 3 andra brickor. En bricka i mitten rör 8. Från ett hörn finns det alltså mycket färre vägar att blanda ihop, och du kan följa ett ord till slutet utan att tappa bort dig.

Efter hörnen tar du kanterna. En kantbricka har 5 grannar, vilket fortfarande är hanterbart. Det är frestande att hoppa direkt till mitten, men kanterna är värda ett stopp, och i flerspelarläget är de lätta att missa för de andra också.

Spara mitten till sist. Där finns flest kopplingar och därmed flest möjliga ord, men också flest sätt att glömma vart du var på väg. När du kommer dit har hörnen och kanterna redan visat dig var bokstäverna ligger.

Hela svepet känns långsamt de första gångerna. Det går fortare med upprepning, eftersom ordningen alltid är densamma och du slipper bestämma var du ska titta härnäst.`,
      },
      {
        title: 'Använd förstavelser och ändelser',
        content: `Starka spelare brukar beskriva det på samma sätt: leta efter orddelar innan du letar efter ord.

Sök efter början på ord: FÖR-, UT-, AV-, AN-, O-. När du ser en på brädet följer du den framåt. Vad kan komma efter FÖR? FÖRA, FÖRST, FÖREMÅL. Efter ett tag kollar ögonen det av sig själva.

Samma sak fungerar baklänges med ändelser: -ING, -NING, -AR, -ER, -EN, -ANDE, -TION, -SKAP. Ser du -ING? Gå bakåt därifrån och fundera på vilka ord som kan leda dit.

Sedan kommer brobygget. Säg att FÖR- ligger till vänster på brädet och -ING till höger. Går det att koppla ihop dem genom mitten? FÖRENING är ett exempel. Många ord på sex bokstäver eller mer är byggda så: en bekant början, ett bekant slut och några bokstäver emellan. Sex bokstäver ger 100 poäng och sju ger 200, så en enda bro kan vara värd mer än en näve korta ord.

Håll också koll på S. Ett ord du redan har hittat kan ha ett S precis intill sin sista bokstav, och då får du kanske en genitiv eller en verbform för en bricka till.`,
      },
      {
        title: 'Dela upp rundan i tre faser',
        content: `Tempot går fel på två sätt. Antingen går hela rundan åt till att jaga ett enda stort ord, eller så går den åt till småord medan de bra ligger kvar. Dela klockan i tre delar, så undviker du båda.

Första 30 %: ta det du ser. TRE? Skicka. ÄTA? Skicka. Fundera inte på om ett ord på 3 bokstäver är värt det. Du samlar poäng och lär dig brädet samtidigt.

Mellersta 40 %: sakta ner. Det här är jaktfasen. Använd början och ändelser, titta på grupper du inte har rört, prova udda diagonaler. Ord på fem bokstäver eller mer brukar behöva den tiden, och ett sådant är värt minst fem korta.

Sista 30 %: öka farten igen. Gå tillbaka till hörn du bara skummade. Börja från brickor du inte har använt. Skicka det som ser ut som ett ord. En felgissning då och då kostar nästan ingenting, och ett ord du aldrig skickade ger noll. Tryck bara inte på måfå, för en lång rad ogiltiga ord ger faktiskt avdrag.

Det är lättast att fastna i mittenfasen. Har tio sekunder gått utan något nytt, flytta blicken med flit till en annan del av brädet.`,
      },
      {
        title: 'Träna ögonen att se bokstavsgrupper',
        content: `Den här delen kräver övning. Målet är att sluta läsa enstaka bokstäver och börja se block.

Ta ST. I stället för "S, T" tränar du på att dra upp STEN, STOL, STOR, STARK, STALL. Samma sak med AN, ER, IN, OR och EN. Kombinationerna är så vanliga på svenska att var och en borde ha en liten ordlista med sig. I början känns det krystat, men det går snabbare ju fler rundor du spelar.

Vokalgrupper är också användbara. A och U ihop: PAUS, AULA, AUKTION. I och O ihop: RADIO, VIOL, BIO. När två eller tre vokaler ligger bredvid varandra kollar du vilka konsonanter som finns runt dem innan du går vidare.

Konsonantpar i början av ord: BL, BR, DR, FL, FR, GL, GR, KL, KR, PL, PR, SK, SL, SM, SN, SP, ST, SV, TR. När du ser ett följer du det framåt. Där finns ofta något.

Och så finns det döda zoner. QX intill varandra. ZJ. VV. Ibland är en del av brädet helt enkelt oanvändbar, och om du ser det snabbt sparar du tiden du annars lägger på att göra ett ord av "QXVZ".`,
      },
      {
        title: 'Vanliga misstag och hur du undviker dem',
        content: `Tunnelseende är det stora felet. Tänk dig ett bräde som nästan stavar UNDERBAR. Där kan tjugo sekunder försvinna innan du märker att två av bokstäverna inte rör varandra. Har du stirrat på samma ställe i fem sekunder, gå vidare.

Att hoppa över korta ord. Trebokstavsord ser för små ut, men de håller poängen i gång och visar var bokstäverna ligger. Tio sådana är 100 poäng, lika mycket som ett ord på 6 bokstäver. Du vill ha båda sorterna i en runda.

Att glömma diagonaler. Vi är vana att läsa rader, så diagonala kopplingar är lätta att missa. Den som bara kollar rader och kolumner bortser från hälften av kopplingarna runt en bricka i mitten.

Att inte läsa brädet först. Vissa bräden är fulla av vokaler och ger många korta ord. Andra har märkliga konsonantgrupper som gömmer några långa. Några sekunder räcker oftast för att se vilken sort du har, och då kan du anpassa dig.

Panik på slutet. Med 30 sekunder kvar är det lätt att frysa till eller börja trycka på måfå. Inget av det hjälper. Gå tillbaka till sista fasen: svep över det du hoppade över, skicka snabbt och håll dig lugn.`,
      },
    ],
    faq: [
      {
        question: 'Vilken är den bästa startstrategin för klassiskt läge i LexiClash?',
        answer: 'Hörnen först. De har minst antal kopplingar, så vägarna är lätta att följa. Sedan kanterna och sist mitten. Använd de första sekunderna till att bara titta på brädet innan du börjar trycka.',
      },
      {
        question: 'Hur fungerar poängsättningen i klassiskt läge i LexiClash?',
        answer: 'Poängen beror på ordets längd. 3 bokstäver ger 10 poäng, 4 ger 20, 5 ger 50, 6 ger 100, 7 ger 200 och 8 eller fler ger 500. Om du hittar ord tätt efter varandra tillkommer en liten kombobonus.',
      },
      {
        question: 'Hur hittar jag längre ord på rutnätet?',
        answer: 'Leta efter orddelar i stället för hela ord. Ser du FÖR- eller UT- på brädet? Följ framåt. Ser du -ING eller -NING? Gå bakåt. Försök sedan bygga en bro från början till slutet genom brickorna i mitten. Många ord på sex bokstäver eller mer hittas så.',
      },
      {
        question: 'Är det bättre att skicka korta ord eller leta efter långa ord?',
        answer: 'Båda, men börja med de korta. De går fort och lär dig brädet. Gå sedan på jakt, för längden lönar sig: ett ord på 5 bokstäver (50 poäng) motsvarar fem ord på 3, och ett ord på 7 bokstäver (200 poäng) motsvarar tjugo.',
      },
    ],
    ctaText: 'Testa det här nu direkt',
    ctaLink: '/quick-play',
    backToGuides: 'Tillbaka till guider',
  },
  ja: {
    title: '僕がクラシックモードで30点から200点超えになるまでにやったこと',
    heading: 'クラシックモード攻略：もっと単語を見つける方法',
    subtitle: 'グリッドの見渡し方、短い単語を取るタイミング、長い単語が隠れやすい場所をまとめました。',
    category: '攻略',
    readTime: '8分で読める',
    authorName: 'ワードオタク',
    authorBio: 'LexiClashを作っていて、グリッド系のモードもプレイしています。',
    quickTips: [
      '角から始めましょう。隣のタイルがいちばん少ないので、単語をたどりやすい場所です。',
      '英語のグリッドなら、UN-、RE-、PRE-や、-ING、-TION、-EDを探しましょう。単語全体よりパーツのほうが見つけやすいです。',
      'まず短い単語から。スコアが動き始め、文字の位置も頭に入ります。',
      '最初の数秒は何も触らずにボードを見ましょう。時間に余裕があれば15秒ほど。',
      '単語は母音と子音が混ざった場所に多くあります。角にぽつんとある使いにくい文字は飛ばしてOK。',
      '対角線も忘れずに。いちばん見落としやすいつながりです。',
      '残り30秒になったら、目に入った3文字の単語をどんどん送信しましょう。',
    ],
    scoringTable,
    sections: [
      {
        title: 'クラシックモードで強くなりたいあなたへ',
        content: `クラシックモードにあるのは、グリッドと時計だけです。隣り合うタイルをつないで単語を作ります。横、縦、斜めのどれでもかまいません。1つの単語で同じタイルを使えるのは1回だけ。長さは、日本語のグリッドなら2文字以上、英語なら3文字以上です。ルールはこれで全部です。

長い単語ほど得点が高く、上がり方も急です。3文字は10点、4文字は20点、5文字は50点、6文字は100点、7文字は200点、8文字以上は500点。

だから30点から200点までは、思うほど遠くありません。短い単語3つで30点。そこに5文字を2つと4文字を5つ足せば、200点を超えます。必要なのは膨大な語彙よりも、ボードを読む決まった手順です。眺めて待つだけでも、たまには見つかります。決まった順番で見ていくほうが、見つかる回数は増えます。このガイドではその順番を説明します。例は英語のグリッドで挙げています。`,
      },
      {
        title: '角から始めよう',
        content: `プレイを1つだけ変えるなら、角から始めることです。

角のタイルは、ほかの3つのタイルとしかつながっていません。中央のタイルは8つです。角から始めれば紛らわしい道がずっと少なく、途中で迷わずに単語の最後までたどれます。

角の次は辺です。辺のタイルの隣は5つで、まだ扱いやすい数です。角からいきなり中央に行きたくなりますが、辺にも寄っていく価値があります。マルチプレイヤーでは、ほかの人も見落としやすい場所です。

中央は最後に回します。つながりが最も多いので作れる単語も多いのですが、「どっちに進んでいたっけ？」となりやすい場所でもあります。角と辺を見終えたころには、文字の配置がだいたい頭に入っています。

最初のうちは、ひと回りするのが遅く感じられます。順番がいつも同じなので、繰り返すうちに「次はどこを見よう」と迷わなくなり、速くなっていきます。`,
      },
      {
        title: '単語の始まりと終わりを使う',
        content: `強い人のコツとしてよく聞くのが、「単語を探す前に、単語のパーツを探す」というものです。

まずは始まりのパーツ。英語なら UN-、RE-、PRE-、OUT-、OVER- です。ボードで見つけたら、そこから先へたどります。UNの後に何が来るか。UNDO、UNIT、UNDER。慣れてくると、目が勝手に確かめるようになります。

終わりのパーツは逆向きにたどります。-ING、-ED、-ER、-TION、-LY、-NESS、-ABLE、-MENT。-INGを見つけたら後ろへ戻り、どんな動詞がつながるかを考えます。

次が「橋をかける」方法です。たとえばボードの左にRE-、右に-INGがあるとします。中央を通ってつなげられるでしょうか。6文字以上の単語には、見慣れた始まりと終わりの間に数文字が入った形がたくさんあります。6文字は100点、7文字は200点なので、橋が1つかかれば短い単語いくつ分にもなります。

Sにも注目しましょう。見つけた単語の最後の文字の隣にSがあれば、タイル1つで複数形や動詞の形が作れます。1文字長くなるぶん、得点も上がります。`,
      },
      {
        title: 'ラウンドを3つのフェーズに分ける',
        content: `ペース配分の失敗は2種類あります。大きな単語を1つ追いかけて時間を使い切るか、小さな単語ばかり入力して良い単語を残してしまうか。時間を3つに分けると、どちらも防ぎやすくなります。

最初の30%：見えたものを取ります。THEが見えたら送信、ATEが見えたら送信。3文字に価値があるかどうかは考えません。点を貯めながら、ボードの配置を覚えている時間です。

中間の40%：ペースを落とします。ここは狩りの時間。始まりと終わりのパーツを使い、まだ触っていない場所を見て、変わった斜めの道も試します。5文字以上の単語はこのくらい時間をかけて見つかることが多く、1つで短い単語5つ分以上になります。

最後の30%：もう一度ペースを上げます。軽くしか見ていない角に戻り、使っていないタイルから始め、単語らしいものは送信します。たまの間違いならほとんど損はなく、送信しなかった単語は0点です。ただし、でたらめな連打は禁物。無効な単語が続くと減点されます。

ハマりやすいのは中間の時間です。10秒たっても新しい単語が見つからなければ、意識して目を別の場所に移しましょう。`,
      },
      {
        title: 'クラスターを「見る」目を鍛える',
        content: `ここは練習が必要です。1文字ずつ読むのをやめて、かたまりで見るのが目標です。

たとえばTH。「T、H」と読む代わりに、THE、THEN、THEM、THIN、THIS、THATと続けて思い浮かべます。IN、ER、AN、ON、ST、REも同じです。英語では非常によく出る組み合わせなので、それぞれに小さな単語リストを持っておくと役立ちます。最初はぎこちなくても、回数を重ねるうちに速くなります。

母音の並びも手がかりです。AとIならAID、AIR、AIM、RAIN、MAIN、PAIR。OとUならOUT、OUR、POUR、TOUR、FOUR。母音が2つ3つ並んでいたら、まわりにどんな子音があるかを確かめてから次へ進みましょう。

単語の頭に来る子音の組み合わせ：BL、BR、CL、CR、DR、FL、FR、GL、GR、PL、PR、SC、SH、SK、SL、SM、SN、SP、ST、SW、TR。見つけたら先へたどります。何かあることが多いです。

そしてデッドゾーン。QとXが隣、ZとJ、VとV。ボードの一部がどうにも使えないことはあります。早く見切れば、「QXVZ」から単語を作ろうとする時間が浮きます。`,
      },
      {
        title: 'よくあるミスと避け方',
        content: `視野が狭くなること。これがいちばん大きな失敗です。BEAUTIFULがもう少しで作れそうなボードを想像してください。FとUがつながっていないと気づくまでに、20秒くらいすぐ過ぎてしまいます。同じ場所を5秒見つめていたら、離れましょう。

短い単語を飛ばすこと。3文字の単語は小さく見えますが、スコアを動かし、文字の位置を教えてくれます。10個で100点、6文字の単語1つと同じです。1ラウンドの中に両方ほしいところです。

斜めを忘れること。文章は横や縦に読むものなので、斜めのつながりは見落としがちです。縦と横しか見ないと、中央のタイルが持つつながりの半分を無視していることになります。

ボードを先に読まないこと。母音が多くて短い単語がたくさん取れるボードもあれば、変わった子音の並びに長い単語が隠れているボードもあります。たいてい数秒でどちらのタイプか分かるので、それに合わせて進めましょう。

最後に慌てること。残り30秒になると、固まったり、でたらめにタップしたりしがちです。どちらも役に立ちません。最後の30%のやり方に戻り、飛ばした場所を見て、素早く送信し、落ち着いていきましょう。`,
      },
    ],
    faq: [
      {
        question: 'LexiClashのクラシックモードで一番いいスタート戦略は？',
        answer: '角からです。つながりがいちばん少ないので、道をたどりやすいからです。次に辺、最後に中央。タップを始める前に、最初の数秒はボードを見るだけにしましょう。',
      },
      {
        question: 'LexiClashクラシックモードのスコアリングってどう計算されるの？',
        answer: '得点は文字数で決まります。3文字は10点、4文字は20点、5文字は50点、6文字は100点、7文字は200点、8文字以上は500点です。続けて素早く見つけると、小さなコンボボーナスも付きます。',
      },
      {
        question: 'グリッドで長い単語を見つけるコツは？',
        answer: '単語全体ではなく、単語のパーツを探しましょう。英語のグリッドなら、UN-やRE-を見つけたら先へ、-INGや-TIONを見つけたら後ろへたどります。そのうえで、始まりと終わりを中央のタイルでつなげられるか試します。6文字以上の単語はこの方法でよく見つかります。',
      },
      {
        question: '短い単語と長い単語、どっちを優先すべき？',
        answer: '両方ですが、短いほうから始めましょう。すぐ取れて、ボードの配置も覚えられます。そのあと長い単語を探します。5文字の単語1つ（50点）は3文字の単語5つ分、7文字の単語1つ（200点）は20個分です。',
      },
    ],
    ctaText: 'さっそく試してみよう',
    ctaLink: '/quick-play',
    backToGuides: 'ガイドに戻る',
  },
  es: {
    title: 'Cómo pasé de 30 puntos a 200+ en modo Clásico (y cómo tú también puedes)',
    heading: 'Estrategia para el modo Clásico: cómo encontrar más palabras',
    subtitle: 'Cómo recorrer la cuadrícula, cuándo tomar las palabras cortas y dónde suelen esconderse las largas.',
    category: 'Estrategia',
    readTime: '8 min de lectura',
    authorName: 'El Nerd de las Palabras',
    authorBio: 'Desarrollo LexiClash y juego a sus modos de cuadrícula.',
    quickTips: [
      'Empieza por las esquinas. Tienen menos vecinas, así que es donde resulta más fácil seguir una palabra.',
      'Entrena la vista para encontrar DES-, RE-, PRE- y -CIÓN, -ANDO, -MENTE. Las partes se ven antes que las palabras enteras.',
      'Toma primero las palabras cortas. El marcador se mueve y aprendes dónde está cada letra.',
      'Mira el tablero unos segundos antes de tocar nada, unos 15 si la ronda es larga.',
      'La mayoría de las palabras está donde se mezclan vocales y consonantes. ¿Una Q sola en una esquina? Pásala de largo.',
      'Revisa las diagonales. Son las conexiones más fáciles de olvidar.',
      '¿Últimos 30 segundos? Manda toda palabra de 3 letras que veas.',
    ],
    scoringTable,
    sections: [
      {
        title: 'Así que quieres ser bueno en modo Clásico',
        content: `El modo Clásico te da una cuadrícula y un reloj. Conectas fichas adyacentes para formar palabras: en horizontal, en vertical o en diagonal. Cada ficha se usa una vez por palabra, con un mínimo de 3 letras. Ese es todo el reglamento.

Las palabras largas valen más, y los saltos son grandes. Una de 3 letras son 10 puntos, una de 4 son 20, una de 5 son 50, una de 6 son 100, una de 7 son 200 y a partir de 8 letras son 500.

Por eso pasar de 30 puntos a 200 está más cerca de lo que parece. Tres palabras pequeñas son 30. Suma dos de 5 letras y cinco de 4, y ya superas los 200. Para eso hace falta menos vocabulario que método para leer el tablero. Mirar y confiar en la suerte funciona de vez en cuando. Recorrerlo en un orden fijo funciona más a menudo, y de eso trata el resto de la guía.`,
      },
      {
        title: 'Empieza por las esquinas',
        content: `Si solo cambias una cosa en tu forma de jugar, empieza por las esquinas.

Una ficha de esquina toca solo otras 3. Una del centro toca 8. Al salir de una esquina hay muchos menos caminos que te confundan, y puedes seguir la palabra hasta el final sin perderte.

Después de las esquinas, ve a los bordes. Las fichas de borde tienen 5 vecinas, que sigue siendo manejable. Dan ganas de saltar directo al centro, pero los bordes merecen una parada, y en multijugador a los demás también se les pasan fácilmente.

Deja el centro para el final. Es donde hay más conexiones y, por tanto, más palabras posibles, pero también donde es más fácil olvidar en qué dirección ibas. Cuando llegues, las pasadas por esquinas y bordes ya te habrán enseñado dónde están las letras.

Las primeras veces el recorrido completo se hace lento. Se acelera con la repetición, porque el orden es siempre el mismo y dejas de decidir dónde mirar.`,
      },
      {
        title: 'Usa prefijos y sufijos',
        content: `Los buenos jugadores suelen describirlo igual: busca partes de palabras antes de buscar palabras.

Busca comienzos como DES-, RE-, PRE-, IN- y CON-. Cuando veas uno en el tablero, traza hacia adelante. ¿Qué puede venir después de DES? DESHACER, DESPERTAR, DESCANSO. Con el tiempo los ojos lo comprueban solos.

Lo mismo funciona al revés con los finales: -CIÓN, -ANDO, -MENTE, -ABLE, -ADO, -DAD. ¿Ves -ANDO? Traza hacia atrás y piensa qué verbos podrían llegar hasta ahí.

Luego está construir puentes. Supón que tienes RE- en un lado del tablero y -ANDO en el otro. ¿Puedes unirlos por el medio? Muchas palabras de seis letras o más se construyen así: un comienzo conocido, un final conocido y unas pocas letras entre los dos. Seis letras son 100 puntos y siete son 200, así que un solo puente puede valer más que un puñado de palabras cortas.

Y no pierdas de vista la S. Una palabra que ya encontraste puede tener una S justo al lado de su última letra. Con una ficha más tienes un plural o una forma verbal, y la versión larga suele puntuar un escalón más arriba.`,
      },
      {
        title: 'Divide la ronda en 3 fases',
        content: `El ritmo falla de dos maneras. O se te va toda la ronda cazando una palabra enorme, o se te va en palabras diminutas y las buenas se quedan en el tablero. Dividir el reloj en tres partes ayuda con las dos.

Primer 30 %: toma lo que veas. ¿SOL? Manda. ¿MÁS? Manda. No pienses si una palabra de 3 letras vale la pena. Estás sumando puntos y conociendo el tablero al mismo tiempo.

40 % del medio: baja la velocidad. Esta es la fase de caza. Usa los comienzos y los finales, mira grupos que no hayas tocado, prueba diagonales raras. Las palabras de cinco letras o más suelen pedir ese tiempo, y una sola vale como mínimo lo que cinco cortas.

Último 30 %: acelera de nuevo. Vuelve a las esquinas que solo miraste de reojo. Empieza desde fichas que no hayas usado. Manda lo que parezca palabra. Un fallo de vez en cuando casi no cuesta nada, y una palabra que no mandaste vale cero. Eso sí, no toques fichas al azar: una racha larga de palabras inválidas tiene penalización.

Donde es más fácil atascarse es en la fase del medio. Si pasan diez segundos sin nada nuevo, lleva la vista a propósito a otra parte del tablero.`,
      },
      {
        title: 'Entrenar tus ojos para ver grupos',
        content: `Esta parte requiere práctica. La meta es dejar de leer letras sueltas y empezar a ver bloques.

Toma AN. En vez de leer "A, N", acostúmbrate a repasar ANTE, ANDAR, ÁNGEL, ANCHO, ÁNIMO. Igual con ER, EN, AR, ST y RE. Son combinaciones tan comunes en español que cada una debería traer consigo una pequeña lista de palabras. Al principio se siente forzado y se vuelve más rápido cuantas más rondas juegas.

Los grupos de vocales también ayudan. A y E juntas: CAER, TRAER, MAESTRO. I y O juntas: RÍO, FRÍO, SITIO, LIRIO. Cuando haya dos o tres vocales seguidas, mira qué consonantes las rodean antes de seguir.

Combinaciones de consonantes al inicio de palabras: BL, BR, CL, CR, DR, FL, FR, GL, GR, PL, PR, TR. Cuando encuentres una, traza hacia adelante. Muchas veces hay algo ahí.

Y luego están las zonas muertas. QX juntas. ZJ. VV. A veces un trozo del tablero no sirve, y reconocerlo rápido te ahorra el tiempo que gastarías intentando que "QXVZ" sea una palabra.`,
      },
      {
        title: 'Manda primero, pregunta después',
        content: `¿Conviene mandar una palabra corta enseguida o seguir trazando para ver si se convierte en una más larga?

Mándala. ¿Ves SOL? Márcala. Después comprueba si funciona SOLAR o SOLTAR. La corta ya está asegurada y no pierdes nada al alargarla, porque la versión larga cuenta como otra palabra.

La excepción es una palabra larga que ya ves de principio a fin. SOL son 10 puntos y SOLEDAD son 200, así que si tienes claro todo el camino, toma primero la grande. Lo que cuesta puntos es ver media palabra larga, trazarla, perderla y quedarte con tres fáciles sin mandar cuando se acaba el tiempo.

En multijugador, dos personas que encuentran la misma palabra reciben puntos por ella. Que alguien la haya visto antes no es motivo para saltártela.

No hay ningún beneficio en guardar una palabra. Al reloj no le importan tus planes.`,
      },
      {
        title: 'Errores comunes y cómo evitarlos',
        content: `La visión de túnel es el error grande. Imagina un tablero que casi forma EXTRAORDINARIO. Se te pueden ir veinte segundos antes de notar que dos de las letras no se tocan. Si llevas cinco segundos mirando el mismo punto, déjalo.

Ignorar las palabras cortas. Las de 3 letras parecen poca cosa, pero mueven el marcador y te enseñan dónde están las letras. Diez de ellas son 100 puntos, lo mismo que una de 6 letras. En una ronda quieres de las dos clases.

Olvidar las diagonales. Estamos acostumbrados a leer en filas, así que las conexiones diagonales se escapan con facilidad. Quien solo revisa filas y columnas ignora la mitad de las conexiones de una ficha del centro.

No leer el tablero primero. Algunos están llenos de vocales y dan muchas palabras cortas. Otros tienen grupos de consonantes raros que esconden unas pocas largas. Unos segundos suelen bastar para saber cuál te ha tocado y jugar en consecuencia.

Entrar en pánico al final. Con 30 segundos por delante es fácil quedarse en blanco o tocar fichas al azar. Ninguna de las dos cosas ayuda. Vuelve a la última fase: recorre las zonas que te saltaste, manda rápido y mantén la calma.`,
      },
    ],
    faq: [
      {
        question: '¿Cuál es la mejor estrategia inicial para el modo Clásico en LexiClash?',
        answer: 'Primero las esquinas. Tienen menos conexiones, así que los caminos son fáciles de seguir. Luego los bordes y al final el centro. Dedica los primeros segundos solo a mirar el tablero antes de empezar a tocar.',
      },
      {
        question: '¿Cómo funciona la puntuación en el modo Clásico de LexiClash?',
        answer: 'Los puntos dependen de la longitud. Una palabra de 3 letras da 10 puntos, de 4 da 20, de 5 da 50, de 6 da 100, de 7 da 200 y de 8 o más da 500. Encontrar palabras seguidas y rápido suma un pequeño bono de combo.',
      },
      {
        question: '¿Cómo puedo encontrar palabras más largas en la cuadrícula?',
        answer: 'Busca partes de palabras en vez de palabras enteras. ¿Ves DES- o RE- en el tablero? Traza hacia adelante. ¿Ves -CIÓN o -ANDO? Traza hacia atrás. Luego intenta unir un comienzo con un final a través de las fichas del medio. Muchas palabras de seis letras o más salen así.',
      },
      {
        question: '¿Es mejor enviar palabras cortas o buscar palabras largas?',
        answer: 'Las dos, empezando por las cortas. Son rápidas y te enseñan el tablero. Después sal de caza, porque la longitud se paga bien: una palabra de 5 letras (50 puntos) equivale a cinco de 3, y una de 7 letras (200 puntos) equivale a veinte.',
      },
    ],
    ctaText: 'Ve a probar esto ahora mismo',
    ctaLink: '/quick-play',
    backToGuides: 'Volver a guías',
  },
};
