export type GuideContent = {
  title: string;
  heading?: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  quickTips: string[];
  comboTable: { level: number; bonus: string; window: string }[];
  sections: Array<{ title?: string; content: string }>;
  faq: Array<{ question: string; answer: string }>;
  ctaText: string;
  ctaLink: string;
  backToGuides: string;
};

const comboTable = [
  { level: 1, bonus: '+1 / +2', window: '7s' },
  { level: 2, bonus: '+2 / +4', window: '8s' },
  { level: 3, bonus: '+3 / +6', window: '9s' },
  { level: 4, bonus: '+4 / +8', window: '10s' },
  { level: 5, bonus: '+5 / +10', window: '11s' },
  { level: 6, bonus: '+6 / +12', window: '12s' },
  { level: 7, bonus: '+7 / +14', window: '12s' },
  { level: 8, bonus: '+8 / +16', window: '12s' },
];

export const contentByLocale: Record<string, GuideContent> = {
  en: {
    title: 'Blast Mode Mastery: Combos, Chains & High Scores',
    heading: 'Blast Mode Strategy: Combos, Chains and High Scores',
    subtitle: 'How combos, coins, gems and bombs work, and how to get more out of every move.',
    category: 'Strategy',
    readTime: '9 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'I build LexiClash, Blast mode included.',
    quickTips: [
      'Look before you swipe. In a wave your moves are limited, so each word should earn its place.',
      'Have the next word in mind before you submit this one. It keeps the combo going.',
      'Short words (3-4 letters) keep a combo alive, but long words score far more.',
      'Coins triple a word and give a move back. Gems multiply it by 2 to 4. Bombs clear a 3x3 area.',
      'Words of 6 letters and up give you extra moves, and 7 or more also clear a row.',
      'Spot 3-4 easy words before you start. That gives you a runway.',
      'Cleared tiles leave gaps and the letters above fall down. Picture the board after the drop.',
    ],
    comboTable,
    sections: [
      {
        title: 'What Makes Blast Different from Classic',
        content: `If you come to Blast from Classic mode, the first round can be confusing. The board doesn't stay put. Every word you play removes its tiles, the letters above drop into the gaps, and the board you were reading a second ago is gone.

That changes what a good word is. In Classic you can take a word, and the same tiles are still there for the next one. In Blast each tile is spent once. A wave also gives you a limited number of moves, so a wasted word costs you something.

There is a combo running underneath as well. Submit a word, then another before the timer runs out, and your combo level goes up. Each level adds a bonus to the words that follow.

Then there are the special tiles: coins, gems and bombs. They multiply a word or blow up part of the board, and most of the big scores in Blast come from using them on purpose. We'll take these one at a time.`,
      },
      {
        title: 'How the Combo System Actually Works',
        content: `The base score of a word depends on its length, the same as in Classic mode: 10 points for 3 letters, 20 for 4, 50 for 5, 100 for 6, 200 for 7, and 500 from 8 letters up.

The combo sits on top of that. Your first word puts you at level 1. Find another one in time and you move to level 2, then 3, and so on. The time you get is 6 seconds plus one more for each level, up to 12. So the window gets longer as you climb, which gives you room to look for something better than the nearest 3-letter word.

The bonus is a flat number of points that grows with your level and with the length of the word. At combo level 5, a 5-letter word gets 5 extra points and a 7-letter word gets 10. A 3-letter word gets 1.

Look at what that means. At level 5, a 3-letter word is worth 11 points and a 6-letter word is worth 107. The combo is a reward for keeping a rhythm, and it is no replacement for length. Use short words to hold the chain while you look for a long one, and take the long one when you see it.`,
      },
      {
        title: 'Coins, Gems and Bombs',
        content: `Special tiles look different from the rest of the board. Learn to spot them quickly and to build words around them.

Coins triple the score of the word they are in, hand back one move and add coins to your total. A coin in a long word is one of the best plays in the mode, so hold off on wasting it in a 3-letter word if you can see something bigger.

Gems come from good words. Find a rarer word and a gem can land on the board. Played in a later word, it multiplies the score by 2 to 4 depending on its colour. The bigger gems also clear tiles in a plus shape around them, and a ruby takes out its whole row and column.

Bombs clear a 3x3 area and can set off one more bomb. They are useful when part of the board is a clump of consonants that no word is going to use.

The strongest plays put two specials in one word. Both effects count. Two coins in the same word, for example, multiply it by nine, and a coin with a bomb multiplies it by five on top of the coin's own three. Two bombs double the word. If two specials sit near each other, it is worth a few seconds to look for a word that runs through both.`,
      },
      {
        title: 'Keeping a Chain Going',
        content: `Good chains come from looking ahead. While the current word is being checked and the tiles are falling, your eyes should already be on the next one.

A simple way to practise this is a three-word buffer. Before you submit anything, find three words you could play. Submit the first. Check that the second survived the drop. By the time the board settles, you are choosing between words instead of searching for one.

Rhythm helps too. Play a quick short word to hold the combo, then a longer one for the points, then another short one while you look around. Short, long, short, long.

Keep an emergency word in reserve: one easy word somewhere at the edge of the board, away from the tiles you are using now. If you go blank, that word buys you another combo window.

Combos break, and that is fine. The bonus you lose is small next to what one good long word brings in. Stop for a moment, find three new starters and go again. Throwing in a poor word just to save a chain also costs you a move and some useful letters.`,
      },
      {
        title: 'Reading a Board That Won\'t Stop Moving',
        content: `In Classic mode the board waits for you. In Blast it shifts after each word, and you have to read it again.

The basic rule is gravity. When tiles clear, everything above them falls. Nothing new drops in from the top, so the board gets emptier as the wave goes on.

That gives you a way to plan. A word played near the top of the board moves very little, so the words you had spotted further down stay where they were. A word played near the bottom shifts every column above it. If you have a word ready lower down, play the upper one first. If nothing connects any more, clear something low and see what falls together.

Try to picture the board after the drop. Two letters with a gap of one row between them become neighbours when the tile in between goes. With some practice you can set up a word that isn't there yet.

Watch the leftovers as well. Vowels are what most words run on, and a wave gets hard to finish when only consonants remain. If you can use a stubborn letter now, in a word you would have played anyway, do it while it still has neighbours.`,
      },
      {
        title: 'Blast Moves: Stop Wasting Them',
        content: `Moves are the budget of a wave. A word costs one move, whether it has three letters or eight, and that is the best argument for playing longer words.

Long words also pay moves back: one extra for 6 letters, two for 7, three for 8 or 9, and four from 10 up. A coin in the word gives you another one. Moves you have left when the board is cleared turn into bonus points.

A hint is available from wave 6 when you play solo. It highlights a word for a few seconds and takes 25 points off your score. The first one in a run is free of ads and later ones may ask you to watch one. Save it for a board you have properly searched. A glance at the other side of the board is often enough.

Shuffle appears when no words are left. It rearranges what remains so that you can go on. You can't use it to improve a board that is merely awkward, so don't count on it while planning.

A useful habit is to ask before each word whether the same tiles could make something longer. Often one extra letter is right there.`,
      },
      {
        title: 'Getting More Points from Each Move',
        content: `A few habits do more for your score than speed.

Put multipliers into long words. A 6-letter word is worth 100 points, and with a coin in it 300. The same coin in a 3-letter word makes 30. If a coin or a gem is on the board, look for the longest word that can reach it.

Chain the effects. A bomb can clear the tiles between two specials, and the drop may bring them together. You can't always see that coming, but checking where the specials will land takes a second and sometimes sets up the next word.

Play for position when there is nothing big to take. A short word that removes a bad cluster, or brings a vowel down to where the consonants are, may be the best move on the board even though it scores little.

Look for rarer words. They are how you earn gems, and a gem you earn now multiplies a word later.

And be steady. A run of decent 5- and 6-letter words will usually beat one spectacular play surrounded by 3-letter ones. If you want one thing to keep an eye on, make it your average word length.`,
      },
    ],
    faq: [
      {
        question: 'How does the combo system work in LexiClash Blast mode?',
        answer: 'Submit words one after another and your combo level rises. The window to find the next word is 6 seconds plus one for each level, up to 12. Each level adds bonus points, and longer words get a bigger bonus. At level 5, a 5-letter word gets 5 extra points and a 7-letter word gets 10.',
      },
      {
        question: 'What are tile effects in Blast mode?',
        answer: 'They are special tiles that change what a word does. Coins triple the score and give a move back. Gems multiply the word by 2 to 4, and the bigger ones clear tiles in a plus shape. Bombs clear a 3x3 area. Two specials in one word both count.',
      },
      {
        question: 'Is it better to find long words or keep combos going?',
        answer: 'Long words, when you can find them. A 6-letter word is worth 100 points and a 3-letter word 10, while the combo bonus adds only a few points. Use short words to hold the combo while you look for the next long one.',
      },
      {
        question: 'When should I use Blast moves like Shuffle and Hint?',
        answer: 'Save the hint for a board you have already searched, because each one takes 25 points off your score. Shuffle only appears when there are no words left, so there is no timing to get right.',
      },
    ],
    ctaText: 'Try Blast Mode',
    ctaLink: '/quick-play',
    backToGuides: 'Back to Guides',
  },
  he: {
    title: 'מצב בלאסט: איך הפסקתי לפחד מהקומבו והתחלתי לאהוב את הכאוס',
    heading: 'אסטרטגיה למצב בלאסט: קומבו, שרשראות וניקוד גבוה',
    subtitle: 'איך עובדים הקומבו, המטבעות, אבני החן והפצצות, ואיך להוציא יותר מכל מהלך.',
    category: 'אסטרטגיה',
    readTime: '6 דקות קריאה',
    authorName: 'אוהד פישר',
    authorBio: 'אני בונה את LexiClash, כולל מצב בלאסט.',
    quickTips: [
      'הסתכלו לפני שמחליקים. בכל גל יש מספר מוגבל של מהלכים, וכדאי שכל מילה תצדיק את עצמה.',
      'חשבו על המילה הבאה לפני שמגישים את הנוכחית. ככה הקומבו נמשך.',
      'מילים קצרות (3-4 אותיות) שומרות על הקומבו, אבל מילים ארוכות שוות הרבה יותר.',
      'מטבע מכפיל את המילה פי 3 ומחזיר מהלך. אבן חן מכפילה פי 2 עד 4. פצצה מנקה אזור 3x3.',
      'מילים בנות 6 אותיות ומעלה נותנות מהלכים נוספים, ומ-7 אותיות גם מנקות שורה.',
      'אתרו 3-4 מילים קלות לפני שמתחילים. זה נותן לכם מסלול המראה.',
      'אריחים שנוקו משאירים חור, והאותיות שמעליהם נופלות. דמיינו את הלוח אחרי הנפילה.',
    ],
    comboTable,
    sections: [
      {
        title: 'במה בלאסט שונה מהמצב הקלאסי',
        content: `מי שמגיע לבלאסט מהמצב הקלאסי עלול להתבלבל בסיבוב הראשון. הלוח לא נשאר במקום. כל מילה מסירה את האריחים שלה, האותיות שמעל נופלות לחורים, והלוח שקראתם לפני שנייה כבר לא קיים.

זה משנה את השאלה מהי מילה טובה. בקלאסי לוקחים מילה והאריחים נשארים למילה הבאה. בבלאסט כל אריח נוצל פעם אחת וזהו. בכל גל יש גם מספר מוגבל של מהלכים, כך שמילה מבוזבזת עולה לכם.

מתחת לכל זה רץ קומבו. מגישים מילה, ואחריה עוד אחת לפני שהטיימר נגמר, ורמת הקומבו עולה. כל רמה מוסיפה בונוס למילים הבאות.

ויש אריחים מיוחדים: מטבעות, אבני חן ופצצות. הם מכפילים מילה או מפוצצים חלק מהלוח, ורוב הניקוד הגבוה בבלאסט מגיע משימוש מכוון בהם. נעבור עליהם אחד אחד.`,
      },
      {
        title: 'איך מערכת הקומבו באמת עובדת',
        content: `ניקוד הבסיס של מילה תלוי באורך שלה, כמו במצב הקלאסי: 10 נקודות ל-3 אותיות, 20 ל-4, 50 ל-5, 100 ל-6, 200 ל-7, ו-500 מ-8 אותיות ומעלה.

הקומבו מתווסף לזה. המילה הראשונה שמה אתכם ברמה 1. עוד מילה בזמן ואתם ברמה 2, אחר כך 3, וכן הלאה. הזמן שיש לכם הוא 6 שניות ועוד שנייה לכל רמה, עד 12. כלומר החלון מתארך ככל שמטפסים, ויש זמן לחפש משהו טוב יותר מהמילה הקרובה בת 3 האותיות.

הבונוס הוא תוספת קבועה של נקודות, שגדלה עם הרמה ועם אורך המילה. ברמת קומבו 5, מילה בת 5 אותיות מקבלת עוד 5 נקודות ומילה בת 7 מקבלת 10. מילה בת 3 מקבלת נקודה אחת.

עכשיו החשבון פשוט. ברמה 5, מילה בת 3 אותיות שווה 11 נקודות ומילה בת 6 שווה 107. הקומבו הוא פרס על קצב, והוא לא מחליף אורך. השתמשו במילים קצרות כדי להחזיק את השרשרת בזמן שאתם מחפשים ארוכה, וכשרואים ארוכה, לוקחים אותה.`,
      },
      {
        title: 'מטבעות, אבני חן ופצצות',
        content: `האריחים המיוחדים נראים שונה משאר הלוח. כדאי ללמוד לזהות אותם מהר ולבנות מילים סביבם.

מטבע מכפיל פי 3 את המילה שהוא נמצא בה, מחזיר מהלך אחד ומוסיף לכם מטבעות. מטבע בתוך מילה ארוכה הוא מהמהלכים הטובים במצב הזה, אז אל תבזבזו אותו על מילה בת 3 אותיות אם רואים משהו גדול יותר.

אבני חן מגיעות ממילים טובות. מצאתם מילה נדירה יותר, ואבן חן יכולה להופיע על הלוח. כשמשתמשים בה במילה מאוחרת יותר היא מכפילה את הניקוד פי 2 עד 4, לפי הצבע. הגדולות גם מנקות אריחים בצורת צלב, ורובין מנקה שורה ועמודה שלמות.

פצצות מנקות אזור של 3x3 ויכולות להפעיל עוד פצצה אחת. הן שימושיות כשחלק מהלוח הוא גוש של עיצורים ששום מילה לא תשתמש בהם.

המהלכים החזקים ביותר שמים שני אריחים מיוחדים במילה אחת, ושני האפקטים נספרים. שני מטבעות באותה מילה, למשל, מכפילים אותה פי תשעה. מטבע ופצצה יחד מוסיפים הכפלה פי חמישה מעבר למטבע, ושתי פצצות מכפילות את המילה פי שניים. אם שני אריחים כאלה קרובים זה לזה, שווה להקדיש כמה שניות לחיפוש מילה שעוברת בשניהם.`,
      },
      {
        title: 'איך לשמור על שרשרת',
        content: `שרשראות טובות מתחילות במבט קדימה. בזמן שהמילה הנוכחית נבדקת והאריחים נופלים, העיניים כבר צריכות להיות על הבאה.

דרך פשוטה להתאמן היא חיץ של שלוש מילים. לפני שמגישים משהו, מוצאים שלוש מילים אפשריות. מגישים את הראשונה ובודקים שהשנייה שרדה את הנפילה. עד שהלוח נרגע אתם כבר בוחרים בין מילים במקום לחפש אחת.

גם קצב עוזר. מילה קצרה כדי להחזיק את הקומבו, אחריה ארוכה בשביל הנקודות, ושוב קצרה בזמן שמסתכלים מסביב.

שמרו מילת חירום: מילה קלה אחת בקצה הלוח, רחוק מהאריחים שאתם משתמשים בהם עכשיו. אם נתקעתם, היא קונה לכם עוד חלון קומבו.

קומבו נשבר, וזה בסדר. הבונוס שהלך קטן לעומת מה שמביאה מילה ארוכה אחת. עצרו רגע, מצאו שלוש מילות פתיחה חדשות והמשיכו. מילה גרועה שנזרקה רק כדי להציל שרשרת עולה לכם גם מהלך וגם אותיות טובות.`,
      },
      {
        title: 'מהלכי בלאסט: תפסיקו לבזבז אותם',
        content: `מהלכים הם התקציב של הגל. מילה עולה מהלך אחד, בין שיש בה שלוש אותיות ובין שיש בה שמונה, וזאת הסיבה הטובה ביותר לשחק מילים ארוכות.

מילים ארוכות גם מחזירות מהלכים: אחד נוסף על 6 אותיות, שניים על 7, שלושה על 8 או 9, וארבעה מ-10 ומעלה. מטבע במילה נותן עוד אחד. מהלכים שנשארו כשהלוח מתנקה הופכים לנקודות בונוס.

במשחק יחיד יש רמז החל מגל 6. הוא מדגיש מילה לכמה שניות ומוריד 25 נקודות מהניקוד. הראשון בכל ריצה ניתן בלי פרסומת, ולפני הבאים אולי תתבקשו לצפות באחת. שמרו אותו ללוח שכבר חיפשתם בו ברצינות.

ערבוב מופיע כשלא נשארו מילים. הוא מסדר מחדש את מה שיש כדי שאפשר יהיה להמשיך. אי אפשר להשתמש בו כדי לשפר לוח שסתם לא נוח, אז אל תבנו עליו בתכנון.

הרגל טוב הוא לשאול לפני כל מילה אם אפשר להוציא מאותם אריחים משהו ארוך יותר. לעתים קרובות האות הנוספת נמצאת ממש שם.`,
      },
      {
        title: 'איך להוציא יותר נקודות מכל מהלך',
        content: `כמה הרגלים תורמים לניקוד יותר ממהירות.

שימו מכפילים במילים ארוכות. מילה בת 6 אותיות שווה 100 נקודות, ועם מטבע 300. אותו מטבע במילה בת 3 אותיות נותן 30. אם יש על הלוח מטבע או אבן חן, חפשו את המילה הארוכה ביותר שמגיעה אליהם.

שרשרו אפקטים. פצצה יכולה לנקות את האריחים שבין שני מיוחדים, והנפילה אולי תקרב ביניהם. לא תמיד רואים את זה מראש, אבל בדיקה של מקום הנחיתה לוקחת שנייה ולפעמים מכינה את המילה הבאה.

כשאין משהו גדול, שחקו על מיקום. מילה קצרה שמסירה גוש גרוע, או מורידה תנועה למקום שבו נמצאים העיצורים, יכולה להיות המהלך הטוב ביותר גם אם היא שווה מעט.

חפשו מילים נדירות יותר. מהן מגיעות אבני החן, ואבן שהרווחתם עכשיו מכפילה מילה בהמשך.

ותהיו עקביים. רצף של מילים סבירות בנות 5 ו-6 אותיות ינצח בדרך כלל מהלך אחד מרהיב שמוקף במילים בנות 3. אם רוצים לעקוב אחרי דבר אחד, שיהיה זה אורך המילה הממוצע.`,
      },
    ],
    faq: [
      {
        question: 'איך עובדת מערכת הקומבו במצב בלאסט של לקסיקלאש?',
        answer: 'מגישים מילים בזו אחר זו ורמת הקומבו עולה. יש לכם 6 שניות למצוא את המילה הבאה, ועוד שנייה לכל רמה, עד 12. כל רמה מוסיפה נקודות בונוס, ומילים ארוכות מקבלות בונוס גדול יותר. ברמה 5, מילה בת 5 אותיות מקבלת עוד 5 נקודות ומילה בת 7 מקבלת 10.',
      },
      {
        question: 'מהם אפקטי האריחים במצב בלאסט?',
        answer: 'אלה אריחים מיוחדים שמשנים את מה שמילה עושה. מטבע מכפיל את הניקוד פי 3 ומחזיר מהלך. אבן חן מכפילה פי 2 עד 4, והגדולות מנקות אריחים בצורת צלב. פצצה מנקה אזור 3x3. שני אריחים מיוחדים במילה אחת נספרים שניהם.',
      },
      {
        question: 'עדיף למצוא מילים ארוכות או לשמור על קומבו?',
        answer: 'מילים ארוכות, כשמוצאים אותן. מילה בת 6 אותיות שווה 100 נקודות ומילה בת 3 שווה 10, ובונוס הקומבו מוסיף רק כמה נקודות. השתמשו במילים קצרות כדי להחזיק את הקומבו בזמן שמחפשים את הארוכה הבאה.',
      },
      {
        question: 'מתי כדאי להשתמש במהלכי בלאסט כמו ערבוב ורמז?',
        answer: 'את הרמז שמרו ללוח שכבר חיפשתם בו, כי כל רמז מוריד 25 נקודות. ערבוב מופיע רק כשלא נשארו מילים, כך שאין מה לתזמן.',
      },
    ],
    ctaText: 'יאללה לנסות בלאסט',
    ctaLink: '/quick-play',
    backToGuides: 'חזרה למדריכים',
  },
  sv: {
    title: 'Blast-läge: Kombos, Kedjor och Hur Jag Slutade Choka på Nivå 7',
    heading: 'Strategi för Blast-läget: kombon, kedjor och höga poäng',
    subtitle: 'Så fungerar kombon, mynten, ädelstenarna och bomberna, och så får du ut mer av varje drag.',
    category: 'Strategi',
    readTime: '9 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Jag bygger LexiClash, Blast-läget inräknat.',
    quickTips: [
      'Titta innan du sveper. Varje våg har ett begränsat antal drag, så varje ord ska göra nytta.',
      'Ha nästa ord klart i huvudet innan du skickar det här. Det håller kombon i gång.',
      'Korta ord (3-4 bokstäver) håller kombon vid liv, men långa ord ger mycket mer poäng.',
      'Mynt tredubblar ett ord och ger ett drag tillbaka. Ädelstenar ger 2 till 4 gånger poängen. Bomber rensar 3x3.',
      'Ord på 6 bokstäver eller mer ger extra drag, och från 7 rensas också en rad.',
      'Hitta 3-4 lätta ord innan du börjar. Då har du en startsträcka.',
      'Rensade brickor lämnar hål och bokstäverna ovanför faller ner. Föreställ dig brädet efter fallet.',
    ],
    comboTable,
    sections: [
      {
        title: 'Så skiljer sig Blast från Klassiskt läge',
        content: `Den som kommer till Blast från Klassiskt läge kan bli förvirrad i första rundan. Brädet ligger inte still. Varje ord du spelar tar bort sina brickor, bokstäverna ovanför faller ner i hålen, och brädet du läste för en sekund sedan finns inte längre.

Det ändrar vad som är ett bra ord. I Klassiskt läge tar du ett ord och brickorna ligger kvar till nästa. I Blast används varje bricka en enda gång. En våg har dessutom ett begränsat antal drag, så ett slösat ord kostar något.

Under allt detta löper en kombo. Skicka ett ord och sedan ett till innan timern går ut, så stiger kombonivån. Varje nivå ger en bonus på orden som följer.

Och så finns specialbrickorna: mynt, ädelstenar och bomber. De multiplicerar ett ord eller spränger en del av brädet, och de flesta höga poäng i Blast kommer av att man använder dem med flit. Vi tar dem en i taget.`,
      },
      {
        title: 'Hur kombosystemet faktiskt fungerar',
        content: `Grundpoängen beror på ordets längd, precis som i Klassiskt läge: 10 poäng för 3 bokstäver, 20 för 4, 50 för 5, 100 för 6, 200 för 7 och 500 från 8 bokstäver.

Kombon läggs ovanpå. Första ordet ger nivå 1. Hittar du ett till i tid är du på nivå 2, sedan 3 och så vidare. Du har 6 sekunder plus en till för varje nivå, upp till 12. Fönstret blir alltså längre när du klättrar, och du hinner leta efter något bättre än närmaste trebokstavsord.

Bonusen är ett fast antal poäng som växer med nivån och med ordets längd. På kombonivå 5 får ett ord på 5 bokstäver 5 extra poäng och ett på 7 får 10. Ett ord på 3 bokstäver får 1.

Räkna på det. På nivå 5 är ett ord på 3 bokstäver värt 11 poäng och ett på 6 bokstäver värt 107. Kombon belönar att du håller rytmen, men den ersätter inte längd. Använd korta ord för att hålla kedjan medan du letar efter ett långt, och ta det långa när du ser det.`,
      },
      {
        title: 'Mynt, ädelstenar och bomber',
        content: `Specialbrickorna ser annorlunda ut än resten av brädet. Lär dig att känna igen dem snabbt och att bygga ord runt dem.

Mynt tredubblar poängen för ordet de ligger i, ger tillbaka ett drag och lägger mynt till din samling. Ett mynt i ett långt ord är ett av de bästa dragen i läget, så slösa inte bort det på ett trebokstavsord om du ser något större.

Ädelstenar får du av bra ord. Hittar du ett ovanligare ord kan en ädelsten landa på brädet. I ett senare ord multiplicerar den poängen med 2 till 4 beroende på färg. De större rensar också brickor i ett kors, och en rubin tar hela sin rad och kolumn.

Bomber rensar ett område på 3x3 och kan utlösa en bomb till. De är användbara när en del av brädet är en klump konsonanter som inget ord kommer att använda.

De starkaste dragen har två specialbrickor i samma ord, och båda effekterna räknas. Två mynt i ett ord ger till exempel nio gånger poängen. Ett mynt och en bomb ger fem gånger till utöver myntet, och två bomber dubblar ordet. Ligger två specialbrickor nära varandra är det värt några sekunder att leta efter ett ord som går genom båda.`,
      },
      {
        title: 'Håll i gång kedjan',
        content: `Bra kedjor börjar med att titta framåt. Medan ordet kontrolleras och brickorna faller ska ögonen redan vara på nästa.

Ett enkelt sätt att öva är en buffert på tre ord. Innan du skickar något letar du upp tre ord du skulle kunna spela. Skicka det första. Kolla att det andra överlevde fallet. När brädet har lugnat sig väljer du mellan ord i stället för att leta efter ett.

Rytm hjälper också. Spela ett snabbt kort ord för att hålla kombon, sedan ett längre för poängen och sedan ett kort igen medan du ser dig om. Kort, långt, kort, långt.

Ha ett nödord i reserv: ett lätt ord i kanten av brädet, långt från brickorna du använder just nu. Står det still i huvudet köper det dig ett nytt kombofönster.

Kombos går sönder, och det gör inget. Bonusen du förlorar är liten jämfört med vad ett bra långt ord ger. Stanna upp, hitta tre nya startord och kör igen. Ett dåligt ord som bara ska rädda kedjan kostar dig ett drag och några användbara bokstäver.`,
      },
      {
        title: 'Blast-drag: sluta slösa bort dem',
        content: `Dragen är vågens budget. Ett ord kostar ett drag, vare sig det har tre bokstäver eller åtta, och det är det bästa argumentet för att spela längre ord.

Långa ord ger också drag tillbaka: ett extra för 6 bokstäver, två för 7, tre för 8 eller 9 och fyra från 10. Ett mynt i ordet ger ett till. Drag som är kvar när brädet är rensat blir bonuspoäng.

När du spelar ensam finns en ledtråd från våg 6. Den markerar ett ord i några sekunder och drar 25 poäng. Den första i en omgång är reklamfri, och för de följande kan du behöva titta på en annons. Spara den till ett bräde som du verkligen har letat igenom.

Blanda dyker upp när det inte finns några ord kvar. Då ordnas resten om så att du kan fortsätta. Du kan inte använda det för att förbättra ett bräde som bara är besvärligt, så räkna inte med det när du planerar.

En bra vana är att före varje ord fråga sig om samma brickor räcker till något längre. Ofta ligger den extra bokstaven precis intill.`,
      },
      {
        title: 'Få ut mer poäng av varje drag',
        content: `Några vanor gör mer för poängen än snabbhet.

Lägg multiplikatorerna i långa ord. Ett ord på 6 bokstäver är värt 100 poäng, och med ett mynt 300. Samma mynt i ett trebokstavsord ger 30. Finns det ett mynt eller en ädelsten på brädet letar du efter det längsta ordet som når dit.

Kedja effekterna. En bomb kan rensa brickorna mellan två specialbrickor, och fallet kan föra ihop dem. Det går inte alltid att förutse, men det tar en sekund att kolla var de landar, och ibland har du nästa ord klart.

Spela för läget när det inte finns något stort att ta. Ett kort ord som tar bort en dålig klump, eller för ner en vokal till konsonanterna, kan vara det bästa draget på brädet trots att det ger få poäng.

Leta efter ovanligare ord. Det är så du får ädelstenar, och en ädelsten du får nu multiplicerar ett ord senare.

Och var jämn. En rad hyggliga ord på 5 och 6 bokstäver slår oftast ett enda spektakulärt drag omgivet av trebokstavsord. Vill du hålla koll på en enda sak, välj den genomsnittliga ordlängden.`,
      },
    ],
    faq: [
      {
        question: 'Hur fungerar kombosystemet i Blast-läget i LexiClash?',
        answer: 'Skicka ord efter varandra så stiger kombonivån. Du har 6 sekunder på dig att hitta nästa ord, plus en för varje nivå, upp till 12. Varje nivå ger bonuspoäng, och längre ord får större bonus. På nivå 5 får ett ord på 5 bokstäver 5 extra poäng och ett på 7 får 10.',
      },
      {
        question: 'Vad är specialbrickor i Blast-läget?',
        answer: 'Det är brickor som ändrar vad ett ord gör. Mynt tredubblar poängen och ger ett drag tillbaka. Ädelstenar multiplicerar ordet med 2 till 4, och de större rensar brickor i ett kors. Bomber rensar 3x3. Två specialbrickor i samma ord räknas båda.',
      },
      {
        question: 'Är det bättre att hitta långa ord eller hålla kombon i gång?',
        answer: 'Långa ord, när du hittar dem. Ett ord på 6 bokstäver är värt 100 poäng och ett på 3 är värt 10, medan kombobonusen bara ger några få poäng. Använd korta ord för att hålla kombon medan du letar efter nästa långa.',
      },
      {
        question: 'När ska jag använda Blast-drag som Blanda och Ledtråd?',
        answer: 'Spara ledtråden till ett bräde du redan har letat igenom, för varje ledtråd drar 25 poäng. Blanda dyker bara upp när det inte finns några ord kvar, så där finns ingen tajming att tänka på.',
      },
    ],
    ctaText: 'Testa Blast-läge',
    ctaLink: '/quick-play',
    backToGuides: 'Tillbaka till guider',
  },
  ja: {
    title: 'ブラストモード攻略：コンボと爆発とハイスコアの話',
    heading: 'ブラストモード攻略：コンボ、連鎖、ハイスコア',
    subtitle: 'コンボ、コイン、宝石、ボムの仕組みと、1手を無駄にしない進め方をまとめました。',
    category: '攻略',
    readTime: '9分で読める',
    authorName: 'オハド・フィッシャー',
    authorBio: 'LexiClashを作っています。ブラストモードもその一部です。',
    quickTips: [
      'なぞる前に見渡しましょう。ウェーブごとに手数が限られているので、1語ずつ大事に使います。',
      '今の単語を送信する前に、次の単語を決めておきましょう。コンボが続きやすくなります。',
      '短い単語（3-4文字）はコンボをつなぎますが、得点は長い単語のほうがずっと高いです。',
      'コインは得点3倍で手数+1。宝石は2〜4倍。ボムは3x3エリアをクリアします。',
      '6文字以上の単語で手数が増え、7文字以上なら1行もクリアします。',
      '始める前に簡単な単語を3-4個見つけておきましょう。助走になります。',
      '消えたタイルの上にある文字は下に落ちます。落ちた後のボードを思い浮かべましょう。',
    ],
    comboTable,
    sections: [
      {
        title: 'ブラストモードとクラシックモードの違い',
        content: `クラシックモードからブラストに来ると、最初のラウンドは戸惑うかもしれません。ボードがじっとしていないからです。単語を作るたびに使ったタイルが消え、上の文字が隙間に落ちてきて、さっきまで読んでいたボードはもうありません。

すると、良い単語の基準も変わります。クラシックでは、単語を取っても同じタイルを次の単語に使えます。ブラストでは、タイルは一度使えば終わりです。しかもウェーブごとに手数が限られているので、無駄な単語はそのまま損になります。

その裏でコンボも動いています。単語を送信し、時間が切れる前に次を送信すると、コンボレベルが上がります。レベルが上がるほど、続く単語にボーナスが付きます。

そして特殊タイル。コイン、宝石、ボムの3種類です。単語の得点を何倍にもしたり、ボードの一部を吹き飛ばしたりします。ブラストの高得点の多くは、これを狙って使うことから生まれます。順番に見ていきましょう。`,
      },
      {
        title: 'コンボシステムの仕組み',
        content: `単語の基本点は、クラシックモードと同じく文字数で決まります。3文字は10点、4文字は20点、5文字は50点、6文字は100点、7文字は200点、8文字以上は500点です。

コンボはその上に加わります。最初の単語でレベル1。時間内に次を見つけるとレベル2、さらに3と上がっていきます。持ち時間は6秒に、1レベルごとに1秒を足した長さで、最大12秒。つまり上がるほど余裕ができるので、手近な3文字より良い単語を探す時間があります。

ボーナスは固定の点数で、レベルと文字数に応じて増えます。コンボレベル5なら、5文字の単語に5点、7文字の単語に10点。3文字の単語には1点です。

計算してみましょう。レベル5のとき、3文字の単語は11点、6文字の単語は107点です。コンボはリズムを保ったごほうびで、文字数の代わりにはなりません。長い単語を探す間は短い単語でつなぎ、見つけたら長いほうを取りましょう。`,
      },
      {
        title: 'コイン、宝石、ボムの使い方',
        content: `特殊タイルは、ほかのタイルと見た目が違います。すぐに見分けて、それを通る単語を組み立てられるようになりましょう。

コイン：入っている単語の得点が3倍になり、手数が1つ戻り、コインも手に入ります。長い単語にコインを入れるのは、このモードで最も強い手の一つです。もっと大きな単語が見えているなら、3文字の単語で使ってしまうのはもったいないです。

宝石：良い単語を作ると出てきます。珍しめの単語を見つけると、ボードに宝石が現れることがあります。あとの単語で使うと、色に応じて得点が2〜4倍。大きい宝石はまわりを十字にクリアし、ルビーは縦横の列を丸ごと消します。

ボム：3x3エリアをクリアし、もう1つのボムを誘爆させることもあります。どの単語にも使えそうにない子音のかたまりがあるときに便利です。

いちばん強いのは、1つの単語に特殊タイルを2つ入れる手です。効果は両方とも有効。たとえばコイン2枚なら得点は9倍になります。コインと爆弾の組み合わせなら、コインの分にさらに5倍。爆弾2つなら2倍です。特殊タイルが近くに2つあったら、数秒かけてでも両方を通る単語を探してみましょう。`,
      },
      {
        title: 'チェーンを続けるコツ',
        content: `良いチェーンは、先を見ることから始まります。今の単語が判定され、タイルが落ちている間に、目はもう次の単語に向けておきましょう。

練習しやすいのが「3単語バッファ」です。送信する前に、使えそうな単語を3つ見つけておきます。1つ目を送信し、2つ目が落下の後も残っているかを確認。ボードが落ち着くころには、単語を探すのではなく選ぶ状態になっています。

リズムも役に立ちます。短い単語でコンボをつなぎ、長い単語で点を取り、また短い単語をはさみながら次を探す。短、長、短、長です。

非常用の単語も1つ取っておきましょう。今使っているタイルから離れた、端のほうの簡単な単語がおすすめです。頭が真っ白になっても、それでコンボの時間を稼げます。

コンボは切れます。切れてもかまいません。失うボーナスは、良い長い単語1つの得点に比べれば小さいものです。ひと息ついて、新しい単語を3つ見つけて再開しましょう。チェーンを守るためだけに弱い単語を使うと、手数も使える文字も減ってしまいます。`,
      },
      {
        title: '手数の無駄遣いをやめよう',
        content: `手数はウェーブの予算です。3文字でも8文字でも、使う手数は1つ。長い単語を狙う一番の理由がこれです。

長い単語は手数も返してくれます。6文字で1つ、7文字で2つ、8〜9文字で3つ、10文字以上で4つ。コインが入っていればさらに1つ増えます。ボードをクリアしたときに残った手数は、ボーナス点になります。

ヒントは、1人プレイのウェーブ6から使えます。単語を数秒間光らせてくれる代わりに、スコアから25点引かれます。1回目は広告なしで使え、2回目以降は広告の視聴が必要になることがあります。しっかり探したあとのボードまで取っておきましょう。

シャッフルは、作れる単語がなくなったときに出てきます。残ったタイルを並べ替えて、続けられるようにする機能です。やりにくいだけのボードを良くするためには使えないので、当てにせずに計画しましょう。

単語を送信する前に、「同じタイルでもっと長くできないか」と考える習慣をつけるのがおすすめです。あと1文字がすぐ隣にあることはよくあります。`,
      },
      {
        title: '1手ごとの得点を増やすコツ',
        content: `スコアに効くのは、速さよりもいくつかの習慣です。

倍率は長い単語に使うこと。6文字の単語は100点、コインが入れば300点。同じコインを3文字の単語に使うと30点です。コインや宝石があったら、そこに届くいちばん長い単語を探しましょう。

効果をつなげること。ボムで2つの特殊タイルの間が消え、落下で隣同士になることがあります。いつも読めるわけではありませんが、どこに落ちるかを確かめるのは1秒ですみ、次の単語の準備になることもあります。

大きな単語がないときは、配置のために打つこと。じゃまなかたまりを消す単語や、母音を子音のそばまで落とす短い単語は、点は低くてもその場で最善の一手になりえます。

珍しめの単語を探すこと。宝石はそこから手に入り、今もらった宝石が後の単語を何倍にもしてくれます。

そして安定させること。5〜6文字の単語を着実に続けるほうが、派手な一手のまわりを3文字で埋めるより、たいてい上に行きます。1つだけ気にするなら、単語の平均の長さを見ましょう。`,
      },
    ],
    faq: [
      {
        question: 'LexiClashブラストモードのコンボシステムってどういう仕組み？',
        answer: '単語を続けて送信するとコンボレベルが上がります。次の単語までの持ち時間は6秒に1レベルごとに1秒を足した長さで、最大12秒です。レベルごとにボーナス点が付き、長い単語ほど大きくなります。レベル5なら5文字の単語に5点、7文字の単語に10点です。',
      },
      {
        question: 'ブラストモードのタイルエフェクトって何？',
        answer: '単語の効果を変える特殊タイルです。コインは得点を3倍にして手数を1つ戻します。宝石は得点を2〜4倍にし、大きいものは十字にタイルを消します。ボムは3x3エリアをクリアします。1つの単語に2つ入れると両方とも有効です。',
      },
      {
        question: '長い単語を探すのとコンボを維持するの、どっちが大事？',
        answer: '見つかるなら長い単語です。6文字は100点、3文字は10点で、コンボのボーナスは数点しか増えません。短い単語でコンボをつなぎながら、次の長い単語を探しましょう。',
      },
      {
        question: 'シャッフルやヒントはいつ使うべき？',
        answer: 'ヒントは1回につき25点引かれるので、しっかり探したあとに使いましょう。シャッフルは作れる単語がなくなったときだけ出てくるので、タイミングを考える必要はありません。',
      },
    ],
    ctaText: 'ブラストモードやってみよう',
    ctaLink: '/quick-play',
    backToGuides: 'ガイドに戻る',
  },
  es: {
    title: 'Modo Blast: Combos, cadenas y cómo dejé de ser malísimo',
    heading: 'Estrategia para el modo Blast: combos, cadenas y puntuaciones altas',
    subtitle: 'Cómo funcionan el combo, las monedas, las gemas y las bombas, y cómo sacar más de cada movimiento.',
    category: 'Estrategia',
    readTime: '9 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Desarrollo LexiClash, modo Blast incluido.',
    quickTips: [
      'Mira antes de deslizar. En cada oleada los movimientos son limitados, así que cada palabra cuenta.',
      'Ten pensada la siguiente palabra antes de mandar esta. Así el combo sigue.',
      'Las palabras cortas (3-4 letras) mantienen el combo, pero las largas puntúan mucho más.',
      'Las monedas triplican una palabra y devuelven un movimiento. Las gemas la multiplican de 2 a 4. Las bombas limpian 3x3.',
      'Las palabras de 6 letras o más dan movimientos extra, y desde 7 también limpian una fila.',
      'Localiza 3-4 palabras fáciles antes de empezar. Te sirven de pista de despegue.',
      'Las fichas limpiadas dejan huecos y las letras de arriba caen. Imagina el tablero después de la caída.',
    ],
    comboTable,
    sections: [
      {
        title: 'En qué se diferencia Blast del modo Clásico',
        content: `Si llegas a Blast desde el modo Clásico, la primera ronda puede desconcertar. El tablero no se queda quieto. Cada palabra que juegas quita sus fichas, las letras de arriba caen en los huecos, y el tablero que leías hace un segundo ya no existe.

Eso cambia qué es una buena palabra. En Clásico tomas una palabra y las fichas siguen ahí para la próxima. En Blast cada ficha se gasta una sola vez. Además, cada oleada tiene un número limitado de movimientos, así que una palabra desperdiciada sale cara.

Por debajo corre un combo. Manda una palabra y luego otra antes de que se acabe el tiempo, y tu nivel de combo sube. Cada nivel suma un bono a las palabras que siguen.

Y están las fichas especiales: monedas, gemas y bombas. Multiplican una palabra o revientan parte del tablero, y la mayoría de los puntajes altos en Blast viene de usarlas a propósito. Vamos una por una.`,
      },
      {
        title: 'Cómo funciona realmente el sistema de combos',
        content: `El puntaje base depende de la longitud de la palabra, igual que en el modo Clásico: 10 puntos por 3 letras, 20 por 4, 50 por 5, 100 por 6, 200 por 7 y 500 a partir de 8.

El combo se suma a eso. La primera palabra te pone en nivel 1. Si encuentras otra a tiempo pasas al 2, luego al 3, y así. Tienes 6 segundos más uno por cada nivel, hasta 12. Es decir, la ventana se alarga a medida que subes, y te da margen para buscar algo mejor que la primera palabra de 3 letras.

El bono es una cantidad fija de puntos que crece con el nivel y con la longitud. En combo nivel 5, una palabra de 5 letras recibe 5 puntos extra y una de 7 recibe 10. Una de 3 letras recibe 1.

Haz la cuenta. En nivel 5, una palabra de 3 letras vale 11 puntos y una de 6 vale 107. El combo premia que mantengas el ritmo, pero no sustituye a la longitud. Usa palabras cortas para sostener la cadena mientras buscas una larga, y toma la larga en cuanto la veas.`,
      },
      {
        title: 'Monedas, gemas y bombas',
        content: `Las fichas especiales se distinguen del resto del tablero. Aprende a reconocerlas rápido y a construir palabras alrededor de ellas.

Las monedas triplican el puntaje de la palabra en la que están, devuelven un movimiento y suman monedas a tu total. Una moneda en una palabra larga es una de las mejores jugadas del modo, así que no la gastes en una de 3 letras si ves algo más grande.

Las gemas se ganan con buenas palabras. Si encuentras una menos común, puede caer una gema en el tablero. Cuando la usas en una palabra posterior, multiplica el puntaje de 2 a 4 según el color. Las más grandes también limpian fichas en forma de cruz, y un rubí se lleva su fila y su columna enteras.

Las bombas limpian un área de 3x3 y pueden activar una más. Vienen bien cuando una parte del tablero es un montón de consonantes que ninguna palabra va a usar.

Las jugadas más fuertes meten dos especiales en una palabra, y los dos efectos cuentan. Dos monedas en la misma palabra, por ejemplo, la multiplican por nueve. Una moneda con una bomba la multiplica por cinco además de lo que da la moneda, y dos bombas la duplican. Si hay dos especiales cerca, vale la pena dedicar unos segundos a buscar una palabra que pase por ambas.`,
      },
      {
        title: 'Cómo mantener una cadena',
        content: `Las buenas cadenas nacen de mirar hacia adelante. Mientras la palabra actual se comprueba y las fichas caen, tus ojos ya deberían estar en la siguiente.

Una forma sencilla de practicarlo es la reserva de tres palabras. Antes de mandar nada, encuentra tres que podrías jugar. Manda la primera. Comprueba que la segunda sobrevivió a la caída. Cuando el tablero se calma, estás eligiendo entre palabras en vez de buscar una.

El ritmo también ayuda. Una corta para sostener el combo, una larga para los puntos y otra corta mientras miras alrededor. Corta, larga, corta, larga.

Ten también una palabra de emergencia: una fácil en el borde del tablero, lejos de las fichas que estás usando. Si te quedas en blanco, te da otra ventana de combo.

Los combos se rompen y no pasa nada. El bono que pierdes es pequeño al lado de lo que da una buena palabra larga. Para un momento, encuentra tres palabras nuevas y vuelve a empezar. Mandar una mala solo para salvar la cadena también te cuesta un movimiento y unas cuantas letras útiles.`,
      },
      {
        title: 'Leer un tablero que no para de moverse',
        content: `En modo Clásico el tablero te espera. En Blast se mueve después de cada palabra y hay que volver a leerlo.

La regla básica es la gravedad. Cuando se limpian fichas, cae todo lo que tenían encima. Desde arriba no entra nada nuevo, así que el tablero se va vaciando a lo largo de la oleada.

Eso te permite planear. Una palabra jugada cerca de la parte superior mueve muy poco, y las que habías visto más abajo siguen en su sitio. Una jugada cerca del fondo desplaza todas las columnas que tiene encima. Si tienes una palabra lista abajo, juega antes la de arriba. Si ya nada conecta, limpia algo del fondo y mira qué letras se juntan.

Intenta imaginar el tablero después de la caída. Dos letras separadas por una fila quedan vecinas cuando desaparece la ficha de en medio. Con algo de práctica puedes preparar una palabra que todavía no está.

Vigila también lo que va quedando. Casi todas las palabras necesitan vocales, y una oleada es difícil de terminar cuando solo quedan consonantes. Si puedes usar ahora una letra rebelde en una palabra que ibas a jugar de todos modos, hazlo mientras aún tiene vecinas.`,
      },
      {
        title: 'Movimientos Blast: deja de desperdiciarlos',
        content: `Los movimientos son el presupuesto de la oleada. Una palabra cuesta un movimiento, tenga tres letras u ocho, y ese es el mejor argumento para jugar palabras largas.

Las largas además devuelven movimientos: uno extra por 6 letras, dos por 7, tres por 8 o 9 y cuatro desde 10. Una moneda en la palabra te da otro. Los movimientos que te sobran al limpiar el tablero se convierten en puntos de bono.

Cuando juegas en solitario, hay una pista disponible desde la oleada 6. Resalta una palabra durante unos segundos y te quita 25 puntos. La primera de cada partida no lleva anuncio, y para las siguientes puede que tengas que ver uno. Guárdala para un tablero que ya hayas revisado a fondo.

Mezclar aparece cuando no quedan palabras. Reordena lo que hay para que puedas continuar. No sirve para mejorar un tablero que solo es incómodo, así que no cuentes con ello al planear.

Un buen hábito es preguntarte antes de cada palabra si con las mismas fichas sale algo más largo. Muchas veces la letra que falta está justo al lado.`,
      },
      {
        title: 'Cómo sacar más puntos de cada movimiento',
        content: `Unos cuantos hábitos hacen más por tu puntaje que la velocidad.

Pon los multiplicadores en palabras largas. Una de 6 letras vale 100 puntos, y con una moneda, 300. La misma moneda en una de 3 letras da 30. Si hay una moneda o una gema en el tablero, busca la palabra más larga que llegue hasta ella.

Encadena los efectos. Una bomba puede limpiar las fichas que separan dos especiales, y la caída puede juntarlas. No siempre se ve venir, pero comprobar dónde van a caer lleva un segundo y a veces te deja lista la siguiente palabra.

Juega por posición cuando no haya nada grande que tomar. Una palabra corta que quita un grupo malo, o que baja una vocal hasta donde están las consonantes, puede ser la mejor jugada aunque puntúe poco.

Busca palabras menos comunes. Con ellas se ganan las gemas, y una gema que ganas ahora multiplica una palabra más adelante.

Y sé constante. Una serie de palabras decentes de 5 y 6 letras suele ganarle a una jugada espectacular rodeada de palabras de 3. Si quieres vigilar una sola cosa, que sea la longitud media de tus palabras.`,
      },
    ],
    faq: [
      {
        question: '¿Cómo funciona el sistema de combos en el modo Blast de LexiClash?',
        answer: 'Manda palabras una tras otra y tu nivel de combo sube. Tienes 6 segundos para encontrar la siguiente, más uno por cada nivel, hasta 12. Cada nivel suma puntos de bono, y las palabras largas reciben un bono mayor. En nivel 5, una de 5 letras recibe 5 puntos extra y una de 7 recibe 10.',
      },
      {
        question: '¿Qué son los efectos de fichas en modo Blast?',
        answer: 'Son fichas especiales que cambian lo que hace una palabra. Las monedas triplican el puntaje y devuelven un movimiento. Las gemas multiplican la palabra de 2 a 4, y las más grandes limpian fichas en forma de cruz. Las bombas limpian un área de 3x3. Si metes dos especiales en una palabra, cuentan las dos.',
      },
      {
        question: '¿Es mejor encontrar palabras largas o mantener combos?',
        answer: 'Palabras largas, cuando las encuentres. Una de 6 letras vale 100 puntos y una de 3 vale 10, mientras que el bono de combo solo suma unos pocos puntos. Usa las cortas para sostener el combo mientras buscas la próxima larga.',
      },
      {
        question: '¿Cuándo debo usar movimientos Blast como Mezclar y Pista?',
        answer: 'Guarda la pista para un tablero que ya hayas revisado, porque cada una te quita 25 puntos. Mezclar solo aparece cuando no quedan palabras, así que no hay que pensar en el momento.',
      },
    ],
    ctaText: 'Prueba el modo Blast',
    ctaLink: '/quick-play',
    backToGuides: 'Volver a guías',
  },
};
