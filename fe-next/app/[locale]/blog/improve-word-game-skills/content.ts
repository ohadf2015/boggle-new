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
  practiceNow: string;
  tryDaily: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'How to Get Better at Word Games: Practice That Makes Sense',
    subtitle: 'The actually useful stuff fits on a napkin. The rest is ego and Scrabble Twitter drama.',
    category: 'Techniques',
    readTime: '8 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `When you decide to get "serious" about word games, the obvious first step is a list. You look up the two-letter Scrabble words, QI, ZA, XI, JO and the rest, and cram them as if there were a test on Friday.

It's not a useless thing to know. In Scrabble, those little words get you out of trouble all the time. But they only help where two-letter words help. They don't show you the six-letter word sitting in the corner of a letter grid, and that's the skill most of us actually want: seeing words in chaos.

So how do you practice that? A good place to start is a man who has won world titles in languages he doesn't speak.`,
      },
      {
        title: 'What Nigel Richards can teach the rest of us',
        content: `Nigel Richards is a New Zealander with [five English-language world titles in Scrabble](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s). In 2015 he became the French-language world champion without speaking French, after studying the word list for nine weeks. He won the French title again in 2018. In 2024 he took the Spanish world title after about a year of study. He doesn't speak Spanish either.

It would be easy to read that as proof that memorizing is everything. And yes, he clearly learned an enormous number of words. But knowing that a word exists is only half of the job. You also have to find it in a jumble of seven tiles while a clock is running.

Most of us will never learn a whole dictionary, in any language. The second half is where we can improve. You probably already know both ASTRIDE and SATIRE. The question is whether you notice that the letters of SATIRE are all sitting inside ASTRIDE.`,
      },
      {
        title: 'What research says about finding words',
        content: `Researchers have put competitive Scrabble players in an fMRI scanner. [The study compared 12 experts with 12 other people](https://doi.org/10.1016/j.cortex.2015.03.015) as they judged whether strings of letters were words. The experts used brain regions linked with working memory and visual perception, rather than the ones usually linked with looking up a word's meaning.

[An earlier study of competitive players](https://doi.org/10.3758/s13421-011-0137-5) points the same way. Meaning played a smaller part when experts recognized words. It also found a limit: they differed from other people only in Scrabble-specific skills, such as solving anagrams.

I take two practical things from that. Learn to look at letters as shapes that go together, and practice the exact game you want to be good at.

Working memory matters too, and it's small. [A well-known review by Nelson Cowan](https://doi.org/10.1017/S0140525X01003922) puts the limit at around four chunks on average. If every loose letter takes up one of those places, you run out at once. If -TION counts as a single chunk, you have room left to think.

That small space is also easy to disturb. [Studies of background sound](https://doi.org/10.1038/s41598-025-85855-w) show that irrelevant noise, and speech in particular, makes it harder to remember a sequence of words or letters. So if a board matters to you, pause the podcast. If you're playing in front of the TV and wondering why you can't see anything, you have a likely suspect.`,
      },
      {
        title: 'Deliberate practice: the unglamorous truth',
        content: `You have heard about the 10,000 hours rule. The idea it grew out of is more interesting than the number. [K. Anders Ericsson's overview of deliberate practice](https://doi.org/10.1111/j.1553-2712.2008.00227.x) describes work aimed at improving one particular task, with immediate feedback, time to solve the problem and evaluate it, and chances to do it again.

Playing round after round has some of that, but not much. You finish, you see a score, you press play. Nothing tells you what you missed or why, and you never get a second try at the same board.

Here's a drill that fits the description better. Take seven random letters and set a timer for two minutes. Write down every word you can find. Then put the same letters into an anagram solver and look at the words you missed. Don't try to memorize them. Ask why you missed them. Was it an unfamiliar consonant pair? A suffix you kept overlooking? A vowel-heavy arrangement that made you panic?

Now do the same seven letters again the next day. That's your second attempt, and it's the part people skip.

Ten or fifteen minutes of this is plenty for one sitting. Keep a short note of what you tend to miss. After a few sessions, you'll probably see the same thing come up again and again, and then you know what to work on. It might be words that start with a vowel, or plurals, or anything with a K in it.`,
      },
      {
        title: 'Chunking and the backward reading trick',
        content: `[Researchers who studied anagram solving](https://doi.org/10.1080/02724980244000288) describe two ways an answer can arrive. One is a search: you test a combination, reject it, and test the next. A with B, then A with C. It's slow and tiring. The other is a pop-out, where the word seems to appear by itself. The authors suggest that pop-outs, especially in highly skilled solvers, may come from processing many letter relationships at the same time.

You can't decide to have a pop-out. You can make the pieces more familiar, though. TH, CH, ST and STR at the start or middle. -ING, -ED, -ER, -LY and -TION at the end. RE-, UN- and DIS- at the beginning. Choose two or three for a week and look for them first on every board.

It won't happen because you read about it, in the same way that nobody learns to read music from a description. You have to look at a lot of letters and pay attention to the ones you missed.

One practical trick for when you feel stuck: read the letters backward. Or rearrange them in your head. Or cover half with your hand and look at the remaining ones. A row of letters tends to settle into one reading, and then it's hard to see another. Stare at R-E-D-N-A-G and it's noise. Read it from the other end and there's a GANDER. Shuffle the same six letters and you get GARDEN, and with a little more work, DANGER.

If your game has a shuffle button, press it earlier than you think you need to. It does the same job.`,
      },
      {
        title: 'Timing, plateaus, and breaking through',
        content: `When should you play? It depends on you. [A review of 65 studies on time of day](https://doi.org/10.1080/07420528.2025.2490495) looked at whether people do better at the hours that suit their type, morning people in the morning and evening people in the evening. In adults aged 18 to 45, 29 of 64 studies found that effect. So it's real for some people and some tasks, and it isn't a rule that mornings are better.

Sleep is a clearer story. [An analysis of 70 articles](https://doi.org/10.1037/a0018883) found that short-term sleep loss hurts most kinds of mental performance, with the largest effect on simple attention. Missing what's in front of you is exactly the wrong problem to have in a word game. If you're playing a competitive daily challenge, play it when you're fresh. Don't squeeze it in at midnight after a long day and then wonder why your score is terrible.

Then there are plateaus. At some point your scores will stop moving, and it's annoying, because you're doing the same things that used to work. That's usually a good moment to change what you practice. If you always start with short words, spend a week hunting for the longest one first. If you always play with a generous timer, shorten it.

You can also change the board. Going from a small grid to a larger one is overwhelming at first. There are more letters, more paths, and more places to forget to look. Expect lower scores relative to what's possible, and treat it as practice in scanning. When you go back to the smaller board, see if it feels any calmer.

And some plateaus just need a few days off. It's a game. It will wait.`,
      },
      {
        content: `You can read every study and learn every technique, and none of it will help much if you don't play with a bit of attention.

The good news? Practicing word games is fun. You are not running wind sprints or practicing scales. You are playing games, just with intention instead of autopilot.

So start with short words, keep an eye out for letter clusters, and shuffle the letters when you're stuck. Play when you're awake, and change something when your scores stop moving.

That is it. Everything else is details.`,
      },
      {
        content: `Sources:
- [Nigel Richards wins the Spanish world Scrabble title: Euronews (2024)](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [fMRI study of 12 Scrabble experts and 12 controls: Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Word recognition in competitive Scrabble players: Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [Cowan: the capacity limit of short-term memory, Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [Background sound and verbal short-term memory: Scientific Reports (2025)](https://doi.org/10.1038/s41598-025-85855-w)
- [Ericsson: overview of deliberate practice, Academic Emergency Medicine (2008)](https://doi.org/10.1111/j.1553-2712.2008.00227.x)
- [Novick and Sherman: how people solve anagrams (2003)](https://doi.org/10.1080/02724980244000288)
- [Review of 65 studies on time of day and performance: Chronobiology International (2025)](https://doi.org/10.1080/07420528.2025.2490495)
- [Meta-analysis of short-term sleep loss: Psychological Bulletin](https://doi.org/10.1037/a0018883)`,
      },
    ],
    backToBlog: 'Back to Blog',
    practiceNow: 'Free Play',
    tryDaily: 'Daily Challenge',
  },
  he: {
    title: 'איך להשתפר במשחקי מילים: תרגול שיש בו היגיון',
    subtitle: 'הדברים שבאמת עובדים נכנסים על מפית. השאר זה אגו ודרמות של פורומים.',
    category: 'טכניקות',
    readTime: 'זמן קריאה: 9 דקות',
    authorName: 'Ohad Fisher',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `כשמחליטים לשחק "ברצינות", הצעד הראשון נראה ברור: רשימה. מוצאים את כל המילים בנות שתי האותיות ומתחילים לשנן, כאילו יש מבחן ביום ראשון.

זה לא ידע חסר ערך. במשחקים מסוג סקרבל, מילה קצרה מצילה אתכם מתור גרוע. אבל היא עוזרת רק איפה שמילים קצרות עוזרות. היא לא מראה לכם את המילה בת שש האותיות שמסתתרת בפינה של הלוח, וזו המיומנות שרובנו באמת רוצים: לראות מילים בתוך כאוס.

אז איך מתרגלים את זה? כדאי להתחיל מאדם אחד שזכה באליפויות עולם בשפות שהוא לא מדבר.`,
      },
      {
        title: 'האיש שזכה באליפות בשפה שהוא לא מדבר',
        content: `קוראים לו נייג'ל ריצ'רדס. הוא מניו זילנד, ויש לו [חמישה תארי אליפות עולם בסקרבל באנגלית](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s).

ב-2015 הוא זכה גם באליפות העולם בצרפתית, בלי לדבר צרפתית, אחרי תשעה שבועות של לימוד רשימת המילים. ב-2018 הוא זכה בה שוב. ב-2024, אחרי כשנה של לימוד, הוא לקח את אליפות העולם בספרדית. גם ספרדית הוא לא מדבר.

קל להסיק מזה ששינון הוא כל הסיפור. ברור שהוא למד כמות עצומה של מילים. אבל לדעת שמילה קיימת זה רק חצי מהעבודה. צריך גם למצוא אותה בתוך ערימה של שבע אותיות, כשהשעון רץ.

רובנו לא נלמד מילון שלם, בשום שפה. בחצי השני אנחנו כן יכולים להשתפר. את רוב המילים שפספסתם בסיבוב האחרון אתם כנראה מכירים. פשוט לא ראיתם אותן.`,
      },
      {
        title: 'מה המחקר אומר על חיפוש מילים',
        content: `פה זה נהיה נרדי. לא מתנצל.

חוקרים הכניסו שחקני סקרבל לסורק fMRI. [המחקר השווה בין 12 מומחים ל-12 אנשים אחרים](https://doi.org/10.1016/j.cortex.2015.03.015) בזמן שהחליטו אם רצף אותיות הוא מילה. המומחים נעזרו באזורים שקשורים לזיכרון עבודה ולתפיסה חזותית, ולא באלה שקשורים בדרך כלל לשליפת משמעות.

[מחקר נוסף על שחקנים תחרותיים](https://doi.org/10.3758/s13421-011-0137-5) מצביע לאותו כיוון: למשמעות היה תפקיד קטן יותר כשהמומחים זיהו מילים. הוא מצא גם גבול. המומחים נבדלו מאנשים אחרים רק במיומנויות של סקרבל, כמו פתרון אנגרמות.

אני לוקח מזה שני דברים מעשיים. כדאי להתרגל לראות אותיות כצורות שהולכות יחד, וכדאי לתרגל בדיוק את המשחק שאתם רוצים להשתפר בו.

גם זיכרון העבודה חשוב, והוא קטן. לפי [סקירה ידועה של נלסון קוואן](https://doi.org/10.1017/S0140525X01003922), הוא מחזיק בממוצע בערך ארבע יחידות. אם כל אות בודדת תופסת מקום, הוא מתמלא מיד. אם סיומת שלמה נחשבת ליחידה אחת, נשאר לכם מקום לחשוב.

לכן שינון של רשימה ארוכה הוא לא תמיד הדבר הראשון שכדאי לעשות. לפעמים עדיף לשבת עם עשר סיומות ותחיליות, ולהכיר אותן כל כך טוב שהן קופצות לעין.`,
      },
      {
        title: 'תרגול מכוון: החלק שקל לפספס',
        content: `בטח שמעתם על "כלל 10,000 השעות". הרעיון שממנו הוא צמח מעניין יותר מהמספר.

[סקירה של אנדרס אריקסון על תרגול מכוון](https://doi.org/10.1111/j.1553-2712.2008.00227.x) מתארת עבודה על משימה מסוימת אחת, עם משוב מיידי, זמן לפתור ולבדוק את עצמכם, והזדמנויות לחזור על אותו דבר.

במשחק רגיל יש מזה רק קצת. הסיבוב נגמר, אתם רואים ניקוד ולוחצים שוב על "שחק". שום דבר לא מראה לכם מה פספסתם ולמה, ואין ניסיון שני על אותו לוח.

הנה תרגיל שמתאים יותר לתיאור. קחו שבע אותיות אקראיות והפעילו טיימר לשתי דקות. כתבו כל מילה שאתם מוצאים. אחר כך חפשו מה פספסתם, בעזרת מילון או פותר אנגרמות. אל תנסו לשנן את המילים האלה. שאלו למה לא ראיתם אותן. צירוף לא מוכר? תחילית שדילגתם עליה? יותר מדי אותיות גרוניות, ונכנסתם ללחץ?

למחרת חזרו לאותן שבע אותיות. זה הניסיון השני שלכם, והוא החלק שהכי מפתה לדלג עליו.

עשר או חמש עשרה דקות מספיקות לפעם אחת. רשמו לעצמכם בקצרה מה אתם נוטים לפספס. אחרי כמה פעמים כנראה תראו שאותו דבר חוזר שוב ושוב, ואז תדעו על מה לעבוד. אולי אלה מילים שמתחילות בא', אולי צורות רבים, ואולי כל מה שיש בו ט'.`,
      },
      {
        title: 'קיבוץ: לראות חלקי מילים במקום אותיות',
        content: `[חוקרים שבדקו איך אנשים פותרים אנגרמות](https://doi.org/10.1080/02724980244000288) מתארים שתי דרכים שבהן תשובה מגיעה. הראשונה היא חיפוש: בודקים צירוף, פוסלים ועוברים לבא. א' עם ב', אחר כך א' עם ג'. זה איטי ומעייף. השנייה היא קפיצה, כשהמילה פשוט מופיעה. החוקרים משערים שקפיצות כאלה, במיוחד אצל פותרים מיומנים, נובעות מעיבוד של הרבה קשרים בין אותיות בבת אחת.

אי אפשר להחליט שמילה תקפוץ. אפשר להפוך את החלקים למוכרים יותר. כשאתם רואים ו' ו-ת' על הלוח, חפשו מיד מילים שנגמרות ב"-ות". כשיש י' ו-ם', חפשו רבים.

לא תתחילו לעשות את זה רק כי קראתם על זה. צריך להסתכל על הרבה אותיות, ולשים לב למה שלא ראיתם.

לכן כדאי לעבוד לאט. בחרו שתיים או שלוש תבניות לשבוע אחד, וחפשו אותן ראשונות בכל לוח. בשבוע הבא החליפו. אם תנסו ללמוד עשרים תבניות ביום אחד, תזכרו בעיקר שהיה יום ארוך.`,
      },
      {
        title: 'אסטרטגיית המילים הקצרות',
        content: `כל מדריך למשחקי מילים אומר "מצאו מילים קצרות קודם". כדאי להבין למה, כי זה לא תמיד נכון.

היתרון הראשון הוא פשוט הרגשה טובה. לוח מלא באותיות יכול לשתק. אחרי שמצאתם מילה אחת, הוא כבר נראה אפשרי. מילה בת שלוש אותיות היא דרך קלה להתחיל לזוז.

היתרון השני מעשי. מילים קצרות מסתתרות בתוך ארוכות. אם מצאתם "ספר", בדקו אם יש מסביב אותיות ל"ספרים" או ל"ספרייה". אם מצאתם "שמר", חפשו "שמירה" או "משמר". כל מילה קצרה היא נקודת התחלה.

אבל שימו לב לניקוד. בסיבוב רגיל ב-LexiClash, מילה בת שלוש אותיות שווה 10 נקודות, ומילה בת שש אותיות שווה 100. אם כבר ראיתם מילה ארוכה, שלחו אותה מיד. המילים הקצרות הן הדרך להתחיל, והארוכות הן המקום שבו נמצאות רוב הנקודות.

נסו ככה: שלוש מילים קצרות לחימום, ואז בכל פעם שאתם מוצאים עוד אחת, עצרו לשנייה ושאלו אם אפשר להאריך אותה.`,
      },
      {
        title: 'טריק הקריאה לאחור (הטכניקה המוזרה האהובה עליי)',
        content: `טוב, הטכניקה הזו נשמעת מגוחכת. שווה לנסות אותה בכל זאת.

כשמסתכלים על שורת אותיות, היא מתקבעת אצלנו בקריאה אחת. אחרי כמה שניות קשה לראות בה משהו אחר.

נסו את זה: כשאתם מרגישים תקועים, קראו את האותיות מהסוף להתחלה. או סדרו אותן מחדש בראש. או כסו חצי מהן עם היד והסתכלו רק על מה שנשאר.

הנה דוגמה קטנה. הסתכלו על ר-פ-ס. לא אומר הרבה. מהסוף להתחלה זה "ספר". אותן שלוש אותיות, מבט אחר. עם שש או שבע אותיות זה פחות ברור, ובדיוק בגלל זה כדאי להזיז אותן.

אפשר גם לשנות פיזית את הדרך שבה מסתכלים על הלוח. צמצמו עיניים, הטו את הראש או הרחיקו קצת את הטלפון. באוטובוס זה אולי ייראה מוזר, אבל זה לא עולה כלום, וזה עדיף על להמשיך לבהות באותו מקום. אם יש במשחק כפתור ערבוב, לחצו עליו מוקדם יותר ממה שנדמה לכם שצריך.`,
      },
      {
        title: 'צירופי אותיות נפוצים: ספריית הדפוסים שלכם',
        content: `במקום לשנן מילים שלמות, התחילו מהחלקים שחוזרים בהרבה מילים.

בעברית, הצירופים החזקים הם סיומות כמו "-ות", "-ים", "-ית" ו"-ון", ותחיליות כמו "ה-", "מ-", "ל-" ו"ב-". ויש כמובן שורשים: כ-ת-ב, ש-מ-ר, ד-ב-ר. משורש אחד אפשר להגיע ל"כתב", "מכתב", "כתיבה", "כתובת" ו"הכתבה".

שגרה פשוטה ללוח חדש: קודם חפשו סיומת. אחר כך חפשו שלושה עיצורים שיכולים להיות שורש. בסוף בדקו אם אפשר להוסיף מ' או ה' בהתחלה. בהתחלה זה מרגיש איטי ומלאכותי. אחרי כמה ימים זה נהיה הרגל.

זכרו לבדוק במשחק שלכם אילו צורות מותרות. בחלק מהמשחקים מילה עם ה' הידיעה לא נחשבת, וחבל לגלות את זה כשנשארו חמש שניות.

אפשר גם לשחק עם זה בלי מסך. ראיתם שלט ברחוב? קחו את המילה הארוכה ביותר בו ונסו למצוא שלוש מילים קצרות באותיות שלה. הפקק עובר מהר יותר.`,
      },
      {
        title: 'מתי לשחק (זה תלוי בכם)',
        content: `השעה הטובה ביותר לא זהה אצל כולם.

[סקירה של 65 מחקרים על שעות היום](https://doi.org/10.1080/07420528.2025.2490495) בדקה אם אנשים מצליחים יותר בשעות שמתאימות להם: אנשי בוקר בבוקר ואנשי ערב בערב. אצל מבוגרים בני 18 עד 45, האפקט הזה נמצא ב-29 מתוך 64 מחקרים. כלומר, הוא קיים אצל חלק מהאנשים ובחלק מהמשימות. זה לא חוק שאומר שבבוקר משחקים טוב יותר.

אז שימו לב מתי אתם מרגישים חדים, ושחקו אז את המשחקים שחשובים לכם. ינשופי לילה לא צריכים להתנצל.

לגבי שינה התמונה ברורה יותר. [ניתוח של 70 מאמרים](https://doi.org/10.1037/a0018883) מצא שחוסר שינה לטווח קצר פוגע ברוב סוגי הביצועים המנטליים, והכי הרבה בקשב פשוט. במשחק מילים, לפספס את מה שנמצא מול העיניים זו בדיוק הבעיה שלא רוצים.

ועוד דבר קטן: שקט עוזר. [מחקרים על רעשי רקע](https://doi.org/10.1038/s41598-025-85855-w) מראים שרעש לא קשור, ובמיוחד דיבור, מקשה לזכור רצף של מילים או אותיות. אז לפני לוח חשוב, עצרו את הפודקאסט.

אם אתם משחקים אתגר יומי תחרותי, שחקו כשאתם רעננים. אל תדחסו אותו בחצות אחרי יום ארוך ואז תתפלאו שהניקוד נורא.`,
      },
      {
        title: 'כשהניקוד נתקע',
        content: `בשלב מסוים הניקוד שלכם יפסיק לעלות. זה מעצבן, כי אתם עושים בדיוק את מה שעבד קודם.

בדרך כלל זה זמן טוב לשנות את התרגול. אם אתם תמיד מתחילים ממילים קצרות, נסו שבוע שבו אתם מחפשים קודם את הארוכה ביותר. אם אתם תמיד משחקים עם הרבה זמן, קצרו את הטיימר.

אפשר גם להחליף לוח. מעבר מלוח קטן לגדול מציף בהתחלה. יש יותר אותיות, יותר מסלולים ויותר פינות ששוכחים לבדוק. התייחסו לזה כתרגול של סריקה, לא כמבחן. כשתחזרו ללוח הקטן, בדקו אם הוא מרגיש רגוע יותר.

רעיון אחר הוא לשחק בשפה שנייה. גם אם האנגלית שלכם לא מושלמת, לוח באנגלית מכריח אתכם להסתכל באמת על כל אות, כי ההרגלים מהעברית לא עוזרים שם.

ולפעמים צריך פשוט כמה ימי חופש. זה משחק. הוא יחכה.`,
      },
      {
        content: `אפשר לקרוא את כל המחקרים וללמוד את כל הטכניקות, ושום דבר מזה לא יעזור הרבה אם לא משחקים עם קצת תשומת לב.

החדשות הטובות? תרגול של משחקי מילים זה כיף. זה לא כמו לתרגל סולמות על פסנתר או לרוץ ספרינטים. אתם משחקים, רק עם כוונה במקום על טייס אוטומטי.

אז תתחילו עם המילים הקצרות, שימו לב לצירופי אותיות, וערבבו את האותיות כשאתם תקועים. שחקו כשאתם ערניים, וכשהניקוד נתקע, שנו משהו.

זהו. זו גרסת המפית. כל השאר זה פרטים.`,
      },
      {
        content: `מקורות:
- [נייג'ל ריצ'רדס זוכה באליפות העולם בספרדית: Euronews (2024)](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [מחקר fMRI על 12 מומחי סקרבל ו-12 נבדקי השוואה: Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [זיהוי מילים אצל שחקני סקרבל תחרותיים: Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [קוואן, על מגבלת הקיבולת של הזיכרון לטווח קצר: Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [אריקסון, סקירה על תרגול מכוון: Academic Emergency Medicine (2008)](https://doi.org/10.1111/j.1553-2712.2008.00227.x)
- [נוביק ושרמן, איך אנשים פותרים אנגרמות (2003)](https://doi.org/10.1080/02724980244000288)
- [סקירה של 65 מחקרים על שעות היום וביצועים: Chronobiology International (2025)](https://doi.org/10.1080/07420528.2025.2490495)
- [ניתוח של 70 מאמרים על חוסר שינה: Psychological Bulletin](https://doi.org/10.1037/a0018883)
- [רעשי רקע וזיכרון מילולי: Scientific Reports (2025)](https://doi.org/10.1038/s41598-025-85855-w)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    practiceNow: 'משחק חופשי',
    tryDaily: 'אתגר יומי',
  },
  sv: {
    title: 'Så blir du bättre på ordspel: övning som är värd tiden',
    subtitle: 'Det som faktiskt fungerar ryms på en servett. Resten är ego och Scrabble-drama.',
    category: 'Tekniker',
    readTime: '9 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `När man bestämmer sig för att spela ordspel "på allvar" känns första steget självklart: en lista. Man letar upp alla tvåbokstavsord och börjar plugga, som om det vore prov på fredag.

Det är inte bortkastad kunskap. I Scrabble räddar ett kort ord ofta en dålig tur. Men det hjälper bara där tvåbokstavsord hjälper. Det visar dig inte sexbokstavsordet som gömmer sig i hörnet av ett rutnät, och det är den färdigheten de flesta av oss egentligen vill ha: att se ord i kaos.

Hur övar man på det? En bra början är en man som har vunnit VM-titlar på språk han inte talar.`,
      },
      {
        title: 'Vad Nigel Richards kan lära oss andra',
        content: `Nigel Richards är en nyzeeländare med [fem engelskspråkiga VM-titlar i Scrabble](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s). År 2015 blev han världsmästare på franska utan att tala franska, efter att ha pluggat ordlistan i nio veckor. Han vann den franska titeln igen 2018. År 2024 tog han VM-titeln på spanska efter ungefär ett års studier. Spanska talar han inte heller.

Visst lärde han sig enormt många ord. Men att veta att ett ord finns är bara halva jobbet. Man måste hitta det också, bland sju blandade bokstäver och med klockan igång. Det är den halvan vi andra kan bli bättre på utan att plugga en hel ordbok.`,
      },
      {
        title: 'Vad forskningen säger om att hitta ord',
        content: `Här blir det nördigt. Förlåt. Nej, förlåt inte.

Forskare har undersökt tävlingsspelare i Scrabble med fMRI. [Studien jämförde 12 experter med 12 andra personer](https://doi.org/10.1016/j.cortex.2015.03.015) medan de avgjorde om bokstavsföljder var ord. Experterna använde områden som hör ihop med arbetsminne och visuell perception, i stället för dem som vanligtvis förknippas med ordens betydelse.

[En annan studie av tävlingsspelare](https://doi.org/10.3758/s13421-011-0137-5) pekar åt samma håll. Betydelsen spelade mindre roll när experterna kände igen ord. Studien visade också en gräns: de skilde sig bara från andra i färdigheter som hör till Scrabble, till exempel att lösa anagram.

Jag tar med mig två praktiska saker. Vänj dig vid att se bokstäver som former som hör ihop, och öva på just det spel du vill bli bra på. Alla bokstäver i STARK finns till exempel i SKRATT. Du kan båda orden. Frågan är om du ser det ena inuti det andra.

Arbetsminnet är dessutom litet. [En känd översikt av Nelson Cowan](https://doi.org/10.1017/S0140525X01003922) landar i ungefär fyra enheter i genomsnitt. Om varje lös bokstav tar en plats blir det fullt direkt. Om -NING räknas som en enda enhet har du plats kvar att tänka.`,
      },
      {
        title: 'Medveten övning: delen som är lätt att missa',
        content: `Du har förmodligen hört om "10 000-timmarsregeln". Tanken som den växte fram ur är intressantare än siffran.

[K. Anders Ericssons översikt om medveten övning](https://doi.org/10.1111/j.1553-2712.2008.00227.x) beskriver arbete med en bestämd uppgift, med omedelbar återkoppling, tid att lösa problemet och utvärdera det, och möjlighet att göra om det.

I ett vanligt parti får man bara lite av det. Rundan tar slut, du ser en poäng och trycker på spela igen. Inget visar vad du missade eller varför, och du får aldrig ett andra försök på samma bräde.

Här är en övning som passar beskrivningen bättre. Ta sju slumpmässiga bokstäver och ställ en timer på två minuter. Skriv ner alla ord du hittar. Ta sedan reda på vad du missade med hjälp av en ordbok eller en anagramlösare. Försök inte memorera orden. Fråga dig varför du inte såg dem. Ett ovanligt konsonantpar? En ändelse du hoppade över? Så många vokaler att du fick panik?

Ta samma sju bokstäver igen dagen efter. Det är ditt andra försök, och den delen är lätt att hoppa över.

Tio eller femton minuter räcker gott åt gången. Anteckna kort vad du brukar missa. Efter några gånger ser du förmodligen samma sak återkomma, och då vet du vad du ska jobba med.`,
      },
      {
        title: 'Visuell gruppering: att se orddelar i stället för bokstäver',
        content: `[Forskare som studerat hur människor löser anagram](https://doi.org/10.1080/02724980244000288) beskriver två sätt som ett svar kan komma på. Det ena är sökning: du provar en kombination, förkastar den och provar nästa. A med B, sedan A med C. Långsamt och tröttsamt. Det andra är att ordet plötsligt bara är där. Forskarna menar att det, särskilt hos skickliga lösare, kan bero på att många bokstavssamband bearbetas samtidigt.

Man kan inte bestämma sig för att ett ord ska dyka upp. Man kan däremot göra delarna mer bekanta. När du ser ett S och ett K, prova genast vad SK kan börja på. När du ser I, N och G, leta efter ett verb framför.

Det kommer inte av att du har läst om det här. Du behöver titta på många bokstäver och lägga märke till det du missade.

Ta det därför lugnt. Välj två eller tre mönster för en vecka och leta efter dem först på varje bräde. Byt veckan därpå. Den som försöker lära sig tjugo mönster på en kväll minns mest att kvällen var lång.`,
      },
      {
        title: 'Korta ord först, och när du ska låta bli',
        content: `Varje ordspelsguide säger "hitta korta ord först". Det är ett bra råd, men det är bra att veta varför.

Det första skälet är att det känns bra. Ett bräde fullt av bokstäver kan kännas omöjligt. När du har hittat ett ord är det inte omöjligt längre. Ett ord på tre bokstäver är ett enkelt sätt att komma igång.

Det andra skälet är praktiskt. Korta ord gömmer sig i långa. Har du hittat ÅL kan du se efter om det finns bokstäver till ÅLDER. Har du hittat SKO kan det finnas en SKOLA alldeles intill.

Men håll ett öga på poängen. I en vanlig runda i LexiClash ger ett ord på tre bokstäver 10 poäng och ett på sex bokstäver 100. Om du redan har sett ett långt ord, skicka in det direkt. De korta orden hjälper dig igång, men det är i de långa de flesta poängen finns.

Prova så här: tre korta ord som uppvärmning, och varje gång du hittar ett till stannar du en sekund och frågar om det går att bygga ut.`,
      },
      {
        title: 'Bakåtläsningstricket (min konstiga favoritteknik)',
        content: `Okej, den här låter löjlig. Prova den ändå.

När man stirrar på en rad bokstäver fastnar man lätt i ett enda sätt att läsa den. Efter några sekunder är det svårt att se något annat.

Prova det här: när du kör fast, läs bokstäverna baklänges. Eller flytta om dem i huvudet. Eller täck hälften med handen och titta på dem som är kvar.

Ta bokstäverna N-I-D-R-A-G. Det ser inte ut som någonting. Läs dem från andra hållet så hänger det en GARDIN där.

Du kan också ändra rent fysiskt hur du tittar på brädet. Kisa, luta på huvudet eller håll mobilen lite längre bort. Det ser kanske konstigt ut på bussen, men det kostar ingenting och är bättre än att fortsätta stirra på samma ställe. Finns det en blandaknapp i spelet, tryck på den tidigare än du tror att du behöver.`,
      },
      {
        title: 'Vanliga bokstavskombinationer: ditt mönsterbibliotek',
        content: `Börja med delarna som återkommer i många ord i stället för att plugga hela ord.

På svenska är det här bra att börja med: SK, ST, NG och SJ bland konsonantparen. -ANDE, -TION, -NING, -HET och -SKAP i slutet av ord. FÖR-, OM-, AV-, UT- och AN- i början. Korta bitar som ÖR, ÅR och ÄR finns också inuti många längre ord.

En enkel rutin för ett nytt bräde: leta först efter en ändelse. Leta sedan efter ett par av konsonanter som brukar stå ihop, till exempel SK, ST eller TR. Prova dem med de vokaler som ligger bredvid. Till sist ser du efter om det går att sätta FÖR-, UT- eller O- framför. I början känns det långsamt och konstlat. Efter några dagar blir det en vana.

Svenskan har dessutom en egen bonus: sammansättningar. Om SOL och STOL ligger intill varandra har du kanske en SOLSTOL. Kolla bara vad som gäller i spelet du spelar, för alla ordlistor godtar inte alla sammansättningar.

Du kan öva utan skärm också. Ta det längsta ordet på en skylt och försök hitta tre korta ord med bokstäverna i det. Busskön går fortare då.`,
      },
      {
        title: 'När ska man spela? Det beror på dig',
        content: `Alla har inte samma bästa tid på dagen.

[En genomgång av 65 studier om tid på dygnet](https://doi.org/10.1080/07420528.2025.2490495) undersökte om människor presterar bättre vid de tider som passar dem: morgonmänniskor på morgonen och kvällsmänniskor på kvällen. Bland vuxna mellan 18 och 45 år syntes effekten i 29 av 64 studier. Den finns alltså för en del människor och en del uppgifter. Det är ingen regel att man spelar bäst på morgonen.

Lägg märke till när du själv känner dig pigg, och spela de partier som betyder något då. Nattugglor behöver inte be om ursäkt.

När det gäller sömn är bilden tydligare. [En analys av 70 artiklar](https://doi.org/10.1037/a0018883) visade att kortvarig sömnbrist försämrar de flesta sorters mental prestation, och allra mest enkel uppmärksamhet. Att missa det som ligger mitt framför ögonen är precis det man inte vill göra i ett ordspel.

En liten sak till: tystnad hjälper. [Studier av bakgrundsljud](https://doi.org/10.1038/s41598-025-85855-w) visar att ovidkommande ljud, särskilt tal, gör det svårare att minnas en följd av ord eller bokstäver. Pausa podden före ett viktigt bräde.

Spelar du en daglig utmaning med topplista, gör det när du är pigg. Kläm inte in den vid midnatt efter en lång dag.`,
      },
      {
        title: 'När poängen står still',
        content: `Förr eller senare slutar dina poäng att stiga. Det är irriterande, för du gör ju samma saker som fungerade förut.

Oftast är det ett bra läge att ändra på övningen. Om du alltid börjar med korta ord, ägna en vecka åt att leta efter det längsta först. Om du alltid spelar med gott om tid, korta timern.

Du kan också byta bräde. Att gå från ett litet rutnät till ett större är överväldigande i början. Det finns fler bokstäver, fler vägar och fler hörn att glömma bort. Se det som träning i att skanna och inte som ett prov. När du går tillbaka till det lilla brädet, känn efter om det verkar lugnare.

En annan idé är att spela på ett andra språk. Ett engelskt bräde tvingar dig att verkligen titta på varje bokstav, eftersom vanorna från svenskan inte hjälper där.

Ibland behövs bara några dagars ledighet. Det är ett spel. Det väntar på dig.`,
      },
      {
        content: `Du kan läsa all forskning och lära dig alla tekniker, men det hjälper inte mycket om du inte spelar med lite uppmärksamhet.

De goda nyheterna? Att öva på ordspel är kul. Det är inte som att öva skalor på piano eller springa intervaller. Du spelar ju, bara med lite mer avsikt än när det går på autopilot.

Så börja med de korta orden, lägg märke till bokstavsgrupper och blanda om bokstäverna när du kör fast. Spela när du är pigg, och ändra på något när poängen står still.

Det var allt. Det är servettversionen. Resten är detaljer.`,
      },
      {
        content: `Källor:
- [Nigel Richards vinner VM i spansk Scrabble: Euronews (2024)](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [fMRI-studie av 12 Scrabble-experter och 12 kontrollpersoner: Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Ordigenkänning hos tävlingsspelare i Scrabble: Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [Cowan, om korttidsminnets kapacitet: Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [Ericsson, översikt om medveten övning: Academic Emergency Medicine (2008)](https://doi.org/10.1111/j.1553-2712.2008.00227.x)
- [Novick och Sherman, om hur människor löser anagram (2003)](https://doi.org/10.1080/02724980244000288)
- [Genomgång av 65 studier om tid på dygnet och prestation: Chronobiology International (2025)](https://doi.org/10.1080/07420528.2025.2490495)
- [Analys av 70 artiklar om sömnbrist: Psychological Bulletin](https://doi.org/10.1037/a0018883)
- [Bakgrundsljud och verbalt minne: Scientific Reports (2025)](https://doi.org/10.1038/s41598-025-85855-w)`,
      },
    ],
    backToBlog: 'Tillbaka till Bloggen',
    practiceNow: 'Fritt Spel',
    tryDaily: 'Dagens Utmaning',
  },
  ja: {
    title: 'ワードゲームが上達する練習法：何を、どう練習するか',
    subtitle: '本当に役立つことはナプキン1枚に収まる。残りは自己満足とネット論争。',
    category: 'テクニック',
    readTime: '読了時間：9分',
    authorName: 'Ohad Fisher',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `ワードゲームを「本格的に」やろうと決めたとき、最初の一歩はわかりきっているように思える。リストの暗記だ。2文字の単語を全部調べて、金曜日にテストでもあるかのように詰め込む。

まったくの無駄ではない。スクラブルでは、短い単語が苦しいターンを救ってくれる。でも、役に立つのは2文字の単語が役立つ場面だけだ。文字盤の隅に隠れた6文字の単語は見せてくれない。多くの人が本当に欲しいのは、混沌の中から言葉を見つける力のほうだろう。

では、それをどう練習すればいいのか。手がかりとして、話せない言語で世界タイトルを取った人物の話から始めよう。`,
      },
      {
        title: '話せない言語で世界チャンピオンになった男',
        content: `その人物の名前は、ナイジェル・リチャーズ。ニュージーランド出身で、[英語スクラブルの世界タイトルを5つ持っている](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)。

2015年には、フランス語を話さないのにフランス語の世界チャンピオンになった。単語リストを9週間勉強したあとのことだ。2018年にも同じタイトルを取っている。2024年には、1年ほどの勉強を経て、スペイン語の世界タイトルも手にした。スペイン語も話さない。

「やっぱり暗記がすべてだ」と思うかもしれない。たしかに、彼が膨大な数の単語を覚えたのは間違いない。しかし、単語の存在を知っているだけでは、仕事はまだ半分しか終わっていない。時計が進む中で、ばらばらの7文字からそれを見つけ出さなければならないのだ。

私たちのほとんどは、どの言語であれ、辞書を丸ごと覚えることはないだろう。でも、残りの半分、つまり「見つける」ほうなら上達できる。前のラウンドで見逃した単語を思い出してほしい。たぶん、知っている単語が多かったはずだ。見えていなかっただけなのだ。`,
      },
      {
        title: '言葉を探すことについて、研究が教えてくれること',
        content: `ここからオタクな話になる。ごめん。嘘、全然ごめんじゃない。

競技スクラブルプレイヤーをfMRIで調べた研究がある。[エキスパート12人とそれ以外の12人を比べたもの](https://doi.org/10.1016/j.cortex.2015.03.015)で、文字の並びが単語かどうかを判断してもらった。エキスパートが使っていたのは、作業記憶や視覚に関わる領域だった。ふつう単語の意味と結びつけられる領域ではない。

[競技プレイヤーを調べた別の研究](https://doi.org/10.3758/s13421-011-0137-5)も、同じ方向を示している。エキスパートが単語を見分けるとき、意味の影響は小さかった。限界も見つかっている。ほかの人との違いは、アナグラムを解くといったスクラブル特有の技能だけだったのだ。

ここから実用的なことを2つ学べる。文字を「一緒に並びやすい形」として見ることに慣れる。そして、上達したいゲームそのものを練習する。

ワーキングメモリの小ささも知っておきたい。[ネルソン・コーワンの有名な論文](https://doi.org/10.1017/S0140525X01003922)によると、一度に保てるのは平均しておよそ4チャンクだという。文字を1つずつ抱えていたら、すぐにいっぱいになる。「ました」をひとかたまりとして扱えれば、考える余裕が残る。

だから、長い単語リストの暗記がいつも最初の一歩とは限らない。よく出る語尾や語頭を10個ほど選び、目に飛び込んでくるまで親しんでおくほうが役に立つこともある。`,
      },
      {
        title: '意図的な練習：見落としやすい部分',
        content: `「1万時間の法則」は聞いたことがあるだろう。数字よりも、そのもとになった考え方のほうが面白い。

[K・アンダース・エリクソンによる意図的な練習の概説](https://doi.org/10.1111/j.1553-2712.2008.00227.x)が描いているのは、特定の課題をうまくこなすための練習だ。すぐにフィードバックがあり、問題を解いて振り返る時間があり、同じことをもう一度やる機会がある。

ふつうにゲームを続けるだけでは、この条件は少ししか満たせない。ラウンドが終わり、スコアを見て、また「プレイ」を押す。何をなぜ見逃したのかは誰も教えてくれないし、同じ盤面にもう一度挑戦することもない。

この説明にもっと近い練習がある。文字を7つ、適当に選ぶ。タイマーを2分にセットして、見つけた単語を全部書き出す。終わったら、辞書やアナグラムを解くツールで見逃した単語を調べる。覚えようとしなくていい。なぜ見えなかったのかを考える。見慣れない文字の並びだったのか。語頭を見落としていたのか。母音が多すぎて慌てたのか。

翌日、同じ7文字でもう一度やる。これが2回目の挑戦だ。つい飛ばしたくなるが、ここが大事なところだ。

1回につき10分か15分で十分だ。自分が見逃しやすいものを短くメモしておこう。何度か続けると、同じものが繰り返し出てくることに気づくはずだ。そうなれば、次に何を練習すればいいかがわかる。`,
      },
      {
        title: '視覚的チャンキング：文字ではなく、単語の部品を見る',
        content: `[アナグラムの解き方を調べた研究者たち](https://doi.org/10.1080/02724980244000288)は、答えのたどり着き方を2つに分けている。1つは探索だ。組み合わせを1つ試し、だめなら次を試す。AとB、次にAとC。遅くて疲れる。もう1つは、単語が突然ぱっと浮かぶパターンだ。特に熟練した人の場合、多くの文字の関係を同時に処理した結果ではないか、と研究者たちは考えている。

「ぱっと浮かべよう」と決めて浮かぶものではない。でも、部品を見慣れたものにしておくことはできる。「ま」と「す」が見えたら、その前に来る動詞を探す。「な」と「い」があれば、否定の形を考えてみる。

読んだだけでできるようにはならない。たくさんの文字を見て、見逃したものに目を向ける必要がある。

だから、ゆっくり進めよう。1週間に2つか3つのパターンを選び、どの盤面でもまずそれを探す。次の週は別のものに替える。一晩で20個覚えようとしても、残るのは「長い夜だった」という記憶だけだ。`,
      },
      {
        title: '短い言葉から始める理由と、そうしないほうがいいとき',
        content: `どのワードゲームガイドにも「短い言葉を先に見つけろ」と書いてある。いいアドバイスだが、理由を知っておくともっと使いやすい。

1つ目の理由は、単純に気分がよくなることだ。文字だらけの盤面を見ると、途方に暮れることがある。でも1つ見つけると、なんとかなりそうに見えてくる。3文字の言葉は、手を動かし始めるきっかけとしてちょうどいい。

2つ目はもっと実用的だ。短い言葉は長い言葉の中に隠れている。「さくら」を見つけたら、近くに「んぼ」がないか見てみる。「やま」があれば「やまみち」があるかもしれない。短い言葉は、どれも次への出発点になる。

ただし、点数には気をつけたい。LexiClashの通常ラウンドでは、3文字の単語は10点、6文字の単語は100点だ。長い言葉がもう見えているなら、すぐに送信しよう。短い言葉は動き出すための手段で、点の多くは長い言葉のほうにある。

こんなふうに試してみてほしい。まず短い言葉を3つ見つけて、準備運動にする。そのあとは、1つ見つけるたびに少し止まり、「これは伸ばせないか」と考える。`,
      },
      {
        title: '逆読みトリック（お気に入りの奇妙なテクニック）',
        content: `馬鹿げて聞こえると思う。それでも、試してみる価値はある。

文字の並びをじっと見ていると、1つの読み方に固まってしまいがちだ。数秒もすると、ほかの読み方が見えにくくなる。

試してみてほしい。行き詰まったら、文字を逆から読む。頭の中で並べ替える。半分を手で隠して、残りだけを見る。

小さな例を出そう。「ら・く・さ」と並んでいると、何のことかわからない。逆から読めば「さくら」だ。3文字なら簡単でも、6文字や7文字になると急に難しくなる。だからこそ、文字を動かしてみる価値がある。

見方を物理的に変えるのもいい。目を細める。頭を傾ける。スマホを少し遠ざける。電車の中では変な人に見えるかもしれないが、お金はかからないし、同じところを見つめ続けるよりはいい。ゲームにシャッフルボタンがあるなら、必要だと思うより少し早めに押してみよう。`,
      },
      {
        title: 'よくある文字の組み合わせ：パターンライブラリ',
        content: `単語を丸ごと覚える代わりに、いろいろな単語に出てくる部品から始めよう。

日本語なら、語尾の「です」「ます」「ない」「れる」「られる」。語頭の「お」「ご」「ふ」「み」。ひらがなのワードゲームなら、「しょう」「ちょう」「きょう」のような拗音の組み合わせが鍵になる。「う」や「ん」のそばには、漢語の読みが隠れていることが多い。

新しい盤面を見たときの手順は、簡単なものでいい。まず語尾を探す。次に「しょ」「ちょ」「きょ」のようなかたまりを探す。最後に、見つけた言葉の前に何か付けられないかを確かめる。最初は遅くてぎこちなく感じる。何日か続けると習慣になる。

遊んでいるゲームで、どの形が認められるかも確認しておこう。活用した形が使えないゲームもある。残り5秒でそれを知るのは、なかなかつらい。

画面がなくても練習はできる。駅の看板を見たら、そこに書かれた言葉のひらがなを使って、短い言葉を3つ作ってみる。電車を待つ時間が少し短く感じられる。`,
      },
      {
        title: 'いつプレイするか（答えは人による）',
        content: `いちばんいい時間は、全員同じではない。

[時間帯に関する65件の研究をまとめたレビュー](https://doi.org/10.1080/07420528.2025.2490495)は、朝型の人は朝に、夜型の人は夜に成績が上がるのかを調べている。18歳から45歳の大人を対象にした64件の研究のうち、その効果が見つかったのは29件だった。つまり、当てはまる人や課題はある。でも「朝のほうがうまくいく」という決まりがあるわけではない。

自分の頭がさえている時間を覚えておいて、大事なゲームはそのときに遊ぼう。夜型の人が申し訳なく思う必要はない。

睡眠については、もっとはっきりしている。[70本の論文を分析した研究](https://doi.org/10.1037/a0018883)によると、短期間の睡眠不足は頭を使う作業のほとんどに悪影響を与え、なかでも単純な注意力への影響がいちばん大きかった。目の前にあるものを見逃すのは、ワードゲームでいちばん避けたい失敗だ。

もう1つ、静かな場所も助けになる。[背景音についての研究](https://doi.org/10.1038/s41598-025-85855-w)では、関係のない音、とくに人の話し声が、言葉や文字の並びを覚えるのを難しくすることが示されている。大事な盤面の前には、ポッドキャストを止めておこう。

ランキングのあるデイリーチャレンジに挑むなら、元気なときにプレイしよう。長い一日の終わりの深夜に急いで片づけて、スコアがひどいと首をかしげないように。`,
      },
      {
        title: 'スコアが伸びなくなったら',
        content: `いつか、スコアが伸びなくなる時期が来る。これまでと同じことをしているのに伸びないのだから、腹が立つ。

たいていは、練習の中身を変えるいい機会だ。いつも短い言葉から始めているなら、1週間だけ、いちばん長い言葉から探してみる。いつも時間に余裕を持たせているなら、タイマーを短くする。

盤面を変えるのもいい。小さなグリッドから大きなグリッドに移ると、最初は圧倒される。文字が増え、道筋が増え、見忘れる角も増える。テストではなく、スキャンの練習だと思って遊ぼう。小さな盤面に戻ったとき、少し落ち着いて見えるかどうか確かめてほしい。

第二言語で遊ぶという手もある。英語の盤面では日本語の習慣が通用しないので、1文字ずつきちんと見ることになる。

それから、数日休むだけで十分なこともある。ゲームなのだから、待っていてくれる。`,
      },
      {
        content: `研究を全部読み、テクニックを全部覚えても、少し注意を払いながら遊ばなければ、あまり役に立たない。

いい知らせもある。ワードゲームの練習は楽しい。ピアノの音階練習や短距離ダッシュとは違う。遊んでいるのだから。ただ、なんとなく遊ぶのをやめて、少し意識して遊ぶだけだ。

短い言葉から始めて、文字のかたまりに注意を払い、行き詰まったら文字を並べ替える。頭がさえているときに遊び、スコアが伸びなくなったら何かを変えてみよう。

以上。これがナプキンに書けるバージョンだ。残りは全部、細かい話でしかない。`,
      },
      {
        content: `参考資料：
- [ナイジェル・リチャーズ、スペイン語の世界タイトルを獲得：Euronews（2024年）](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [エキスパート12人と対照群12人のfMRI研究：Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [競技スクラブルプレイヤーの単語認識：Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [コーワン、短期記憶の容量の限界：Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [エリクソン、意図的な練習の概説：Academic Emergency Medicine（2008年）](https://doi.org/10.1111/j.1553-2712.2008.00227.x)
- [ノヴィックとシャーマン、アナグラムの解き方（2003年）](https://doi.org/10.1080/02724980244000288)
- [時間帯と成績に関する65件の研究のレビュー：Chronobiology International（2025年）](https://doi.org/10.1080/07420528.2025.2490495)
- [睡眠不足に関する70本の論文の分析：Psychological Bulletin](https://doi.org/10.1037/a0018883)
- [背景音と言葉の記憶：Scientific Reports（2025年）](https://doi.org/10.1038/s41598-025-85855-w)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    practiceNow: 'フリープレイ',
    tryDaily: 'デイリーチャレンジ',
  },
  es: {
    title: 'Cómo mejorar en los juegos de palabras: práctica que tiene sentido',
    subtitle: 'Lo que realmente funciona cabe en una servilleta. El resto es ego y drama de Scrabble.',
    category: 'Técnicas',
    readTime: '9 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
    sections: [
      {
        content: `Cuando uno decide tomarse "en serio" los juegos de palabras, el primer paso parece evidente: una lista. Buscas todas las palabras de dos letras y te pones a memorizarlas como si hubiera examen el viernes.

No es un conocimiento inútil. En el Scrabble, una palabra corta te salva muchos turnos malos. Pero solo ayuda donde ayudan las palabras de dos letras. No te enseña la palabra de seis que está escondida en la esquina de una cuadrícula, y esa es la habilidad que casi todos queremos de verdad: ver palabras en el caos.

¿Cómo se practica eso? Un buen punto de partida es Nigel Richards, el neozelandés que ganó campeonatos mundiales de Scrabble en francés y en español sin hablar ninguno de los dos.`,
      },
      {
        title: 'Lo que Nigel Richards nos enseña a los demás',
        content: `Richards tiene [cinco títulos mundiales de Scrabble en inglés](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s). En 2015 ganó el mundial en francés después de estudiar la lista de palabras durante nueve semanas, y en 2018 lo volvió a ganar. En 2024 se llevó el título mundial en español tras un año de estudio.

Está claro que aprendió una cantidad enorme de palabras. Pero saber que una palabra existe es solo la mitad del trabajo. También hay que encontrarla entre siete letras revueltas y con el reloj en marcha. En esa mitad sí podemos mejorar los demás, sin estudiarnos un diccionario entero.`,
      },
      {
        title: 'Qué dice la investigación sobre buscar palabras',
        content: `Aquí es donde me pongo friki. Lo siento. No, mentira, no lo siento.

Hay investigadores que han estudiado a jugadores competitivos de Scrabble con resonancia funcional. [El estudio comparó a 12 expertos con otras 12 personas](https://doi.org/10.1016/j.cortex.2015.03.015) mientras decidían si una serie de letras era una palabra. Los expertos usaban zonas ligadas a la memoria de trabajo y a la percepción visual, y no las que se suelen asociar con el significado.

[Otro estudio con jugadores de competición](https://doi.org/10.3758/s13421-011-0137-5) apunta en la misma dirección: el significado pesaba menos cuando los expertos reconocían palabras. También encontró un límite. Solo se diferenciaban de los demás en habilidades propias del Scrabble, como resolver anagramas.

De ahí saco dos ideas prácticas. Acostúmbrate a ver las letras como formas que van juntas, y practica justo el juego en el que quieres mejorar. Todas las letras de SIRENA, por ejemplo, están dentro de INSERTAR. Conoces las dos palabras. La cuestión es si ves una dentro de la otra.

La memoria de trabajo, además, es pequeña. [Una revisión muy conocida de Nelson Cowan](https://doi.org/10.1017/S0140525X01003922) sitúa el límite en unas cuatro unidades de media. Si cada letra suelta ocupa un sitio, se llena enseguida. Si -CIÓN cuenta como una sola unidad, te queda espacio para pensar.

Por eso aprender una lista larga no siempre es lo primero que conviene hacer. A veces rinde más conocer diez terminaciones y prefijos tan bien que te salten a la vista.`,
      },
      {
        title: 'Práctica deliberada: la parte que es fácil pasar por alto',
        content: `Seguro que has oído hablar de la "regla de las 10.000 horas". La idea de la que salió es más interesante que el número.

[El resumen de K. Anders Ericsson sobre la práctica deliberada](https://doi.org/10.1111/j.1553-2712.2008.00227.x) describe un trabajo centrado en mejorar una tarea concreta, con respuesta inmediata, tiempo para resolver el problema y evaluarlo, y ocasiones para repetirlo.

Jugar partida tras partida tiene algo de eso, pero poco. Termina la ronda, ves una puntuación y vuelves a darle a jugar. Nada te dice qué te perdiste ni por qué, y nunca tienes un segundo intento con el mismo tablero.

Este ejercicio se parece más a la descripción. Toma siete letras al azar y pon un cronómetro de dos minutos. Escribe todas las palabras que encuentres. Después busca las que te faltaron con un diccionario o un solucionador de anagramas. No intentes memorizarlas. Pregúntate por qué no las viste. ¿Un grupo de letras poco habitual? ¿Un prefijo que te saltaste? ¿Tantas vocales que te entró el pánico?

Al día siguiente, vuelve a las mismas siete letras. Ese es tu segundo intento, y es la parte que dan ganas de saltarse.

Con diez o quince minutos por sesión basta. Apunta en pocas palabras lo que se te suele escapar. Después de unas cuantas veces, seguramente verás que se repite lo mismo, y entonces sabrás qué practicar. Quizá sean las palabras que empiezan por vocal, o los plurales, o todo lo que lleve una H.`,
      },
      {
        title: 'Agrupar letras: ver trozos de palabras',
        content: `[Unos investigadores que estudiaron cómo se resuelven los anagramas](https://doi.org/10.1080/02724980244000288) describen dos maneras de llegar a la respuesta. Una es la búsqueda: pruebas una combinación, la descartas y pruebas la siguiente. A con B, luego A con C. Es lento y cansa. La otra es que la palabra aparezca de golpe. Los autores creen que eso, sobre todo en las personas más hábiles, puede venir de procesar muchas relaciones entre letras a la vez.

No puedes decidir que una palabra aparezca de golpe. Sí puedes hacer que las piezas te resulten más familiares. Cuando veas una T y una R, prueba enseguida qué puede empezar por TR. Cuando veas una O y una N cerca de una I, busca un -CIÓN.

No pasará por haberlo leído aquí. Hay que mirar muchas letras y fijarse en lo que se te escapó.

Así que ve con calma. Elige dos o tres patrones para una semana y búscalos primero en cada tablero. La semana siguiente, cámbialos. Quien intenta aprender veinte en una noche recuerda sobre todo que la noche fue larga.`,
      },
      {
        title: 'Palabras cortas primero, y cuándo no',
        content: `Todas las guías de juegos de palabras dicen "encuentra palabras cortas primero". Es un buen consejo, y se usa mejor si sabes por qué.

La primera razón es que sienta bien. Un tablero lleno de letras puede bloquearte. En cuanto encuentras una palabra, ya no parece imposible. Una de tres letras es una manera fácil de ponerte en marcha.

La segunda es práctica. Las palabras cortas se esconden dentro de las largas. Si encuentras SOL, mira si alrededor hay letras para SOLEDAD. Si encuentras MAR, quizá haya una MAREA o una MARAVILLA. Cada palabra corta es un punto de partida.

Pero no pierdas de vista los puntos. En una ronda normal de LexiClash, una palabra de tres letras vale 10 puntos y una de seis vale 100. Si ya has visto una larga, envíala enseguida. Las cortas sirven para arrancar, y en las largas está la mayor parte de los puntos.

Prueba así: tres palabras cortas para calentar y, a partir de ahí, cada vez que encuentres otra, párate un segundo y pregúntate si se puede alargar.`,
      },
      {
        title: 'El truco de lectura inversa (mi técnica rara favorita)',
        content: `Vale, esta suena ridícula. Pruébala de todos modos.

Cuando miras fijamente una fila de letras, es fácil quedarse atrapado en una sola lectura. A los pocos segundos cuesta ver otra cosa.

Prueba esto: cuando te atasques, lee las letras al revés. O cámbialas de orden en tu cabeza. O tapa la mitad con la mano y mira solo las que quedan.

Toma las letras N-I-D-R-A-J. No parecen nada. Léelas desde el otro lado y aparece un JARDÍN.

También puedes cambiar físicamente la manera de mirar el tablero. Entrecierra los ojos, inclina la cabeza o aleja un poco el teléfono. En el autobús quizá quede raro, pero no cuesta nada y es mejor que seguir mirando el mismo sitio. Si tu juego tiene un botón para mezclar las letras, púlsalo antes de lo que crees necesario.`,
      },
      {
        title: 'Combinaciones comunes de letras: tu biblioteca de patrones',
        content: `En lugar de memorizar palabras enteras, empieza por las piezas que se repiten en muchas de ellas.

En español, conviene empezar por estas. Terminaciones: -CIÓN, -MENTE, -ANDO, -IENDO, -IDAD. Prefijos: DES-, RE-, PRE-, IN-, CON-. Grupos de consonantes: TR, PR, BL, GR, CR.

Una rutina sencilla para un tablero nuevo: busca primero una terminación. Después busca dos consonantes que suelan ir juntas, como TR, PR o BL, y pruébalas con las vocales que tienen al lado. Por último, mira si se puede poner un RE- o un DES- delante. Al principio es lento y se siente artificial. A los pocos días se vuelve costumbre.

El español tiene además un regalo: los verbos. Un solo verbo da muchas formas, así que cuando encuentres CANTA, mira si cerca hay una N, una S o un BA. Comprueba antes qué formas acepta tu juego, porque enterarse cuando quedan cinco segundos duele.

También se puede practicar sin pantalla. Toma la palabra más larga de un cartel e intenta formar tres palabras cortas con sus letras. La cola del supermercado se hace más corta.`,
      },
      {
        title: 'Cuándo jugar (depende de ti)',
        content: `No todo el mundo tiene la misma hora buena.

[Una revisión de 65 estudios sobre la hora del día](https://doi.org/10.1080/07420528.2025.2490495) analizó si rendimos mejor en las horas que van con nosotros: los madrugadores por la mañana y los nocturnos por la noche. En adultos de 18 a 45 años, el efecto apareció en 29 de 64 estudios. Existe, entonces, para algunas personas y algunas tareas. No hay una regla que diga que por la mañana se juega mejor.

Fíjate en qué momento te sientes más despierto y deja para entonces las partidas que te importan. Los noctámbulos no tienen que pedir perdón.

Con el sueño la cosa está más clara. [Un análisis de 70 artículos](https://doi.org/10.1037/a0018883) encontró que la falta de sueño a corto plazo perjudica casi todos los tipos de rendimiento mental, y sobre todo la atención simple. No ver lo que tienes delante es justo el problema que no quieres tener en un juego de palabras.

Otra cosa pequeña: el silencio ayuda. [Los estudios sobre sonidos de fondo](https://doi.org/10.1038/s41598-025-85855-w) muestran que el ruido ajeno a la tarea, y en especial la voz, dificulta recordar una serie de palabras o letras. Antes de un tablero importante, pausa el pódcast.

Si juegas un desafío diario competitivo, hazlo cuando estés fresco. No lo metas a medianoche después de un día largo para luego preguntarte por qué la puntuación es terrible.`,
      },
      {
        title: 'Cuando la puntuación deja de subir',
        content: `En algún momento tus puntuaciones se van a estancar. Da rabia, porque estás haciendo lo mismo que antes funcionaba.

Suele ser un buen momento para cambiar la práctica. Si siempre empiezas por las palabras cortas, dedica una semana a buscar primero la más larga. Si siempre juegas con tiempo de sobra, acorta el cronómetro.

También puedes cambiar de tablero. Pasar de una cuadrícula pequeña a una más grande abruma al principio. Hay más letras, más caminos y más esquinas que olvidar. Tómatelo como un ejercicio para la vista y no como un examen. Cuando vuelvas al tablero pequeño, mira si te parece más tranquilo.

Otra idea es jugar en un segundo idioma. Un tablero en inglés te obliga a mirar de verdad cada letra, porque las costumbres del español allí no te sirven.

Y a veces solo hacen falta unos días de descanso. Es un juego. Te va a esperar.`,
      },
      {
        content: `Puedes leer todos los estudios y aprender todas las técnicas, y no servirá de mucho si no juegas con un poco de atención.

¿La buena noticia? Practicar con juegos de palabras es divertido. No es como tocar escalas en el piano o correr sprints. Estás jugando, solo que con intención en lugar de en piloto automático.

Así que empieza con las palabras cortas, fíjate en los grupos de letras y mézclalas cuando te atasques. Juega cuando estés despierto, y cambia algo cuando la puntuación deje de subir.

Eso es todo. Esa es la versión de la servilleta. Todo lo demás son detalles.`,
      },
      {
        content: `Fuentes:
- [Nigel Richards gana el mundial de Scrabble en español: Euronews (2024)](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [Estudio de fMRI con 12 expertos en Scrabble y 12 personas de control: Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Reconocimiento de palabras en jugadores de Scrabble de competición: Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [Cowan, sobre la capacidad de la memoria a corto plazo: Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [Ericsson, resumen sobre la práctica deliberada: Academic Emergency Medicine (2008)](https://doi.org/10.1111/j.1553-2712.2008.00227.x)
- [Novick y Sherman, cómo se resuelven los anagramas (2003)](https://doi.org/10.1080/02724980244000288)
- [Revisión de 65 estudios sobre la hora del día y el rendimiento: Chronobiology International (2025)](https://doi.org/10.1080/07420528.2025.2490495)
- [Análisis de 70 artículos sobre la falta de sueño: Psychological Bulletin](https://doi.org/10.1037/a0018883)
- [Sonidos de fondo y memoria verbal: Scientific Reports (2025)](https://doi.org/10.1038/s41598-025-85855-w)`,
      },
    ],
    backToBlog: 'Volver al Blog',
    practiceNow: 'Juego Libre',
    tryDaily: 'Desafío Diario',
  },
  ru: {
    title: 'Как лучше играть в словесные игры: практика, в которой есть смысл',
    subtitle: 'Всё то, что действительно работает, поместится на салфетке. Остальное — это эго и интернет-драма.',
    category: 'Техники',
    readTime: '9 мин чтения',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх, словарном запасе и изучении языков.',
    sections: [
      {
        content: `Когда решаешь играть в словесные игры «серьёзно», первый шаг кажется очевидным: список. Находишь все двухбуквенные слова и начинаешь зубрить, как будто в пятницу экзамен.

Знание не бесполезное. В Скрэббле короткое слово часто спасает плохой ход. Но помогает оно только там, где нужны двухбуквенные слова. Оно не покажет слово из шести букв, спрятанное в углу сетки, а большинству из нас нужен именно этот навык: видеть слова в хаосе букв.

Как его тренировать? Начать удобно с человека, который выигрывал мировые титулы на языках, на которых не говорит.`,
      },
      {
        title: 'Чему нас может научить Найджел Ричардс',
        content: `Найджел Ричардс из Новой Зеландии, и у него [пять мировых титулов по англоязычному Скрэбблу](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s).

В 2015 году он стал чемпионом мира на французском, хотя по-французски не говорит. До этого он девять недель изучал список слов. В 2018 году он выиграл французский титул ещё раз. А в 2024-м, примерно после года подготовки, взял мировой титул на испанском. По-испански он тоже не говорит.

Легко решить, что всё дело в заучивании. Конечно, он выучил огромное количество слов. Но знать, что слово существует, — только половина дела. Его ещё нужно найти среди семи перемешанных букв, пока идут часы.

Большинство из нас никогда не выучит целый словарь ни на одном языке. Зато во второй половине мы можем прибавить. Вспомни слова, которые ты пропустил в последнем раунде. Многие из них ты наверняка знаешь. Ты их просто не увидел.`,
      },
      {
        title: 'Что исследования говорят о поиске слов',
        content: `Сейчас будет занудно. Извини. Хотя нет, не извиняюсь.

Учёные исследовали турнирных игроков в Скрэббл с помощью фМРТ. [В работе сравнили 12 экспертов и 12 других людей](https://doi.org/10.1016/j.cortex.2015.03.015), пока те решали, является ли набор букв словом. Эксперты использовали области, связанные с рабочей памятью и зрительным восприятием, а не те, которые обычно связывают со смыслом слов.

[Другое исследование турнирных игроков](https://doi.org/10.3758/s13421-011-0137-5) указывает в ту же сторону: когда эксперты узнавали слова, смысл играл меньшую роль. Но есть и предел: от других людей они отличались только навыками, нужными для Скрэббла, например решением анаграмм.

Я вынес отсюда две практические вещи. Полезно привыкать видеть буквы как формы, которые стоят вместе. И тренировать лучше именно ту игру, в которой хочешь прибавить.

Рабочая память к тому же маленькая. [В известном обзоре Нельсона Коуэна](https://doi.org/10.1017/S0140525X01003922) её предел оценивается в среднем примерно в четыре единицы. Если каждая буква занимает отдельное место, свободных мест сразу не остаётся. Если -ОСТЬ считается за одну единицу, остаётся место, чтобы думать.

Поэтому длинный список слов не всегда лучшее начало. Иногда полезнее взять десяток суффиксов и приставок и познакомиться с ними так близко, чтобы они сами бросались в глаза.`,
      },
      {
        title: 'Целенаправленная практика: то, что легко упустить',
        content: `Наверняка ты слышал про «правило 10 000 часов». Идея, из которой оно выросло, интереснее самой цифры.

[Обзор К. Андерса Эрикссона о целенаправленной практике](https://doi.org/10.1111/j.1553-2712.2008.00227.x) описывает работу над одной конкретной задачей: с немедленной обратной связью, временем на решение и его оценку и с возможностью повторить.

В обычной игре этого немного. Раунд закончился, ты увидел счёт и снова нажал «играть». Никто не показывает, что ты пропустил и почему, и второй попытки на той же доске не бывает.

Вот упражнение, которое больше похоже на это описание. Возьми семь случайных букв и поставь таймер на две минуты. Запиши все слова, которые найдёшь. Потом посмотри, что ты пропустил, с помощью словаря или программы для анаграмм. Не пытайся эти слова заучить. Спроси себя, почему ты их не заметил. Непривычное сочетание букв? Приставка, которую ты проскочил? Столько гласных, что началась паника?

На следующий день вернись к тем же семи буквам. Это твоя вторая попытка, и именно её хочется пропустить.

Десяти или пятнадцати минут за раз достаточно. Коротко записывай, что обычно упускаешь. Через несколько занятий ты, скорее всего, заметишь, что повторяется одно и то же, и тогда станет ясно, над чем работать. Может быть, это слова, которые начинаются с гласной, может быть, множественное число, а может быть, всё, где есть буква Ж.`,
      },
      {
        title: 'Группировка: видеть части слов вместо букв',
        content: `[Учёные, изучавшие решение анаграмм](https://doi.org/10.1080/02724980244000288), описывают два пути к ответу. Первый — поиск: пробуешь сочетание, отбрасываешь, пробуешь следующее. А с Б, потом А с В. Это медленно и утомительно. Второй путь выглядит так, будто слово просто возникло само. Авторы предполагают, что так бывает, особенно у самых умелых, когда много связей между буквами обрабатывается одновременно.

Нельзя решить, что слово сейчас возникнет. Можно сделать его части более знакомыми. Если рядом стоят С и Т, сразу проверь, что может начинаться на СТ. Если есть О, С, Т и Ь, ищи существительное на -ОСТЬ.

От одного чтения это не придёт. Нужно смотреть на много букв и замечать то, что ты пропустил.

Поэтому не торопись. Выбери на неделю два-три сочетания и ищи их первыми на каждой доске. На следующей неделе возьми другие. Кто пытается выучить двадцать за вечер, запоминает в основном, что вечер был длинным.`,
      },
      {
        title: 'Короткие слова сначала, и когда так делать не стоит',
        content: `В каждом гайде по словесным играм написано: «сначала ищи короткие слова». Совет хороший, но полезно понимать, почему.

Первая причина простая: так приятнее. Доска, полная букв, может вогнать в ступор. Нашёл одно слово — и она уже не кажется невозможной. С трёхбуквенного слова легко начать.

Вторая причина практическая. Короткие слова прячутся внутри длинных. Нашёл КОТ? Посмотри, нет ли рядом букв на КОТЁЛ. Нашёл ЛЕС? Может быть, там есть и ЛЕСТНИЦА. Каждое короткое слово — это точка, от которой можно идти дальше.

Но следи за очками. В обычном раунде LexiClash слово из трёх букв стоит 10 очков, а из шести — 100. Если длинное слово уже видно, отправляй его сразу. Короткие помогают разогнаться, а большая часть очков лежит в длинных.

Попробуй так: три коротких слова для разминки, а потом каждый раз, когда находишь ещё одно, остановись на секунду и спроси, нельзя ли его продолжить.`,
      },
      {
        title: 'Трюк с обратным чтением (моя любимая странная техника)',
        content: `Да, это звучит смешно. Всё равно попробуй.

Когда долго смотришь на ряд букв, легко застрять в одном прочтении. Через несколько секунд уже трудно увидеть что-то другое.

Попробуй вот что: если застрял, прочитай буквы в обратном порядке. Или переставь их в голове. Или закрой половину рукой и посмотри на оставшиеся.

Вот буквы А-К-Ш-У-Р-Г. Ничего не напоминает. А теперь прочитай с другого конца: ГРУШКА.

Можно и буквально изменить то, как ты смотришь на доску. Прищурься, наклони голову или отодвинь телефон подальше. В автобусе это, может быть, выглядит странно, зато ничего не стоит, и это лучше, чем дальше смотреть в одну точку. Если в игре есть кнопка перемешивания, нажимай её раньше, чем кажется нужным.`,
      },
      {
        title: 'Распространённые буквенные сочетания: твоя библиотека',
        content: `Вместо того чтобы учить слова целиком, начни с частей, которые повторяются во многих словах.

В русском языке самые полезные суффиксы и окончания — это -НИЕ, -ОСТЬ, -СТВО, -НИК, -КА. Приставки: ПО-, ПРИ-, ПЕРЕ-, БЕЗ-, ОТ-. И сочетания согласных: СТ, СК, СН, ТР, БР, ДР.

Простой порядок для новой доски: сначала поищи суффикс. Потом найди две согласные, которые часто стоят рядом, и проверь их с соседними гласными. В конце посмотри, не встанет ли впереди ПО- или ПРИ-. Сначала это медленно и неестественно. Через несколько дней входит в привычку.

Заранее проверь, какие формы слов принимает твоя игра. Где-то засчитывают только начальную форму, и узнавать об этом за пять секунд до конца обидно.

Тренироваться можно и без экрана. Возьми самое длинное слово на вывеске и составь из его букв три коротких. Очередь пойдёт быстрее.`,
      },
      {
        title: 'Когда играть (зависит от тебя)',
        content: `Лучшее время у всех разное.

[Обзор 65 исследований о времени суток](https://doi.org/10.1080/07420528.2025.2490495) проверял, справляются ли люди лучше в «свои» часы: жаворонки утром, совы вечером. У взрослых от 18 до 45 лет такой эффект нашли в 29 из 64 исследований. То есть у части людей и в части заданий он есть. Правила, что утром играется лучше, нет.

Заметь, когда ты сам чувствуешь себя бодрым, и оставь важные партии на это время. Совам извиняться не за что.

Со сном всё яснее. [Анализ 70 статей](https://doi.org/10.1037/a0018883) показал, что кратковременный недосып ухудшает большинство видов умственной работы, а сильнее всего простое внимание. Не замечать то, что лежит прямо перед глазами, — как раз та беда, которая в словесной игре совсем не нужна.

И ещё мелочь: помогает тишина. [Исследования фонового шума](https://doi.org/10.1038/s41598-025-85855-w) показывают, что посторонние звуки, особенно речь, мешают запоминать последовательность слов или букв. Перед важной доской поставь подкаст на паузу.

Если играешь в ежедневный челлендж на рейтинг, играй, когда ты свежий. Не втискивай его в полночь после долгого дня, чтобы потом удивляться ужасному результату.`,
      },
      {
        title: 'Когда результат перестал расти',
        content: `Рано или поздно результаты встанут. Это злит, ведь ты делаешь ровно то, что раньше работало.

Обычно это хороший момент, чтобы изменить тренировку. Если ты всегда начинаешь с коротких слов, неделю ищи сначала самое длинное. Если всегда играешь с запасом времени, сократи таймер.

Можно сменить и доску. После маленькой сетки большая сначала ошеломляет. Больше букв, больше путей, больше углов, про которые забываешь. Относись к этому как к тренировке глаз, а не как к экзамену. Когда вернёшься к маленькой доске, проверь, не стало ли на ней спокойнее.

Ещё одна идея — поиграть на втором языке. Английская доска заставляет по-настоящему смотреть на каждую букву, потому что русские привычки там не помогают.

А иногда нужно просто несколько дней отдыха. Это игра. Она подождёт.`,
      },
      {
        content: `Можно прочитать все исследования и выучить все техники, но толку будет мало, если играть совсем без внимания.

Хорошая новость? Тренироваться в словесных играх весело. Это не гаммы на фортепиано и не спринты. Ты играешь, просто осознанно, а не на автопилоте.

Так что начни с коротких слов, обращай внимание на сочетания букв и перемешивай их, когда застрял. Играй, когда ты бодрый, а если результат перестал расти, что-нибудь поменяй.

Вот и всё. Это версия на салфетке. Остальное — детали.`,
      },
      {
        content: `Источники:
- [Найджел Ричардс выигрывает мировой титул на испанском: Euronews (2024)](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [ФМРТ-исследование 12 экспертов по Скрэбблу и 12 человек из контрольной группы: Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Узнавание слов у турнирных игроков в Скрэббл: Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [Коуэн, о пределе кратковременной памяти: Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [Эрикссон, обзор о целенаправленной практике: Academic Emergency Medicine (2008)](https://doi.org/10.1111/j.1553-2712.2008.00227.x)
- [Новик и Шерман, как люди решают анаграммы (2003)](https://doi.org/10.1080/02724980244000288)
- [Обзор 65 исследований о времени суток: Chronobiology International (2025)](https://doi.org/10.1080/07420528.2025.2490495)
- [Анализ 70 статей о недосыпе: Psychological Bulletin](https://doi.org/10.1037/a0018883)
- [Фоновый шум и память на слова: Scientific Reports (2025)](https://doi.org/10.1038/s41598-025-85855-w)`,
      },
    ],
    backToBlog: 'Вернуться на блог',
    practiceNow: 'Свободная игра',
    tryDaily: 'Дневной челлендж',
  },
};
