// Article content — "Ohad Fisher" persona
// Each language is culturally adapted, NOT translated

export type LocaleContent = {
  title: string;
  heading?: string;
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
    title: 'I Learned 500 New Words in 30 Days. The Method Is Embarrassingly Simple.',
    heading: 'A 30-Day Plan for Learning New Words',
    subtitle: 'Spaced repetition, active recall, morphology hacks, and the daily routines that actually stick. No flashcard apps required.',
    category: 'Learning',
    readTime: '7 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `Picture a month with one goal: learn as many new words as you can, using word games, a notebook and a timer. No tutor, no language course, no flashcard app. Five hundred words in 30 days works out at about 17 a day. That is a stretch, and the same method works with a smaller number.

Be strict about what "learned" means. Looking at a word and thinking "that seems familiar" doesn't count. You should be able to spell it, define it, use it in a sentence and play it against a friend who is likely to challenge it.

The method is simple because it leans on ideas psychologists have studied for over a century. Spread your reviews out. Pull words out of memory instead of rereading them. Learn words in families, so each new one has something to hold on to.

What follows is a plan you can try, with links to the research so you can check it. Your own number will depend on how many of the words are really new to you, how often you review and how honest you are when you test yourself. I build a word game, so discount my enthusiasm for that part accordingly.`,
      },
      {
        title: 'The forgetting curve (and why it matters)',
        content: `In 1885, a German psychologist named Hermann Ebbinghaus published something unusual: systematic measurements of how fast he forgot. He memorized lists of nonsense syllables (think DAX, BUP, ZOL) and tested himself after longer and longer gaps.

In 2015, [researchers repeated his experiment](https://doi.org/10.1371/journal.pone.0120644) with one person and got a similar curve. Forgetting is fast at first and then slows down. Both experiments used nonsense syllables, so don't expect the same percentages for real words, which are easier to hang on to.

The practical answer is to review before the word is gone, and to let the gaps grow. [A review of 317 experiments](https://doi.org/10.1037/0033-2909.132.3.354) on spaced practice found that the best gap between reviews gets longer the longer you want to remember something.

For a 30-day plan, a reasonable schedule is to look at each new word again after 1, 3, 7, 14 and 28 days. Those exact numbers are a convenient rule of thumb, and you can shift them to fit your week. You don't need an app for this. A notebook and a calendar will do.

If you take one thing from this article, take this one.`,
      },
      {
        title: 'Active recall: pull the word out yourself',
        content: `Reading feels like the natural way to build vocabulary. You meet a word in context, look it up and move on. It does work, but slowly, and a word you looked up once is easy to lose again.

Active recall adds the missing step. You cover the definition and try to say it, or you start from the meaning and try to produce the word. Word games ask for a version of this. You see the letters A, E, L, N, R in a jumble and have to come up with LEARN or RENAL yourself.

[Karpicke and Roediger (2008)](https://doi.org/10.1126/science.1152408) had students learn foreign vocabulary. Repeated testing greatly improved what they could recall later. Going on studying a word they had already learned did not.

Wrong answers can help as well. [Kornell, Hays and Bjork (2009)](https://doi.org/10.1037/a0015729) found that trying to answer, failing and then seeing the correct answer led to better learning than reading the question and the answer together. The second half of that matters: you need to see the right answer.

So if you take a desperate guess at QUAHOG and it turns out to be a real word, look it up at once. It's a type of clam, and you may well remember it better for having guessed. None of these studies tested word games, so this is an idea borrowed from them, and a cheap one to try.`,
      },
      {
        title: 'Word families: the cheat code',
        content: `Morphology is the study of word parts: prefixes, suffixes and roots. English borrowed a lot of its longer words from Latin and Greek, and the borrowed parts keep turning up. Once you know that EPHEMERAL comes from a Greek word for "lasting a day," EPHEMERA and EPHEMERIS look less strange.

Grouping new words by root gives each one some company. MAGN- (great): MAGNIFICENT, MAGNITUDE, MAGNANIMOUS. CHRON- (time): CHRONOLOGICAL, CHRONIC, SYNCHRONIZE. When MAGNANIMOUS shows up in a crossword, you can work it out from MAGN- and the ANIM- you already know from ANIMATE. Great-spirited is close to the dictionary meaning.

There is classroom evidence for teaching words this way. [A review of 22 studies](https://doi.org/10.3102/0034654309359353), from preschool to grade 8, found that teaching prefixes, suffixes and roots helps literacy, more so when it is combined with other reading instruction. The studies were done with children, and I don't know of a reliable figure for how much faster it makes an adult learn.

In word games the payoff is immediate. If you have found AGREE, check for AGREEMENT, AGREEABLE and AGREEABLY before you move on. Common endings such as -TION, -MENT, -NESS and -LY are worth looking for on any board.`,
      },
      {
        title: 'Bilingual leverage',
        content: `If you know some of a second language, use it. English shares a lot of vocabulary with its neighbors, and a word that resembles one you already know is easier to pick up.

Swedish is a good example. HUND, HAND and VATTEN look a lot like HOUND, HAND and WATER, because both languages come from the same Germanic family. French LUMINEUX sits next to LUMINOUS. Spanish CORAZÓN and English CORDIAL both go back to the Latin word for heart. TSUNAMI came from Japanese and looks the same in English, Spanish and Swedish.

[Kroll and Stewart (1994)](https://doi.org/10.1006/jmla.1994.1008) proposed a model of how this might work in memory: words in two languages are stored separately, but both link to shared concepts. On that view, a new word in another language attaches to a meaning you already have.

Watch out for false friends, though. Swedish GIFT means "poison" or "married," and Spanish EMBARAZADA means "pregnant."

You don't need to be fluent for this. When you log a new word, spend a few seconds asking whether it has a relative in another language you know, and write it beside the definition. If nothing comes to mind, move on.`,
      },
      {
        title: 'A daily routine (45 minutes total)',
        content: `Here is how the plan fits into an ordinary day.

Morning (15 min): Two or three rounds of a word game. Any word you can't define goes straight into a notebook, with its definition and an example sentence. That includes words you played by luck.

Midday (15 min): Review. Cover the definitions and try to recall them. Mark the words you miss and look at them again the next day.

Evening (15 min): Read a long article or a nonfiction book with the notebook open. Log unfamiliar words as you meet them, a few at a time, so that reading stays enjoyable.

Three short sessions have a practical advantage over one long one. They give you more chances to recall each word, and they are easier to fit around the rest of your life.

A few house rules help:

Write the example sentence yourself. Making one up forces you to understand the word.

Use the word within a day. Text it to a friend, put it in an email or say it out loud.

Play with other people now and then. An opponent who asks "what does that even mean?" is a good test.

Stop when the 15 minutes are up. It's easier to come back tomorrow if today didn't drag on.`,
      },
      {
        title: 'How to measure your progress',
        content: `At the end of the month, do a cold test. Cover every definition in the notebook and go through the whole list. Count only the words you can define without help, and expect that number to be smaller than the number you wrote down. That gap is normal, and it tells you which words need another round.

You can track your game as well. Note your average score and the length of your longest words in the first week and the last. Boards differ a lot, so compare several rounds and not your single best one.

The total matters less than how the words connect. [Collins and Loftus (1975)](https://doi.org/10.1037/0033-295x.82.6.407) described memory for meaning as a network, where thinking of one concept makes related ones easier to reach. It's a theory, but a useful picture. DIURNAL is easier to keep if it sits next to NOCTURNAL than if it stands alone on a list.

Then pick a pace you can keep. Three new words a day is about 90 in a month and roughly 1,000 in a year, if you keep up the reviews. That sounds less exciting than 500 in 30 days, and it is much easier to live with.

Word games keep the routine from feeling like homework. The notebook is the part that does the remembering, so don't skip it.`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Try Daily Challenge',
    practice: 'Practice Now',
  },
  he: {
    title: 'למדתי 500 מילים חדשות ב-30 יום (הנה בדיוק איך)',
    heading: 'תוכנית של 30 יום ללימוד מילים חדשות',
    subtitle: 'חזרה מרווחת, שליפה אקטיבית, קיצורי דרך עם שורשים ומשפחות מילים, ושגרה יומית שאפשר להתמיד בה. לא צריך אפליקציית כרטיסיות.',
    category: 'למידה',
    readTime: 'קריאה של 12 דקות',
    authorName: 'חנון המילים',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `דמיינו חודש עם מטרה אחת: ללמוד כמה שיותר מילים חדשות בעזרת משחקי מילים, מחברת וטיימר. בלי קורסים יקרים, בלי מורה פרטי ובלי אפליקציית כרטיסיות. 500 מילים ב-30 יום הן בערך 17 מילים ביום. זה יעד שאפתני, והשיטה עובדת באותה צורה גם עם יעד קטן יותר.

השיטה פשוטה כי היא נשענת על רעיונות שפסיכולוגים חוקרים כבר יותר ממאה שנה: לפזר את החזרות, לשלוף מילים מהזיכרון במקום לקרוא אותן שוב, וללמוד מילים במשפחות.

מה שמופיע כאן הוא תוכנית שאפשר לנסות, עם קישורים למחקרים כדי שתוכלו לבדוק. כמה מילים תלמדו בפועל? זה תלוי בכמה מהן באמת חדשות לכם ובכמה תתמידו בחזרות. אני בונה משחק מילים, אז קחו את ההתלהבות שלי מהחלק הזה בערבון מוגבל.`,
      },
      {
        title: 'תוכנית ל-30 יום: כללי הבסיס',
        content: `לפני שמתחילים כדאי לקבוע כללים, כי "למדתי 500 מילים" לא אומר הרבה בלי הקשר.

מה נחשב "למדתי"? שאפשר לשלוף את המילה מהזיכרון, להגדיר אותה, לאיית אותה ולהשתמש בה במשפט. זה ההבדל בין אוצר מילים פעיל לאוצר מילים סביל, שבו רק מזהים את המילה כשרואים אותה.

מאיפה באות המילים? ממשחקי מילים כמו בוגל, סקראבל, תשבצים וחידות יומיות, וגם מקריאה. נתקלתם במילה לא מוכרת? רשמו אותה.

כמה זמן? כ-45 דקות ביום: רבע שעה משחק, רבע שעה חזרה ורבע שעה קריאה. אין לכם 45 דקות? התחילו ברבע שעה וביעד קטן יותר.

במחברת כתבו לכל מילה הגדרה ומשפט לדוגמה. חלק מהמילים יהיו שימושיות, חלק מוזרות, וחלק סתם יעשו לכם חיוך.`,
      },
      {
        title: 'חזרה מרווחת ועקומת השכחה',
        content: `ב-1885 פרסם הפסיכולוג הגרמני הרמן אבינגהאוס משהו יוצא דופן: מדידה שיטתית של הקצב שבו הוא עצמו שוכח. הוא שינן רשימות של הברות חסרות משמעות ובחן את עצמו אחרי הפסקות הולכות ומתארכות.

ב-2015 [חוקרים חזרו על הניסוי](https://doi.org/10.1371/journal.pone.0120644) עם אדם אחד וקיבלו עקומה דומה: השכחה מהירה בהתחלה ואז מאטה. בשני המקרים מדובר בהברות חסרות משמעות, ולכן אין סיבה לצפות לאותם אחוזים במילים אמיתיות, שקל יותר לזכור.

מה עושים עם זה? חוזרים על המילה לפני שהיא נעלמת, ומגדילים את המרווחים. [סקירה של 317 ניסויים](https://doi.org/10.1037/0033-2909.132.3.354) מצאה שהמרווח הטוב ביותר מתארך ככל שרוצים לזכור לזמן ארוך יותר.

בתוכנית של 30 יום אפשר לחזור על כל מילה אחרי 1, 3, 7, 14 ו-28 ימים. המספרים האלה הם כלל אצבע, ואפשר להזיז אותם לפי השבוע שלכם.`,
      },
      {
        title: 'שליפה אקטיבית: למה קריאה לא מספיקה',
        content: `קריאה היא הדרך הטבעית להרחיב אוצר מילים: פוגשים מילה בהקשר, מחפשים אותה וממשיכים הלאה. זה עובד, אבל לאט, ומילה שחיפשתם פעם אחת נשכחת בקלות.

שליפה אקטיבית מוסיפה את השלב החסר. מכסים את ההגדרה ומנסים לומר אותה, או מתחילים מהמשמעות ומנסים להגיע למילה. גם משחקי מילים מבקשים משהו דומה: רואים אותיות מעורבבות וצריך להוציא מהן מילה לבד.

[קרפיקה ורודיגר (2008)](https://doi.org/10.1126/science.1152408) ביקשו מסטודנטים ללמוד מילים בשפה זרה. מבחנים חוזרים שיפרו מאוד את מה שזכרו אחר כך. המשך לימוד של מילים שכבר נלמדו לא עזר.

המחקר הזה לא בדק משחקי מילים, כך שהחיבור ביניהם הוא היקש סביר ולא ממצא. אבל קל לנסות: אחרי כל סיבוב, כתבו מהזיכרון שלוש מילים שמצאתם ומה הן אומרות.`,
      },
      {
        title: 'מה קורה כשלא מצליחים להיזכר',
        content: `מה קורה כשמנסים לשלוף מילה ולא מצליחים? מתברר שגם זה יכול להועיל.

[קורנל, הייס וביורק (2009)](https://doi.org/10.1037/a0015729) בדקו אנשים שניסו לענות על שאלה, טעו ואז ראו את התשובה הנכונה. הם למדו יותר ממי שקראו את השאלה ואת התשובה יחד. החלק השני חשוב לא פחות מהראשון: בלי לראות את התשובה הנכונה, הטעות לא תעזור.

אז כשאתם פוגשים במשחק מילה שנראית מוכרת וחושבים "אני מכיר את זה, מה זה אומר?", עצרו לרגע ונסו לנחש. אחר כך בדקו במילון מיד.

אותו דבר נכון לגבי המחברת. אל תציצו בהגדרה אחרי שנייה. תנו לעצמכם כמה שניות לחפש, גם אם לא תמצאו, ורק אז גלו את התשובה. ואם משחק מילים תוקע אתכם, זאת הזדמנות לגלות מילה חדשה.`,
      },
      {
        title: 'משפחות מילים ומורפולוגיה',
        content: `מורפולוגיה היא חקר חלקי המילה: תחיליות, סיומות ושורשים. בעברית זה בולט במיוחד, כי רוב הפעלים והרבה שמות עצם בנויים משורש ומתבנית.

קחו את השורש כ.ת.ב: כָּתַב, מִכְתָּב, כְּתֹבֶת, כַּתָּב, כְּתִיבָה, מַכְתֵּבָה. שורש אחד, הרבה מילים, וקל לראות מה מחבר ביניהן. כשפוגשים מילה חדשה, כדאי לשאול קודם מה השורש שלה ואילו מילים מאותו שורש כבר מכירים.

יש לזה תמיכה מהכיתה. [סקירה של 22 מחקרים](https://doi.org/10.3102/0034654309359353), מגן הילדים ועד כיתה ח', מצאה שהוראת תחיליות, סיומות ושורשים תורמת לקריאה ולכתיבה, ובמיוחד כשהיא משולבת בהוראת קריאה אחרת. המחקרים נעשו עם ילדים, ואני לא מכיר מספר אמין לגבי כמה מהר יותר מבוגר לומד כך.

במשחק זה משתלם מיד: מצאתם מילה אחת? חפשו על הלוח את שאר המשפחה לפני שאתם ממשיכים.`,
      },
      {
        title: 'להיעזר בשפה נוספת',
        content: `אם אתם יודעים קצת משפה נוספת, השתמשו בה. מילה שדומה למשהו שאתם כבר מכירים קלה יותר ללמידה.

מי שלומד ערבית ימצא הרבה קרובי משפחה לעברית: שלום וסלאם, שמש ושמס. אם אתם לומדים שוודית אחרי אנגלית, HUND, HAND ו-VATTEN ייראו מוכרות, כי שתי השפות שייכות למשפחה הגרמאנית.

[קרול וסטיוארט (1994)](https://doi.org/10.1006/jmla.1994.1008) הציעו מודל שמתאר איך זה עשוי להיראות בזיכרון: מילים בשתי שפות נשמרות בנפרד, אבל מקושרות למושגים משותפים. לפי המודל, מילה חדשה יכולה להיתפס על משמעות שכבר יש לכם.

היזהרו ממילים שנראות דומות ומשמעותן שונה. GIFT בשוודית היא "רעל" או "נשוי", ולא מתנה. לא צריך לדבר שוטף בשפה השנייה. מספיק לשאול אם למילה החדשה יש קרובת משפחה, ולרשום אותה ליד ההגדרה.`,
      },
      {
        title: 'שגרה יומית של 45 דקות',
        content: `כך התוכנית נראית ביום רגיל.

בבוקר, רבע שעה של משחק מילים. כל מילה שאתם לא יודעים להגדיר נכנסת למחברת, גם אם מצאתם אותה במקרה.

בצהריים, רבע שעה של חזרה. כסו את ההגדרות, נסו להיזכר ובדקו. מילים שפספסתם חוזרות למחרת.

בערב, רבע שעה של קריאה עם המחברת פתוחה. רשמו כמה מילים חדשות, אבל לא כל כך הרבה שהקריאה תהפוך לעונש.

לשלוש פגישות קצרות יש יתרון מעשי על פגישה אחת ארוכה: יש יותר הזדמנויות לשלוף כל מילה, וקל יותר להכניס אותן ליום.

כמה כללי בית: המציאו בעצמכם את המשפט לדוגמה. השתמשו במילה בתוך יממה. שחקו מדי פעם עם אחרים, כי יריב ששואל "ומה זה בכלל אומר?" הוא מבחן מצוין. ועצרו כשהטיימר מצלצל.`,
      },
      {
        title: 'איך מודדים התקדמות',
        content: `בסוף החודש עשו מבחן קר: כסו את כל ההגדרות ועברו על הרשימה כולה. ספרו רק מילים שהצלחתם להגדיר בלי עזרה. המספר יהיה כנראה קטן ממספר המילים שרשמתם. זה נורמלי, והפער מראה על אילו מילים כדאי לחזור.

אפשר לעקוב גם אחרי המשחק. רשמו את הניקוד הממוצע ואת אורך המילים הארוכות שלכם בשבוע הראשון ובשבוע האחרון. הלוחות שונים מאוד זה מזה, אז השוו כמה סיבובים ולא רק את השיא.

המספר חשוב פחות מהקשרים בין המילים. [קולינס ולופטוס (1975)](https://doi.org/10.1037/0033-295x.82.6.407) תיארו את הזיכרון למשמעויות כרשת, שבה מחשבה על מושג אחד מקלה להגיע למושגים קרובים. זו תאוריה, אבל תמונה שימושית.

אחר כך בחרו קצב שאפשר להחזיק בו. שלוש מילים ביום הן בערך 90 בחודש וכ-1,000 בשנה, אם ממשיכים לחזור עליהן. זה נשמע פחות מרשים מ-500 ב-30 יום, והרבה יותר קל לחיות עם זה.`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'נסו את האתגר היומי',
    practice: 'תרגלו עכשיו',
  },
  sv: {
    title: 'Jag knäckte 500 nya ord på 30 dagar. Metoden är löjligt enkel.',
    heading: 'En 30-dagarsplan för att lära sig nya ord',
    subtitle: 'Utspridd repetition, aktiv framplockning, knep med orddelar och dagliga rutiner som faktiskt håller. Du behöver ingen flashcard-app.',
    category: 'Lärande',
    readTime: '8 min läsning',
    authorName: 'Ordnörden',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `Tänk dig en månad med ett enda mål: att lära dig så många nya ord du kan med hjälp av ordspel, en anteckningsbok och en timer. Ingen språkkurs, ingen privatlärare, ingen flashcard-app. Femhundra ord på 30 dagar blir ungefär 17 om dagen. Det är tufft, men metoden fungerar lika bra med ett lägre mål.

Var sträng med vad "kan" betyder. Att ett ord känns bekant räknas inte. Du ska kunna stava det, förklara det, använda det i en mening och våga lägga det mot en kompis som gärna protesterar.

Metoden är enkel eftersom den bygger på idéer som psykologer har studerat i över hundra år: sprid ut repetitionerna, plocka fram orden ur minnet och lär dig dem i familjer. Det här är en plan att prova, med länkar till forskningen. Hur många ord det blir för dig beror på hur många som verkligen är nya och hur ofta du repeterar.`,
      },
      {
        title: 'Glömskekurvan (och varför den spelar roll)',
        content: `År 1885 publicerade den tyske psykologen Hermann Ebbinghaus något ovanligt: systematiska mätningar av hur snabbt han själv glömde. Han memorerade meningslösa stavelser (ungefär som DAX, BUP, ZOL) och testade sig efter allt längre pauser.

År 2015 [upprepade forskare experimentet](https://doi.org/10.1371/journal.pone.0120644) med en person och fick en liknande kurva. Man glömmer fort i början och sedan allt långsammare. Båda experimenten gällde meningslösa stavelser, så räkna inte med samma procentsatser för riktiga ord, som är lättare att minnas.

Lösningen är att repetera innan ordet är borta och låta mellanrummen växa. [En genomgång av 317 experiment](https://doi.org/10.1037/0033-2909.132.3.354) fann att det bästa mellanrummet blir längre ju längre du vill minnas något.

I en 30-dagarsplan kan du titta på varje nytt ord igen efter 1, 3, 7, 14 och 28 dagar. Siffrorna är en tumregel som du kan anpassa efter din vecka. Det räcker med en anteckningsbok och en kalender.

Om du bara tar med dig en sak härifrån, ta den här.`,
      },
      {
        title: 'Aktiv framplockning: varför läsning inte räcker',
        content: `Läsning känns som den naturliga vägen till ett större ordförråd. Du möter ett ord, slår upp det och går vidare. Det fungerar, men långsamt, och ett ord du slagit upp en gång är lätt att tappa igen.

Aktiv framplockning lägger till steget som saknas. Du täcker över förklaringen och försöker säga den, eller utgår från betydelsen och försöker få fram ordet. Ordspel kräver något liknande. Du ser bokstäverna E, N, O, R, T i en röra och måste själv komma på TENOR eller NOTER.

[Karpicke och Roediger (2008)](https://doi.org/10.1126/science.1152408) lät studenter lära sig ord på ett främmande språk. Upprepade test gjorde att de mindes betydligt mer senare. Det hjälpte däremot inte att fortsätta plugga ord de redan hade lärt sig.

Fel svar kan också hjälpa. [Kornell, Hays och Bjork (2009)](https://doi.org/10.1037/a0015729) fann att den som försökte svara, misslyckades och sedan fick se rätt svar lärde sig mer än den som läste fråga och svar tillsammans. Det sista ledet är viktigt: du måste få se rätt svar.

Så om du chansar på QUAHOG i ett engelskt ordspel och det visar sig vara ett riktigt ord, slå upp det direkt. Det är en sorts mussla. Studierna testade inte ordspel, så det här är en lånad idé som är billig att prova.`,
      },
      {
        title: 'Ordfamiljer: fuskkoden',
        content: `Morfologi är läran om ordens delar: prefix, suffix och rötter. Engelskan har lånat många av sina längre ord från latin och grekiska, och delarna återkommer hela tiden. När du vet att EPHEMERAL kommer från ett grekiskt ord för "som varar en dag" ser EPHEMERA och EPHEMERIS mindre konstiga ut.

Gruppera nya ord efter rot, så får varje ord sällskap. BENE- (väl, gott): BENEVOLENT, BENEFICIAL, BENEDICTION. MAL- (illa, ont): MALEVOLENT, MALICIOUS, MALADY. CHRON- (tid): CHRONOLOGICAL, CHRONIC, SYNCHRONIZE.

Svenskan gör det ännu lättare med sina avledningar och sammansättningar. Kan du LÄSA hittar du LÄSARE, LÄSBAR och OLÄSLIG, och SKRIV ger SKRIVARE, AVSKRIFT och SKRIVBORD.

Det finns stöd för att undervisa så här. [En genomgång av 22 studier](https://doi.org/10.3102/0034654309359353), från förskolan till årskurs 8, fann att undervisning om prefix, suffix och rötter stärker läs- och skrivförmågan, särskilt ihop med annan läsundervisning. Studierna gjordes med barn, och jag känner inte till någon pålitlig siffra för hur mycket snabbare en vuxen lär sig.`,
      },
      {
        title: 'Tvåspråkighet öppnar dörrar',
        content: `Kan du lite av ett annat språk ska du använda det. Ett ord som liknar något du redan kan är lättare att lära sig.

Den som talar svenska har ett försprång i engelska: HUND, HAND och VATTEN liknar HOUND, HAND och WATER, eftersom språken hör till samma germanska familj. Franskans LUMINEUX ligger nära LUMINOUS. Spanskans CORAZÓN och engelskans CORDIAL går båda tillbaka på det latinska ordet för hjärta.

[Kroll och Stewart (1994)](https://doi.org/10.1006/jmla.1994.1008) föreslog en modell för hur detta kan se ut i minnet: ord på två språk lagras var för sig men är kopplade till gemensamma begrepp. Ett nytt ord kan då fästa vid en betydelse du redan har.

Se upp med falska vänner. Svenskans GIFT är inte engelskans GIFT, och spanskans EMBARAZADA betyder "gravid".

Du behöver inte tala språket flytande. Fråga dig bara om det nya ordet har en släkting i ett språk du kan, och skriv den bredvid förklaringen.`,
      },
      {
        title: 'En daglig rutin (45 minuter totalt)',
        content: `Så här kan planen se ut en vanlig dag.

Morgon (15 min): Två eller tre omgångar av ett ordspel. Ord du inte kan förklara skrivs direkt in i anteckningsboken med betydelse och en exempelmening.

Mitt på dagen (15 min): Repetition. Täck över förklaringarna, försök minnas dem och kontrollera. Ord du missar tar du igen nästa dag.

Kväll (15 min): Läs något med anteckningsboken öppen och skriv upp några okända ord.

Tre korta pass har en praktisk fördel framför ett långt: du får fler tillfällen att plocka fram varje ord, och de är lättare att få plats med.

Några husregler: Hitta på exempelmeningen själv. Använd ordet inom ett dygn. Spela med andra ibland, för en motståndare som frågar "vad betyder det?" är ett bra test. Sluta när timern ringer.`,
      },
      {
        title: 'Så mäter du dina framsteg',
        content: `Testa dig själv utan förberedelser i slutet av månaden. Täck över alla förklaringar och gå igenom hela listan. Räkna bara de ord du kan förklara utan hjälp, och räkna med att de är färre än orden du har skrivit upp. Skillnaden är normal och visar vilka ord som behöver en runda till.

Du kan följa spelandet också. Anteckna snittpoäng och längden på dina längsta ord den första och den sista veckan. Brädena varierar mycket, så jämför flera omgångar.

Antalet är mindre viktigt än hur orden hänger ihop. [Collins och Loftus (1975)](https://doi.org/10.1037/0033-295x.82.6.407) beskrev minnet för betydelser som ett nätverk, där en tanke på ett begrepp gör närliggande begrepp lättare att nå. Det är en teori, men en användbar bild. DIURNAL är lättare att minnas bredvid NOCTURNAL än ensamt på en lista.

Välj sedan en takt som håller. Tre nya ord om dagen blir ungefär 90 på en månad och omkring 1 000 på ett år, om du fortsätter repetera. Det låter mindre spännande än 500 på 30 dagar och är mycket lättare att leva med.`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    tryDaily: 'Prova dagliga utmaningen',
    practice: 'Öva nu',
  },
  ja: {
    title: '30日で500の新しい単語を覚えた（具体的な方法はこれだ）',
    heading: '新しい単語を覚える30日計画',
    subtitle: '間隔反復、能動的想起、形態素ハック、そして本当に定着する日課。フラッシュカードアプリ不要。',
    category: '学習',
    readTime: '12分で読めます',
    authorName: 'ワードオタク',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `目標を一つだけ決めた1か月を想像してほしい。ワードゲームとノートとタイマーを使って、新しい単語をできるだけ多く覚える。高額なコースも、講師も、フラッシュカードアプリも使わない。30日で500語なら、1日あたり約17語になる。かなり高い目標だが、もっと少ない数でもやり方は同じだ。

方法が単純なのは、心理学者が100年以上研究してきた考え方に頼っているからだ。復習の間隔を空ける。読み返す代わりに記憶から引き出す。単語を仲間ごとにまとめて覚える。

ここで紹介するのは、試してみるための計画だ。確かめられるように研究へのリンクも付けた。実際に何語覚えられるかは、本当に初めて見る単語がどれだけあるか、復習をどれだけ続けるかで変わる。私はワードゲームを作っている側なので、ゲームへの熱意は少し割り引いて読んでほしい。`,
      },
      {
        title: '30日計画：基本ルール',
        content: `始める前にルールを決めておこう。「500単語覚えた」と言っても、条件が分からなければ意味がない。

「覚えた」とは、記憶から単語を出せて、意味を説明でき、正しく綴れて、文の中で使えること。見れば分かるだけの「受容語彙」ではなく、自分で使える「産出語彙」を目指す。

単語の出どころは、ボグルやスクラブル、クロスワード、日替わりのワードパズルといったゲームと、読書。知らない単語に出会ったら書き留める。

時間は1日約45分。ゲーム15分、復習15分、読書15分が目安だ。45分が難しければ、15分と低めの目標から始めればいい。

ノートには、単語ごとに意味と例文を一つ書く。役に立つ単語もあれば、変わった単語も、ただ響きが楽しい単語も集まるはずだ。`,
      },
      {
        title: '間隔反復とエビングハウスの忘却曲線',
        content: `1885年、ドイツの心理学者ヘルマン・エビングハウスは、自分がどれだけ速く忘れるかを体系的に測った結果を発表した。意味のない音節のリストを暗記し、少しずつ間隔を延ばしながら自分をテストしたのだ。

2015年には[研究者が一人の参加者でこの実験を再現し](https://doi.org/10.1371/journal.pone.0120644)、似た曲線を得ている。忘れるのは最初が速く、その後はゆるやかになる。どちらも無意味な音節を使った実験なので、もっと覚えやすい本物の単語に同じ割合を当てはめることはできない。

対策は、消えてしまう前に復習し、間隔を少しずつ広げること。[317件の実験をまとめたレビュー](https://doi.org/10.1037/0033-2909.132.3.354)によると、長く覚えていたいほど、最適な復習の間隔も長くなる。

30日の計画なら、1日後、3日後、7日後、14日後、28日後に見直すといい。この数字は目安なので、自分の予定に合わせて動かして構わない。`,
      },
      {
        title: '能動的想起：読書だけでは足りない理由',
        content: `語彙を増やすなら読書、というのは自然な考えだ。文脈の中で単語に出会い、調べて、先へ進む。効果はあるが時間がかかるし、一度調べただけの単語はすぐに抜けてしまう。

能動的想起は、足りない一歩を補う。意味を隠して言ってみる。または意味から始めて単語を思い出す。ワードゲームでも似たことをしている。ばらばらの文字を見て、自分で単語を作らなければならないからだ。

[KarpickeとRoediger（2008年）](https://doi.org/10.1126/science.1152408)は、学生に外国語の単語を覚えさせた。繰り返しテストすると、後で思い出せる量が大きく増えた。すでに覚えた単語を勉強し続けても、増えなかった。

この研究はワードゲームを調べたものではないので、ゲームへの応用は筋の通った推測にすぎない。ただ、試すのは簡単だ。ラウンドが終わるたびに、見つけた単語を三つ、意味と一緒に何も見ずに書いてみよう。`,
      },
      {
        title: '思い出せなかったときに起きること',
        content: `思い出そうとして失敗したらどうなるか。実は、それも役に立つことがある。

[Kornell、Hays、Bjork（2009年）](https://doi.org/10.1037/a0015729)は、答えようとして間違え、そのあと正解を見た人のほうが、問題と答えを一緒に読んだ人よりよく学べたと報告している。大事なのは後半だ。正解を確かめなければ、間違いは生きてこない。

ゲームで見覚えのある単語に出会い、「知っているはずなのに、何だっけ」と思ったら、少し止まって意味を推測してみる。それからすぐ辞書で確認する。

ノートでも同じだ。1秒で答えをのぞかず、数秒だけ粘ってから見る。ワードゲームで行き詰まったときも、落ち込むことはない。新しい単語に出会うチャンスだと思えばいい。`,
      },
      {
        title: '単語の仲間と形態素',
        content: `形態論とは、接頭辞・接尾辞・語根といった単語の部品を扱う分野だ。英語の長い単語にはラテン語やギリシャ語から来たものが多く、同じ部品が何度も出てくる。

たとえばEPHEMERAL（はかない）が「1日だけ続く」という意味のギリシャ語から来ていると知れば、EPHEMERAやEPHEMERISもそれほど奇妙には見えなくなる。

日本語では漢字が同じ役割を果たす。「学」を知っていれば、学生、学校、学問、学者、学習がつながる。

学校での研究もある。就学前から8年生（日本の中学2年生）までを対象にした[22件の研究のレビュー](https://doi.org/10.3102/0034654309359353)では、接頭辞・接尾辞・語根を教えると読み書きの力が伸び、ほかの読みの指導と組み合わせるとさらに効果があった。対象は子どもで、大人がどれだけ速く覚えられるようになるかについて、信頼できる数字を私は知らない。

ゲームではすぐに役立つ。AGREEを見つけたら、先へ進む前にAGREEMENTやAGREEABLEも探してみよう。`,
      },
      {
        title: 'ほかの言語の知識を使う',
        content: `ほかの言語を少しでも知っているなら、それを使わない手はない。知っている単語に似た単語は覚えやすい。

英語を学んだ人がスウェーデン語を見ると、HUND、HAND、VATTENはHOUND、HAND、WATERに似ていると気づくだろう。どちらもゲルマン語派の言語だからだ。日本語の「津波」は、TSUNAMIとして英語でもスペイン語でも使われている。

[KrollとStewart（1994年）](https://doi.org/10.1006/jmla.1994.1008)は、記憶の中の仕組みについて一つのモデルを提案した。二つの言語の単語は別々に保存されているが、共通の概念につながっているというものだ。この考え方なら、新しい単語はすでに持っている意味に結びつけられる。

見た目が似ていて意味が違う単語には注意したい。スウェーデン語のGIFTは「毒」や「既婚の」で、贈り物ではない。和製英語にも同じ落とし穴がある。流暢に話せる必要はない。新しい単語に仲間がいないか考え、意味の横に書いておくだけで十分だ。`,
      },
      {
        title: '1日45分の日課',
        content: `普段の1日に当てはめると、こうなる。

朝（15分）：ワードゲームを2、3ラウンド。意味を説明できない単語は、偶然見つけたものも含めてノートに書く。

昼（15分）：復習。意味を隠して思い出し、答えを確認する。出てこなかった単語は翌日もう一度見る。

夜（15分）：ノートを開いたまま読書。知らない単語をいくつか書き留める。読むのが嫌になるほど書かなくていい。

短い時間を3回に分けると、単語を思い出す機会が増え、予定にも組み込みやすい。

いくつか決まりを作っておこう。例文は自分で考える。新しい単語は1日以内に使う。ときどきほかの人と遊ぶ。「それ、どういう意味？」と聞いてくる相手は良いテストになる。そして、タイマーが鳴ったらやめる。`,
      },
      {
        title: '進み具合の測り方',
        content: `月末に、何も見ないテストをしよう。意味をすべて隠し、リストを最初から最後まで確認する。自力で説明できた単語だけを数える。書き留めた数より少なくなるのが普通で、その差が、もう一度復習すべき単語を教えてくれる。

ゲームの記録も参考になる。最初の週と最後の週で、平均スコアと長い単語の文字数を書いておく。盤面によって差が大きいので、最高記録だけでなく何ラウンドかを比べること。

数そのものより、単語どうしのつながりが大事だ。[CollinsとLoftus（1975年）](https://doi.org/10.1037/0033-295x.82.6.407)は、意味の記憶をネットワークとして描いた。ある概念を思い浮かべると、関連する概念にも手が届きやすくなるという理論で、イメージとして役に立つ。

最後に、続けられるペースを選ぼう。1日3語なら1か月で約90語、復習を続ければ1年で約1,000語になる。30日で500語より地味だが、ずっと続けやすい。`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジを試す',
    practice: '今すぐ練習',
  },
  es: {
    title: 'Aprendí 500 palabras nuevas en 30 días (Así es exactamente cómo)',
    heading: 'Un plan de 30 días para aprender palabras nuevas',
    subtitle: 'Repetición espaciada, recuerdo activo, trucos de morfología y rutinas diarias que de verdad se mantienen. Sin apps de tarjetas.',
    category: 'Aprendizaje',
    readTime: '12 min de lectura',
    authorName: 'El Nerd de las Palabras',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
    sections: [
      {
        content: `Imagina un mes con un solo objetivo: aprender todas las palabras nuevas que puedas con juegos de palabras, un cuaderno y un cronómetro. Sin curso de idiomas, sin profesor particular y sin app de tarjetas. Quinientas palabras en 30 días son unas 17 al día. Es una meta exigente, y el método funciona igual con un número más bajo.

Es sencillo porque se apoya en ideas que los psicólogos llevan más de un siglo estudiando: espaciar los repasos, sacar las palabras de la memoria en lugar de releerlas y aprenderlas por familias.

Lo que sigue es un plan para probar, con enlaces a los estudios para que puedas comprobarlos. Cuántas palabras aprendas dependerá de cuántas sean realmente nuevas para ti y de tu constancia con los repasos. Yo hago un juego de palabras, así que tómate mi entusiasmo por esa parte con cierta reserva.`,
      },
      {
        title: 'Un plan de 30 días: reglas básicas',
        content: `Antes de empezar conviene fijar las reglas, porque "aprendí 500 palabras" no dice mucho sin contexto.

¿Qué cuenta como aprendida? Una palabra que puedes sacar de la memoria, definir, escribir bien y usar en una frase. Es la diferencia entre el vocabulario productivo y el receptivo, que consiste solo en reconocer la palabra cuando la ves.

¿De dónde salen las palabras? De juegos como Boggle, Scrabble, los crucigramas y los retos diarios, y también de la lectura. Si te cruzas con una que no conoces, apúntala.

¿Cuánto tiempo? Unos 45 minutos al día: quince de juego, quince de repaso y quince de lectura. Si no los tienes, empieza con quince y una meta más modesta.

En el cuaderno, escribe cada palabra con su definición y una frase de ejemplo. Habrá palabras prácticas, otras rarísimas y otras que apuntarás solo porque suenan bien.`,
      },
      {
        title: 'La repetición espaciada y la curva del olvido',
        content: `En 1885, el psicólogo alemán Hermann Ebbinghaus publicó algo poco común: mediciones sistemáticas de lo rápido que él mismo olvidaba. Memorizaba listas de sílabas sin sentido y se ponía a prueba tras pausas cada vez más largas.

En 2015, [unos investigadores repitieron el experimento](https://doi.org/10.1371/journal.pone.0120644) con una persona y obtuvieron una curva parecida. Se olvida rápido al principio y luego más despacio. En los dos casos se trataba de sílabas sin sentido, así que no esperes los mismos porcentajes con palabras reales, que son más fáciles de recordar.

La solución es repasar antes de que la palabra se pierda e ir alargando los intervalos. [Una revisión de 317 experimentos](https://doi.org/10.1037/0033-2909.132.3.354) encontró que el mejor intervalo crece cuanto más tiempo quieres recordar algo.

En un plan de 30 días puedes volver a cada palabra a los 1, 3, 7, 14 y 28 días. Son cifras orientativas y puedes moverlas según tu semana.`,
      },
      {
        title: 'Recuerdo activo: por qué leer no es suficiente',
        content: `Leer parece la forma natural de ampliar el vocabulario. Encuentras una palabra en contexto, la buscas y sigues adelante. Funciona, pero despacio, y una palabra que buscaste una sola vez se pierde con facilidad.

El recuerdo activo añade el paso que falta. Tapas la definición e intentas decirla, o partes del significado e intentas dar con la palabra. Los juegos de palabras piden algo parecido: ves unas letras mezcladas y tienes que sacar la palabra tú.

[Karpicke y Roediger (2008)](https://doi.org/10.1126/science.1152408) pidieron a unos estudiantes que aprendieran vocabulario extranjero. Examinarse varias veces mejoró mucho lo que recordaban después. Seguir estudiando palabras ya aprendidas no sirvió de mucho.

El estudio no analizó juegos de palabras, así que aplicarlo a ellos es una deducción razonable y no un resultado. Probarlo es fácil: al acabar cada ronda, escribe de memoria tres palabras que hayas encontrado y lo que significan.`,
      },
      {
        title: 'Qué pasa cuando no logras recordar',
        content: `¿Qué pasa si intentas recordar una palabra y no te sale? Resulta que eso también puede ayudar.

[Kornell, Hays y Bjork (2009)](https://doi.org/10.1037/a0015729) encontraron que quienes intentaban responder, fallaban y luego veían la respuesta correcta aprendían más que quienes leían juntas la pregunta y la respuesta. La segunda parte importa tanto como la primera: si no llegas a ver la respuesta correcta, el error no te enseña nada.

Así que, cuando en una partida te suene una palabra y pienses "esto lo conozco, ¿qué era?", párate un momento e intenta adivinarlo. Después búscala enseguida.

Con el cuaderno pasa lo mismo. No mires la definición al primer segundo. Date un poco de tiempo para buscarla en la memoria, aunque no la encuentres. Y si un juego te deja atascado, no te desanimes: es una ocasión para descubrir una palabra nueva.`,
      },
      {
        title: 'Familias de palabras y morfología',
        content: `La morfología estudia las partes de las palabras: prefijos, sufijos y raíces. En español, la mayor parte del vocabulario viene del latín, y esas piezas se repiten una y otra vez.

Por ejemplo, EFÍMERO viene de una palabra griega que significa "que dura un día". Cuando lo sabes, EFEMÉRIDE deja de parecer tan rara.

Con los prefijos y sufijos pasa lo mismo. DES-: HACER y DESHACER, CUBRIR y DESCUBRIR, ARMAR y DESARMAR. -CIÓN: EDUCAR y EDUCACIÓN, CREAR y CREACIÓN, IMAGINAR e IMAGINACIÓN.

Hay estudios en las aulas que lo respaldan. [Una revisión de 22 estudios](https://doi.org/10.3102/0034654309359353), desde preescolar hasta octavo grado, encontró que enseñar prefijos, sufijos y raíces favorece la lectura y la escritura, sobre todo cuando se combina con otra enseñanza de lectura. Se hicieron con niños, y no conozco una cifra fiable de cuánto acelera el aprendizaje de un adulto.

En una partida se nota enseguida: si encuentras una palabra, busca el resto de la familia antes de seguir.`,
      },
      {
        title: 'Aprovechar otro idioma',
        content: `Si sabes algo de otro idioma, aprovéchalo. Una palabra que se parece a otra que ya conoces cuesta menos.

Quien habla español tiene mucho ganado con las lenguas vecinas: el francés LUMINEUX se parece a LUMINOSO, y el inglés CORDIAL y el español CORAZÓN vienen del latín. Si estudias sueco y ya sabes inglés, HUND, HAND y VATTEN te recordarán a HOUND, HAND y WATER, porque las dos son lenguas germánicas.

[Kroll y Stewart (1994)](https://doi.org/10.1006/jmla.1994.1008) propusieron un modelo de cómo podría funcionar esto en la memoria: las palabras de dos idiomas se guardan por separado, pero están unidas a conceptos comunes. Según esa idea, una palabra nueva puede engancharse a un significado que ya tienes.

Cuidado con los falsos amigos. En inglés, EMBARRASSED significa "avergonzado", no "embarazada". No hace falta hablar el otro idioma con fluidez. Pregúntate si la palabra nueva tiene algún pariente y apúntalo junto a la definición.`,
      },
      {
        title: 'Una rutina diaria de 45 minutos',
        content: `Así queda el plan en un día normal.

Por la mañana, quince minutos de juego. Toda palabra que no sepas definir va al cuaderno, aunque la hayas encontrado de casualidad.

Al mediodía, quince minutos de repaso. Tapa las definiciones, intenta recordarlas y comprueba. Las que falles vuelven al día siguiente.

Por la noche, quince minutos de lectura con el cuaderno abierto. Apunta unas cuantas palabras, sin llegar a convertir la lectura en un castigo.

Tres sesiones cortas tienen una ventaja práctica sobre una larga: te dan más ocasiones de recordar cada palabra y caben mejor en el día.

Algunas reglas de la casa: inventa tú la frase de ejemplo. Usa la palabra antes de que pase un día. Juega de vez en cuando con otras personas, porque un rival que pregunta "¿y eso qué significa?" es un buen examen. Y para cuando suene el cronómetro.`,
      },
      {
        title: 'Cómo medir el progreso',
        content: `Al final del mes, haz una prueba en frío. Tapa todas las definiciones y repasa la lista entera. Cuenta solo las palabras que puedas definir sin ayuda. Lo normal es que sean menos de las que apuntaste, y esa diferencia te dice cuáles necesitan otra vuelta.

También puedes seguir tus partidas. Anota la puntuación media y la longitud de tus palabras más largas en la primera semana y en la última. Las cuadrículas varían mucho, así que compara varias rondas y no solo tu récord.

El total importa menos que las conexiones. [Collins y Loftus (1975)](https://doi.org/10.1037/0033-295x.82.6.407) describieron la memoria del significado como una red en la que pensar en un concepto facilita llegar a los cercanos. Es una teoría, pero una imagen útil.

Después elige un ritmo que puedas mantener. Tres palabras al día son unas 90 al mes y cerca de 1.000 al año, si sigues repasando. Suena menos emocionante que 500 en 30 días y es mucho más llevadero.`,
      },
    ],
    backToBlog: 'Volver al blog',
    tryDaily: 'Prueba el desafío diario',
    practice: 'Practica ahora',
  },
  ru: {
    title: 'Выучил 500 новых слов за 30 дней — и вот как я это сделал',
    heading: 'План на 30 дней: как учить новые слова',
    subtitle: 'Интервальное повторение, активное припоминание, морфологические трюки и ежедневные привычки, которые действительно работают. Без приложений-карточек.',
    category: 'Обучение',
    readTime: '14 минут чтения',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет об играх в слова, словарном запасе и изучении языков.',
    sections: [
      {
        content: `Представьте месяц с одной целью: выучить как можно больше новых слов с помощью словесных игр, блокнота и таймера. Без дорогих курсов, без репетитора и без приложения с карточками. Пятьсот слов за 30 дней — это примерно 17 слов в день. Цель непростая, но с меньшим числом метод работает точно так же.

Он простой, потому что опирается на идеи, которые психологи изучают больше ста лет: растягивать повторения, доставать слова из памяти, а не перечитывать их, и учить слова семьями.

Дальше идёт план, который можно попробовать, со ссылками на исследования, чтобы вы могли всё проверить. Сколько слов получится у вас, зависит от того, сколько из них действительно новые и насколько регулярно вы повторяете. Я сам разрабатываю словесную игру, так что делайте скидку на мой энтузиазм.`,
      },
      {
        title: 'План на 30 дней: базовые правила',
        content: `Сначала стоит договориться о правилах, потому что «выучил 500 слов» без контекста мало что значит.

Что считать выученным? Слово, которое вы можете вспомнить сами, объяснить, правильно написать и употребить в предложении. В этом разница между активным словарём и пассивным, когда слово просто узнаёшь в тексте.

Откуда брать слова? Из игр вроде Boggle и Scrabble, кроссвордов и ежедневных головоломок, а ещё из чтения. Встретили незнакомое слово — запишите.

Сколько времени нужно? Около 45 минут в день: пятнадцать на игру, пятнадцать на повторение, пятнадцать на чтение. Если столько нет, начните с пятнадцати минут и цели поскромнее.

В блокноте записывайте к каждому слову определение и пример. Какие-то слова пригодятся, какие-то окажутся странными, а какие-то просто приятно звучат.`,
      },
      {
        title: 'Интервальное повторение и кривая забывания',
        content: `В 1885 году немецкий психолог Герман Эббингауз опубликовал необычную работу: он систематически измерил, как быстро забывает сам. Он заучивал списки бессмысленных слогов и проверял себя через всё более длинные промежутки.

В 2015 году [исследователи повторили его эксперимент](https://doi.org/10.1371/journal.pone.0120644) с одним участником и получили похожую кривую. Сначала забывание идёт быстро, потом замедляется. В обоих случаях речь о бессмысленных слогах, поэтому переносить точные проценты на настоящие слова не стоит: их запомнить легче.

Вывод простой: повторять слово, пока оно не забылось, и постепенно увеличивать промежутки. [Обзор 317 экспериментов](https://doi.org/10.1037/0033-2909.132.3.354) показал, что лучший интервал между повторениями тем длиннее, чем дольше вы хотите помнить материал.

В плане на 30 дней можно возвращаться к каждому слову через 1, 3, 7, 14 и 28 дней. Это ориентир, и его можно подстроить под свою неделю.`,
      },
      {
        title: 'Активное припоминание: почему чтения недостаточно',
        content: `Чтение кажется самым естественным способом расширить словарь. Встретил слово в тексте, посмотрел значение, пошёл дальше. Это работает, но медленно, а слово, которое посмотрели один раз, легко забывается.

Активное припоминание добавляет недостающий шаг. Вы закрываете определение и пытаетесь его назвать или, наоборот, по значению вспоминаете слово. Словесные игры требуют чего-то похожего: перед вами перемешанные буквы, и слово из них нужно достать самому.

[Карпике и Рёдигер (2008)](https://doi.org/10.1126/science.1152408) просили студентов учить иностранные слова. После повторных проверок студенты потом вспоминали намного больше слов. Продолжать зубрить уже выученные слова пользы не давало.

Словесные игры в этом исследовании не проверяли, поэтому перенос на них — разумное предположение, а не результат. Попробовать легко: после каждого раунда запишите по памяти три найденных слова и их значения.`,
      },
      {
        title: 'Что происходит, когда вспомнить не удалось',
        content: `А что, если вспомнить не получилось? Оказывается, и это может помочь.

[Корнелл, Хейс и Бьорк (2009)](https://doi.org/10.1037/a0015729) обнаружили, что люди, которые пытались ответить, ошибались и затем видели правильный ответ, учились лучше тех, кто просто читал вопрос вместе с ответом. Вторая часть не менее важна, чем первая: если правильный ответ так и не увидеть, от ошибки мало толку.

Поэтому, когда в игре попадается знакомое на вид слово и вы думаете «где-то я его видел, что же оно значит», остановитесь и попробуйте угадать. А потом сразу загляните в словарь.

С блокнотом то же самое. Не подглядывайте через секунду, дайте себе немного времени поискать ответ в памяти. И не расстраивайтесь, если игра поставила вас в тупик: это повод узнать новое слово.`,
      },
      {
        title: 'Семьи однокоренных слов',
        content: `Морфология изучает части слова: приставки, корни и суффиксы. В русском языке они видны особенно хорошо, и один знакомый корень помогает понять целую группу слов.

Возьмите корень ВОД-: ВОДА, ВОДНЫЙ, ПОДВОДНЫЙ, ВОДОВОЗ, ВОДОПАД. Или суффикс -ОСТЬ, который делает из прилагательного существительное: МУДРЫЙ и МУДРОСТЬ, ЧЕСТНЫЙ и ЧЕСТНОСТЬ. С заимствованиями это тоже работает: ЭФЕМЕРНЫЙ происходит от греческого слова «однодневный», и после этого ЭФЕМЕРИДЫ уже не кажутся такими странными.

У этого подхода есть подтверждения из школьной практики. [Обзор 22 исследований](https://doi.org/10.3102/0034654309359353), от дошкольников до восьмого класса, показал, что изучение приставок, суффиксов и корней помогает чтению и письму, особенно вместе с другими занятиями по чтению. Исследования проводились с детьми, и надёжной цифры о том, насколько быстрее так учится взрослый, я не знаю.

В игре польза видна сразу: нашли слово — поищите на поле его родственников.`,
      },
      {
        title: 'Как помогает другой язык',
        content: `Если вы немного знаете другой язык, пользуйтесь этим. Слово, похожее на уже знакомое, выучить легче.

Русские ВОДА, СЕСТРА и ТРИ — родственники английских WATER, SISTER и THREE, потому что оба языка происходят от общего индоевропейского предка. А тем, кто учит шведский после английского, HUND, HAND и VATTEN напомнят HOUND, HAND и WATER.

[Кролл и Стюарт (1994)](https://doi.org/10.1006/jmla.1994.1008) предложили модель того, как это может быть устроено в памяти: слова двух языков хранятся отдельно, но связаны с общими понятиями. Тогда новое слово может прикрепиться к значению, которое у вас уже есть.

Остерегайтесь ложных друзей переводчика: английское MAGAZINE — это журнал, а не магазин. Свободно говорить на втором языке не нужно. Просто спросите себя, есть ли у нового слова родственник, и запишите его рядом с определением.`,
      },
      {
        title: 'Распорядок на 45 минут в день',
        content: `Вот как план выглядит в обычный день.

Утро (15 минут): словесная игра. Каждое слово, которое вы не можете объяснить, отправляется в блокнот, даже если вы нашли его случайно.

День (15 минут): повторение. Закройте определения, попробуйте вспомнить и проверьте себя. К словам, которые не вспомнились, вернитесь завтра.

Вечер (15 минут): чтение с открытым блокнотом. Выпишите несколько незнакомых слов, но не столько, чтобы чтение превратилось в наказание.

У трёх коротких занятий есть практическое преимущество перед одним длинным: больше возможностей вспомнить каждое слово, и их проще вписать в день.

Несколько домашних правил: придумывайте примеры сами. Используйте новое слово в течение суток. Иногда играйте с другими людьми, ведь соперник, который спрашивает «а что это значит?», — отличная проверка. И останавливайтесь, когда сработал таймер.`,
      },
      {
        title: 'Как измерить прогресс',
        content: `В конце месяца устройте проверку без подготовки. Закройте все определения и пройдите весь список. Считайте только те слова, которые смогли объяснить без подсказки. Скорее всего, их будет меньше, чем записано. Это нормально, и разница покажет, что стоит повторить ещё раз.

Можно следить и за игрой. Запишите средний счёт и длину самых длинных слов в первую и в последнюю неделю. Поля сильно отличаются друг от друга, поэтому сравнивайте несколько раундов, а не только рекорд.

Общее число не так важно, как связи между словами. [Коллинз и Лофтус (1975)](https://doi.org/10.1037/0033-295x.82.6.407) описали память на значения как сеть: мысль об одном понятии облегчает доступ к соседним. Это теория, но образ полезный.

А потом выберите темп, который сможете держать. Три слова в день — это около 90 за месяц и примерно 1000 за год, если продолжать повторять. Звучит скромнее, чем 500 за 30 дней, зато с этим гораздо легче жить.`,
      },
    ],
    backToBlog: 'Вернуться в блог',
    tryDaily: 'Попробуйте ежедневный вызов',
    practice: 'Начать практику',
  },
};
