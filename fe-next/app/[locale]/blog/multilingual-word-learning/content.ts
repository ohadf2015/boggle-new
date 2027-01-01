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
    title: 'Why Your Brain Mixes Languages (And Why That\'s Actually Good)',
    subtitle: 'On code-switching, false friends, and what 152 studies found when they looked for the "bilingual advantage."',
    category: 'Cognitive Science',
    readTime: '8 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `Say you know some Swedish and you're playing a word game in English. You can see most of "bottle" on the board, you reach for the rest of it, and your brain hands you "bibliotek" instead. That's Swedish for library. Nobody asked for a library.

If something like this has ever happened to you, in a game, in the middle of a sentence or halfway through a thought, your brain isn't broken. People who know two languages keep both of them within reach, and now and then the wrong one gets there first.

Fair warning: a lot of what you'll read about bilingual brains is overstated. The "bilingual advantage" in particular is one of the most argued-over ideas in the field. So I'll stick to what a handful of studies found, say where the evidence runs out, and then get to the part I can recommend without any footnotes, which is playing word games in more than one language because it's fun.`,
      },
      {
        title: 'One filing cabinet, several drawers',
        content: `Back in 1994, Judith Kroll and Erika Stewart proposed the [Revised Hierarchical Model](https://doi.org/10.1006/jmla.1994.1008). It sounds academic, but the idea is easy to picture.

Imagine your brain has a filing cabinet labeled "Concepts": dog, love, justice, that embarrassing thing you said in 2007. Then there are separate drawers for the words of each language. One for English words, one for Swedish, one for whatever else you speak.

According to the model, when you're new to a language you lean on your first one. You see a dog, think "dog" in English, then translate to "perro" or "hund." It's slow, and it takes effort.

As you get better, the link between the concept and the new word gets stronger. You see a dog and "hund" comes up without the English detour.

It's a model, so a simplified picture and not a photograph of the brain. But it gives you a practical hint. When you learn a new word, connect it to the thing itself and not only to its translation. Look at a picture, point at the object, use the word in a sentence about your own day.

And the other drawer doesn't lock while you're busy with this one. Which brings us back to "bibliotek."`,
      },
      {
        title: 'Both languages are on',
        content: `Researchers who study this describe it plainly: [a bilingual's two languages are both active in parallel](https://doi.org/10.1080/14790718.2017.1423073), and keeping that under control is one of the main challenges of being bilingual. Some days it feels like a mosh pit in there.

You'll know the feeling from ordinary life. You're speaking English, and the perfect word arrives in Swedish. Or you switch languages to talk to your grandmother and the first sentence comes out as a mixture.

In a word game it gets funnier, because the board doesn't tell you which language your idea came from. You see letters, a word appears in your head, you trace it with great confidence, and the game says no. It was a fine word. It was just in the wrong language.

A few things that can help, and they're tips from a player, not results from a lab:

Say the name of the language to yourself before the round starts.

Begin with five very short, very common words in that language. They set the tone.

Give yourself one warm-up round after every switch, and don't count its score.

If words from the other language keep popping up, write them down and play them there later. Some of them are excellent words.`,
      },
      {
        title: 'The bilingual advantage debate',
        content: `Many articles will tell you that speaking several languages makes you smarter, more empathetic and better at multitasking. The evidence is a lot messier.

The "bilingual advantage" is the idea that managing two languages gives you better executive function: focusing, switching, ignoring distractions. It was popular in the 2000s and 2010s.

Then a team led by Minna Lehtonen pooled the evidence. [Their 2018 meta-analysis](https://doi.org/10.1037/bul0000142) covered 891 effect sizes from 152 studies of adults. After correcting for bias, no evidence for a bilingual advantage remained.

Does that mean languages are useless? Of course not. You can talk to more people, read more books and understand more jokes. It means you shouldn't count on a second language to sharpen your attention in general.

There's a more specific finding that I like. [A 2023 study](https://doi.org/10.3389/fpsyg.2023.1150159) looked at 266 French Canadian bilinguals. Those who habitually switched from French to English did better on some measures of control, but only when they described their switching as deliberate. The study shows a link and not a cause, and it had nothing to do with games.

You'll also hear that bilingualism delays dementia. That usually goes back to [a 2007 study of 184 patients](https://doi.org/10.1016/j.neuropsychologia.2006.10.009) with dementia, where the bilingual patients had shown symptoms four years later than the others. It's an interesting observation about one group of patients. It isn't a reason to expect that learning Spanish will protect you.`,
      },
      {
        title: 'False friends: the multilingual landmines',
        content: `If you've ever played word games across languages, you've stepped on a false friend. It's always funny until it happens to you.

False friends are words that look similar across languages but mean completely different things. "Gift" in English means a present. "Gift" in Swedish means poison, or married, depending on context. Make of that what you will.

"Embarrassed" looks like the Spanish "embarazada," which means pregnant. The French "préservatif" has nothing to do with preservatives in food. It's a condom.

For word game players this creates a small puzzle inside the puzzle. You see G-I-F-T and it's a valid word in English and a valid word in Swedish, with two very different meanings. The game doesn't care which one you had in mind. It only checks whether the word is in the list for the language you're playing.

Short words are the sneakiest. Play English right after Swedish and you may look at "bra" and think "good," because that's what it means in Swedish. It's a valid English word too, so the game accepts it, and you never notice that you were thinking in the wrong language.

If you're learning a language, collect these pairs. They're easy to remember because they're funny, and each one saves you from a future awkward dinner.`,
      },
      {
        title: 'Patterns without meaning: the Nigel Richards story',
        content: `Nigel Richards is a New Zealander who has won five English-language world titles in Scrabble. In 2015 he became the French-language champion too, [without speaking French](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s), after studying the word list for nine weeks. He took the French title again in 2018. In 2024 he won the Spanish one, after a year of study, and he doesn't speak Spanish either.

It's a wonderful story, and it shows one thing very clearly: you can know that a string of letters is a valid word without knowing what it means. For winning at Scrabble, that's enough.

For learning a language, it isn't. Spelling a word and being able to use it are different skills, and a word game only asks for the first. If you play in order to learn, you have to add the second one yourself.

There's an easy way to do that. After each round, pick two words you found or missed and weren't sure about. Look them up. Say each one in a sentence. It takes two minutes, and those two minutes are probably worth more to your vocabulary than another round.

And if you only want to win? Then do what Richards did and study the word list. Most of us won't get to world champion level, but learning the valid two-letter words of a new language is an evening well spent.`,
      },
      {
        title: 'The "tip of the tongue" puzzle',
        content: `Here's something that surprised me: in [a study by Gollan and Acenas](https://doi.org/10.1037/0278-7393.30.1.246) from 2004, bilinguals had more tip-of-the-tongue moments than monolinguals.

Everyone in the study was naming pictures in English. When the word had a similar-looking translation in the other language, what linguists call a cognate, the difference disappeared.

The obvious explanation is that the two languages get in each other's way. The authors argued against that one. Interference, they wrote, can't explain the higher rate. Their suggestion is simpler: if you divide your day between two languages, you use the words of each one less often, so some of them are a little harder to reach.

I find that comforting. It means a missing word is no sign that something is wrong with you. You just haven't needed "colander" very often lately.

It also suggests something to do about it, though this is my advice and not theirs. Use the words. Read in the language you're losing, talk to someone, play a round. When a word is stuck, describe it out loud, say what it's used for, and move on. It often turns up five minutes later, when nobody needs it anymore.

In a game, a stuck word is a good reason to look at a different corner of the board and come back.`,
      },
      {
        title: 'Six languages, six different puzzles',
        content: `Full disclosure: I make LexiClash, so I'm not neutral. It has boards in six languages: English, Hebrew, Swedish, Japanese, Spanish, and Russian. They don't feel like six versions of the same game.

English has famously irregular spelling. Look at "ough" in though, through, tough and cough. Knowing how a word sounds won't always tell you how to spell it.

Swedish looks close enough to English to lull you into false security. Then come å, ä and ö, which are letters of their own, and long compound words that hide shorter words inside.

Spanish spelling follows pronunciation much more closely, which makes it friendly for beginners. Verb endings give you several words from one stem.

Russian uses the Cyrillic alphabet, and words change their endings depending on their role in the sentence. Some letters look like Latin ones and sound completely different.

Hebrew runs from right to left and leaves most vowels unwritten. Reading direction may even affect where you look: in [one small study](https://doi.org/10.3758/s13423-019-01703-9), left-to-right readers paid more attention to the left side and right-to-left readers to the right, and the habit turned out to be easy to change.

Japanese is normally written with three scripts together, hiragana, katakana and kanji. Our boards use hiragana, so each tile is a sound.

If you know two of these, play a round in each on the same evening and notice what you do differently. Where do your eyes start? Which endings do you try first? That comparison is half the fun.`,
      },
      {
        content: `So what would I actually do?

Play in your strongest language first, to warm up. Then switch. Don't worry when the first minute feels clunky.

Try a language that works differently from yours. English and Swedish are fun together, but Hebrew or Japanese will make you look at a board in a new way.

If you're learning a language, keep the rounds easy. Turn off the timer if you can, allow yourself a dictionary, and aim for five words you really know instead of twenty guesses. Write down one new word per session and use it the next day.

Don't beat yourself up over false friends and words that arrive in the wrong language. It happens to people who know more than one. That's the "actually good" part of the title: you can only mix languages if you have several to mix.

And pick something you enjoy. A word game you like and keep coming back to will do more for you than a flashcard deck you abandon in a week, and it sits nicely next to reading, listening and talking to people.

One last opinion: English should borrow "lagom," the Swedish word for not too much and not too little. It's a great word, and it's also a good length for a practice session.`,
      },
      {
        content: `Sources:
- [Kroll & Stewart: the Revised Hierarchical Model, Journal of Memory and Language (1994)](https://doi.org/10.1006/jmla.1994.1008)
- [Bartolotti & Marian: how bilinguals manage two active languages, International Journal of Multilingualism](https://doi.org/10.1080/14790718.2017.1423073)
- [Lehtonen and colleagues: meta-analysis of 152 studies on bilingualism and executive functioning, Psychological Bulletin (2018)](https://doi.org/10.1037/bul0000142)
- [Code-switching and cognitive control in 266 French Canadian bilinguals: Frontiers in Psychology (2023)](https://doi.org/10.3389/fpsyg.2023.1150159)
- [Bialystok and colleagues: bilingualism and the onset of dementia symptoms, Neuropsychologia (2007)](https://doi.org/10.1016/j.neuropsychologia.2006.10.009)
- [Gollan & Acenas: tip-of-the-tongue states in bilinguals, Journal of Experimental Psychology: Learning, Memory, and Cognition (2004)](https://doi.org/10.1037/0278-7393.30.1.246)
- [Nigel Richards and the Spanish Scrabble title: Euronews (2024)](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [Reading direction and spatial attention: Psychonomic Bulletin & Review (2019)](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Daily Challenge',
    practice: 'Practice',
  },
  he: {
    title: 'למה המוח שלך מערבב שפות (ולמה זה בעצם דבר טוב)',
    subtitle: 'על מעבר בין שפות, על מילים שמטעות אותנו, ועל מה שמצאו 152 מחקרים שחיפשו את "היתרון הדו-לשוני".',
    category: 'מדע קוגניטיבי',
    readTime: 'זמן קריאה: 9 דקות',
    authorName: 'אוהד פישר',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `נניח שאתם יודעים קצת שוודית ומשחקים משחק מילים באנגלית. אתם כבר רואים על הלוח כמעט את כל "bottle", מחפשים את האות האחרונה, והמוח מגיש לכם במקומה את "bibliotek". זו ספרייה בשוודית. אף אחד לא ביקש ספרייה.

אם קרה לכם משהו כזה, באמצע משחק, באמצע משפט או באמצע מחשבה, המוח שלכם לא שבור. מי שיודע שתי שפות מחזיק את שתיהן בהישג יד, ולפעמים השפה הלא נכונה מגיעה ראשונה.

רק אזהרה קטנה: הרבה ממה שכותבים על מוחות דו-לשוניים מוגזם. "היתרון הדו-לשוני" הוא אחד הרעיונות השנויים ביותר במחלוקת בתחום. לכן איצמד כאן למה שכמה מחקרים מצאו בפועל, אגיד איפה הראיות נגמרות, ואז אגיע לחלק שאפשר להמליץ עליו בלי הערות שוליים: לשחק משחקי מילים ביותר משפה אחת, כי זה כיף.`,
      },
      {
        title: 'ארון אחד, כמה מגירות',
        content: `ב-1994 הציעו ג'ודית קרול ואריקה סטיוארט את [המודל ההיררכי המתוקן](https://doi.org/10.1006/jmla.1994.1008). השם מפחיד, אבל קל לדמיין את הרעיון.

דמיינו שבמוח יש ארון תיקיות גדול עם מגירה שכתוב עליה "מושגים": כלב, אהבה, צדק, הדבר המביך שאמרתם ב-2007. לידה יש מגירות נפרדות למילים של כל שפה. אחת לעברית, אחת לאנגלית, אחת לכל שפה אחרת שאתם מדברים.

לפי המודל, מי שרק מתחיל ללמוד שפה נשען על השפה הראשונה שלו. אתם רואים כלב, חושבים "כלב", ואז מתרגמים ל-"dog". זה איטי ומעייף. בגלל זה תלמידים בתחילת קורס נראים כאילו הם עושים חילוק ארוך כשהם בסך הכול מנסים להזמין קפה.

ככל שמשתפרים, הקשר בין המושג למילה החדשה מתחזק. רואים כלב, ו-"dog" עולה בלי העצירה בעברית.

זה מודל, כלומר ציור מפושט ולא צילום של המוח. אבל יש בו רמז מעשי: כשלומדים מילה חדשה, כדאי לקשר אותה לדבר עצמו ולא רק לתרגום. תסתכלו על תמונה, תצביעו על החפץ, תגידו עליו משפט מהיום שלכם.

והמגירה השנייה לא ננעלת בזמן שאתם מחטטים בראשונה. ככה מגיעים ל-"bibliotek".`,
      },
      {
        title: 'שתי השפות דולקות',
        content: `חוקרים שעוסקים בזה כותבים את זה בפשטות: [שתי השפות של אדם דו-לשוני פעילות במקביל](https://doi.org/10.1080/14790718.2017.1423073), והשליטה בפעילות הזו היא אחד האתגרים המרכזיים שלו. יש ימים שזה מרגיש כמו מוש פיט.

אתם מכירים את זה מהחיים. מדברים אנגלית בעבודה, והמילה המדויקת מגיעה דווקא בעברית. או עוברים לשפה של סבתא, והמשפט הראשון יוצא תערובת.

במשחק מילים זה נהיה מצחיק, כי הלוח לא מספר לכם מאיזו שפה הגיע הרעיון. רואים אותיות, מילה עולה בראש, מסמנים אותה בביטחון מלא, והמשחק אומר לא. המילה הייתה בסדר גמור. רק בשפה הלא נכונה.

כמה דברים שאפשר לנסות. אלה טיפים של שחקן, לא תוצאות ממעבדה:
- אמרו לעצמכם את שם השפה לפני שהסיבוב מתחיל
- פתחו בחמש מילים קצרות ונפוצות באותה שפה
- אחרי כל מעבר בין שפות, תנו לעצמכם סיבוב חימום אחד בלי להתייחס לניקוד
- מילים מהשפה השנייה ממשיכות לצוץ? רשמו אותן בצד ושחקו אותן אחר כך במקום הנכון`,
      },
      {
        title: 'היתרון הדו-לשוני: מה באמת נמצא',
        content: `הרבה כתבות יגידו לכם שמי שמדבר כמה שפות חכם יותר, אמפתי יותר וטוב יותר בלעשות כמה דברים בבת אחת.

המציאות מסובכת יותר.

"היתרון הדו-לשוני" הוא הרעיון שניהול של שתי שפות משפר תפקודים ניהוליים: להתרכז, לעבור ממשימה למשימה, להתעלם מהסחות. הרעיון היה פופולרי מאוד בשנות ה-2000 וה-2010.

ואז צוות בראשות מינה לחטונן אסף את הראיות. [המטא-אנליזה שלהם מ-2018](https://doi.org/10.1037/bul0000142) כללה 891 גודלי אפקט מתוך 152 מחקרים על מבוגרים. אחרי תיקון להטיות, לא נשארו ראיות ליתרון דו-לשוני.

אז שפות לא שוות כלום? ברור שהן שוות. אפשר לדבר עם יותר אנשים, לקרוא יותר ספרים ולהבין יותר בדיחות. פשוט לא כדאי לבנות על שפה שנייה שתחדד לכם את הריכוז באופן כללי.

יש ממצא ממוקד יותר שאני אוהב. [מחקר מ-2023](https://doi.org/10.3389/fpsyg.2023.1150159) בדק 266 דו-לשוניים קנדים דוברי צרפתית. מי שנהג לעבור מצרפתית לאנגלית הצליח יותר בחלק ממדדי השליטה, אבל רק כשהוא תיאר את המעברים שלו כמכוונים. המחקר מראה קשר ולא סיבה, והוא לא עסק במשחקים.`,
      },
      {
        title: 'ידידים כוזבים ומלכודות אחרות',
        content: `מי ששיחק פעם בכמה שפות כבר דרך על ידיד כוזב. זה תמיד קצת מצחיק.

"ידידים כוזבים" הם מילים שנראות או נשמעות דומה בשתי שפות, והמשמעות שלהן שונה לגמרי. "Gift" באנגלית זו מתנה. "Gift" בגרמנית זה רעל.

"Embarazada" בספרדית נראית כמו "embarrassed" באנגלית, אבל היא אומרת "בהיריון". "Préservatif" בצרפתית הוא לא חומר משמר. זה קונדום. בהצלחה עם זה בארוחת ערב.

לנו, דוברי העברית, יש גרסה משלנו, לפי הצליל. כל ילד שלומד אנגלית מגלה ש-"who" זה "הוא" ו-"he" זה "היא", ושאם "me" זה "מי", אז שום דבר כבר לא בטוח. ו-"dog", למי שתהה, הוא לא דג.

במשחק מילים זו חידה קטנה בתוך החידה. G-I-F-T היא מילה תקפה באנגלית וגם בשוודית, עם משמעויות אחרות לגמרי. למשחק לא אכפת למה התכוונתם. הוא בודק רק אם המילה נמצאת ברשימה של השפה שבה אתם משחקים.

אם אתם לומדים שפה, אספו זוגות כאלה. קל לזכור אותם כי הם מצחיקים, וכל זוג חוסך לכם מבוכה אחת בעתיד.`,
      },
      {
        title: 'כשהשפות שלכם עוזרות אחת לשנייה',
        content: `לומדי שפות מכירים את ההרגשה: שפה חדשה נשענת על מה שכבר יודעים. מי שיודע אנגלית ימצא בשוודית הרבה מילים מוכרות למחצה. מי שיודע עברית ישמע בערבית שורשים קרובים.

[מחקר מ-2024](https://doi.org/10.3390/brainsci14080796) בדק את זה אצל 43 סטודנטים במקסיקו שלמדו מילים בצרפתית ובנאוואטל, שפה ילידית של מקסיקו. החוקרים מצאו שהשפות שהמשתתפים כבר למדו משפיעות על לימוד המילים החדשות. זה מחקר קטן, והוא לא הראה שמי שיודע כמה שפות לומד כל שפה חדשה מהר יותר.

מה עושים עם זה בפועל? מחפשים גשרים. כשאתם פוגשים מילה חדשה, שאלו אם היא מזכירה משהו משפה אחרת שאתם יודעים, ואז בדקו אם הדמיון אמיתי או שזה עוד ידיד כוזב. שתי התשובות מועילות.

אפשר לשחק על זה גם במשחק מילים. אחרי סיבוב באנגלית, בחרו שלוש מילים שמצאתם ונסו לומר אותן בשפה השנייה שלכם. את מה שלא ידעתם, תבדקו. זה לוקח דקה, וזה מוסיף את מה שהלוח לבדו לא נותן: משמעות.`,
      },
      {
        title: 'שש שפות, שש חידות שונות',
        content: `גילוי נאות: אני בונה את LexiClash, אז אני לא ניטרלי. יש בו לוחות בשש שפות: עברית, אנגלית, שוודית, יפנית, ספרדית ורוסית. הן לא מרגישות כמו שש גרסאות של אותו משחק.

עברית נקראת מימין לשמאל, ורוב התנועות לא כתובות. שלוש אותיות שורש יכולות להוביל לכמה מילים. גם כיוון הקריאה עשוי להשפיע על המקום שבו מסתכלים: [במחקר קטן אחד](https://doi.org/10.3758/s13423-019-01703-9) קוראים משמאל לימין נתנו יותר תשומת לב לצד שמאל וקוראים מימין לשמאל לצד ימין, וההרגל הזה השתנה בקלות.

באנגלית הכתיב ידוע לשמצה. נסו לקרוא את "ough" ב-though, ב-through וב-tough. שוודית דומה לה מספיק כדי להרדים אתכם, ואז מגיעות å, ä ו-ö ומילים מורכבות וארוכות שמסתירות בתוכן מילים קצרות.

בספרדית הכתיב קרוב להגייה, וזה נוח למתחילים. ברוסית יש אלפבית קירילי וסיומות שמשתנות לפי תפקיד המילה במשפט. ביפנית כותבים בדרך כלל בשלושה כתבים יחד, ובלוחות שלנו משתמשים בהירגאנה, כך שכל אריח הוא צליל.

אם אתם יודעים שתיים מהשפות האלה, שחקו סיבוב בכל אחת באותו ערב ושימו לב מה משתנה. מאיפה העיניים מתחילות? אילו סיומות אתם מנסים קודם?`,
      },
      {
        content: `אז מה הייתי עושה בפועל?

שחקו קודם בשפה החזקה שלכם, כדי להתחמם. אחר כך עברו לשפה אחרת. אל תיבהלו אם הדקה הראשונה מגושמת.

נסו שפה שעובדת אחרת מהשפה שלכם. אנגלית ושוודית זה כיף, אבל יפנית או רוסית יגרמו לכם להסתכל על לוח במבט חדש.

אם אתם לומדים שפה, שמרו על סיבובים קלים. בלי טיימר אם אפשר, עם מילון פתוח, ועם יעד של חמש מילים שאתם באמת מכירים במקום עשרים ניחושים. רשמו מילה חדשה אחת בכל פעם, והשתמשו בה למחרת.

מילה נתקעה לכם על קצה הלשון? תארו אותה בקול, אמרו למה היא משמשת, והמשיכו הלאה. הרבה פעמים היא מגיעה אחרי חמש דקות, כשכבר לא צריך אותה.

ואל תכעסו על עצמכם בגלל מילים שהגיעו בשפה הלא נכונה. זה קורה למי שיודע יותר משפה אחת. זה בעצם הדבר הטוב שבכותרת: כדי לערבב שפות, צריך שיהיו לכם כמה.

משחק מילים שאתם נהנים ממנו וחוזרים אליו יעשה לכם יותר מחפיסת כרטיסיות שתזנחו תוך שבוע, והוא משתלב יפה לצד קריאה, האזנה ושיחות עם אנשים.

ודעה אחת לסיום: הגיע הזמן שמישהו יאמץ את "lagom", המילה השוודית ל"לא יותר מדי ולא פחות מדי". זו מילה נהדרת, וזה גם אורך טוב לאימון.`,
      },
      {
        content: `מקורות:
- [קרול וסטיוארט: המודל ההיררכי המתוקן, Journal of Memory and Language (1994)](https://doi.org/10.1006/jmla.1994.1008)
- [ברטולוטי ומריאן: שתי שפות פעילות במקביל, International Journal of Multilingualism](https://doi.org/10.1080/14790718.2017.1423073)
- [לחטונן ושותפיה: מטא-אנליזה של 152 מחקרים, Psychological Bulletin (2018)](https://doi.org/10.1037/bul0000142)
- [מעבר בין שפות ושליטה קוגניטיבית אצל 266 דו-לשוניים: Frontiers in Psychology (2023)](https://doi.org/10.3389/fpsyg.2023.1150159)
- [שפות קודמות ולימוד מילים חדשות: Brain Sciences (2024)](https://doi.org/10.3390/brainsci14080796)
- [כיוון הקריאה וקשב מרחבי: Psychonomic Bulletin & Review (2019)](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'אתגר יומי',
    practice: 'תרגול',
  },
  sv: {
    title: 'Varför din hjärna blandar språk (och varför det faktiskt är bra)',
    subtitle: 'Om kodväxling, falska vänner och mannen som vann franska Scrabble-VM utan att prata franska.',
    category: 'Kognitiv vetenskap',
    readTime: '10 min läsning',
    authorName: 'Ordnörden',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `Säg att du spelar ett ordspel på engelska. Du ser nästan hela "bottle" på brädet, letar efter sista bokstaven, och då föreslår hjärnan "bibliotek". Det är ett utmärkt ord. Det är bara inte engelska, och ingen hade bett om något bibliotek.

Om något liknande har hänt dig, mitt i ett spel, mitt i en mening eller halvvägs genom en tanke: grattis, din hjärna är inte trasig. Den som kan två språk har båda inom räckhåll, och ibland hinner fel språk fram först.

Men låt mig vara ärlig från start. Mycket av det som skrivs om tvåspråkiga hjärnor är överdrivet. Den "tvåspråkiga fördelen" är en av de mest omstridda idéerna på området. Jag håller mig därför till vad några studier faktiskt fann och säger till när bevisen tar slut. Sedan kommer vi till det jag kan rekommendera utan fotnoter: att spela ordspel på mer än ett språk, för att det är kul.`,
      },
      {
        title: 'Den reviderade hierarkiska modellen (eller: ett arkivskåp med flera lådor)',
        content: `1994 föreslog Judith Kroll och Erika Stewart den [reviderade hierarkiska modellen](https://doi.org/10.1006/jmla.1994.1008). Namnet låter skrämmande, men idén är lätt att se framför sig.

Föreställ dig att din hjärna har ett stort arkivskåp märkt "Begrepp": hund, kärlek, rättvisa, den där pinsamma grejen du sa 2007. Bredvid finns separata lådor för orden i varje språk. En för svenska ord, en för engelska, en för vad du nu mer pratar.

Enligt modellen lutar sig en nybörjare mot sitt första språk. Du ser en hund, tänker "hund" på svenska och översätter sedan till "dog". Det är långsamt och ansträngande. Därför ser nybörjare i språkkurser ut som om de gör lång division när de bara försöker beställa kaffe.

Ju bättre du blir, desto starkare blir länken mellan begreppet och det nya ordet. Du ser en hund och "dog" dyker upp utan den svenska omvägen.

Det är en modell, alltså en förenklad bild och inget fotografi av hjärnan. Men den ger ett praktiskt tips. När du lär dig ett nytt ord, koppla det till själva saken och inte bara till översättningen. Titta på en bild, peka på föremålet, säg en mening om din egen dag.

Och den andra lådan låses inte medan du letar i den första. Vilket för oss tillbaka till "bibliotek".`,
      },
      {
        title: 'Båda språken är på',
        content: `Forskare som studerar det här beskriver det rakt på sak: [en tvåspråkig persons båda språk är aktiva parallellt](https://doi.org/10.1080/14790718.2017.1423073), och att hålla ordning på det är en av de största utmaningarna med att vara tvåspråkig. Vissa dagar känns det som en moshpit.

Du känner säkert igen det från vardagen. Du pratar engelska på jobbet och det perfekta ordet kommer på svenska. Eller så byter du språk för att prata med mormor, och den första meningen blir en blandning.

I ett ordspel blir det roligare, för brädet talar inte om vilket språk din idé kom ifrån. Du ser bokstäver, ett ord dyker upp i huvudet, du markerar det med stort självförtroende, och spelet säger nej. Det var ett utmärkt ord. Det var bara på fel språk.

Några saker du kan prova. Det är tips från en spelare, inte resultat från ett labb:
- Säg språkets namn för dig själv innan rundan börjar
- Börja med fem korta, vanliga ord på det språket
- Ge dig själv en uppvärmningsrunda efter varje byte, och strunta i poängen
- Fortsätter det att komma ord från det andra språket? Skriv ner dem och spela dem där senare`,
      },
      {
        title: 'Den tvåspråkiga fördelen: vad man faktiskt fann',
        content: `Många artiklar om tvåspråkighet berättar att flera språk gör dig smartare, mer empatisk, bättre på multitasking och förmodligen längre.

Verkligheten är stökigare.

Hypotesen om "den tvåspråkiga fördelen" säger att den som hanterar två språk får bättre exekutiva funktioner: att fokusera, växla och strunta i det som stör. Den var enormt populär under 2000- och 2010-talen.

Sedan samlade en forskargrupp ledd av Minna Lehtonen ihop bevisen. [Deras metaanalys från 2018](https://doi.org/10.1037/bul0000142) omfattade 891 effektstorlekar från 152 studier av vuxna. När man hade korrigerat för snedvridning fanns inga belägg kvar för en tvåspråkig fördel.

Betyder det att språk är värdelösa? Självklart inte. Du kan prata med fler människor, läsa fler böcker och förstå fler skämt. Det betyder bara att du inte bör räkna med att ett andraspråk skärper din uppmärksamhet i allmänhet.

Det finns ett mer specifikt resultat som jag gillar. [En studie från 2023](https://doi.org/10.3389/fpsyg.2023.1150159) undersökte 266 fransk-kanadensiska tvåspråkiga. De som ofta växlade från franska till engelska klarade vissa mått på kontroll bättre, men bara när de själva beskrev växlandet som avsiktligt. Studien visar ett samband och ingen orsak, och den handlade inte om spel.

Så nej, jag kan inte lova att ordspel på två språk tränar upp din hjärna. Jag kan lova att det är roligare än det låter.`,
      },
      {
        title: 'Mönster utan mening: Nigel Richards',
        content: `Nigel Richards är en nyzeeländare som har vunnit fem engelskspråkiga världstitlar i Scrabble. År 2015 blev han mästare på franska också, [utan att tala franska](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s), efter att ha pluggat ordlistan i nio veckor. Han tog den franska titeln igen 2018. År 2024 vann han den spanska, efter ett års studier. Spanska talar han inte heller.

Historien visar en sak mycket tydligt: man kan veta att en rad bokstäver är ett giltigt ord utan att veta vad det betyder. För att vinna i Scrabble räcker det. För att lära sig ett språk räcker det inte.

Spelar du för att lära dig får du därför lägga till betydelsen själv. Välj två ord efter varje runda som du var osäker på, slå upp dem och säg en mening med vart och ett.`,
      },
      {
        title: '"På tungan"-gåtan',
        content: `Det här förvånade mig: i [en studie av Gollan och Acenas](https://doi.org/10.1037/0278-7393.30.1.246) från 2004 hade tvåspråkiga fler "på tungan"-ögonblick än enspråkiga.

Du vet den känslan. Ordet är precis där. Du vet att det börjar på... nåt. Du kan nästan smaka det. Men det kommer inte ut.

Alla i studien fick benämna bilder på engelska. När ordet hade en liknande översättning på det andra språket, det som språkvetare kallar en kognat, försvann skillnaden.

Den självklara förklaringen vore att språken är i vägen för varandra. Den argumenterade författarna emot: störningar mellan språken kan inte förklara den högre andelen, skrev de. Deras förslag är enklare. Den som delar sin dag mellan två språk använder orden i vart och ett lite mer sällan, och då blir en del av dem svårare att nå.

Jag tycker att det är en skön tanke. Ett ord som saknas är inget tecken på att något är fel. Du har bara inte behövt säga "durkslag" på engelska så ofta på sistone.

Det antyder också vad man kan göra åt saken, även om rådet är mitt och inte forskarnas. Använd orden. Läs på det språk som håller på att rosta, prata med någon, spela en runda. När ett ord har fastnat, beskriv det högt, säg vad saken används till och gå vidare. Ofta dyker det upp fem minuter senare, när ingen längre behöver det.

I ett spel är ett ord som sitter fast en bra anledning att titta på ett annat hörn av brädet och komma tillbaka.`,
      },
      {
        title: 'Falska vänner: minorna i flerspråkiga ordspel',
        content: `Om du någonsin spelat ordspel på flera språk har du trampat på en falsk vän. Och det är alltid roligt tills det händer dig.

Falska vänner är ord som ser lika ut på olika språk men betyder helt olika saker. "Gift" på engelska betyder present. "Gift" på svenska betyder, tja, du vet: antingen något dödligt eller något som börjar med ett bröllop. Förklara den kombinationen för en engelsman.

Engelskans "embarrassed" liknar spanskans "embarazada", som betyder gravid. "Préservatif" på franska är inget konserveringsmedel. Det är en kondom. Lycka till med att förklara det vid middagsbordet.

Svenskan har sina egna. "Rolig" på svenska är något man skrattar åt. "Rolig" på danska och norska betyder lugn. Föreställ dig förvirringen vid ett nordiskt spelkvällsbord.

För ordspelare blir det en liten gåta inuti gåtan. Du ser G-I-F-T, och det är ett giltigt ord på både engelska och svenska, med helt olika betydelser. Spelet bryr sig inte om vilken du tänkte på. Det kontrollerar bara om ordet finns i listan för det språk du spelar på.

Om du lär dig ett språk kan du samla på sådana par. De är lätta att minnas eftersom de är roliga, och vart och ett räddar dig från en framtida pinsam middag.`,
      },
      {
        title: 'När språken hjälper varandra',
        content: `Den som lär sig språk känner igen det: ett nytt språk vilar på det man redan kan. Den som kan svenska får mycket gratis i norska och en hel del i tyska.

[En studie från 2024](https://doi.org/10.3390/brainsci14080796) tittade på detta hos 43 mexikanska studenter som lärde sig ord på franska och nahuatl, ett av Mexikos ursprungsspråk. Forskarna fann att språk som deltagarna redan hade lärt sig påverkade inlärningen av de nya orden. Det är en liten studie, och den visade inte att den som kan flera språk lär sig varje nytt språk snabbare.

Vad gör man med det i praktiken? Man letar broar. När du möter ett nytt ord, fråga dig om det påminner om något på ett annat språk du kan. Kontrollera sedan om likheten stämmer eller om det är ännu en falsk vän. Båda svaren är till nytta.

Du kan göra en lek av det. Spela en runda på engelska, välj tre ord du hittade och försök säga dem på ditt andra språk. Det du inte kunde slår du upp. Det tar någon minut och tillför det som brädet inte ger dig, nämligen betydelsen.

Det fungerar åt andra hållet också. Hittade du ett långt ord på svenska, kolla om det går att dela i två. "Bokhylla" blir "bok" och "hylla", och plötsligt har du tre ord att översätta i stället för ett.`,
      },
      {
        title: 'Sex språk, sex olika pussel',
        content: `Full transparens: jag bygger LexiClash, så jag är inte neutral. Spelet har bräden på sex språk: svenska, engelska, hebreiska, japanska, spanska och ryska. De känns inte som sex versioner av samma spel.

Engelskan har ökänt oregelbunden stavning. Titta på "ough" i though, through och tough. Svenskan ser bedrägligt lik ut, tills man möter å, ä och ö och långa sammansättningar som gömmer kortare ord. Och den som lär sig svenska och hör hur "sju" ska uttalas kan behöva sätta sig ner en stund.

Spanskans stavning följer uttalet ganska nära, vilket är snällt mot nybörjare. Verbändelserna ger flera ord av samma stam.

Ryska skrivs med kyrilliska bokstäver, och orden byter ändelse beroende på sin roll i meningen. En del bokstäver ser ut som våra men låter helt annorlunda.

Hebreiska läses från höger till vänster och utelämnar de flesta vokaler. Läsriktningen kan till och med påverka var man tittar: i [en liten studie](https://doi.org/10.3758/s13423-019-01703-9) gav de som läser från vänster mer uppmärksamhet åt vänster sida och de som läser från höger åt höger sida, och vanan gick lätt att ändra.

Japanska skrivs normalt med tre skriftsystem tillsammans: hiragana, katakana och kanji. Våra bräden använder hiragana, så varje bricka är ett ljud.

Kan du två av språken, spela en runda på vart och ett samma kväll och lägg märke till vad du gör annorlunda. Var börjar ögonen? Vilka ändelser prövar du först? Att jämföra är halva nöjet.`,
      },
      {
        content: `Om du har kommit hela vägen hit, tack. Här är vad jag själv skulle göra:

Spela på ditt starkaste språk först, som uppvärmning. Byt sedan. Oroa dig inte om den första minuten känns klumpig.

Prova ett språk som fungerar annorlunda än ditt eget. Engelska och svenska är kul ihop, men hebreiska eller japanska får dig att se på brädet på ett nytt sätt.

Lär du dig ett språk, håll rundorna lätta. Stäng av timern om det går, ha en ordbok bredvid dig och sikta på fem ord du verkligen kan i stället för tjugo gissningar. Skriv upp ett nytt ord per gång och använd det dagen efter.

Var inte hård mot dig själv när ord kommer på fel språk. Det händer den som kan mer än ett. Det är det bra i rubriken: man kan bara blanda språk om man har flera att blanda.

Ett ordspel du tycker om och återvänder till gör mer för dig än en hög glosor du överger inom en vecka. Och det passar fint bredvid läsning, lyssnande och samtal med människor.

En sista åsikt: engelskan borde låna in "fika". Det är ett fantastiskt ord, och själva fikat passar dessutom utmärkt mellan två rundor.`,
      },
      {
        content: `Källor:
- [Kroll och Stewart: den reviderade hierarkiska modellen, Journal of Memory and Language (1994)](https://doi.org/10.1006/jmla.1994.1008)
- [Bartolotti och Marian: två aktiva språk, International Journal of Multilingualism](https://doi.org/10.1080/14790718.2017.1423073)
- [Lehtonen med flera: metaanalys av 152 studier, Psychological Bulletin (2018)](https://doi.org/10.1037/bul0000142)
- [Kodväxling och kognitiv kontroll hos 266 tvåspråkiga: Frontiers in Psychology (2023)](https://doi.org/10.3389/fpsyg.2023.1150159)
- [Gollan och Acenas: "på tungan"-ögonblick, Journal of Experimental Psychology: Learning, Memory, and Cognition (2004)](https://doi.org/10.1037/0278-7393.30.1.246)
- [Tidigare språk och inlärning av nya ord: Brain Sciences (2024)](https://doi.org/10.3390/brainsci14080796)
- [Nigel Richards och den spanska Scrabble-titeln: Euronews (2024)](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [Läsriktning och rumslig uppmärksamhet: Psychonomic Bulletin & Review (2019)](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'Tillbaka till Bloggen',
    tryDaily: 'Dagens Utmaning',
    practice: 'Öva',
  },
  ja: {
    title: '脳が言語を混ぜる理由（そしてそれが実は良いことである理由）',
    subtitle: 'コードスイッチング、偽りの友、そしてフランス語を話さずにフランス語スクラブル世界選手権を制した男の話。',
    category: '認知科学',
    readTime: '読了時間：10分',
    authorName: 'ワードオタク',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `たとえば、スウェーデン語を少し知っている人が、英語でワードゲームを遊んでいるとしよう。ボードの上に"bottle"がほとんど見えていて、あと一文字を探している。そのとき脳が差し出してくるのは"bibliotek"。スウェーデン語で「図書館」という意味だ。図書館なんて、誰も頼んでいないのに。

ゲームの最中、話の途中、考えごとの途中で、こんなふうに言語が混ざったことがあるなら、大丈夫、脳は壊れていない。二つの言語を知っている人は、どちらもすぐ手の届くところに持っている。そして時々、違うほうが先に届いてしまう。

最初に正直に言っておこう。バイリンガルの脳について書かれていることの多くは誇張されている。とくに「バイリンガルの優位性」は、この分野で最も議論の多いアイデアの一つだ。だからここでは、いくつかの研究が実際に見つけたことを紹介し、証拠が途切れるところではそう言うことにする。そのあとで、脚注なしでおすすめできる話をしたい。楽しいから、複数の言語でワードゲームを遊ぶ、という話だ。`,
      },
      {
        title: '改訂階層モデル（つまり：引き出しの多いファイルキャビネット）',
        content: `1994年、ジュディス・クロールとエリカ・スチュワートが[改訂階層モデル](https://doi.org/10.1006/jmla.1994.1008)を提唱した。名前はいかめしいが、考え方は思い浮かべやすい。

脳の中に「概念」と書かれた大きなファイルキャビネットがあると想像してほしい。犬、愛、正義、2007年に言ってしまったあの恥ずかしいこと。その隣に、言語ごとに単語の引き出しがある。日本語の単語用、英語用、そのほか話せる言語の分だけ。

このモデルによると、新しい言語を始めたばかりの人は第一言語に頼る。犬を見て、日本語で「犬」と考え、それから"dog"に訳す。遅いし、疲れる。語学コースの初心者が、コーヒーを注文するだけなのに割り算をしているような顔になるのも無理はない。

上達するにつれて、概念と新しい単語の結びつきが強くなる。犬を見ると、日本語を通らずに"dog"が出てくるようになる。

これはモデルであって、脳の写真ではなく簡単にした絵のようなものだ。それでも実用的なヒントにはなる。新しい単語を覚えるときは、訳語だけでなく、そのもの自体と結びつけよう。写真を見る。実物を指さす。今日の自分について短い文を言ってみる。

それに、一つの引き出しを開けている間も、もう一つの引き出しに鍵はかからない。だから"bibliotek"が飛び出してくるのだ。`,
      },
      {
        title: '二つの言語は、どちらもオンになっている',
        content: `この分野の研究者は、はっきりこう書いている。[バイリンガルの二つの言語は並行して活性化していて](https://doi.org/10.1080/14790718.2017.1423073)、それをうまくコントロールすることが大きな課題の一つになる。日によっては、頭の中がモッシュピットのように感じられる。

ふだんの生活でも覚えがあるはずだ。英語で話しているのに、ぴったりの言葉が日本語で浮かんでくる。逆に、日本語に戻った最初の一言に英語が混ざってしまう。

ワードゲームではこれがもっとおかしなことになる。自分の思いつきがどの言語から来たのか、ボードは教えてくれないからだ。文字を見て、単語が頭に浮かび、自信満々でなぞると、ゲームは「違います」と言う。単語としては立派だった。言語が違っただけだ。

試せることをいくつか挙げておく。研究室の成果ではなく、一人のプレイヤーからのヒントだ。
- ラウンドの前に、これから使う言語の名前を自分に言い聞かせる
- その言語の短くてよく使う単語を五つ探すことから始める
- 言語を切り替えたあとの1ラウンドは準備運動と考え、スコアを気にしない
- もう一方の言語の単語が浮かび続けるなら、メモしておいて、あとでそちらの言語で使う`,
      },
      {
        title: 'バイリンガルの優位性：実際にわかったこと',
        content: `さて。バイリンガルに関する記事の多くは、複数の言語を話すと賢くなり、共感力が増し、マルチタスクが得意になり、たぶん背も高くなると言う。

現実はもっと散らかっている。

「バイリンガルの優位性」とは、二つの言語を扱うことで、集中する、切り替える、気が散るものを無視するといった実行機能が良くなる、という考えだ。2000年代から2010年代にかけて、とても人気があった。

その後、ミンナ・レフトネンらのチームが証拠をまとめた。[2018年に発表されたメタ分析](https://doi.org/10.1037/bul0000142)は、成人を対象とした152の研究から891の効果量を集めている。バイアスを補正すると、バイリンガルの優位性を示す証拠は残らなかった。

では、言語を学んでも意味がないのか。もちろんそんなことはない。話せる相手が増え、読める本が増え、わかる冗談も増える。ただ、第二言語のおかげで注意力が全般的に鋭くなる、とは期待しないほうがいい。

もう少し限定的で、私が気に入っている結果がある。[2023年の研究](https://doi.org/10.3389/fpsyg.2023.1150159)は、266人のフランス系カナダ人のバイリンガルを調べた。ふだんからフランス語から英語への切り替えをよくする人は、コントロールに関する一部の課題で成績が良かった。ただし、その切り替えを自分で「意図的にしている」と答えた場合に限られる。これは関連を示す研究で、原因を示すものではない。ゲームの研究でもない。`,
      },
      {
        title: '意味を知らなくても勝てる：ナイジェル・リチャーズの話',
        content: `ワードゲームと言語の話をするなら、ナイジェル・リチャーズは外せない。何度聞いても楽しい話だ。

彼はニュージーランド人で、英語のスクラブルで世界タイトルを5回取っている。それだけでもすごいが、面白いのはここからだ。

2015年、彼はフランス語のスクラブルでも世界チャンピオンになった。[フランス語を話せないのに](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)、である。単語リストを9週間勉強しただけだった。2018年にもう一度フランス語のタイトルを取り、2024年には、1年間の勉強を経てスペイン語の世界タイトルも手にした。スペイン語も話せない。

この話からはっきりわかることが一つある。ある文字の並びが有効な単語だと知っていることと、その意味を知っていることは、別のことなのだ。スクラブルで勝つには前者だけで足りる。

でも言葉を学ぶには足りない。綴れることと使えることは違う力で、ワードゲームが求めるのは前者だけだ。学ぶために遊ぶなら、後者は自分で足す必要がある。

方法は簡単だ。ラウンドのあとに、自信のなかった単語を二つ選ぶ。辞書で調べる。それぞれを使って短い文を言ってみる。2分で終わるし、語彙のためには、もう1ラウンド遊ぶよりたぶん役に立つ。

勝ちたいだけなら？リチャーズにならって単語リストを勉強しよう。世界チャンピオンにはなれなくても、新しい言語の2文字の単語をまとめて覚えるのは、なかなか良い夜の過ごし方だ。`,
      },
      {
        title: '「喉まで出かかっている」の謎',
        content: `これには驚いた。2004年の[ゴランとアセナスの研究](https://doi.org/10.1037/0278-7393.30.1.246)では、バイリンガルのほうがモノリンガルよりも「喉まで出かかっている」状態を多く経験していた。

あの感覚はわかるだろう。言葉がすぐそこにある。何かで始まることもわかっている。でも出てこない。

この研究では、全員が英語で絵の名前を答えた。そして、もう一方の言語に似た形の訳語（言語学でいう同根語）がある単語では、この差が消えた。

すぐに思いつく説明は、二つの言語が互いに邪魔をしている、というものだ。ところが著者たちはこれに反対している。言語間の干渉では、この多さを説明できないという。彼らの考えはもっと単純だ。二つの言語で一日を分け合う人は、それぞれの言語の単語を使う機会が少し減る。そのぶん、一部の単語が取り出しにくくなる。

そう考えると、少しほっとする。言葉が出てこないのは、どこかがおかしいからではない。最近「水切りざる」を英語で言う機会がなかっただけなのだ。

では何ができるか。ここからは著者ではなく私の意見だが、使うことだと思う。さびついてきた言語で本を読む。誰かと話す。1ラウンド遊ぶ。言葉が詰まったら、それが何に使うものかを声に出して説明し、先へ進む。5分後、もう誰も必要としていないころに、ふと出てくることがよくある。

ゲームの中で言葉が詰まったら、ボードの別の隅を見て、あとで戻ってくればいい。`,
      },
      {
        title: '偽りの友：多言語ワードゲームの地雷',
        content: `複数の言語でワードゲームをプレイしたことがあるなら、一度は偽りの友を踏んだことがあるはずだ。自分の身に起こるまでは、いつだって笑い話である。

偽りの友（空似言葉ともいう）とは、言語間で似て見えるのに、まったく違う意味を持つ単語のことだ。英語の"gift"は贈り物。スウェーデン語の"gift"は「毒」、または「結婚している」。ドイツ語の"Gift"も毒だ。プレゼントを渡す相手の言語は確かめておいたほうがいい。

英語の"embarrassed"（恥ずかしい）に似たスペイン語の"embarazada"は、「妊娠している」という意味だ。フランス語の"préservatif"は保存料ではない。コンドームだ。ディナーの席での説明は頑張ってほしい。

日本語では、少し違う形で出会う。綴りではなく、カタカナの外来語だ。「マンション」は英語のmansion（大邸宅）ではない。「スマート」は日本語では「ほっそりしている」という意味で使われることが多い。「バイキング」は食べ放題のことで、海の戦士ではない。

ワードゲームでは、これがパズルの中の小さなパズルになる。G-I-F-Tは英語でもスウェーデン語でも有効な単語で、意味はまったく違う。どちらの意味で考えていたかを、ゲームは気にしない。今遊んでいる言語のリストにその単語があるかどうかを調べるだけだ。

言葉を学んでいる人は、こういう組み合わせを集めてみよう。おかしくて覚えやすいし、一つ覚えるたびに、将来の気まずい夕食を一回避けられる。`,
      },
      {
        title: '言語どうしが助け合うとき',
        content: `言葉を学んでいると、新しい言語はすでに知っている言語の上に乗っかるものだと感じる。日本語を知っている人が中国語の看板を見て、漢字から意味を想像できることがあるように。

[2024年の研究](https://doi.org/10.3390/brainsci14080796)は、フランス語と、メキシコの先住民の言語であるナワトル語の単語を学ぶメキシコの学生43人を調べた。その結果、以前に学んだ言語が、新しい単語の習得に影響する大きな要因だとわかった。小規模な研究であり、「複数の言語を知っていれば、新しい言語を速く覚えられる」と示したわけではない。

実際にはどう使えばいいか。橋を探すのだ。新しい単語に出会ったら、知っているほかの言語の何かに似ていないか考えてみる。それから、本当に似ているのか、またしても偽りの友なのかを確かめる。どちらの答えでも得るものがある。

ゲームにも取り入れられる。英語で1ラウンド遊んだら、見つけた単語を三つ選び、もう一つの言語で言ってみる。言えなかったものは調べる。1分ほどで終わり、ボードだけでは得られないもの、つまり意味を足すことができる。

カタカナ語も良い教材だ。「スケジュール」や「キャビネット」を見かけたら、元の綴りを書けるか試してみよう。知っているつもりの単語ほど、意外と書けない。`,
      },
      {
        title: '6つの言語、6つの違うパズル',
        content: `正直に言うと、私はLexiClashを作っている側なので、中立ではない。このゲームには、日本語、英語、ヘブライ語、スウェーデン語、スペイン語、ロシア語の6言語のボードがある。そして、同じゲームの6つのバージョンという感じはしない。

英語は綴りの不規則さで有名だ。though、through、toughの"ough"を声に出して比べてみてほしい。

スウェーデン語は英語によく似ていて、つい油断する。そこへå、ä、öという独立した文字と、短い単語を中に隠した長い複合語がやってくる。"sju"（7）の発音については、またの機会に。

スペイン語は綴りと発音がかなり近いので、初心者にやさしい。動詞の語尾が変わるので、一つの語幹からいくつもの単語が見つかる。

ロシア語はキリル文字を使い、文の中での役割によって単語の語尾が変わる。ラテン文字と同じ形なのに、まったく違う音の文字もある。

ヘブライ語は右から左に読み、母音の多くを書かない。読む方向は、目を向ける場所にも関係するかもしれない。[ある小さな研究](https://doi.org/10.3758/s13423-019-01703-9)では、左から右に読む人は左側に、右から左に読む人は右側に注意が偏り、その癖は簡単に変わった。

日本語はふだん、ひらがな、カタカナ、漢字の三つを一緒に使って書く。LexiClashのボードはひらがななので、一つのタイルが一つの音になる。漢字に頼らず、音だけで単語を探すのは、日本語話者にとっても新鮮だと思う。

このうち二つを知っているなら、同じ夜に1ラウンドずつ遊んで、自分のやり方がどう変わるかを見てみよう。目はどこから動き始めるか。どの語尾を最初に試すか。それを比べるのが、楽しみの半分だ。`,
      },
      {
        content: `ここまで読んでくれてありがとう。私なら、こんなふうにする。

まず、いちばん得意な言語で遊んで体を温める。それから別の言語に切り替える。最初の1分がぎこちなくても気にしない。

自分の言語とは仕組みの違う言語を試してみる。英語とスウェーデン語の組み合わせも楽しいが、ヘブライ語やロシア語なら、ボードの見え方そのものが変わる。

言葉を学んでいるなら、ラウンドは易しめに。できればタイマーを切り、辞書を横に置き、当てずっぽうの20語ではなく、本当に知っている5語を目指す。毎回、新しい単語を一つだけ書き留めて、次の日に使ってみよう。

違う言語の単語が出てきても、自分を責めないこと。二つ以上の言語を知っている人に起こることだ。タイトルの「実は良いこと」とは、そういう意味でもある。混ぜるには、まず混ぜるだけの言語を持っていなければならないのだから。

そして、楽しいと思えるものを選ぼう。好きで何度も戻ってくるワードゲームは、1週間で投げ出す単語カードよりずっと役に立つ。読むこと、聞くこと、人と話すことの隣に置いておくのにちょうどいい。

最後に一つだけ個人的な意見を。スウェーデン語の"lagom"（多すぎず少なすぎず、ちょうどいい）は、ほかの言語にも輸入されるべき言葉だと思う。練習の長さも、lagomがいちばんだ。`,
      },
      {
        content: `出典：
- [Kroll & Stewart：改訂階層モデル、Journal of Memory and Language（1994年）](https://doi.org/10.1006/jmla.1994.1008)
- [Bartolotti & Marian：並行して活性化する二つの言語、International Journal of Multilingualism](https://doi.org/10.1080/14790718.2017.1423073)
- [Lehtonenら：152研究のメタ分析、Psychological Bulletin（2018年）](https://doi.org/10.1037/bul0000142)
- [266人のバイリンガルにおける言語の切り替えと認知的コントロール：Frontiers in Psychology（2023年）](https://doi.org/10.3389/fpsyg.2023.1150159)
- [Gollan & Acenas：「喉まで出かかっている」現象、Journal of Experimental Psychology: Learning, Memory, and Cognition（2004年）](https://doi.org/10.1037/0278-7393.30.1.246)
- [既習言語と新しい単語の習得：Brain Sciences（2024年）](https://doi.org/10.3390/brainsci14080796)
- [ナイジェル・リチャーズとスペイン語スクラブルのタイトル：Euronews（2024年）](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [読む方向と空間的注意：Psychonomic Bulletin & Review（2019年）](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジ',
    practice: '練習',
  },
  ru: {
    title: 'Почему твой мозг смешивает языки (и почему это на самом деле хорошо)',
    subtitle: 'О переключении между языками, ложных друзьях и о том, что на самом деле нашли исследования двуязычия.',
    category: 'Когнитивная наука',
    readTime: 'Время чтения: 10 минут',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх, словарном запасе и изучении языков.',
    sections: [
      {
        content: `Допустим, ты немного знаешь шведский и играешь в слова на английском. На доске уже видно почти всё слово «bottle», ты ищешь последнюю букву, и тут мозг подсовывает «bibliotek». По-шведски это библиотека. Библиотеку никто не заказывал.

Если с тобой случалось что-то похожее во время игры, посреди фразы или на середине мысли, поздравляю: твой мозг не сломан. У того, кто знает два языка, оба всегда под рукой, и иногда первым успевает не тот.

Но честно скажу с самого начала: многое из того, что пишут о двуязычном мозге, преувеличено. «Двуязычное преимущество» — одна из самых спорных идей в этой области. Поэтому я буду держаться того, что нашли несколько конкретных исследований, и скажу, где доказательства заканчиваются. А потом перейду к тому, что могу советовать без всяких сносок: играть в словесные игры на нескольких языках, потому что это весело.`,
      },
      {
        title: 'Пересмотренная иерархическая модель (или: шкаф со множеством ящиков)',
        content: `В 1994 году Джудит Кролл и Эрика Стюарт предложили [пересмотренную иерархическую модель](https://doi.org/10.1006/jmla.1994.1008). Звучит устрашающе, но идею легко представить.

Вообрази, что в твоём мозге стоит огромный шкаф с надписью «Понятия»: собака, любовь, справедливость, та неловкая фраза, которую ты сказал в 2007 году. Рядом отдельные ящики для слов каждого языка. Один для русских, другой для английских, третий для всего, на чём ты ещё говоришь.

Согласно модели, новичок опирается на свой первый язык. Ты видишь собаку, думаешь «собака» и только потом переводишь: «dog». Это медленно и утомительно. Вот почему новички на языковых курсах выглядят так, будто делят в столбик, хотя всего лишь пытаются заказать кофе.

Чем лучше ты знаешь язык, тем крепче связь между понятием и новым словом. Ты видишь собаку, и «dog» приходит без остановки на русском.

Это модель, то есть упрощённый рисунок, а не фотография мозга. Но практическая подсказка в ней есть. Когда учишь новое слово, связывай его с самой вещью, а не только с переводом. Посмотри на картинку, покажи на предмет, скажи фразу о своём дне.

А второй ящик не запирается, пока ты роешься в первом. Так и появляется «bibliotek».`,
      },
      {
        title: 'Включены оба языка',
        content: `Исследователи, которые этим занимаются, пишут прямо: [оба языка двуязычного человека активны параллельно](https://doi.org/10.1080/14790718.2017.1423073), и управлять этим — одна из главных трудностей двуязычия. В иные дни это похоже на мош-пит.

Ты наверняка знаешь это по обычной жизни. Говоришь по-английски на работе, а точное слово приходит по-русски. Или переключаешься на другой язык, чтобы поговорить с бабушкой, и первая фраза выходит смесью.

В словесной игре всё ещё смешнее, потому что доска не сообщает, из какого языка пришла твоя идея. Ты видишь буквы, в голове возникает слово, ты уверенно его выделяешь, а игра говорит «нет». Слово было отличное. Просто из другого языка.

Вот что можно попробовать. Это советы игрока, а не результаты из лаборатории:
- Перед раундом назови про себя язык, на котором играешь
- Начни с пяти коротких и частых слов этого языка
- После каждого переключения сыграй один разминочный раунд и не смотри на очки
- Если слова из другого языка продолжают всплывать, запиши их и сыграй ими потом, там, где они подходят`,
      },
      {
        title: 'Двуязычное преимущество: что нашли на самом деле',
        content: `Многие статьи о двуязычии скажут тебе, что несколько языков делают человека умнее, отзывчивее, способнее к многозадачности и, вероятно, выше ростом.

Реальность сложнее.

Гипотеза «двуязычного преимущества» гласит: тот, кто управляет двумя языками, лучше сосредотачивается, переключается и не замечает помех. В 2000-х и 2010-х годах она была невероятно популярна.

Потом группа под руководством Минны Лехтонен собрала доказательства вместе. [Их метаанализ 2018 года](https://doi.org/10.1037/bul0000142) охватил 891 величину эффекта из 152 исследований на взрослых. После поправки на систематические искажения доказательств двуязычного преимущества не осталось.

Значит ли это, что языки бесполезны? Конечно нет. Ты можешь говорить с большим числом людей, читать больше книг и понимать больше шуток. Просто не стоит рассчитывать, что второй язык обострит твоё внимание вообще.

Есть более частный результат, который мне нравится. [В исследовании 2023 года](https://doi.org/10.3389/fpsyg.2023.1150159) участвовали 266 двуязычных франкоканадцев. Те, кто привычно переключался с французского на английский, лучше справлялись с некоторыми заданиями на контроль, но только если сами называли свои переключения намеренными. Это связь, а не причина, и игр это исследование не касалось.`,
      },
      {
        title: 'Слова без значений: история Найджела Ричардса',
        content: `Найджел Ричардс — новозеландец, у которого пять мировых титулов по Scrabble на английском. В 2015 году он стал чемпионом и на французском, [не говоря по-французски](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s): он девять недель учил список слов. В 2018 году он снова взял французский титул, а в 2024-м, после года подготовки, выиграл испанский. По-испански он тоже не говорит.

Эта история ясно показывает одно: можно знать, что набор букв — допустимое слово, и не знать, что оно означает. Чтобы выиграть в Scrabble, этого достаточно.

Чтобы выучить язык, нет. Написать слово и суметь его употребить — разные умения, а словесная игра требует только первого. Если играешь ради языка, второе придётся добавить самому.

Это просто. После раунда выбери два слова, в которых ты не был уверен. Посмотри значение. Составь с каждым по предложению. Уйдёт две минуты, и для словарного запаса они, скорее всего, полезнее ещё одного раунда.`,
      },
      {
        title: 'Загадка «на кончике языка»',
        content: `Вот что меня удивило. В [исследовании Голлан и Асенас](https://doi.org/10.1037/0278-7393.30.1.246) 2004 года у двуязычных людей слово оказывалось «на кончике языка» чаще, чем у одноязычных.

Ты знаешь это чувство. Слово прямо там. Ты помнишь, на что оно начинается. Но оно не выходит.

Все участники называли картинки по-английски. Если у слова был похожий перевод на другом языке (лингвисты называют такие слова когнатами), разница исчезала.

Напрашивается объяснение, что языки мешают друг другу. Но авторы как раз с ним не согласны: помехами, пишут они, эту разницу не объяснить. Их версия проще. Если делить день между двумя языками, слова каждого используются немного реже, и до некоторых становится труднее дотянуться.

Меня это успокаивает. Если слово не приходит, с тобой всё в порядке. Просто в последнее время тебе нечасто приходилось говорить по-английски «дуршлаг».

Отсюда и совет, правда, уже мой, а не авторов. Пользуйся словами. Почитай на языке, который начал ржаветь, поговори с кем-нибудь, сыграй раунд. Если слово застряло, опиши его вслух, скажи, для чего нужна эта вещь, и двигайся дальше. Часто оно приходит через пять минут, когда уже никому не нужно.

А в игре застрявшее слово — хороший повод посмотреть в другой угол доски и вернуться позже.`,
      },
      {
        title: 'Ложные друзья: мины в многоязычных словесных играх',
        content: `Если ты когда-нибудь играл в словесные игры на нескольких языках, ты уже наступал на ложного друга. И это всегда смешно, пока не случается с тобой.

Ложные друзья — слова, которые выглядят или звучат похоже, а значат совсем разное. «Gift» по-английски подарок. «Gift» по-немецки яд. Перед праздниками полезно помнить, на каком языке ты это говоришь.

Английское «embarrassed» (смущённый) похоже на испанское «embarazada», а это значит «беременная». Французское «préservatif» не имеет отношения к консервантам в еде.

В русском хватает своей классики. «Magazine» — это журнал, а не магазин. «Accurate» значит «точный», а не «аккуратный». «Sympathetic» говорят о сочувствующем человеке, а не о симпатичном. «Artist» чаще всего художник, а не артист. А если англичанин скажет «fabric», он имеет в виду ткань, фабрика тут ни при чём.

Для игрока это маленькая загадка внутри загадки. G-I-F-T — допустимое слово и в английском, и в шведском, с совершенно разными значениями. Игре всё равно, что ты имел в виду. Она проверяет только, есть ли слово в списке того языка, на котором ты играешь.

Если учишь язык, собирай такие пары. Они смешные, поэтому легко запоминаются, и каждая спасает тебя от одного неловкого ужина в будущем.`,
      },
      {
        title: 'Когда языки помогают друг другу',
        content: `Тот, кто учит языки, знает это чувство: новый язык опирается на то, что ты уже умеешь. Русскоязычному многое знакомо в украинском и кое-что в польском.

[В исследовании 2024 года](https://doi.org/10.3390/brainsci14080796) 43 мексиканских студента учили слова на французском и на науатле, одном из коренных языков Мексики. Авторы пришли к выводу, что ранее изученные языки заметно влияют на усвоение новых слов. Исследование небольшое, и оно не показало, что знание нескольких языков ускоряет изучение любого следующего.

Что с этим делать на практике? Искать мосты. Встретив новое слово, спроси себя, не похоже ли оно на что-то из другого знакомого языка. А потом проверь, настоящее ли это сходство или ещё один ложный друг. Полезны оба ответа.

Это можно превратить в игру. После раунда на английском выбери три найденных слова и попробуй назвать их на другом своём языке. Чего не знаешь, посмотри в словаре. Уходит минута, и появляется то, чего сама доска не даёт: значение.

Другой вариант — искать общие корни и окончания. Многим русским словам на «-ция» соответствуют английские на «-tion»: «станция» и station, «традиция» и tradition, «реакция» и reaction. Заметил на английской доске T, I, O и N рядом, и у тебя уже есть с чего начать. Со шведским это тоже работает, только окончание там чаще «-tion» или «-sion», а читается оно совсем не так, как ты ожидаешь.

И заведи короткий список слов, которые тебе помог угадать другой язык. Через пару недель перечитай его и проверь, какие слова ты ещё помнишь, а какие пора повторить.`,
      },
      {
        title: 'Шесть языков, шесть разных головоломок',
        content: `Полная прозрачность: я делаю LexiClash, поэтому я не нейтрален. В игре есть доски на шести языках: русском, английском, иврите, шведском, японском и испанском. И они не ощущаются как шесть версий одного и того же.

Английский знаменит своим непоследовательным правописанием. Сравни «ough» в словах though, through и tough.

В русском слова меняют окончания в зависимости от роли в предложении, а приставки и суффиксы позволяют вырастить из одного корня целый куст слов. На доске это выручает: нашёл корень, проверь, что к нему можно приставить.

Шведский достаточно похож на английский, чтобы усыпить бдительность. А потом появляются å, ä, ö и длинные составные слова, внутри которых прячутся короткие.

В испанском написание близко к произношению, и новичкам это удобно. Глагольные окончания дают несколько слов от одной основы.

Иврит читается справа налево, и большинство гласных на письме не обозначается. Направление чтения может влиять даже на то, куда мы смотрим: в [одном небольшом исследовании](https://doi.org/10.3758/s13423-019-01703-9) те, кто читает слева направо, уделяли больше внимания левой стороне, а те, кто читает справа налево, правой, и эта привычка легко менялась.

По-японски обычно пишут сразу тремя системами: хираганой, катаканой и кандзи. На наших досках используется хирагана, так что каждая плитка — это звук.

Если ты знаешь два из этих языков, сыграй в один вечер по раунду на каждом и посмотри, что меняется. Откуда начинают глаза? Какие окончания ты пробуешь первыми? По-моему, в этом сравнении половина удовольствия.`,
      },
      {
        content: `Если ты дошёл досюда, спасибо. Вот что сделал бы я сам:

Сначала сыграй на самом сильном своём языке, чтобы размяться. Потом переключись. Не волнуйся, если первая минута выйдет неуклюжей.

Попробуй язык, который устроен иначе, чем твой. Английский с русским — это весело, но иврит или японский заставят посмотреть на доску по-новому.

Если учишь язык, играй в лёгком режиме. По возможности без таймера, со словарём под рукой и с целью в пять слов, которые ты действительно знаешь, вместо двадцати догадок. Записывай по одному новому слову за раз и используй его на следующий день.

Если играешь в компании, договоритесь о языке заранее или меняйте его каждый раунд. Тогда у каждого будет раунд, где он силён, и раунд, где он хлопает глазами. А после игры обсудите слова, которых кто-то не знал.

Не ругай себя, если слова приходят не на том языке. Так бывает у тех, кто знает больше одного. Это и есть то хорошее, о чём говорит заголовок: чтобы смешивать языки, нужно, чтобы их было несколько.

Словесная игра, которая тебе нравится и к которой ты возвращаешься, даст больше, чем стопка карточек, заброшенная через неделю. И она хорошо дополняет чтение, слушание и разговоры с людьми.

И напоследок одно личное мнение: русскому языку не помешало бы шведское слово «лагом», то есть «не много и не мало, а в самый раз». Слово прекрасное, да и для тренировки это хорошая мера.`,
      },
      {
        content: `Источники:
- [Кролл и Стюарт: пересмотренная иерархическая модель, Journal of Memory and Language (1994)](https://doi.org/10.1006/jmla.1994.1008)
- [Бартолотти и Мариан: два языка, активных параллельно, International Journal of Multilingualism](https://doi.org/10.1080/14790718.2017.1423073)
- [Лехтонен и соавторы: метаанализ 152 исследований, Psychological Bulletin (2018)](https://doi.org/10.1037/bul0000142)
- [Переключение языков и когнитивный контроль у 266 двуязычных: Frontiers in Psychology (2023)](https://doi.org/10.3389/fpsyg.2023.1150159)
- [Голлан и Асенас: слово «на кончике языка», Journal of Experimental Psychology: Learning, Memory, and Cognition (2004)](https://doi.org/10.1037/0278-7393.30.1.246)
- [Ранее изученные языки и новые слова: Brain Sciences (2024)](https://doi.org/10.3390/brainsci14080796)
- [Найджел Ричардс и испанский титул по Scrabble: Euronews (2024)](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [Направление чтения и пространственное внимание: Psychonomic Bulletin & Review (2019)](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'Вернуться в блог',
    tryDaily: 'Ежедневный вызов',
    practice: 'Практика',
  },
  es: {
    title: 'Por qué tu cerebro mezcla idiomas (y por qué eso es algo bueno)',
    subtitle: 'Sobre el cambio de código, los falsos amigos, y el tipo que ganó el Scrabble francés sin hablar francés.',
    category: 'Ciencia Cognitiva',
    readTime: '10 min de lectura',
    authorName: 'El Nerd de las Palabras',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
    sections: [
      {
        content: `Imagina que sabes algo de sueco y estás jugando a un juego de palabras en inglés. En el tablero ya ves casi entera la palabra "bottle", buscas la última letra y tu cerebro te ofrece "bibliotek". Es "biblioteca" en sueco. Nadie había pedido una biblioteca.

Si algo así te ha pasado alguna vez, en pleno juego, a mitad de frase o a mitad de pensamiento, felicidades: tu cerebro no está roto. Quien sabe dos idiomas tiene los dos a mano, y de vez en cuando llega primero el que no toca.

Pero voy a ser honesto desde el principio. Mucho de lo que se escribe sobre los cerebros bilingües es exagerado. La "ventaja bilingüe" es una de las ideas más discutidas de este campo. Así que me voy a limitar a lo que encontraron unos cuantos estudios y avisaré cuando se acaben las pruebas. Después llegaremos a lo que puedo recomendar sin notas al pie: jugar a juegos de palabras en más de un idioma porque es divertido.`,
      },
      {
        title: 'El Modelo Jerárquico Revisado (o: un archivero con muchos cajones)',
        content: `En 1994, Judith Kroll y Erika Stewart propusieron el [Modelo Jerárquico Revisado](https://doi.org/10.1006/jmla.1994.1008). El nombre intimida, pero la idea es fácil de imaginar.

Piensa que tu cerebro tiene un archivero gigante con la etiqueta "Conceptos": perro, amor, justicia, esa cosa vergonzosa que dijiste en 2007. Al lado hay cajones separados para las palabras de cada idioma. Uno para el español, otro para el inglés, otro para lo que sea que hables.

Según el modelo, quien empieza con un idioma se apoya en el primero. Ves un perro, piensas "perro" y luego traduces a "dog". Es lento y cansa. Por eso los principiantes parecen estar haciendo una división larga cuando solo intentan pedir un café.

A medida que mejoras, el vínculo entre el concepto y la palabra nueva se hace más fuerte. Ves un perro y aparece "dog" sin el desvío por el español.

Es un modelo, o sea, un dibujo simplificado y no una fotografía del cerebro. Pero deja una pista práctica. Cuando aprendas una palabra, conéctala con la cosa misma y no solo con su traducción. Mira una imagen, señala el objeto, di una frase sobre tu propio día.

Y el otro cajón no se cierra con llave mientras buscas en este. Así es como aparece "bibliotek".`,
      },
      {
        title: 'Los dos idiomas están encendidos',
        content: `Quienes investigan esto lo describen sin rodeos: [los dos idiomas de una persona bilingüe están activos en paralelo](https://doi.org/10.1080/14790718.2017.1423073), y controlarlo es uno de los principales retos de ser bilingüe. Hay días en que parece un mosh pit.

Seguro que lo conoces de la vida diaria. Estás hablando en inglés en el trabajo y la palabra perfecta llega en español. O cambias de idioma para hablar con tu abuela y la primera frase sale mezclada.

En un juego de palabras es todavía más gracioso, porque el tablero no te dice de qué idioma vino tu idea. Ves letras, te aparece una palabra en la cabeza, la marcas con toda la confianza del mundo y el juego dice que no. La palabra era estupenda. Solo que en el idioma equivocado.

Algunas cosas que puedes probar. Son consejos de un jugador, no resultados de laboratorio:
- Di para ti el nombre del idioma antes de empezar la ronda
- Empieza con cinco palabras cortas y muy comunes de ese idioma
- Después de cada cambio, date una ronda de calentamiento y no mires la puntuación
- Si siguen apareciendo palabras del otro idioma, apúntalas y juégalas allí más tarde`,
      },
      {
        title: 'La ventaja bilingüe: lo que de verdad se encontró',
        content: `Muchos artículos sobre bilingüismo te dirán que hablar varios idiomas te hace más inteligente, más empático, mejor en multitarea y probablemente más alto.

La realidad es más desordenada.

La hipótesis de la "ventaja bilingüe" dice que manejar dos idiomas mejora las funciones ejecutivas: concentrarse, cambiar de tarea, ignorar lo que distrae. Fue enormemente popular en los años 2000 y 2010.

Después, un equipo dirigido por Minna Lehtonen reunió las pruebas. [Su metaanálisis de 2018](https://doi.org/10.1037/bul0000142) abarcó 891 tamaños del efecto de 152 estudios con adultos. Una vez corregidos los sesgos, no quedaron pruebas de una ventaja bilingüe.

¿Significa eso que los idiomas no sirven? Claro que no. Puedes hablar con más gente, leer más libros y entender más chistes. Significa que no conviene contar con que un segundo idioma te agudice la atención en general.

Hay un hallazgo más concreto que me gusta. [Un estudio de 2023](https://doi.org/10.3389/fpsyg.2023.1150159) examinó a 266 bilingües francocanadienses. Quienes solían cambiar del francés al inglés rindieron mejor en algunas medidas de control, pero solo cuando ellos mismos describían esos cambios como deliberados. El estudio muestra una relación y no una causa, y no tenía nada que ver con juegos.

Así que no, no puedo prometerte que jugar en dos idiomas entrene tu cerebro. Lo que sí puedo decirte es que es más divertido de lo que parece.`,
      },
      {
        title: 'Patrones sin significado: la lección de Nigel Richards',
        content: `Nigel Richards es un neozelandés que ha ganado cinco títulos mundiales de Scrabble en inglés. En 2015 se convirtió también en campeón en francés, [sin hablar francés](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s), después de estudiar la lista de palabras durante nueve semanas. Repitió título en francés en 2018. En 2024 ganó el mundial en español, tras un año de estudio. Tampoco habla español.

La historia muestra una cosa con mucha claridad: puedes saber que una serie de letras es una palabra válida sin saber qué significa. Para ganar al Scrabble, con eso basta.

Para aprender un idioma, no. Escribir una palabra y poder usarla son habilidades distintas, y un juego de palabras solo pide la primera. Si juegas para aprender, la segunda la tienes que añadir tú.

Es fácil. Después de cada ronda, elige dos palabras de las que no estabas seguro. Búscalas. Di una frase con cada una. Son dos minutos, y probablemente le sirvan más a tu vocabulario que otra ronda.

¿Y si solo quieres ganar? Entonces haz como Richards y estudia la lista. La mayoría no llegaremos a campeones del mundo, pero aprenderse las palabras de dos letras de otro idioma es una tarde bien aprovechada.`,
      },
      {
        title: 'El enigma de "en la punta de la lengua"',
        content: `Esto me sorprendió: en [un estudio de Gollan y Acenas](https://doi.org/10.1037/0278-7393.30.1.246) de 2004, los bilingües tuvieron más momentos de "en la punta de la lengua" que los monolingües.

Conoces esa sensación. La palabra está justo ahí. Sabes que empieza con una... algo. Casi puedes saborearla. Pero no sale.

Todos los participantes nombraban imágenes en inglés. Cuando la palabra tenía una traducción parecida en el otro idioma, lo que los lingüistas llaman un cognado, la diferencia desaparecía.

La explicación evidente sería que los dos idiomas se estorban. Los autores argumentaron lo contrario: la interferencia entre idiomas, escribieron, no puede explicar esa frecuencia mayor. Su propuesta es más sencilla. Si repartes el día entre dos idiomas, usas un poco menos las palabras de cada uno, y a algunas cuesta más llegar.

A mí me tranquiliza. Que te falte una palabra no es señal de que algo ande mal. Simplemente, hace tiempo que no necesitabas decir "colador" en inglés.

También sugiere qué hacer, aunque este consejo es mío y no de los autores. Usa las palabras. Lee en el idioma que se te está oxidando, habla con alguien, juega una ronda. Cuando una palabra se atasque, descríbela en voz alta, di para qué sirve y sigue adelante. Muchas veces aparece cinco minutos después, cuando ya nadie la necesita.

En un juego, una palabra atascada es una buena razón para mirar otra esquina del tablero y volver luego.`,
      },
      {
        title: 'Falsos amigos: las minas de los juegos de palabras multilingües',
        content: `Si alguna vez has jugado a juegos de palabras en varios idiomas, has pisado un falso amigo. Y siempre es gracioso hasta que te pasa a ti.

Los falsos amigos son palabras que se parecen entre idiomas pero significan cosas completamente diferentes. "Gift" en inglés es un regalo. "Gift" en sueco es veneno, o también "casado". "Gift" en alemán es veneno otra vez. Conviene saber en qué idioma te están ofreciendo uno.

El español tiene sus propios clásicos. "Embarrassed" en inglés es avergonzado, y no tiene nada que ver con estar embarazada. "Constipated" no es estar constipado, sino algo bastante más incómodo de contar en la oficina: estreñido. "Actually" significa "en realidad", no "actualmente". Y "sensible", en inglés, es una persona sensata; para alguien sensible se dice "sensitive".

Para quien juega, esto es un pequeño acertijo dentro del acertijo. Ves G-I-F-T y es una palabra válida en inglés y también en sueco, con significados muy distintos. Al juego le da igual en cuál estabas pensando. Solo comprueba si la palabra está en la lista del idioma en el que juegas.

Si estás aprendiendo un idioma, colecciona estas parejas. Se recuerdan bien porque son graciosas, y cada una te ahorra una cena incómoda en el futuro.`,
      },
      {
        title: 'Cuando tus idiomas se ayudan',
        content: `Quien aprende idiomas conoce la sensación: uno nuevo se apoya en lo que ya sabes. Si hablas español, el italiano y el portugués te regalan muchas palabras desde el primer día.

[Un estudio de 2024](https://doi.org/10.3390/brainsci14080796) lo observó en 43 estudiantes mexicanos que aprendían palabras en francés y en náhuatl. Los investigadores concluyeron que los idiomas aprendidos antes influyen de forma importante en la adquisición de vocabulario nuevo. Es un estudio pequeño, y no demostró que saber varios idiomas acelere el aprendizaje de cualquier otro.

¿Qué se hace con eso en la práctica? Buscar puentes. Cuando encuentres una palabra nueva, pregúntate si te recuerda a algo de otro idioma que conozcas. Después comprueba si el parecido es real o si es otro falso amigo. Las dos respuestas sirven.

También puedes convertirlo en un juego. Juega una ronda en inglés, elige tres palabras que hayas encontrado e intenta decirlas en tu otro idioma. Las que no sepas, búscalas. Te lleva un minuto y añade lo que el tablero no te da: el significado.

Otra idea es fijarte en las terminaciones. Muchas palabras españolas en "-ción" tienen una pariente inglesa en "-tion": nación, nation; estación, station. Cuando veas esas letras juntas en un tablero en inglés, ya tienes por dónde empezar.`,
      },
      {
        title: 'Seis idiomas, seis rompecabezas distintos',
        content: `Transparencia total: yo hago LexiClash, así que no soy neutral. El juego tiene tableros en seis idiomas: español, inglés, hebreo, sueco, japonés y ruso. Y no se sienten como seis versiones del mismo juego.

El inglés es famoso por su ortografía irregular. Compara el "ough" de though, through y tough.

En español, la escritura sigue bastante de cerca a la pronunciación, lo que ayuda a los principiantes. Y las terminaciones de los verbos te dan varias palabras a partir de una misma raíz: canto, canta, cantas.

El sueco se parece al inglés lo justo para que te confíes. Entonces llegan la å, la ä y la ö, que son letras propias, y unas palabras compuestas larguísimas que esconden otras más cortas. De cómo se pronuncia "sju" (siete) hablamos otro día.

El ruso usa el alfabeto cirílico, y las palabras cambian de terminación según su función en la frase. Algunas letras parecen latinas y suenan de otra manera.

El hebreo va de derecha a izquierda y no escribe la mayoría de las vocales. La dirección de lectura puede influir incluso en dónde miramos: en [un estudio pequeño](https://doi.org/10.3758/s13423-019-01703-9), quienes leen de izquierda a derecha prestaban más atención al lado izquierdo y quienes leen de derecha a izquierda, al derecho, y esa costumbre cambiaba con facilidad.

El japonés se escribe normalmente con tres sistemas a la vez: hiragana, katakana y kanji. Nuestros tableros usan hiragana, así que cada ficha es un sonido.

Si sabes dos de estos idiomas, juega una ronda en cada uno la misma noche y fíjate en qué cambia. ¿Por dónde empiezan tus ojos? ¿Qué terminaciones pruebas primero? Comparar es la mitad de la diversión.`,
      },
      {
        content: `Si has llegado hasta aquí, gracias. Esto es lo que haría yo:

Juega primero en tu idioma más fuerte, para calentar. Luego cambia. No te preocupes si el primer minuto se siente torpe.

Prueba un idioma que funcione de otra manera que el tuyo. Español e inglés son divertidos juntos, pero el hebreo o el japonés te harán mirar el tablero con otros ojos.

Si estás aprendiendo un idioma, que las rondas sean fáciles. Sin cronómetro si se puede, con un diccionario al lado, y con la meta de encontrar cinco palabras que conozcas de verdad en lugar de veinte intentos al azar. Apunta una palabra nueva cada vez y úsala al día siguiente.

No te castigues cuando las palabras lleguen en el idioma equivocado. Le pasa a quien sabe más de uno. Eso es lo bueno del título: para mezclar idiomas hace falta tener varios.

Y elige algo que disfrutes. Un juego de palabras que te gusta y al que vuelves te servirá más que un mazo de tarjetas abandonado a la semana, y combina bien con leer, escuchar y hablar con gente.

Una última opinión: el inglés debería adoptar "sobremesa". Es una palabra genial, y además es un momento perfecto para jugar una ronda.`,
      },
      {
        content: `Fuentes:
- [Kroll y Stewart: el Modelo Jerárquico Revisado, Journal of Memory and Language (1994)](https://doi.org/10.1006/jmla.1994.1008)
- [Bartolotti y Marian: dos idiomas activos en paralelo, International Journal of Multilingualism](https://doi.org/10.1080/14790718.2017.1423073)
- [Lehtonen y colegas: metaanálisis de 152 estudios, Psychological Bulletin (2018)](https://doi.org/10.1037/bul0000142)
- [Cambio de idioma y control cognitivo en 266 bilingües: Frontiers in Psychology (2023)](https://doi.org/10.3389/fpsyg.2023.1150159)
- [Gollan y Acenas: palabras en la punta de la lengua, Journal of Experimental Psychology: Learning, Memory, and Cognition (2004)](https://doi.org/10.1037/0278-7393.30.1.246)
- [Idiomas previos y vocabulario nuevo: Brain Sciences (2024)](https://doi.org/10.3390/brainsci14080796)
- [Nigel Richards y el título mundial de Scrabble en español: Euronews (2024)](https://www.euronews.com/culture/2024/12/11/new-zealander-studies-for-a-year-to-win-spanish-world-scrabble-title-and-he-doesnt-speak-s)
- [Dirección de lectura y atención espacial: Psychonomic Bulletin & Review (2019)](https://doi.org/10.3758/s13423-019-01703-9)`,
      },
    ],
    backToBlog: 'Volver al Blog',
    tryDaily: 'Desafío Diario',
    practice: 'Practicar',
  },
};
