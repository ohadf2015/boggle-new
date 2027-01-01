// Article content — "Ohad Fisher" persona
// Each language is culturally adapted, NOT translated

export type LocaleContent = {
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  sections: Array<{
    title?: string;
    content: string;
  }>;
  backToBlog: string;
  tryDaily: string;
  practice: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'Playing Word Games in Hebrew: The Beautiful Chaos of Right-to-Left',
    subtitle: 'Root systems, missing vowels, and why designing a word game for Hebrew is like solving a puzzle inside a puzzle.',
    category: 'Language',
    readTime: '7 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Makes LexiClash, plays it in more than one language, and still gets excited every time three random letters turn out to be a root.',
    sections: [
      {
        content: `Hebrew word games work differently from English ones. I wouldn't call them harder or easier. The language is built in another way, and you notice it as soon as you look at a grid.

In English, you scan for letter patterns you already know. C-A-T. T-H-E. After enough rounds it feels automatic.

In Hebrew, you're doing a few other things at once. You read from right to left. Most of the vowels aren't written, so you supply them yourself. And three letters that look random may turn out to be a root, which connects them to a whole group of other words.

That last part is what makes Hebrew so much fun to play. Once you know how roots and patterns fit together, finding one word gives you a hint about the next. A textbook can explain the idea in a page, but a letter grid makes you use it, over and over, with a clock running.

This article is for three kinds of readers: native speakers who are curious about how their own language behaves in a game, learners who want to get better, and designers who wonder what it takes to build a word game that runs from right to left. I work on one of those games, so the design part comes from real bugs.`,
      },
      {
        title: 'The shoresh system: three letters open a family of words',
        content: `The first thing to know is the shoresh (שורש), the root. Most Hebrew roots have three consonants, and they carry a general meaning.

In English, "cat" and "catalog" have nothing to do with each other. In Hebrew, verbs and a great many nouns are made by putting a root into a pattern, called a mishkal for nouns. Change the pattern and you get a related word.

Take כ-ת-ב (K-T-V), which has to do with writing:
- כָּתַב (katav): he wrote
- כּוֹתֵב (kotev): writes, or is writing
- כְּתִיבָה (ktiva): the act of writing
- מִכְתָּב (mikhtav): a letter you send
- כַּתָּב (katav): a reporter
- כְּתוֹבֶת (ktovet): an address
- הַכְתָּבָה (hakhtava): dictation

Seven words from three letters. Without vowel marks, "he wrote" and "reporter" are spelled exactly the same, כתב, so on a letter grid those two count as one.

There's good evidence that roots matter to Hebrew readers. In [a 1997 study](https://doi.org/10.1037/0278-7393.23.4.829), people who were shown a root just before a word recognized and read that word faster when it came from the same root.

You can use this directly. When you spot כ, ת and ב near each other, don't stop at the first word. Look at the letters around them. Is there a מ you could start from? A ה at the end? A ו or a י that fits in the middle? Each of those may turn the same root into another word. Not every root fits every pattern, so you'll make some guesses that don't exist, and that's part of learning how the system works.`,
      },
      {
        title: 'No vowels written, but your brain supplies them',
        content: `Everyday Hebrew leaves out most vowels. It's a bit like reading "Cn y rd ths?" in English, except that Hebrew readers do it all day without thinking about it.

Small dots and dashes called nikkud can mark the vowels. You'll see them in children's books, poetry and prayer books. In newspapers, text messages and word games they're usually missing. A few letters help out: ו often stands for an o or u sound, and י for an i sound.

For word games, this means that one string of letters can be several words. ד-ב-ר can be davar (a thing), dever (plague), or dvar (the word of). In a sentence you'd know which one is meant. On a grid there's no sentence, and luckily you don't need one: if the letters spell any valid word, they count.

It also means that spelling matters. "He spoke," diber, comes from the same root, but without nikkud it's normally written with an extra letter: דיבר. If your grid has no י, look for davar and not for diber.

Hebrew words tend to look short on the page, since many vowels never show up. So three- and four-letter words go a long way. When you see three consonants, try reading them with different vowels in your head, a-a, then e-e, then o-e, and see whether one of them sounds like a word you know.

If you're a beginner, this will be slow at first. Native speakers have been filling in those vowels since second grade or so. Playing untimed, or with a dictionary open next to you, is a perfectly good way to start.`,
      },
      {
        title: 'RTL design and why everything flips',
        content: `Hebrew is read from right to left, and for anyone designing a game that one fact touches almost everything.

It may even affect where players look first. [A 2019 study](https://doi.org/10.3758/s13423-019-01703-9) compared 24 left-to-right readers in Australia with 23 right-to-left readers in Israel. The first group paid extra attention to the left side of space, the second group to the right side. The authors also found that this bias changes easily, so don't treat it as destiny. If you play in both directions, try starting your search from the side you usually ignore.

For the interface, a lot has to be mirrored. Arrows point the other way. Progress bars fill from the right. In LexiClash the hard shadows flip as well, from 4px to -4px. When a player builds a word, each new letter appears to the left of the last one.

The hardest part is text that runs in two directions. Put an English name, a number or a link inside a Hebrew sentence and the direction changes in the middle of the line. Browsers handle most of that, but a custom layout with animations still has to be checked by eye, on a real phone, in Hebrew. A score like "50 / 6" can quietly turn into "6 / 50."

You can usually tell when a game was only tested in English. The Hebrew works, but it feels like wearing a shirt inside out. A good Hebrew game is laid out from the right from the very first screen.`,
      },
      {
        title: 'Word game culture and modern Hebrew slang',
        content: `Israel plays too. Hebrew has its own version of Scrabble, שבץ נא (Shabetz Na), and crosswords, tashbetzim, are a familiar weekend habit. People who want something nastier can try the logic crossword, tashbetz higayon, where each clue is a small riddle of its own.

The root system makes wordplay almost unavoidable. When so many words share their consonants, double meanings are everywhere, and you'll see them in jokes, headlines and shop names.

Hebrew also had to invent a lot of words quickly. It became an everyday spoken language again only from the late 19th century, a revival linked above all with Eliezer Ben-Yehuda, and today the Academy of the Hebrew Language still proposes new words. Many of them put an old root into a familiar pattern. "Computer," מחשב (makhshev), comes from ח-ש-ב, which has to do with thinking and calculating. "Electricity," חשמל (khashmal), is a rare word from the book of Ezekiel, where it describes something glowing in the prophet's vision. The poet Yehuda Leib Gordon gave it its modern meaning in the 19th century.

So a single board can hold a word from the Bible next to one that only makes sense since smartphones.

Then there's slang. Yalla (יאללה), akhla (אחלה) and sababa (סבבה) came from Arabic. "Fraier" (פראייר), a sucker, is usually traced to Yiddish, and nobody in Israel wants to be one. Borrowed words can even get Hebrew grammar: from "telephone" came the verb לטלפן (letalfen), to phone, with four root letters instead of three.

Whether a game accepts slang depends on its dictionary. It's worth trying once, just to find out. If a word is rejected, that doesn't mean it isn't real Hebrew. It only means that this particular list doesn't have it.`,
      },
      {
        title: 'Why you should play Hebrew word games (even if you are terrible)',
        content: `If you're learning Hebrew, the start is steep. You have a new alphabet, a new direction, and vowels that refuse to show themselves. Native speakers will beat you for quite a while.

Play anyway, and make it easier for yourself:

Learn roots together with words. When you meet a new word, look up its root, then find two more words from the same root. I like to write the three next to each other, so the shared letters stand out.

Learn a few patterns. Many action nouns look like כתיבה (writing), שמירה (guarding) or סגירה (closing): the three root letters with a י before the last one and a ה at the end. Once you see that shape, you can try it with other roots.

Keep a list of short words. אב, אם, יד, ים, גן, דג. They fill the gaps while you look for something longer.

Start without a timer, and turn it on when reading the letters no longer takes effort.

Finding a word in Hebrew has a special flavor. The root you've just spotted may be thousands of years old, and it still works in a text message. That's different from finding WORD in a grid.

One last example, because it shows how the system can fool you. The Hebrew for "thanks" is תודה (toda). It starts with ת, so you'd expect ת to belong to the root. It doesn't. The ת is part of the pattern, and the root is י-ד-ה, the same one you find in להודות (lehodot), to thank. If you're a native speaker who has been nodding along, thank you for your patience. תודה.`,
      },
      {
        content: `Sources:
- [Frost, Forster & Deutsch: roots and word recognition in Hebrew, Journal of Experimental Psychology: Learning, Memory, and Cognition (1997)](https://doi.org/10.1037/0278-7393.23.4.829)
- [Reading direction and spatial attention in left-to-right and right-to-left readers: Psychonomic Bulletin & Review (2019)](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Daily Challenge',
    practice: 'Practice',
  },
  he: {
    title: 'לשחק משחקי מילים בעברית: הכאוס היפה של ימין-לשמאל',
    subtitle: 'שורשים, ניקוד חסר, ולמה לעצב משחק מילים לעברית זה כמו לפתור חידה בתוך חידה.',
    category: 'שפה',
    readTime: 'זמן קריאה: 8 דקות',
    authorName: 'אוהד פישר',
    authorBio: 'בונה את לקסיקלאש, משחק בו ביותר משפה אחת, ועדיין מתרגש בכל פעם ששלוש אותיות אקראיות מתגלות כשורש.',
    sections: [
      {
        content: `משחקי מילים בעברית עובדים אחרת ממשחקי מילים באנגלית. לא הייתי אומר שהם קשים יותר או קלים יותר. השפה פשוט בנויה אחרת, ורואים את זה ברגע שמסתכלים על הלוח.

באנגלית מחפשים צירופי אותיות מוכרים: C-A-T, T-H-E. אחרי מספיק סיבובים זה נעשה אוטומטי.

בעברית קורים כמה דברים בבת אחת. קוראים מימין לשמאל. רוב התנועות לא כתובות, ומשלימים אותן לבד. ושלוש אותיות שנראות אקראיות יכולות להתגלות כשורש, שמחבר אותן לקבוצה שלמה של מילים אחרות.

החלק האחרון הוא מה שעושה את המשחק בעברית לכיף כזה. מי שרואה איך שורשים ומשקלים משתלבים מקבל רמז מכל מילה שמצא: כנראה מסתתרת לידה עוד אחת. דוברי עברית עושים את זה בלי לשים לב. ספר לימוד יכול להסביר את הרעיון בעמוד אחד, אבל לוח אותיות מכריח להשתמש בו שוב ושוב, עם שעון שרץ ברקע.

המאמר הזה מיועד לדוברי עברית שסקרנים לדעת איך השפה שלהם מתנהגת במשחק, למי שלומד עברית ורוצה להשתפר, ולמי שמעצב משחקים ותוהה מה צריך כדי שמשחק מילים יעבוד מימין לשמאל. אני עובד על משחק כזה, אז חלק העיצוב נשען על באגים אמיתיים.`,
      },
      {
        title: 'שורשים: שלוש אותיות שפותחות משפחה של מילים',
        content: `מתחילים בשורש. לרוב השורשים בעברית יש שלוש אותיות, והן נושאות משמעות כללית.

באנגלית אין שום קשר בין CAT ל-CATALOG. בעברית, הפעלים והרבה מאוד משמות העצם נוצרים כשמכניסים שורש לתוך תבנית: בניין לפעלים, משקל לשמות. מחליפים תבנית, ומקבלים מילה קרובה.

קחו למשל את כ-ת-ב, השורש של הכתיבה:
- כָּתַב: מה שהוא עשה אתמול
- כּוֹתֵב: מה שהוא עושה עכשיו
- כְּתִיבָה: הפעולה עצמה
- מִכְתָּב: מה ששולחים בדואר
- כַּתָּב: מי שעובד בעיתון
- כְּתוֹבֶת: לאן שולחים את המכתב
- הַכְתָּבָה: מה שהמורה עושה ליד הלוח
- תַּכְתִּיב: הוראה שכופים על מישהו מלמעלה

שמונה מילים משלוש אותיות. בלי ניקוד, כָּתַב וכַּתָּב נכתבות בדיוק אותו דבר, ולכן על לוח אותיות הן נספרות כמילה אחת.

יש ראיות לכך ששורשים חשובים לקוראי עברית. [במחקר מ-1997](https://doi.org/10.1037/0278-7393.23.4.829) הציגו לאנשים שורש רגע לפני מילה, והם זיהו וקראו את המילה מהר יותר כשהיא נגזרה מאותו שורש.

אפשר להשתמש בזה ישירות. ראיתם כ, ת ו-ב קרובות זו לזו? אל תעצרו במילה הראשונה. הסתכלו מסביב. יש מ שאפשר להתחיל ממנה? ה בסוף? ו או י שנכנסות באמצע? כל אחת מהן עשויה להפוך את אותו שורש למילה נוספת. לא כל שורש משתלב בכל תבנית, אז תנחשו לפעמים מילים שלא קיימות. זה חלק מהעניין.`,
      },
      {
        title: 'בלי תנועות, בלי בעיה (פחות או יותר)',
        content: `בעברית של יום-יום רוב התנועות לא כתובות. בעיתון, בהודעות וואטסאפ ובמשחקי מילים אין בדרך כלל ניקוד, ואנחנו משלימים אותו בלי לחשוב. אותיות כמו ו ו-י עוזרות: ו מסמנת הרבה פעמים תנועת o או u, ו-י מסמנת i.

במשחק מילים המשמעות היא שרצף אחד של אותיות יכול להיות כמה מילים. ד-ב-ר יכול להיות דָּבָר (משהו), דֶּבֶר (המגפה) או דְּבַר (כמו ב"דבר המערכת"). במשפט היה ברור למה הכוונה. על לוח אין משפט, ולמזלנו גם לא צריך: אם האותיות יוצרות מילה תקפה כלשהי, היא נספרת.

זה גם אומר שהכתיב חשוב. "הוא דיבר" בא מאותו שורש, אבל בכתיב מלא הוא נכתב עם י: דיבר. אין י בלוח? חפשו "דבר" ולא "דיבר".

מילים בעברית נוטות להיראות קצרות, כי הרבה תנועות פשוט לא מופיעות. לכן מילים בנות שלוש וארבע אותיות שוות כאן הרבה. ראיתם שלושה עיצורים? נסו לקרוא אותם בראש בתנועות שונות: פעם כמו "דָּבָר", פעם כמו "יֶלֶד", פעם כמו "בֹּקֶר". לפעמים אחת מהן נשמעת פתאום כמו מילה שאתם מכירים.

מי שרק מתחיל ללמוד עברית ירגיש שזה איטי בהתחלה, וזה טבעי. דוברי עברית משלימים תנועות מאז בית הספר היסודי. לשחק בלי טיימר, או עם מילון פתוח ליד, זו דרך מצוינת להתחיל.`,
      },
      {
        title: 'RTL: כשכל מה שידעתם על עיצוב מתהפך',
        content: `עברית קוראים מימין לשמאל, ולמי שמעצב משחק העובדה הזו נוגעת כמעט בכל דבר.

ייתכן שהיא משפיעה גם על המקום שבו שחקנים מסתכלים קודם. [מחקר מ-2019](https://doi.org/10.3758/s13423-019-01703-9) השווה בין 24 אנשים באוסטרליה שקוראים משמאל לימין לבין 23 אנשים בישראל שקוראים מימין לשמאל. הקבוצה הראשונה נתנה תשומת לב עודפת לצד שמאל, והשנייה לצד ימין. החוקרים מצאו גם שההטיה הזו משתנה בקלות, אז אל תתייחסו אליה כגזירת גורל. אם אתם משחקים בשתי שפות, נסו להתחיל לחפש דווקא מהצד שאתם נוטים לפספס.

בממשק עצמו צריך להפוך הרבה דברים. חצים מצביעים לכיוון השני. סרגלי התקדמות מתמלאים מימין. בלקסיקלאש גם הצללים הקשיחים מתהפכים ונופלים לצד השני. וכשהשחקן בונה מילה, כל אות חדשה מופיעה משמאל לקודמת.

החלק הקשה ביותר הוא טקסט דו-כיווני. שימו שם באנגלית, מספר או קישור בתוך משפט בעברית, והכיוון מתחלף באמצע השורה. הדפדפן מטפל ברוב המקרים, אבל עיצוב מיוחד עם אנימציות צריך לבדוק בעיניים, בטלפון אמיתי ובעברית. תוצאה כמו "50 / 6" יכולה להפוך בשקט ל"6 / 50".

קל לזהות משחק שנבדק רק באנגלית. העברית עובדת, אבל זה מרגיש כמו חולצה שלבשו הפוך. משחק טוב בעברית מסודר מימין כבר מהמסך הראשון.`,
      },
      {
        title: 'תרבות עברית וסלנג מודרני',
        content: `את סקרבל מכירים בארץ בשם שבץ נא, ובהרבה בתים יש קופסה כזו בארון. תשבץ של סוף השבוע הוא הרגל ותיק, ומי שאוהב אתגר קשה יותר עובר לתשבץ היגיון, שבו כל הגדרה היא חידה קטנה בפני עצמה.

השורשים הופכים משחקי מילים לכמעט בלתי נמנעים. כשכל כך הרבה מילים חולקות את אותן אותיות, כפל משמעות מחכה בכל פינה. רואים את זה בבדיחות, בכותרות ובשמות של חנויות.

העברית גם הייתה צריכה להמציא הרבה מילים בזמן קצר. היא חזרה להיות שפת דיבור יומיומית רק מסוף המאה ה-19, תחייה שמזוהה בעיקר עם אליעזר בן-יהודה, והאקדמיה ללשון העברית ממשיכה להציע מילים גם היום. הרבה מהן לוקחות שורש ישן ומכניסות אותו לתבנית מוכרת. "מחשב" בא מהשורש ח-ש-ב, של לחשוב ולחשב. "חשמל" היא מילה נדירה מספר יחזקאל, שם היא מתארת משהו זוהר בחזון של הנביא. המשורר יהודה לייב גורדון נתן לה את המשמעות המודרנית במאה ה-19.

כך יכולה להופיע על לוח אחד מילה מהתנ"ך ליד מילה שלא היה לה שום מובן לפני הסמארטפון.

ויש גם סלנג. "יאללה", "אחלה" ו"סבבה" הגיעו מערבית. "פראייר" מיוחסת בדרך כלל ליידיש, ואף אחד כאן לא רוצה להיות כזה. גם הצבא תרם את שלו, למשל "פז"ם", שהתחיל כראשי תיבות והפך למילה לכל ותק שהוא. ומילים זרות מקבלות דקדוק עברי: מ"טלפון" נולד הפועל "לטלפן", עם ארבע אותיות שורש במקום שלוש.

אם משחק מקבל סלנג, זה תלוי במילון שלו. שווה לנסות פעם אחת. מילה שנדחתה היא עדיין עברית, היא פשוט לא ברשימה הזו.`,
      },
      {
        title: 'טיפים ללומדי עברית',
        content: `אם אתם לומדים עברית כשפה שנייה, משחק מילים יכול להיות תרגול נחמד ליד השיעורים, הקריאה והשיחות. כמה רעיונות:

למדו שורשים יחד עם המילים. נתקלתם במילה חדשה? מצאו את השורש שלה, ואז חפשו עוד שתי מילים מאותו שורש. כתבו את שלושתן זו ליד זו, כדי שהאותיות המשותפות יבלטו.

התחילו בשורשים שפוגשים כל יום: כ-ת-ב, ל-מ-ד, ד-ב-ר, ש-מ-ע, ר-א-ה. תראו אותם בכותרות, בהודעות, וגם על הלוח.

אם המשחק תומך בניקוד, הפעילו אותו בהתחלה. כשהקריאה נעשית קלה יותר, כבו אותו.

שימו לב לתבניות. הרבה שמות פעולה נראים כמו כתיבה, שמירה וסגירה: שלוש אותיות השורש, י לפני האחרונה וה בסוף. תבנית אחרת נראית כמו הכתבה, הזמנה והפתעה, עם ה בהתחלה וה בסוף. וסיומת ־ות יוצרת הרבה מילים מופשטות, כמו ילדות וחברות. מי שמזהה תבנית יכול לנסות אותה עם שורשים נוספים.

אספו מילים קצרות: אב, אם, יד, ים, גן, דג. הן ממלאות את החורים בזמן שמחפשים משהו ארוך יותר.

שחקו בהתחלה בלי טיימר. הלחץ יכול להיות כיף, אבל רק אחרי שזיהוי האותיות כבר לא דורש מאמץ.

ואל תפחדו מסלנג. "סבבה" ו"יאללה" תשמעו ברחוב הרבה לפני שתפגשו אותן בספר לימוד.

בהתחלה תפסידו הרבה, ולמי שמשחק מול אנשים שגדלו עם השפה זה צפוי. אחרי כל סיבוב בחרו מילה אחת שפספסתם ובדקו מה היא אומרת. מילה אחת מספיקה. אפשר גם לרשום אותה במחברת ולהשתמש בה באותו יום במשפט אמיתי, נגיד בהודעה לחבר.`,
      },
      {
        title: 'למה אני חוזר למשחקי מילים בעברית',
        content: `כי שורשים משנים את הדרך שבה אני מסתכל על מילים. אחרי כמה סיבובים אני כבר לא רואה רק "מחברת" על השולחן. אני רואה את ח-ב-ר, ואיתו חבר, חיבור ותחבורה, ותוהה איך הגיעו כולם לאותה משפחה.

זה לא תמיד קל. לוח בעברית יכול להיראות ריק לגמרי דקה שלמה, ואז שלוש אותיות מתחברות ופתאום יש שם ארבע מילים. הרגע הזה שווה את הדקה.

ויש כאן משהו שלא מוצאים בכל שפה. השורש שזיהיתם עכשיו יכול להיות בן אלפי שנים, והוא עדיין עובד בהודעת וואטסאפ. למצוא מילה כזו מרגיש קצת כמו חפירה ארכאולוגית, רק בלי האבק.

אם אתם דוברי עברית ורוצים לראות את השפה שלכם במבט טרי, נסו תרגיל קטן: שחקו סיבוב שבו אתם מחפשים רק מילים משורש אחד. אחר כך עברו לשורש אחר. זה קשה יותר ממה שזה נשמע, ומגלים בדרך מילים ששכחתם שאתם מכירים. אפשר גם לשחק את זה בזוג, כל אחד עם שורש משלו, ולראות מי מוצא משפחה גדולה יותר.

ודוגמה אחרונה, כי היא מראה איך המערכת יכולה לבלבל. מה השורש של "תודה"? המילה מתחילה ב-ת, אז מתבקש לחשוב שה-ת שייכת לשורש. היא לא. ה-ת היא חלק מהתבנית, והשורש הוא י-ד-ה, אותו שורש של "להודות" ושל "הודיה".

ואם הנהנתם לאורך כל הטקסט וחשבתם "כן, ברור", תודה על הסבלנות. עכשיו אתם גם יודעים מאיפה היא באה.`,
      },
      {
        content: `מקורות:
- [פרוסט, פורסטר ודויטש: שורשים וזיהוי מילים בעברית, Journal of Experimental Psychology: Learning, Memory, and Cognition (1997)](https://doi.org/10.1037/0278-7393.23.4.829)
- [כיוון הקריאה וקשב מרחבי אצל קוראים משמאל לימין ומימין לשמאל: Psychonomic Bulletin & Review (2019)](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'אתגר יומי',
    practice: 'תרגול',
  },
  sv: {
    title: 'Att Spela Ordspel på Hebreiska: Det Vackra Kaoset med Höger-till-Vänster',
    subtitle: 'Rotsystem, saknade vokaler och varför att designa ett ordspel för hebreiska är som att lösa ett pussel inuti ett pussel.',
    category: 'Språk',
    readTime: '12 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Bygger LexiClash, spelar det på mer än ett språk och blir fortfarande lycklig varje gång tre slumpmässiga bokstäver visar sig vara en rot.',
    sections: [
      {
        content: `Att spela ordspel på hebreiska är en annan upplevelse än att spela på engelska eller svenska. Jag skulle inte kalla det svårare eller lättare. Språket är byggt på ett annat sätt, och det märks så fort du tittar på brädet.

På engelska letar du efter bokstavsmönster du redan känner till. C-A-T, T-H-E. Efter tillräckligt många rundor går det av sig självt.

På hebreiska händer flera saker samtidigt. Du läser från höger till vänster. De flesta vokaler skrivs inte ut, så du får lägga till dem själv. Och tre bokstäver som ser slumpmässiga ut kan visa sig vara en rot, som binder ihop dem med en hel grupp andra ord.

Det sista är det som gör hebreiska så roligt att spela. När du ser hur rötter och mönster passar ihop ger varje ord du hittar en ledtråd till nästa. Jag arbetar med ett ordspel som finns på hebreiska, så den här guiden handlar både om språket och om vad som händer när ett spel ska fungera från höger till vänster.`,
      },
      {
        title: 'Därför är hebreiska speciellt: shoresh-systemet',
        content: `Det första du behöver känna till är shoresh (שורש), roten. De flesta hebreiska rötter har tre konsonanter som bär en allmän betydelse.

Verb och väldigt många substantiv bildas genom att roten sätts in i ett mönster. För substantiv kallas mönstret mishkal. Byter du mönster får du ett besläktat ord.

Ta roten כ-ת-ב (K-T-V), som har med skrivande att göra: katav (skrev), kotev (skriver), ktiva (skrivande), mikhtav (brev), katav (reporter), ktovet (adress). Sex ord från tre bokstäver. "Skrev" och "reporter" stavas likadant utan vokaltecken, כתב, så på ett bräde räknas de som ett och samma ord.

Det finns forskning som visar att rötter betyder något för hebreiska läsare. [I en studie från 1997](https://doi.org/10.1037/0278-7393.23.4.829) fick deltagarna se en rot precis före ett ord. De kände igen och läste ordet snabbare när det kom från samma rot.

Det kan du ha nytta av. Ser du כ, ת och ב nära varandra, nöj dig inte med det första ordet. Titta på bokstäverna runt omkring. Finns det ett מ att börja med? Ett ה på slutet? Ett ו eller י som passar i mitten? Alla rötter passar inte i alla mönster, så en del gissningar blir fel.`,
      },
      {
        title: 'Inga vokaler, inga problem (nåja, några problem)',
        content: `I vardaglig hebreiska skrivs de flesta vokaler inte ut. Det är lite som att läsa "Kn d ls dtt?" på svenska, fast hebreiska läsare gör det hela dagarna utan att tänka på det. Små prickar och streck som kallas nikkud kan visa vokalerna, till exempel i barnböcker och poesi, men i tidningar och ordspel saknas de oftast.

För ordspel betyder det att samma bokstäver kan vara flera ord. ד-ב-ר kan vara davar (sak), dever (pest) eller dvar (ordet från). I en mening hade du vetat vilket som menas. På ett bräde behöver du inte veta det: bildar bokstäverna något giltigt ord så räknas det.

Stavningen spelar roll också. "Han talade", diber, kommer från samma rot men skrivs utan vokaltecken normalt med en extra bokstav: דיבר. Saknas י på brädet är det davar du ska leta efter.

Många hebreiska ord ser korta ut på papper. Ser du tre konsonanter kan du därför pröva dem med olika vokaler i huvudet, a-a, sedan e-e, sedan o-e, och lyssna efter något du känner igen.`,
      },
      {
        title: 'RTL: när allt du vet om layout är fel',
        content: `Hebreiska läses från höger till vänster, och för den som designar ett spel påverkar det nästan allt.

Det kan till och med påverka var spelaren tittar först. [En studie från 2019](https://doi.org/10.3758/s13423-019-01703-9) jämförde 24 personer i Australien som läser från vänster med 23 personer i Israel som läser från höger. Den första gruppen gav vänstra sidan extra uppmärksamhet, den andra gruppen den högra. Forskarna såg också att den här vanan lätt går att ändra. Spelar du på båda hållen kan du prova att börja leta från den sida du brukar missa.

I gränssnittet behöver mycket speglas. Navigationspilar, förloppsindikatorer, skuggor och animationer byter håll. När spelaren bygger ett ord hamnar varje ny bokstav till vänster om den förra.

Den svåraste delen? Dubbelriktad text. En hebreisk mening med ett engelskt namn eller ett tal byter riktning mitt i raden, och då måste någon titta på resultatet på en riktig telefon.

Ett bra hebreiskt spel är upplagt från höger redan på första skärmen.`,
      },
      {
        title: 'Ordspelskultur i Israel',
        content: `Hebreiskan har sin egen version av Scrabble, שבץ נא (Shabetz Na). Korsord, tashbetzim, är ett välbekant helgnöje, och den som vill ha något klurigare kan ge sig på logikkorsord, där varje ledtråd är en liten gåta.

Hebreiskan inbjuder till ordlekar. När så många ord delar konsonanter dyker dubbla betydelser upp överallt, i skämt, rubriker och butiksnamn.

Språket har också fått skapa många nya ord på kort tid, eftersom det blev ett vardagligt talspråk igen först från slutet av 1800-talet. Ofta sätts en gammal rot in i ett känt mönster. "Dator" (makhshev) kommer från roten ח-ש-ב, som har med att tänka och räkna att göra. "Elektricitet" (khashmal) är ett ovanligt ord ur Hesekiels bok, där det beskriver något som glöder i profetens syn. Poeten Yehuda Leib Gordon gav det sin moderna betydelse på 1800-talet.

Ett och samma bräde kan alltså innehålla ett bibliskt ord bredvid ett som bara är begripligt sedan smarttelefonen kom.`,
      },
      {
        title: 'Tips för dig som lär dig hebreiska',
        content: `Lär dig rötter tillsammans med orden. När du stöter på ett nytt hebreiskt ord, slå upp roten och leta sedan upp två ord till från samma rot. Skriv dem bredvid varandra, så syns de gemensamma bokstäverna.

Börja med rötter du möter varje dag, som כ-ת-ב (skriva), ל-מ-ד (lära) och ש-מ-ע (höra).

Spela med vokaltecken (nikkud) påslagna om spelet stödjer det. Stäng av dem när läsningen känns lättare.

Lägg märke till mönster. Många ord för handlingar ser ut som ktiva (skrivande), shmira (vaktande) och sgira (stängning).

Samla korta ord som yad (hand), yam (hav) och dag (fisk). De räddar många rundor.

Börja utan timer. Slå på den när du inte längre måste tänka på varje bokstav.

Räkna med att förlora ofta i början. Välj ett ord du missade efter varje runda och ta reda på vad det betyder.`,
      },
      {
        title: 'Hebreisk slang i ordspel',
        content: `Hebreisk slang är en blandning av många språk. Yalla, akhla och sababa kommer från arabiska. Från engelskan kommer bland annat kul, alltså "cool".

Ordet "fraier" (en som låter sig luras) brukar härledas till jiddisch, och i Israel vill ingen vara en. "Khaval al hazman" betyder ordagrant ungefär "synd på tiden", men används också om något som är fantastiskt bra.

Lånade ord kan få hebreisk grammatik. Av "telefon" blev det verbet letalfen, att ringa, med fyra rotbokstäver i stället för tre.

Armén har också bidragit. Pazam började som en militär förkortning och används i dag om hur länge någon har varit med.

Om ett spel godkänner slang beror på dess ordlista. Prova, det kostar bara några sekunder. Blir ordet underkänt är det fortfarande hebreiska, det finns bara inte på den listan.`,
      },
      {
        content: `Källor:
- [Frost, Forster och Deutsch: rötter och ordigenkänning i hebreiska, Journal of Experimental Psychology: Learning, Memory, and Cognition (1997)](https://doi.org/10.1037/0278-7393.23.4.829)
- [Läsriktning och rumslig uppmärksamhet: Psychonomic Bulletin & Review (2019)](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'Tillbaka till Bloggen',
    tryDaily: 'Daglig Utmaning',
    practice: 'Öva',
  },
  ja: {
    title: 'ヘブライ語でワードゲーム：右から左への美しいカオス',
    subtitle: '語根のしくみ、書かれない母音、そしてヘブライ語のワードゲーム作りが「パズルの中のパズル」である理由。',
    category: '言語',
    readTime: '12分で読めます',
    authorName: 'Ohad Fisher',
    authorBio: 'LexiClashを作り、複数の言語で遊んでいる人。ランダムに見えた3文字が語根だと気づくたびに、今でもうれしくなる。',
    sections: [
      {
        content: `ヘブライ語のワードゲームは、英語のものとはかなり違う体験です。難しいとか簡単だとかいう話ではありません。言葉の組み立て方が違い、それはグリッドを見た瞬間にわかります。

英語では、見慣れた文字の並びを探します。C-A-T、T-H-E。何度も遊ぶうちに、自然と目に入るようになります。

ヘブライ語では、いくつものことが同時に起こります。右から左へ読みます。母音の多くは書かれないので、自分で補います。そして、ばらばらに見える3つの文字が実は「語根」で、ほかの単語のグループとつながっていることがあります。

ヘブライ語で遊ぶ楽しさは、この最後の点にあります。語根と型の組み合わせ方が見えてくると、一つの単語が次の単語のヒントになるのです。私はヘブライ語でも遊べるワードゲームを作っているので、このガイドでは言葉の話に加えて、右から左へ進むゲームを作るときの話もします。`,
      },
      {
        title: 'ヘブライ語がワードゲームで面白い理由：ショレシュのしくみ',
        content: `まず知っておきたいのが、ショレシュ（שורש）、つまり語根です。ヘブライ語の語根の多くは3つの子音からできていて、おおまかな意味を持っています。

動詞と、とても多くの名詞は、この語根を決まった型に入れて作られます。名詞の型はミシュカルと呼ばれます。型を変えると、関連する別の単語になります。

書くことに関わる語根 כ-ת-ב（K-T-V）を見てみましょう。katav（書いた）、kotev（書く）、ktiva（書くこと）、mikhtav（手紙）、katav（記者）、ktovet（住所）。3文字から6つの単語です。「書いた」と「記者」は、母音記号がなければ同じ כתב というつづりになるので、ボード上では1語として数えます。

語根がヘブライ語の読み手にとって意味を持つことは、研究でも示されています。[1997年の研究](https://doi.org/10.1037/0278-7393.23.4.829)では、単語の直前に語根を見せると、その語根からできた単語をより速く認識し、読み上げることができました。

これはゲームでも使えます。כ、ת、ב が近くにあったら、最初の1語で満足せず、周りの文字を見てください。מ から始められないか。最後に ה をつけられないか。真ん中に ו や י が入らないか。すべての語根がすべての型に入るわけではないので、外れることもあります。それも覚えていく過程の一部です。`,
      },
      {
        title: '母音なし、問題なし（まあ、いくつかの問題はある）',
        content: `英語話者が驚く点があります。ふだんのヘブライ語では、母音の多くが書かれません。ニクードという小さな点や線で母音を示すことはできますが、使われるのは主に子供の本や詩などで、新聞やワードゲームではたいてい省かれます。

そのため、同じ文字の並びがいくつもの単語になり得ます。ד-ב-ר は davar（もの）、dever（疫病）、dvar（〜の言葉）と読めます。文の中なら、どれなのかは流れでわかります。ボードの上では、わからなくても大丈夫です。どれか一つでも有効な単語なら、得点になるからです。

つづりにも注意が必要です。「彼は話した」の diber は同じ語根の単語ですが、母音記号なしでは普通 י を加えて דיבר と書きます。ボードに י がなければ、探すのは davar のほうです。

書かれない母音が多いぶん、ヘブライ語の単語は見た目が短くなりがちです。3つの子音を見つけたら、頭の中で a-a、e-e、o-e と母音を入れ替えて読んでみてください。知っている単語に聞こえることがあります。`,
      },
      {
        title: 'RTL：レイアウトの常識が覆されるとき',
        content: `ヘブライ語は右から左に読みます。ゲームを設計する人にとって、この一つの事実がほとんどすべてに関わってきます。

プレイヤーが最初に見る場所にも関係するかもしれません。[2019年の研究](https://doi.org/10.3758/s13423-019-01703-9)は、左から右に読むオーストラリアの24人と、右から左に読むイスラエルの23人を比べました。前者は左側に、後者は右側に注意が偏っていました。ただし、この偏りは変わりやすいこともわかっています。両方の言語で遊ぶなら、ふだん見落としがちな側から探し始めてみましょう。

画面では、多くのものを左右反転させます。ナビゲーションの矢印、進捗バー、影の向き、アニメーションなどです。単語を作るときは、新しい文字が前の文字の左側に現れます。

いちばん難しいのは、双方向のテキストです。ヘブライ語の文に英語の名前や数字が入ると、行の途中で向きが変わります。最後は実際のスマホで、目で見て確かめるしかありません。

よくできたヘブライ語のゲームは、最初の画面から右を起点に組み立てられています。`,
      },
      {
        title: 'イスラエルのワードゲーム文化',
        content: `ヘブライ語には、シャベツ・ナ（שבץ נא）という独自のスクラブルがあります。クロスワード（タシュベツ）は週末のおなじみの楽しみで、もっと手ごわいものが好きな人には、ヒントの一つひとつが小さななぞなぞになっている「論理クロスワード」もあります。

語根のおかげで、言葉遊びも生まれやすくなります。多くの単語が同じ子音を共有しているので、冗談や見出しやお店の名前に二重の意味が隠れています。

ヘブライ語は19世紀の終わりごろから再び日常の話し言葉になったため、短い間にたくさんの新しい単語が必要でした。古い語根をおなじみの型に入れて作られたものも多くあります。「コンピュータ」（makhshev）は、考えることや計算することに関わる語根 ח-ש-ב から来ています。「電気」（khashmal）はエゼキエル書に出てくる珍しい単語で、預言者の幻の中で光り輝くものを表します。19世紀に詩人イェフダ・レイブ・ゴルドンが、この単語に今の意味を与えました。

一つのボードに、聖書の単語とスマホ時代の単語が並ぶこともあるわけです。`,
      },
      {
        title: 'ヘブライ語学習者向けのヒント',
        content: `単語と一緒に語根を覚えましょう。新しい単語に出会ったら語根を調べ、同じ語根の単語をあと二つ探します。三つを並べて書くと、共通の文字がよく見えます。

毎日のように出会う語根から始めましょう。כ-ת-ב（書く）、ל-מ-ד（学ぶ）、ש-מ-ע（聞く）などです。

ゲームが対応していれば、最初は母音記号（ニクード）をオンにします。読むのが楽になってきたらオフにしましょう。

型にも目を向けてください。ktiva（書くこと）、shmira（守ること）、sgira（閉めること）のように、動作を表す単語には同じ形のものがたくさんあります。

yad（手）、yam（海）、dag（魚）のような短い単語を集めておくと、困ったときに役立ちます。

最初はタイマーなしで。文字を読むのに苦労しなくなったら、時間制限を試しましょう。

初めのうちはよく負けます。ラウンドのあとに、見逃した単語を一つだけ選んで意味を調べてみてください。`,
      },
      {
        title: 'ヘブライ語スラングとワードゲーム',
        content: `ヘブライ語のスラングは、いろいろな言語が混ざってできています。ヤッラ、アフラ、サババはアラビア語から。クール（cool）は英語からです。

「フライエル」（お人好し、カモにされる人）は、イディッシュ語から来たと説明されることが多い言葉です。「ハヴァル・アル・ハズマン」は直訳すると「時間がもったいない」ですが、「最高」という意味でも使われます。

借りてきた言葉がヘブライ語の文法に従うこともあります。「テレフォン」からは、電話をかけるという動詞レタルフェンが生まれました。語根は3文字ではなく4文字です。

軍隊から広まった言葉もあります。「パザム」はもともと軍の略語で、今では経験の長さ全般に使われます。

スラングが通るかどうかは、ゲームの辞書しだいです。一度試してみましょう。認められなくても、ヘブライ語でないという意味ではありません。そのリストに載っていないだけです。`,
      },
      {
        content: `出典：
- [Frost・Forster・Deutsch：ヘブライ語の語根と単語認識、Journal of Experimental Psychology: Learning, Memory, and Cognition（1997年）](https://doi.org/10.1037/0278-7393.23.4.829)
- [読む方向と空間的注意：Psychonomic Bulletin & Review（2019年）](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジ',
    practice: '練習',
  },
  es: {
    title: 'Jugar Juegos de Palabras en Hebreo: El Hermoso Caos de Derecha a Izquierda',
    subtitle: 'Sistemas de raíces, vocales ausentes y por qué diseñar un juego de palabras para hebreo es como resolver un rompecabezas dentro de otro.',
    category: 'Idioma',
    readTime: '12 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Hace LexiClash, lo juega en más de un idioma y todavía se emociona cada vez que tres letras al azar resultan ser una raíz.',
    sections: [
      {
        content: `Jugar juegos de palabras en hebreo es una experiencia distinta a jugar en inglés o en español. Yo no diría que es más difícil ni más fácil. El idioma está construido de otra manera, y se nota en cuanto miras el tablero.

En inglés buscas combinaciones de letras que ya conoces. C-A-T, T-H-E. Después de suficientes rondas, sale solo.

En hebreo pasan varias cosas a la vez. Lees de derecha a izquierda. La mayoría de las vocales no se escriben, así que las pones tú. Y tres letras que parecen puestas al azar pueden ser una raíz, que las une a todo un grupo de palabras.

Eso último es lo que hace tan divertido jugar en hebreo. Cuando ves cómo encajan las raíces y los patrones, cada palabra que encuentras te da una pista para la siguiente. Trabajo en un juego de palabras que existe también en hebreo, así que esta guía habla del idioma y de lo que pasa cuando un juego tiene que funcionar de derecha a izquierda.`,
      },
      {
        title: 'Por qué el hebreo es especial: el sistema shoresh',
        content: `Lo primero es el shoresh (שורש), la raíz. La mayoría de las raíces hebreas tienen tres consonantes y llevan un significado general.

Los verbos y muchísimos sustantivos se forman al meter una raíz en un patrón, que en los sustantivos se llama mishkal. Cambias el patrón y obtienes una palabra emparentada.

Toma la raíz כ-ת-ב (K-T-V), relacionada con la escritura: katav (escribió), kotev (escribe), ktiva (la acción de escribir), mikhtav (carta), katav (reportero), ktovet (dirección). Seis palabras a partir de tres letras. "Escribió" y "reportero" se escriben igual sin marcas vocálicas, כתב, así que en un tablero cuentan como una sola.

Hay investigación que muestra que las raíces importan a quienes leen hebreo. En [un estudio de 1997](https://doi.org/10.1037/0278-7393.23.4.829), ver una raíz justo antes de una palabra hacía que los participantes la reconocieran y la leyeran más rápido si venía de esa misma raíz.

Puedes aprovecharlo. Si ves כ, ת y ב cerca, no te quedes con la primera palabra. Mira las letras de alrededor. ¿Hay una מ para empezar? ¿Una ה para el final? ¿Una ו o una י que quepa en medio? No todas las raíces entran en todos los patrones, así que algunas apuestas saldrán mal.`,
      },
      {
        title: 'Sin vocales, sin problema (bueno, alguno que otro)',
        content: `En el hebreo de todos los días, la mayoría de las vocales no se escriben. Existen unos puntos y rayitas llamados nikkud que las marcan, sobre todo en libros infantiles y poesía, pero en los periódicos y en los juegos de palabras no suelen aparecer.

Por eso las mismas letras pueden ser varias palabras. ד-ב-ר puede ser davar (cosa), dever (peste) o dvar (la palabra de). En una frase sabrías cuál es. En un tablero no hace falta: si las letras forman alguna palabra válida, cuenta.

La ortografía también importa. "Habló", diber, viene de la misma raíz, pero sin marcas vocálicas se escribe normalmente con una letra más: דיבר. Si en el tablero no hay י, busca davar.

Muchas palabras hebreas se ven cortas en el papel. Cuando encuentres tres consonantes, prueba a leerlas en tu cabeza con distintas vocales, a-a, luego e-e, luego o-e, y fíjate si alguna te suena.`,
      },
      {
        title: 'RTL: cuando todo lo que sabes sobre diseño está mal',
        content: `El hebreo se lee de derecha a izquierda, y para quien diseña un juego eso afecta a casi todo.

Puede que influya incluso en dónde miran primero los jugadores. [Un estudio de 2019](https://doi.org/10.3758/s13423-019-01703-9) comparó a 24 personas en Australia que leen de izquierda a derecha con 23 en Israel que leen de derecha a izquierda. Las primeras prestaban más atención al lado izquierdo; las segundas, al derecho. Los autores vieron también que esa tendencia cambia con facilidad. Si juegas en las dos direcciones, prueba a empezar por el lado que sueles pasar por alto.

En la interfaz hay que reflejar muchas cosas: flechas de navegación, barras de progreso, sombras y animaciones. Cuando el jugador forma una palabra, cada letra nueva aparece a la izquierda de la anterior.

Lo más difícil es el texto bidireccional. Si una frase en hebreo incluye un nombre en inglés o un número, la dirección cambia a mitad de línea, y alguien tiene que comprobarlo en un teléfono de verdad.

Un buen juego en hebreo está organizado desde la derecha ya en la primera pantalla.`,
      },
      {
        title: 'La cultura de los juegos de palabras en Israel',
        content: `El hebreo tiene su propia versión de Scrabble, שבץ נא (Shabetz Na). Los crucigramas, tashbetzim, son un pasatiempo habitual de fin de semana, y quien busca algo más retorcido tiene los crucigramas de lógica, donde cada pista es un pequeño acertijo.

El sistema de raíces invita a jugar con las palabras. Como tantas comparten consonantes, los dobles sentidos aparecen en chistes, titulares y nombres de tiendas.

El hebreo volvió a ser una lengua hablada a diario desde finales del siglo XIX, así que tuvo que crear muchas palabras en poco tiempo. A menudo se mete una raíz antigua en un patrón conocido. "Computadora" (makhshev) viene de la raíz ח-ש-ב, relacionada con pensar y calcular. "Electricidad" (khashmal) es una palabra poco común del libro de Ezequiel, donde describe algo que brilla en la visión del profeta. El poeta Yehuda Leib Gordon le dio su sentido moderno en el siglo XIX.`,
      },
      {
        title: 'Consejos para estudiantes de hebreo',
        content: `Aprende las raíces junto con las palabras. Cuando encuentres una palabra nueva, busca su raíz y luego otras dos palabras de la misma familia. Escríbelas una al lado de otra para que se vean las letras que comparten.

Empieza por raíces que verás todos los días, como כ-ת-ב (escribir), ל-מ-ד (aprender) y ש-מ-ע (oír).

Juega con las marcas vocálicas (nikkud) activadas si el juego lo permite. Desactívalas cuando leer te cueste menos.

Fíjate en los patrones. Muchas palabras de acción se parecen a ktiva (escritura), shmira (vigilancia) y sgira (cierre).

Junta palabras cortas como yad (mano), yam (mar) y dag (pez). Te salvarán más de una ronda.

Empieza sin cronómetro. Actívalo cuando ya no tengas que pensar en cada letra.

Cuenta con perder bastante al principio. Después de cada ronda, elige una palabra que se te escapó y averigua qué significa.`,
      },
      {
        title: 'Argot hebreo en los juegos de palabras',
        content: `El argot hebreo mezcla muchas lenguas. Yalla, akhla y sababa vienen del árabe. Del inglés llegó, entre otras, kul, es decir, "cool".

"Fraier" (alguien que se deja engañar) suele atribuirse al yiddish, y en Israel nadie quiere serlo. "Khaval al hazman" significa literalmente algo como "lástima de tiempo", pero también se usa para decir que algo es buenísimo.

Las palabras prestadas pueden adoptar gramática hebrea. De "teléfono" salió el verbo letalfen, llamar por teléfono, con cuatro letras de raíz en lugar de tres.

Que un juego acepte argot depende de su diccionario. Pruébalo una vez. Si rechaza la palabra, sigue siendo hebreo; solo que no está en esa lista.`,
      },
      {
        content: `Fuentes:
- [Frost, Forster y Deutsch: raíces y reconocimiento de palabras en hebreo, Journal of Experimental Psychology: Learning, Memory, and Cognition (1997)](https://doi.org/10.1037/0278-7393.23.4.829)
- [Dirección de lectura y atención espacial: Psychonomic Bulletin & Review (2019)](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'Volver al Blog',
    tryDaily: 'Desafío Diario',
    practice: 'Practicar',
  },
};
