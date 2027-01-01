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
  playDaily: string;
  startPracticing: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
en: {
    title: 'I Played Word Games Every Day for a Year. The Science Says My Brain Should Be Different Now.',
    heading: 'Is It Worth Playing Word Games Every Day? What the Studies Say',
    subtitle: 'Spoiler: the studies are more careful than the headlines.',
    category: 'Research',
    readTime: '8 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `I really like finding words in jumbled letters. I'd want a daily round even if somebody proved it did nothing for me, and I should say right away that my liking it isn't evidence of anything. One person having fun is not a study.

The research is another matter. People have tested crosswords, Scrabble experts and learning games, and some of those papers are fascinating. Others get quoted for things they never said. What follows is what the studies found, how far you can trust each one, and where the marketing starts.`,
      },
      {
        title: 'The big study behind the headlines',
        content: `In 2019, researchers from the University of Exeter and King's College London published [a study of 19,078 adults aged 50 to 93](https://doi.org/10.1002/gps.5033) in the International Journal of Geriatric Psychiatry. The participants said how often they did word puzzles, then took a set of thinking and memory tests online.

The more often people did puzzles, the better they tended to score. According to [the university's summary](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html), the puzzlers' results matched people about ten years younger on grammatical reasoning, and about eight years younger on short-term memory.

Those are striking numbers, and they need one big footnote. This was a snapshot. Everyone was asked and tested at roughly the same point, and the analysis compared people who do puzzles with people who don't. Nobody was given a year of crosswords to see what would change. The authors themselves say that future work has to find out whether puzzles can affect how thinking changes over time.

So the fair reading is that puzzle fans over 50 tend to do well on these tests. Why they do well is an open question.`,
      },
      {
        title: 'The dementia question',
        content: `Sooner or later, articles about word games tend to arrive at this claim: "Word games can help prevent dementia!" Usually with an exclamation mark and a stock photo of a smiling elderly person.

Dr. Anne Corbett, one of the lead researchers from Exeter, was much more careful: "We can't say that playing these puzzles necessarily reduces the risk of dementia in later life." She added that the research supports earlier findings that regular word and number puzzles help keep our brains working better for longer.

She's right to be cautious. The study shows that two things go together. It can't tell you which one came first. Maybe puzzles keep people sharp. Maybe sharp people enjoy puzzles. Maybe both come from something else, like years of education or plenty of free time.

That may be a little disappointing. Still, I'd rather pass on what the researchers said than repeat a comforting claim some blog made up for clicks. If you're worried about your memory, or a parent's, that's a conversation for a doctor. A puzzle book is a nice thing to bring along to the waiting room.`,
      },
      {
        title: 'Crosswords vs. brain training apps',
        content: `This one comes closer to a real test, because people were assigned to a group instead of choosing for themselves.

Researchers at Columbia and Duke took [107 older adults with mild cognitive impairment](https://doi.org/10.1056/EVIDoa2200121) and split them in two. One group got computerized crosswords, the other got computer games built to train thinking skills. Everybody trained intensively for 12 weeks, with a few booster sessions later on. At week 78, the crossword group had improved slightly on the main test and the games group had slipped slightly.

Dr. D.P. Devanand of Columbia said in [the university's announcement](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment): "The benefits were seen not only in cognition but also in daily activities, with indications of brain shrinkage on MRI, which suggests that the effects are clinically meaningful."

Now the limits. It was a small trial and the difference between the groups was small too. Everyone in it already had memory or thinking problems, so it says nothing about a healthy 30-year-old with a phone. And there was no group that did neither, so we can't tell how people would have done without any training. The authors want to see it repeated with one.

I like the result anyway. Crosswords are cheap, old and a bit dusty, and here they held up well against software designed for the job.`,
      },
      {
        title: 'Who benefits most',
        content: `The same Columbia-Duke trial has a detail that often gets lost. For people at an earlier stage of impairment, crosswords and games did about equally well. The advantage for crosswords showed up in those at a later stage.

A separate [2024 analysis from Texas A&M](https://www.sciencedaily.com/releases/2024/09/240910155904.htm) looked at data on 5,932 people aged 50 and over with mild cognitive impairment. Those who took part most in activities such as word games, reading and hobbies consistently had higher cognitive function. Nobody was told what to do here, so the same question comes back: did the activities help, or were the people who felt better more able to do them?

And younger players? These three studies don't cover them. If you're 25 and hoping for a sharper brain, I can't point to anything above that promises one. What you will get better at is the game itself, because that's what you're practicing. Honestly, for a hobby, that's a fine deal.`,
      },
      {
        title: 'The vocabulary trick',
        content: `This might be my favorite corner of the research, because it matches how words seem to stick.

[A 2021 review of 17 papers](https://doi.org/10.17507/tpls.1102.01) on learning foreign-language words through games asked what makes a game useful for vocabulary. The answer was a list of ordinary things: motivation, repetition, feedback, interactivity, and meeting a word in more than one form. A good game happens to bundle many of them.

There's also an older idea called the generation effect. You tend to remember something better when you produced it yourself than when you only read it. [A review of 86 studies](https://doi.org/10.3758/BF03193441) put the advantage at almost half a standard deviation, which is a solid difference for a memory trick. Those were memory experiments and they weren't about games. Still, digging a word out of a pile of letters is a kind of producing it.

Here's how to use that. When a game shows you a word you've never seen, like "QANAT," "ETUI" or "ZAX," look it up right then. Say a sentence with it out loud. Write it down, and try to recall it the next day before you check. The game gives you the meeting. Remembering the word takes those extra thirty seconds.`,
      },
      {
        title: 'What practice changes, and how to try it',
        content: `If you play often, what should you expect? The clearest evidence comes from people who play a lot more than any of us.

[A study of competitive Scrabble players](https://doi.org/10.3758/s13421-011-0137-5) found that they recognize words in an unusual way. They lean less on meaning and more on how a word looks, and they're quicker with words written vertically. Outside the skills Scrabble trains, such as anagrams, they were much like everyone else. That fits something else about the game: [many Scrabble players admit](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions) they don't know what many of their words mean. They just know the words are good.

You can work on the same skill in small steps:

Look for chunks first. "TH," "ING," "ER" and "ST" are building blocks, and a grid of sixteen letters is easier to handle as five or six pieces.

Read backwards and diagonally. Most of us scan left to right out of habit and miss whatever runs the other way.

Take a found word and stretch it. PLAY gives you PLAYS, PLAYED, PLAYER and REPLAY if the letters are there.

After the round, go through the words you missed and pick two. Two is enough to remember, and twenty is homework.

If you're curious whether it works for you, keep a note of your scores for a few weeks. Just treat it as a game diary. Scores jump around from board to board, and a lucky grid proves very little.`,
      },
      {
        title: 'The downsides',
        content: `Word games have limits, and some of them are easy to forget.

They won't replace exercise. No amount of crosswords does the job of a walk. They won't substitute for company either, although playing with someone gets you partway there. And they won't fix bad sleep.

If a game stresses you out, change how you play it. Skip the ranking for a week, or open a practice round instead of the daily challenge. A hobby that ruins your mood before breakfast isn't doing what a hobby is for.

There's also the "one more round" problem. It's very easy to stay up too late chasing a high score, and the next morning you'll miss the sleep more than you'll remember the score. Pick a stopping point before you start, and tie it to something outside the game. "When the kettle boils" is harder to argue with than "after this board."

And be suspicious of anyone who sells you a game as medicine, including a website with a word game on it. Like, say, this one.`,
      },
      {
        title: 'So is it worth playing every day?',
        content: `Yeah, I think so, as long as you like it.

The research gives you a few modest reasons. Older adults who do word puzzles often tend to score well on thinking tests. In one small trial, crosswords did slightly better than computer games for people with mild impairment. Games can be a decent way to pick up vocabulary. None of that adds up to a promise about your brain, and it would be silly of me to make one.

The better reason is simpler: five minutes of doing something slightly challenging that happens to be fun. Not everything needs a neuroscience justification.

So play today's board if you feel like it, look up one word you didn't know, and go have dinner.`,
      },
      {
        content: `Sources:
- [PROTECT study: word puzzle use and cognitive function in adults aged 50 to 93, International Journal of Geriatric Psychiatry (2019)](https://doi.org/10.1002/gps.5033)
- [University of Exeter: press release on the puzzle study (2019)](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [Devanand et al.: crosswords and computer games in mild cognitive impairment, NEJM Evidence (2022)](https://doi.org/10.1056/EVIDoa2200121)
- [Columbia Psychiatry: announcement of the crossword trial](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment)
- [Texas A&M: activities and cognitive function in 5,932 older adults, via ScienceDaily (2024)](https://www.sciencedaily.com/releases/2024/09/240910155904.htm)
- [Rasti-Behbahani: why digital games can help vocabulary learning (2021)](https://doi.org/10.17507/tpls.1102.01)
- [The generation effect: a review of 86 studies](https://doi.org/10.3758/BF03193441)
- [Word recognition in competitive Scrabble players, Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [BPS Research Digest: Scrabble and crossword champions compared](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)`,
      },
    ],
    backToBlog: 'Back to Blog',
    playDaily: 'Daily Challenge',
    startPracticing: 'Practice',
  },
  he: {
    title: 'שיחקתי משחקי מילים כל יום במשך שנה. הנה מה שהמדע אומר שהיה צריך לקרות.',
    heading: 'שווה לשחק משחקי מילים כל יום? מה המחקרים אומרים',
    subtitle: 'ספוילר: המחקרים זהירים יותר מהכותרות.',
    category: 'מחקר',
    readTime: 'זמן קריאה: 9 דקות',
    authorName: 'אוהד פישר',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `אני ממש אוהב למצוא מילים באותיות מעורבבות. הייתי רוצה סיבוב יומי גם אם היו מוכיחים לי שהוא לא עושה כלום, וכדאי לומר מיד: זה שאני אוהב את זה לא מוכיח שום דבר. אדם אחד שנהנה הוא לא מחקר.

המחקרים עצמם הם כבר סיפור אחר. בדקו תשבצים, שחקני סקראבל מקצועיים ומשחקי למידה, וחלק מהמאמרים מרתקים. אחרים מצוטטים על דברים שמעולם לא אמרו. בואו נעבור על מה שנמצא, כמה אפשר לסמוך על כל ממצא, ואיפה מתחיל השיווק.`,
      },
      {
        title: 'המחקר הגדול שמאחורי הכותרות',
        content: `ב-2019 פרסמו חוקרים מאוניברסיטת אקסטר ומקינגס קולג׳ לונדון [מחקר על 19,078 מבוגרים בני 50 עד 93](https://doi.org/10.1002/gps.5033) בכתב העת International Journal of Geriatric Psychiatry. המשתתפים סיפרו באיזו תדירות הם פותרים חידות מילים, ואז עשו מבחני חשיבה וזיכרון באינטרנט.

מי שפתר חידות לעיתים קרובות יותר נטה לקבל ציונים טובים יותר. לפי [הסיכום של האוניברסיטה](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html), התוצאות של חובבי החידות התאימו לאנשים צעירים מהם בכעשר שנים במבחן של חשיבה דקדוקית, ובכשמונה שנים במבחן של זיכרון לטווח קצר.

מספרים מרשימים, עם הערת שוליים גדולה אחת. זו תמונת מצב. שאלו אנשים ובחנו אותם בערך באותה נקודת זמן, והשוו בין מי שפותר חידות למי שלא. אף אחד לא קיבל שנה של תשבצים כדי לראות מה ישתנה. גם החוקרים כותבים שצריך מחקר נוסף כדי לדעת אם חידות יכולות להשפיע על החשיבה לאורך זמן.

אז הקריאה ההוגנת היא כזו: חובבי חידות מעל גיל 50 נוטים להצליח במבחנים האלה. למה? זו שאלה פתוחה.`,
      },
      {
        title: 'שאלת הדמנציה',
        content: `מאמרים על משחקי מילים נוטים להגיע בסוף לטענה הזו: "משחקי מילים יכולים למנוע דמנציה!" בדרך כלל עם סימן קריאה ותמונת סטוק של קשיש מחייך.

ד״ר אן קורבט, אחת החוקרות המובילות מאקסטר, הייתה זהירה בהרבה. היא אמרה שאי אפשר לטעון שפתרון חידות בהכרח מפחית את הסיכון לדמנציה בגיל מבוגר, ושהמחקר תומך בממצאים קודמים שלפיהם שימוש קבוע בחידות מילים ומספרים עוזר למוח לתפקד טוב יותר לאורך זמן רב יותר.

והיא צודקת שהיא נזהרת. המחקר מראה ששני דברים הולכים יחד, והוא לא יכול לומר מה בא קודם. אולי החידות שומרות על חדות. אולי אנשים חדים אוהבים חידות. ואולי שניהם באים ממשהו שלישי, כמו שנים של לימודים או הרבה זמן פנוי.

אולי זה קצת מאכזב. ובכל זאת, אני מעדיף להעביר הלאה את מה שהחוקרים אמרו מאשר לחזור על הבטחה נעימה שאיזה בלוג המציא בשביל קליקים. אם הזיכרון שלכם או של ההורים מדאיג אתכם, זו שיחה עם רופא.`,
      },
      {
        title: 'תשבצים מול אפליקציות לאימון המוח',
        content: `המחקר הזה כבר קרוב יותר למבחן אמיתי, כי את המשתתפים חילקו לקבוצות והם לא בחרו בעצמם.

חוקרים מקולומביה ומדיוק לקחו [107 מבוגרים עם ליקוי קוגניטיבי קל](https://doi.org/10.1056/EVIDoa2200121) וחילקו אותם לשניים. קבוצה אחת קיבלה תשבצים ממוחשבים, והשנייה משחקי מחשב שנועדו לאמן יכולות חשיבה. כולם התאמנו באופן אינטנסיבי 12 שבועות, עם כמה מפגשי חיזוק בהמשך. בשבוע ה-78 קבוצת התשבצים השתפרה מעט במבחן המרכזי, וקבוצת המשחקים ירדה מעט.

ד״ר דבננד מקולומביה אמר [בהודעה של האוניברסיטה](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment) שהתועלת נראתה גם בפעילויות היומיום, ושממצאי ה-MRI על התכווצות המוח מרמזים שלהשפעה יש משמעות קלינית.

ועכשיו המגבלות. הניסוי היה קטן, וגם ההפרש בין הקבוצות היה קטן. לכל המשתתפים כבר היו קשיי זיכרון או חשיבה, אז הוא לא אומר כלום על אדם בריא בן 30 עם טלפון. ולא הייתה קבוצה שלא עשתה כלום, כך שאי אפשר לדעת מה היה קורה בלי אימון בכלל. החוקרים עצמם רוצים לחזור על הניסוי עם קבוצה כזו.

ובכל זאת התוצאה מוצאת חן בעיניי. תשבץ הוא דבר זול, ישן וקצת מאובק, והוא עמד יפה מול תוכנה שנבנתה בדיוק בשביל זה.`,
      },
      {
        title: 'למי זה הכי עוזר?',
        content: `באותו ניסוי של קולומביה ודיוק יש פרט שנוטים לשכוח. אצל אנשים בשלב מוקדם יותר של הליקוי, התשבצים והמשחקים עזרו בערך באותה מידה. היתרון של התשבצים הופיע אצל מי שהיו בשלב מתקדם יותר.

[ניתוח נפרד מ-2024, מטקסס A&M](https://www.sciencedaily.com/releases/2024/09/240910155904.htm), הסתכל על 5,932 בני 50 ומעלה עם ליקוי קוגניטיבי קל. מי שהרבו להשתתף בפעילויות כמו משחקי מילים, קריאה ותחביבים הראו תפקוד קוגניטיבי גבוה יותר באופן עקבי. גם כאן אף אחד לא אמר להם מה לעשות, אז חוזרת אותה שאלה: הפעילות עזרה, או שמי שהרגיש טוב יותר פשוט היה מסוגל לעשות יותר?

ומה עם שחקנים צעירים? שלושת המחקרים האלה לא עוסקים בהם. אם אתם בני 25 ומקווים למוח חד יותר, אין כאן שום דבר שמבטיח את זה. מה שכן ישתפר הוא המשחק עצמו, כי אותו אתם מתרגלים. בשביל תחביב, זו עסקה לא רעה.`,
      },
      {
        title: 'למה מילים ממשחק נשארות בזיכרון',
        content: `זו אולי הפינה האהובה עליי במחקר.

[סקירה מ-2021 של 17 מאמרים](https://doi.org/10.17507/tpls.1102.01) על לימוד מילים בשפה זרה דרך משחקים שאלה מה הופך משחק למועיל לאוצר המילים. התשובה הייתה רשימה של דברים די רגילים: מוטיבציה, חזרה, משוב, אינטראקטיביות ופגישה עם המילה ביותר מצורה אחת. משחק טוב פשוט אורז הרבה מהם יחד.

יש גם רעיון ותיק יותר שנקרא "אפקט ההפקה": נוטים לזכור טוב יותר משהו שהפקתם בעצמכם מאשר משהו שרק קראתם. [סקירה של 86 מחקרים](https://doi.org/10.3758/BF03193441) מצאה יתרון של כמעט חצי סטיית תקן, וזה לא מעט. אלה היו ניסויי זיכרון ולא משחקים, אבל לחלץ מילה מערימת אותיות זו דרך להפיק אותה בעצמכם.

אז איך משתמשים בזה? כשמשחק מראה לכם מילה שלא הכרתם, חפשו אותה באותו רגע. אמרו איתה משפט בקול. רשמו אותה, ולמחרת נסו להיזכר בה לפני שאתם מציצים. המשחק מפגיש אתכם עם המילה. כדי לזכור אותה צריך את חצי הדקה הנוספת.`,
      },
      {
        title: 'מה התרגול משנה, ואיך לנסות',
        content: `למה אפשר לצפות אם משחקים הרבה? העדות הברורה ביותר מגיעה מאנשים שמשחקים הרבה יותר מכולנו.

[מחקר על שחקני סקראבל תחרותיים](https://doi.org/10.3758/s13421-011-0137-5) מצא שהם מזהים מילים בדרך קצת אחרת. הם נשענים פחות על המשמעות ויותר על המראה של המילה, ומהירים יותר במילים שכתובות במאונך. מחוץ לכישורים שהמשחק מאמן, כמו אנגרמות, הם היו די דומים לכל השאר. וזה מתחבר לעוד משהו: [שחקני סקראבל רבים מודים](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions) שהם לא יודעים מה המשמעות של הרבה מהמילים שהם מניחים. הם פשוט יודעים שהמילה תקינה.

אפשר לעבוד על אותה מיומנות בצעדים קטנים:

חפשו קודם צירופים. בעברית "ים", "ות" ו"הת" הם אבני בניין, ולוח של 16 אותיות קל יותר כשרואים בו חמישה או שישה חלקים.

קראו גם הפוך ובאלכסון. רובנו סורקים מתוך הרגל לכיוון אחד ומפספסים את השאר.

קחו מילה שמצאתם ומתחו אותה. מ"ספר" אפשר להגיע ל"ספרים", "ספרות" ו"ספרייה", אם האותיות שם.

אחרי הסיבוב עברו על המילים שפספסתם ובחרו שתיים. שתיים אפשר לזכור, עשרים זה כבר שיעורי בית.

ואם אתם סקרנים, רשמו תוצאות במשך כמה שבועות, בתור יומן משחק. הניקוד קופץ מלוח ללוח, ולוח אחד עם מזל לא מוכיח הרבה.`,
      },
      {
        title: 'החסרונות',
        content: `למשחקי מילים יש גבולות, וקל לשכוח חלק מהם.

הם לא מחליפים פעילות גופנית. שום כמות של תשבצים לא עושה את העבודה של הליכה. הם לא מחליפים חברה, אם כי משחק עם מישהו כבר מקרב אתכם לשם. והם בהחלט לא יתקנו שינה גרועה.

אם המשחק מלחיץ אתכם, שנו את הדרך שבה אתם משחקים. עזבו את הדירוג לשבוע, או פתחו סיבוב תרגול במקום האתגר היומי. תחביב שמקלקל לכם את מצב הרוח לפני ארוחת הבוקר לא ממלא את תפקידו.

ויש את בעיית ה"עוד סיבוב". קל מאוד להישאר ערים עד מאוחר בגלל שיא, ובבוקר השינה תחסר לכם הרבה יותר מהניקוד. קבעו נקודת עצירה לפני שמתחילים.

ותחשדו בכל מי שמוכר לכם משחק בתור תרופה, כולל אתר שיש בו משחק מילים. כמו האתר הזה, למשל.`,
      },
      {
        title: 'אז, שווה לשחק כל יום?',
        content: `כן, אני חושב שכן, כל עוד אתם נהנים.

המחקר נותן כמה סיבות צנועות. מבוגרים שפותרים הרבה חידות מילים נוטים להצליח במבחני חשיבה. בניסוי קטן אחד תשבצים היו מעט טובים יותר ממשחקי מחשב אצל אנשים עם ליקוי קל. ומשחקים יכולים לעזור ללמוד מילים. מכל זה לא יוצאת הבטחה לגבי המוח שלכם, ויהיה טיפשי מצדי לתת אחת.

הסיבה הטובה יותר פשוטה: חמש דקות של משהו קצת מאתגר שבמקרה גם כיף. לא הכול צריך הצדקה ממדעי המוח.

אז שחקו את הלוח של היום אם מתחשק לכם, בדקו מילה אחת שלא הכרתם, ולכו לאכול ארוחת ערב.`,
      },
      {
        content: `מקורות:
- [מחקר PROTECT: חידות מילים ותפקוד קוגניטיבי אצל בני 50 עד 93, International Journal of Geriatric Psychiatry (2019)](https://doi.org/10.1002/gps.5033)
- [אוניברסיטת אקסטר: הודעה לעיתונות על מחקר החידות (2019)](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [תשבצים ומשחקי מחשב אצל אנשים עם ליקוי קוגניטיבי קל, NEJM Evidence (2022)](https://doi.org/10.1056/EVIDoa2200121)
- [המחלקה לפסיכיאטריה בקולומביה: הודעה על ניסוי התשבצים](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment)
- [טקסס A&M: פעילויות ותפקוד קוגניטיבי אצל 5,932 מבוגרים, דרך ScienceDaily (2024)](https://www.sciencedaily.com/releases/2024/09/240910155904.htm)
- [Rasti-Behbahani: למה משחקים דיגיטליים יכולים לעזור ללמוד מילים (2021)](https://doi.org/10.17507/tpls.1102.01)
- [אפקט ההפקה: סקירה של 86 מחקרים](https://doi.org/10.3758/BF03193441)
- [זיהוי מילים אצל שחקני סקראבל תחרותיים, Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [BPS Research Digest: השוואה בין אלופי סקראבל לאלופי תשבצים](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    playDaily: 'אתגר יומי',
    startPracticing: 'תרגול',
  },
  sv: {
    title: 'Jag spelade ordspel varje dag i ett år. Här är vad forskningen säger borde ha hänt.',
    heading: 'Är det värt att spela ordspel varje dag? Vad studierna säger',
    subtitle: 'Spoiler: studierna är försiktigare än rubrikerna.',
    category: 'Forskning',
    readTime: '9 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `Jag gillar verkligen att hitta ord bland omkastade bokstäver. Jag skulle vilja ha en daglig omgång även om någon bevisade att den inte gör någon nytta alls, och det är lika bra att säga direkt: att jag tycker om det bevisar ingenting. En person som har roligt är ingen studie.

Forskningen är en annan sak. Man har undersökt korsord, Scrabble-experter och spel för inlärning, och en del av artiklarna är fascinerande. Andra citeras för saker de aldrig har sagt. Här går jag igenom vad studierna fann, hur mycket man kan lita på dem och var marknadsföringen tar vid.`,
      },
      {
        title: 'Den stora studien bakom rubrikerna',
        content: `År 2019 publicerade forskare från University of Exeter och King's College London [en studie av 19 078 vuxna mellan 50 och 93 år](https://doi.org/10.1002/gps.5033) i International Journal of Geriatric Psychiatry. Deltagarna fick berätta hur ofta de löste ordpussel och gjorde sedan tankeprov och minnestest på nätet.

De som löste pussel oftare fick i regel bättre resultat. Enligt [universitetets sammanfattning](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html) låg pussellösarna i nivå med personer som var ungefär tio år yngre på ett test i grammatiskt resonerande, och ungefär åtta år yngre när det gällde korttidsminne.

Det är slående siffror, och de behöver en stor fotnot. Studien är en ögonblicksbild. Man frågade och testade folk vid ungefär samma tillfälle och jämförde sedan dem som löser pussel med dem som inte gör det. Ingen fick ett års korsordslösande för att man skulle se vad som förändrades. Forskarna skriver själva att det behövs fler studier för att veta om pussel kan påverka hur tänkandet utvecklas över tid.

En rimlig läsning är alltså att pusselfantaster över 50 ofta klarar sådana test bra. Varför de gör det vet vi inte.`,
      },
      {
        title: 'Demensfrågan',
        content: `Förr eller senare brukar artiklar om ordspel komma med det här påståendet: "Ordspel kan förebygga demens!" Oftast med utropstecken och en arkivbild på en leende äldre person.

Dr Anne Corbett, en av de ledande forskarna i Exeter, var mycket försiktigare. Hon sa att man inte kan påstå att sådana pussel nödvändigtvis minskar risken för demens senare i livet. Däremot menade hon att studien stödjer tidigare resultat som tyder på att den som regelbundet löser ord- och sifferpussel håller hjärnan i bättre form längre.

Hon gör rätt i att vara försiktig. Studien visar att två saker följs åt, men inte vilken som kom först. Kanske håller pussel folk skarpa. Kanske gillar skarpa personer pussel. Kanske beror båda på något annat, som många år i skolan eller gott om fritid.

Det är kanske lite av en besvikelse. Men jag återger hellre vad forskarna sa än upprepar ett behagligt löfte som någon blogg hittat på för klickens skull. Är du orolig för ditt eget eller en förälders minne är det läkaren du ska prata med.`,
      },
      {
        title: 'Korsord mot hjärnträningsappar',
        content: `Den här studien ligger närmare ett riktigt test, eftersom deltagarna delades in i grupper och inte fick välja själva.

Forskare vid Columbia och Duke tog [107 äldre med lindrig kognitiv störning](https://doi.org/10.1056/EVIDoa2200121) och delade dem i två grupper. Den ena fick datoriserade korsord, den andra datorspel gjorda för att träna tänkandet. Alla tränade intensivt i 12 veckor och hade några repetitionspass senare. Vecka 78 hade korsordsgruppen blivit lite bättre på huvudtestet och spelgruppen lite sämre.

Dr D.P. Devanand vid Columbia sa i [universitetets pressmeddelande](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment) att nyttan syntes även i vardagssysslorna, och att tecknen på hjärnkrympning på MR-bilderna tyder på att effekterna har klinisk betydelse.

Nu till begränsningarna. Försöket var litet, och det var skillnaden mellan grupperna också. Alla som deltog hade redan problem med minne eller tänkande, så resultatet säger ingenting om en frisk 30-åring med en mobil. Det fanns inte heller någon grupp som lät bli båda, så vi vet inte hur det hade gått utan träning. Forskarna vill själva se försöket upprepat med en sådan grupp.

Jag tycker ändå om resultatet. Korsord är billiga, gamla och lite dammiga, och här stod de sig väl mot program som byggts för just den uppgiften.`,
      },
      {
        title: 'Vem har mest nytta?',
        content: `I samma försök finns en detalj som ofta tappas bort. För dem som var i ett tidigare skede fungerade korsord och spel ungefär lika bra. Korsordens försprång syntes hos dem som hade kommit längre i sin nedsättning.

[En separat analys från Texas A&M 2024](https://www.sciencedaily.com/releases/2024/09/240910155904.htm) gällde 5 932 personer över 50 med lindrig kognitiv störning. De som oftast ägnade sig åt sådant som ordspel, läsning och hobbyer hade genomgående högre kognitiv funktion. Ingen hade sagt åt dem vad de skulle göra, så samma fråga dyker upp igen: hjälpte aktiviteterna, eller orkade de som mådde bättre helt enkelt göra mer?

Och yngre spelare? De här tre studierna handlar inte om dem. Är du 25 och hoppas på en skarpare hjärna finns det inget här ovanför som lovar det. Det du blir bättre på är själva spelet, för det är det du övar på. För en hobby är det ett helt okej utbyte.`,
      },
      {
        title: 'Varför ord från ett spel fastnar',
        content: `Det här är kanske min favorit i forskningen.

[En översikt från 2021 av 17 artiklar](https://doi.org/10.17507/tpls.1102.01) om att lära sig ord på ett främmande språk genom spel frågade vad som gör ett spel bra för ordförrådet. Svaret blev en lista med rätt vanliga saker: motivation, repetition, återkoppling, interaktivitet och att möta ordet i mer än en form. Ett bra spel råkar samla många av dem på ett ställe.

Det finns också en äldre idé som kallas genereringseffekten. Man minns ofta något bättre om man själv har tagit fram det än om man bara har läst det. [En genomgång av 86 studier](https://doi.org/10.3758/BF03193441) kom fram till en fördel på nästan en halv standardavvikelse, och det är inte lite. Det var minnesexperiment och inte spel, men att gräva fram ett ord ur en hög med bokstäver är ett sätt att ta fram det själv.

Så här kan du använda det. När ett spel visar dig ett ord du aldrig har sett, slå upp det direkt. Säg en mening med det högt. Skriv upp det och försök komma ihåg det dagen efter innan du tittar. Spelet ger dig mötet med ordet. För att minnas det behövs den där extra halvminuten.`,
      },
      {
        title: 'Vad övning förändrar, och hur du provar själv',
        content: `Vad kan du vänta dig om du spelar ofta? De tydligaste beläggen kommer från personer som spelar mycket mer än någon av oss.

[En studie av tävlingsspelare i Scrabble](https://doi.org/10.3758/s13421-011-0137-5) fann att de känner igen ord på ett lite annorlunda sätt. De lutar sig mindre mot betydelsen och mer mot hur ordet ser ut, och de är snabbare på ord som står lodrätt. Utanför det som spelet tränar, till exempel anagram, liknade de alla andra. Det stämmer med en annan sak: [många Scrabble-spelare medger](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions) att de inte vet vad många av deras ord betyder. De vet bara att orden är godkända.

Du kan öva på samma sak i små steg:

Leta efter bitar först. "ST", "NING" och "ER" är byggstenar, och ett rutnät med sexton bokstäver är lättare att hantera som fem eller sex delar.

Läs baklänges och på diagonalen. De flesta av oss söker från vänster till höger av gammal vana och missar resten.

Ta ett ord du har hittat och töj ut det. SPEL kan bli SPELA, SPELAR och SPELET om bokstäverna finns där.

Gå igenom orden du missade efter omgången och välj två. Två går att minnas, tjugo blir läxa.

Är du nyfiken på om det hjälper kan du skriva upp dina poäng i några veckor. Se det som en speldagbok. Poängen hoppar från bräde till bräde, och ett turligt rutnät bevisar väldigt lite.`,
      },
      {
        title: 'Nackdelarna',
        content: `Ordspel har sina gränser, och några av dem är lätta att glömma.

De ersätter inte motion. Inga korsord i världen gör samma jobb som en promenad. De ersätter inte sällskap, även om du kommer en bit på väg om du spelar med någon. Och de fixar absolut inte dålig sömn.

Om ett spel stressar dig, ändra hur du spelar. Strunta i rankningen en vecka, eller öppna en övningsomgång i stället för dagens utmaning. En hobby som förstör humöret före frukost gör inte sitt jobb.

Sedan har vi "en omgång till". Det är väldigt lätt att sitta uppe för länge och jaga rekord, och nästa morgon saknar du sömnen mer än du minns poängen. Bestäm när du ska sluta innan du börjar.

Och var misstänksam mot alla som säljer ett spel som medicin, även en webbplats som har ett ordspel. Som den här, till exempel.`,
      },
      {
        title: 'Så, är det värt att spela varje dag?',
        content: `Ja, det tycker jag, så länge du gillar det.

Forskningen ger några blygsamma skäl. Äldre som ofta löser ordpussel brukar klara tanketest bra. I ett litet försök gick det lite bättre med korsord än med datorspel för personer med lindrig kognitiv störning. Spel kan vara ett bra sätt att lära sig ord. Inget av det blir ett löfte om din hjärna, och det vore dumt av mig att ge ett.

Det bättre skälet är enklare: fem minuter av något lite utmanande som råkar vara kul. Inte allt behöver en neurovetenskaplig motivering.

Så spela dagens bräde om du har lust, slå upp ett ord du inte kunde och gå och ät middag.`,
      },
      {
        content: `Källor:
- [PROTECT-studien: ordpussel och kognitiv funktion hos vuxna mellan 50 och 93, International Journal of Geriatric Psychiatry (2019)](https://doi.org/10.1002/gps.5033)
- [University of Exeter: pressmeddelande om pusselstudien (2019)](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [Korsord och datorspel vid lindrig kognitiv störning, NEJM Evidence (2022)](https://doi.org/10.1056/EVIDoa2200121)
- [Columbia Psychiatry: pressmeddelande om korsordsförsöket](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment)
- [Texas A&M: aktiviteter och kognitiv funktion hos 5 932 äldre, via ScienceDaily (2024)](https://www.sciencedaily.com/releases/2024/09/240910155904.htm)
- [Rasti-Behbahani: varför digitala spel kan hjälpa ordinlärning (2021)](https://doi.org/10.17507/tpls.1102.01)
- [Genereringseffekten: en genomgång av 86 studier](https://doi.org/10.3758/BF03193441)
- [Ordigenkänning hos tävlingsspelare i Scrabble, Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [BPS Research Digest: jämförelse mellan mästare i Scrabble och korsord](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)`,
      },
    ],
    backToBlog: 'Tillbaka till Bloggen',
    playDaily: 'Dagens Utmaning',
    startPracticing: 'Öva',
  },
  ja: {
    title: '1年間毎日ワードゲームをプレイしてみた。科学が言うには、こうなるはずだった。',
    heading: 'ワードゲームを毎日遊ぶ価値はある？研究が示していること',
    subtitle: 'ネタバレ：研究は世間の見出しよりずっと慎重です。',
    category: '研究',
    readTime: '読了時間：9分',
    authorName: 'オハド・フィッシャー',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `バラバラの文字から言葉を見つけるのが、本当に好きなんです。「何の効果もない」と証明されたとしても、1日1ラウンドは遊びたいと思います。そして最初に言っておくと、私が好きだということは何の証拠にもなりません。一人が楽しんでいるだけでは、研究とは呼べないからです。

研究のほうは別の話です。クロスワード、スクラブルの上級者、学習用のゲーム。いろいろな角度から調べられていて、とても面白い論文もあれば、書いてもいないことで引用されている論文もあります。何がわかったのか、どこまで信じていいのか、どこからがマーケティングなのか。順番に見ていきます。`,
      },
      {
        title: '見出しのもとになった大規模な研究',
        content: `2019年、エクセター大学とキングス・カレッジ・ロンドンの研究者たちが、[50歳から93歳の19,078人を対象にした研究](https://doi.org/10.1002/gps.5033)をInternational Journal of Geriatric Psychiatryに発表しました。参加者は、ワードパズルをどのくらいの頻度で解くかを答え、オンラインで思考力と記憶力のテストを受けました。

パズルをよく解く人ほど、成績が良い傾向がありました。[大学の発表](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)によると、パズル好きの人の成績は、文法的推論のテストでは約10歳、短期記憶のテストでは約8歳若い人に相当したそうです。

目を引く数字ですが、大きな注意書きが必要です。この研究は「ある時点の記録」です。同じ時期に質問とテストを行い、パズルをする人としない人を比べました。1年間クロスワードを解いてもらって変化を調べたわけではありません。パズルが考える力の変化に影響するかどうかは今後の研究が必要だと、著者たち自身が書いています。

公平に読むなら、「50歳以上のパズル好きは、こうしたテストの成績が良い傾向がある」というところまで。理由はまだわかっていません。`,
      },
      {
        title: '認知症の問題',
        content: `ワードゲームの記事は、最後にこの主張へたどり着くことが多いものです。「ワードゲームは認知症予防に役立つ！」たいてい感嘆符と、笑顔の高齢者のストック写真がついています。

エクセター大学の中心的な研究者の一人、アン・コルベット博士はずっと慎重でした。こうしたパズルが将来の認知症リスクを必ず減らすとは言えない、と述べています。そのうえで、言葉や数字のパズルを習慣にすると脳がより長く良い状態で働くという、これまでの報告を支持する結果だとも話しています。

慎重なのは正しいと思います。研究が示したのは、2つのことが一緒に見られるということだけで、どちらが先かはわかりません。パズルのおかげで頭が冴えているのかもしれません。頭の冴えた人がパズルを好むのかもしれません。教育を受けた年数や自由な時間の多さなど、別の何かが両方に関わっている可能性もあります。

少しがっかりする話かもしれません。でも、クリック目当てで作られた心地よい話を繰り返すより、研究者の言葉をそのまま伝えたいと思います。自分や親の記憶力が心配なら、相談する相手は医師です。`,
      },
      {
        title: 'クロスワード vs 脳トレアプリ',
        content: `こちらはもう少し本格的な実験です。参加者が自分で選ぶのではなく、グループに割り振られました。

コロンビア大学とデューク大学の研究者は、[軽度認知障害のある高齢者107人](https://doi.org/10.1056/EVIDoa2200121)を2つに分けました。片方はコンピューター版のクロスワード、もう片方は思考力を鍛えるために作られたコンピューターゲームです。全員が12週間集中的に取り組み、その後に何度か追加のセッションがありました。78週目の時点で、主なテストの成績はクロスワード群でわずかに上がり、ゲーム群でわずかに下がっていました。

コロンビア大学のD.P.デバナンド博士は[大学の発表](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment)で、良い影響は日常の活動にも見られ、MRIに表れた脳の萎縮の様子からも、効果には臨床的な意味があると考えられると述べています。

次に限界です。小さな試験で、グループの差も小さなものでした。参加者は全員、すでに記憶や思考に困りごとを抱えていたので、スマホを持った健康な30歳については何も言えません。どちらもしないグループがなかったため、何もしなければどうなっていたかも不明です。著者たちも、そうしたグループを加えた再試験を望んでいます。

それでも、この結果は好きです。安くて古くて少しほこりっぽいクロスワードが、専用に作られたソフトを相手に健闘したのですから。`,
      },
      {
        title: '誰にいちばん効果があるのか',
        content: `同じ試験には、見落とされがちな点があります。より早い段階の人では、クロスワードとゲームの効果はほぼ同じでした。クロスワードのほうが良かったのは、障害がもう少し進んだ段階の人です。

[2024年のテキサスA&M大学の分析](https://www.sciencedaily.com/releases/2024/09/240910155904.htm)は、軽度認知障害のある50歳以上の5,932人のデータを調べました。ワードゲーム、読書、趣味などの活動に最も多く参加していた人たちは、認知機能が一貫して高めでした。ただし、誰かに指示されて活動していたわけではありません。ここでも同じ疑問が残ります。活動が役に立ったのか、それとも調子の良い人がたくさん活動できたのか。

では、もっと若いプレイヤーはどうでしょう。この3つの研究は、若い人を対象にしていません。25歳の人が「頭が良くなる」と期待しても、ここまでの研究にそれを約束するものはありません。確実に上達するのはゲームそのものです。練習しているのはゲームですから。趣味としては十分だと思います。`,
      },
      {
        title: 'ゲームで出会った単語が記憶に残る理由',
        content: `研究の中で、ここが一番好きかもしれません。

ゲームで外国語の単語を学ぶことについて、[17本の論文をまとめた2021年のレビュー](https://doi.org/10.17507/tpls.1102.01)があります。ゲームのどこが語彙の学習に役立つのか。答えは意外と普通のことばかりでした。やる気、繰り返し、フィードバック、自分で操作できること、一つの言葉に複数の形で出会うこと。良いゲームには、それらがまとめて入っています。

もう少し古い「生成効果」という考え方もあります。読んだだけのものより、自分で作り出したもののほうが覚えやすいという現象です。[86件の研究をまとめた分析](https://doi.org/10.3758/BF03193441)では、その差は標準偏差の半分近くありました。記憶の実験としては、はっきりした差です。ゲームを調べた研究ではありませんが、文字の山から単語を掘り出すのも、自分で作り出すことの一種でしょう。

使い方は簡単です。知らない単語がゲームに出てきたら、その場で調べる。声に出して例文を一つ言う。書き留めておいて、翌日、見る前に思い出してみる。ゲームは単語と出会わせてくれます。覚えるには、そのあとの30秒が必要です。`,
      },
      {
        title: '練習で変わることと、その試し方',
        content: `よく遊ぶ人には、何が起きるのでしょう。一番はっきりした手がかりは、私たちよりはるかに多く遊んでいる人たちの研究にあります。

[競技スクラブルの選手を調べた研究](https://doi.org/10.3758/s13421-011-0137-5)によると、選手たちは少し変わった方法で単語を見分けています。意味に頼る度合いが低く、見た目の形をよく使い、縦に並んだ単語も速く読めます。一方で、アナグラムのようにゲームで鍛えられる技能を除けば、ほかの人とあまり変わりませんでした。これに関連して、[多くの選手は](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)、自分が置く単語の多くについて意味を知らないと認めています。使える単語だと知っているだけなのです。

同じ技能は、小さなステップで練習できます。

まず、かたまりを探す。英語なら「TH」「ING」「ER」。日本語なら「かん」「しい」「ます」のように、よく続く文字の組み合わせです。16文字のグリッドも、5つか6つの部品として見ると扱いやすくなります。

逆向きや斜めにも読む。いつもの方向だけで探していると、反対向きに並んだ言葉を見逃します。

見つけた単語を伸ばす。「うみ」があったら「うみべ」も探してみる。文字がそろっていれば、もう1語増えます。

ラウンドのあと、見逃した単語から2つだけ選んで覚える。2つなら覚えられますが、20個だと宿題になってしまいます。

効果が気になる人は、数週間スコアを書き留めてみてください。ゲーム日記のつもりで十分です。スコアは盤面によって大きく変わるので、運の良い1回ではほとんど何もわかりません。`,
      },
      {
        title: 'デメリット',
        content: `ワードゲームにも限界があります。忘れやすいものを挙げておきます。

まず、運動の代わりにはなりません。クロスワードをいくら解いても、散歩の代わりは務まりません。人付き合いの代わりにもなりません。誰かと一緒に遊べば、少しは近づきますが。そして、睡眠不足も解消してくれません。

ゲームがストレスになるなら、遊び方を変えてみてください。1週間ランキングを見ない。デイリーチャレンジの代わりに練習ラウンドを開く。朝食の前に気分を台無しにする趣味は、趣味の役目を果たしていません。

「もう1回」の問題もあります。ハイスコアを追いかけて夜更かしするのは簡単ですが、翌朝に残るのはスコアの記憶より眠気です。始める前に、やめる時間を決めておきましょう。

それから、ゲームを薬のように売る人には気をつけてください。ワードゲームのあるサイトも例外ではありません。たとえば、このサイトとか。`,
      },
      {
        title: 'で、毎日プレイする価値はある？',
        content: `はい、好きならその価値はあると思います。

研究がくれる理由は、どれも控えめなものです。ワードパズルをよく解く高齢の人は、思考テストの成績が良い傾向があります。ある小さな試験では、軽度認知障害のある人にとって、クロスワードがコンピューターゲームより少し良い結果でした。ゲームは単語を覚えるきっかけにもなります。これらを全部足しても、あなたの脳について約束できることはありません。私が約束するのもおかしな話です。

もっといい理由は単純です。ちょっと難しくて、しかも楽しいことを5分間やれる。何をするにも神経科学の裏付けが必要、というわけではありません。

気が向いたら今日のボードで遊び、知らなかった単語を一つ調べて、それから夕食にしましょう。`,
      },
      {
        content: `出典：
- [PROTECT研究：50〜93歳のワードパズルの頻度と認知機能、International Journal of Geriatric Psychiatry（2019年）](https://doi.org/10.1002/gps.5033)
- [エクセター大学：パズル研究のプレスリリース（2019年）](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [軽度認知障害のある人のクロスワードとコンピューターゲーム、NEJM Evidence（2022年）](https://doi.org/10.1056/EVIDoa2200121)
- [コロンビア大学精神医学部：クロスワード試験の発表](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment)
- [テキサスA&M大学：高齢者5,932人の活動と認知機能、ScienceDaily（2024年）](https://www.sciencedaily.com/releases/2024/09/240910155904.htm)
- [Rasti-Behbahani：デジタルゲームが語彙学習に役立つ理由（2021年）](https://doi.org/10.17507/tpls.1102.01)
- [生成効果：86件の研究の分析](https://doi.org/10.3758/BF03193441)
- [競技スクラブル選手の単語認識、Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [BPS Research Digest：スクラブルとクロスワードのチャンピオンの比較](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    playDaily: 'デイリーチャレンジ',
    startPracticing: '練習する',
  },
  es: {
    title: 'Jugué juegos de palabras cada día durante un año. Aquí está lo que pasó realmente.',
    heading: '¿Vale la pena jugar a juegos de palabras cada día? Lo que dicen los estudios',
    subtitle: 'Spoiler: los estudios son más prudentes que los titulares.',
    category: 'Investigación',
    readTime: '9 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
    sections: [
      {
        content: `Me encanta encontrar palabras en un montón de letras revueltas. Querría mi ronda diaria aunque alguien demostrara que no sirve para nada, y conviene decirlo desde el principio: que a mí me guste no prueba nada. Una persona divirtiéndose no es un estudio.

La investigación es otra cosa. Se han estudiado los crucigramas, los expertos en Scrabble y los juegos para aprender, y algunos de esos trabajos son fascinantes. Otros se citan por cosas que nunca dijeron. Aquí está lo que encontraron, cuánto podemos fiarnos y dónde empieza el marketing.`,
      },
      {
        title: 'El gran estudio detrás de los titulares',
        content: `En 2019, investigadores de la Universidad de Exeter y King's College London publicaron [un estudio con 19.078 adultos de entre 50 y 93 años](https://doi.org/10.1002/gps.5033) en el International Journal of Geriatric Psychiatry. Los participantes dijeron con qué frecuencia resolvían juegos de palabras y después hicieron pruebas de razonamiento y memoria por internet.

Quienes los resolvían más a menudo tendían a sacar mejores resultados. Según [el resumen de la universidad](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html), los aficionados rendían como personas unos diez años más jóvenes en razonamiento gramatical y unos ocho años más jóvenes en memoria a corto plazo.

Son cifras llamativas y necesitan una gran nota al pie. El estudio es una foto de un momento. Se preguntó y se evaluó a la gente más o menos a la vez, y se comparó a quienes hacen pasatiempos con quienes no. A nadie le dieron un año de crucigramas para ver qué cambiaba. Los propios autores dicen que hacen falta más estudios para saber si estos juegos pueden influir en cómo evoluciona el pensamiento con el tiempo.

La lectura justa es esta: los aficionados de más de 50 años suelen hacer bien estas pruebas. El porqué sigue abierto.`,
      },
      {
        title: 'Lo que el estudio NO dice sobre demencia',
        content: `Tarde o temprano, los artículos sobre juegos de palabras suelen llegar a esta afirmación: "¡Los juegos de palabras previenen la demencia!" Normalmente con signos de exclamación y una foto de archivo de una persona mayor sonriendo.

La Dra. Anne Corbett, una de las investigadoras principales de Exeter, fue mucho más prudente. Dijo que no se puede afirmar que estos pasatiempos reduzcan necesariamente el riesgo de demencia más adelante. También explicó que el estudio apoya hallazgos anteriores, según los cuales resolver con regularidad pasatiempos de palabras y números ayuda al cerebro a funcionar mejor durante más tiempo.

Hace bien en ser cauta. El estudio muestra que dos cosas van juntas, pero no cuál vino primero. Quizá los pasatiempos mantienen ágil a la gente. Quizá a la gente ágil le gustan los pasatiempos. O quizá las dos cosas vienen de otra, como más años de estudios o más tiempo libre.

Puede que decepcione un poco. Aun así, prefiero contar lo que dijeron los investigadores que repetir una promesa agradable que algún blog inventó por los clics. Si te preocupa tu memoria o la de tus padres, habla con un médico.`,
      },
      {
        title: 'Crucigramas contra apps de "entrenamiento cerebral"',
        content: `Este trabajo se acerca más a una prueba de verdad, porque a los participantes los asignaron a un grupo y no eligieron ellos.

Investigadores de Columbia y Duke tomaron a [107 adultos mayores con deterioro cognitivo leve](https://doi.org/10.1056/EVIDoa2200121) y los dividieron en dos. Unos recibieron crucigramas por computadora y otros, juegos digitales diseñados para entrenar el pensamiento. Todos entrenaron de forma intensiva durante 12 semanas, con algunas sesiones de refuerzo después. En la semana 78, el grupo de crucigramas había mejorado un poco en la prueba principal y el de juegos había empeorado un poco.

El Dr. D.P. Devanand, de Columbia, dijo en [el comunicado de la universidad](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment) que los beneficios también se vieron en las actividades diarias y que los indicios de encogimiento cerebral en las resonancias sugieren que los efectos tienen importancia clínica.

Ahora los límites. Fue un ensayo pequeño, y la diferencia entre los grupos también lo fue. Todos los participantes tenían ya problemas de memoria o de razonamiento, así que no dice nada sobre alguien sano de 30 años con un teléfono. Y no hubo un grupo sin ninguna actividad, de modo que no sabemos qué habría pasado sin entrenar. Los autores quieren repetirlo con uno.

Con todo, el resultado me gusta. Los crucigramas son baratos, viejos y un poco polvorientos, y aquí aguantaron bien frente a un software hecho para eso.`,
      },
      {
        title: '¿A quién le sirve más?',
        content: `El mismo ensayo tiene un detalle que suele perderse. En las personas que estaban en una etapa más temprana, los crucigramas y los juegos funcionaron más o menos igual. La ventaja de los crucigramas apareció en quienes estaban en una etapa más avanzada.

[Un análisis de 2024 de Texas A&M](https://www.sciencedaily.com/releases/2024/09/240910155904.htm) examinó los datos de 5.932 personas de 50 años o más con deterioro cognitivo leve. Quienes más participaban en actividades como juegos de palabras, lectura y pasatiempos tenían de forma constante una función cognitiva más alta. Nadie les dijo qué hacer, así que vuelve la misma pregunta: ¿ayudaron las actividades, o quien estaba mejor podía hacer más cosas?

¿Y los jugadores más jóvenes? Estos tres estudios no hablan de ellos. Si tienes 25 años y esperas un cerebro más ágil, nada de lo anterior lo promete. En lo que sí vas a mejorar es en el propio juego, porque es lo que practicas. Para ser un pasatiempo, no está nada mal.`,
      },
      {
        title: 'Por qué se quedan las palabras de un juego',
        content: `[Una revisión de 2021 con 17 trabajos](https://doi.org/10.17507/tpls.1102.01) sobre aprender palabras de otro idioma con juegos se preguntó qué hace que un juego sirva para el vocabulario. La respuesta fue una lista de cosas bastante normales: motivación, repetición, retroalimentación, interactividad y encontrarse con la palabra en más de una forma. Un buen juego reúne muchas de ellas.

También hay una idea más antigua, el efecto de generación. Solemos recordar mejor algo que producimos nosotros mismos que algo que solo leímos. [Una revisión de 86 estudios](https://doi.org/10.3758/BF03193441) calculó la ventaja en casi media desviación estándar, que no es poco. Eran experimentos de memoria y no juegos, pero sacar una palabra de un montón de letras es una forma de producirla.

¿Cómo se aprovecha? Cuando un juego te muestre una palabra que no conocías, búscala en ese momento. Di una frase con ella en voz alta. Apúntala e intenta recordarla al día siguiente antes de mirar. El juego te presenta la palabra. Para recordarla hace falta ese medio minuto más.`,
      },
      {
        title: 'Qué cambia con la práctica y cómo probarlo',
        content: `¿Qué puedes esperar si juegas mucho? La evidencia más clara viene de gente que juega bastante más que cualquiera de nosotros.

[Un estudio con jugadores de Scrabble de competición](https://doi.org/10.3758/s13421-011-0137-5) encontró que reconocen las palabras de una forma algo distinta. Se apoyan menos en el significado y más en el aspecto de la palabra, y son más rápidos con las palabras escritas en vertical. Fuera de lo que entrena el Scrabble, como los anagramas, se parecían mucho a los demás. Encaja con otra cosa: [muchos jugadores de Scrabble admiten](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions) que no saben qué significan muchas de las palabras que ponen. Solo saben que valen.

Puedes practicar lo mismo poco a poco:

Busca primero grupos de letras. "CIÓN", "ADO", "ERA" y "TR" son piezas, y una cuadrícula de dieciséis letras se maneja mejor como cinco o seis bloques.

Lee también al revés y en diagonal. Por costumbre miramos de izquierda a derecha y se nos escapa lo demás.

Estira las palabras que encuentres. De CASA salen CASAS y CASADO si están las letras.

Después de la ronda, repasa las palabras que se te escaparon y quédate con dos. Dos se recuerdan; veinte ya son deberes.

Si tienes curiosidad, apunta tus puntuaciones unas semanas, como un diario de juego. Cambian mucho de un tablero a otro, y una cuadrícula con suerte demuestra muy poco.`,
      },
      {
        title: 'Las desventajas',
        content: `Los juegos de palabras tienen límites, y algunos se olvidan con facilidad. No reemplazan el ejercicio. Ningún crucigrama hace el trabajo de una caminata. Tampoco reemplazan la compañía, aunque jugar con alguien ya te acerca bastante. Y tampoco arreglan una mala noche.

Si un juego te estresa, cambia la forma de jugar. Olvida el ranking durante una semana o abre una ronda de práctica en lugar del desafío diario. Un pasatiempo que te arruina el humor antes del desayuno no está cumpliendo su función.

También está el problema de "una ronda más". Es facilísimo quedarse despierto hasta tarde persiguiendo un récord, y a la mañana siguiente echarás de menos el sueño más de lo que recordarás la puntuación. Decide cuándo parar antes de empezar.

Y desconfía de quien te venda un juego como medicina, incluida una web que tenga un juego de palabras. Como esta, por ejemplo.`,
      },
      {
        title: '¿Vale la pena jugar todos los días?',
        content: `Sí, creo que sí, siempre que te guste.

La investigación da unas cuantas razones modestas. Las personas mayores que resuelven a menudo juegos de palabras suelen hacer bien las pruebas de razonamiento. En un ensayo pequeño, los crucigramas dieron un resultado algo mejor que los juegos digitales en personas con deterioro leve. Y los juegos pueden ayudar a aprender vocabulario. Con todo eso no sale una promesa sobre tu cerebro, y sería una tontería que yo la hiciera.

La mejor razón es más sencilla: cinco minutos de algo un poco difícil que resulta ser divertido. No necesitas una justificación neurocientífica para cada hábito.

Así que juega el tablero de hoy si te apetece, busca una palabra que no conocías y vete a cenar.`,
      },
      {
        content: `Fuentes:
- [Estudio PROTECT: juegos de palabras y función cognitiva entre los 50 y los 93 años, International Journal of Geriatric Psychiatry (2019)](https://doi.org/10.1002/gps.5033)
- [Universidad de Exeter: nota de prensa sobre el estudio (2019)](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [Crucigramas y juegos digitales en personas con deterioro cognitivo leve, NEJM Evidence (2022)](https://doi.org/10.1056/EVIDoa2200121)
- [Columbia Psychiatry: comunicado sobre el ensayo de crucigramas](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment)
- [Texas A&M: actividades y función cognitiva en 5.932 personas mayores, vía ScienceDaily (2024)](https://www.sciencedaily.com/releases/2024/09/240910155904.htm)
- [Rasti-Behbahani: por qué los juegos digitales pueden ayudar con el vocabulario (2021)](https://doi.org/10.17507/tpls.1102.01)
- [El efecto de generación: revisión de 86 estudios](https://doi.org/10.3758/BF03193441)
- [Reconocimiento de palabras en jugadores de Scrabble de competición, Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [BPS Research Digest: comparación de campeones de Scrabble y de crucigramas](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)`,
      },
    ],
    backToBlog: 'Volver al Blog',
    playDaily: 'Desafío Diario',
    startPracticing: 'Practicar',
  },
  ru: {
    title: 'Я играл в словесные игры каждый день целый год. Вот что произошло на самом деле.',
    heading: 'Стоит ли играть в словесные игры каждый день? Что говорят исследования',
    subtitle: 'Спойлер: исследования осторожнее заголовков.',
    category: 'Исследование',
    readTime: 'Время чтения: 10 минут',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх, словарном запасе и изучении языков.',
    sections: [
      {
        content: `Я очень люблю искать слова в перемешанных буквах. От раунда в день я бы не отказался, даже если бы кто-то доказал, что пользы от него никакой, и лучше сразу сказать: то, что мне это нравится, ничего не доказывает. Один довольный игрок — это не исследование.

С наукой другое дело. Изучали кроссворды, экспертов по Scrabble и обучающие игры, и некоторые работы очень увлекательны. Другие цитируют ради того, чего в них никогда не было. Разберемся, что нашли ученые, насколько этому можно верить и где начинается маркетинг.`,
      },
      {
        title: 'Большое исследование, стоящее за заголовками',
        content: `В 2019 году исследователи из Эксетерского университета и Королевского колледжа Лондона опубликовали [работу о 19 078 людях в возрасте от 50 до 93 лет](https://doi.org/10.1002/gps.5033) в журнале International Journal of Geriatric Psychiatry. Участники рассказали, как часто решают словесные головоломки, а потом прошли онлайн-тесты на мышление и память.

Чем чаще люди решали головоломки, тем лучше в среднем были результаты. По [сообщению университета](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html), любители головоломок справлялись с тестом на грамматическое мышление как люди примерно на десять лет моложе, а с тестом на кратковременную память как люди примерно на восемь лет моложе.

Цифры впечатляют, но к ним нужна большая сноска. Это снимок одного момента. Людей опросили и протестировали примерно в одно время, а потом сравнили тех, кто решает головоломки, с теми, кто не решает. Никому не давали год кроссвордов, чтобы посмотреть, что изменится. Сами авторы пишут, что нужны новые исследования, чтобы понять, могут ли головоломки влиять на мышление с годами.

Честное прочтение такое: любители головоломок старше 50 обычно хорошо проходят эти тесты. Почему, пока неизвестно.`,
      },
      {
        title: 'Вопрос о деменции',
        content: `Статьи о словесных играх рано или поздно приходят к одному утверждению: «Словесные игры предотвращают деменцию!» Обычно с восклицательным знаком и стоковой фотографией улыбающегося пожилого человека.

Доктор Энн Корбетт, одна из ведущих исследовательниц из Эксетера, была гораздо осторожнее. По ее словам, нельзя утверждать, что такие головоломки обязательно снижают риск деменции в пожилом возрасте. При этом работа подтверждает прежние данные о том, что регулярные головоломки со словами и числами помогают мозгу дольше работать лучше.

И она права в своей осторожности. Исследование показывает, что две вещи встречаются вместе, но не говорит, какая была первой. Может быть, головоломки поддерживают остроту ума. Может быть, людям с острым умом нравятся головоломки. А может, и то и другое идет от чего-то третьего: от долгой учебы или свободного времени.

Возможно, это немного разочаровывает. Но я лучше передам слова ученых, чем повторю приятное обещание, которое какой-то блог придумал ради кликов. Если тебя беспокоит память, своя или родителей, поговори с врачом.`,
      },
      {
        title: 'Кроссворды против приложений для тренировки мозга',
        content: `Это уже ближе к настоящей проверке: участников распределили по группам, сами они не выбирали.

Исследователи из Колумбийского университета и Университета Дьюка взяли [107 пожилых людей с легким когнитивным нарушением](https://doi.org/10.1056/EVIDoa2200121) и разделили их на две группы. Одни решали кроссворды на компьютере, другие играли в компьютерные игры, созданные для тренировки мышления. Все интенсивно занимались 12 недель, потом было несколько дополнительных занятий. На 78-й неделе группа кроссвордов немного улучшила результат в главном тесте, а группа игр немного ухудшила.

Доктор Д. П. Девананд из Колумбийского университета сказал в [сообщении университета](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment), что польза была видна и в повседневных делах, а признаки уменьшения объема мозга на МРТ позволяют считать эффект клинически значимым.

Теперь об ограничениях. Испытание было маленьким, разница между группами тоже. У всех участников уже были трудности с памятью или мышлением, поэтому о здоровом тридцатилетнем человеке с телефоном оно ничего не говорит. Группы, которая не занималась бы вообще ничем, тоже не было, и мы не знаем, что случилось бы без занятий. Авторы сами хотят повторить опыт с такой группой.

Результат мне все равно нравится. Кроссворд — вещь дешевая, старая и немного пыльная, а против специально созданных программ выступил достойно.`,
      },
      {
        title: 'Кому это помогает больше всего?',
        content: `В том же испытании есть деталь, которую часто теряют. У людей на более ранней стадии кроссворды и игры помогали примерно одинаково. Преимущество кроссвордов проявилось у тех, у кого нарушение зашло дальше.

[Отдельный анализ Техасского университета A&M 2024 года](https://www.sciencedaily.com/releases/2024/09/240910155904.htm) охватил данные 5932 человек от 50 лет с легким когнитивным нарушением. У тех, кто больше других занимался словесными играми, чтением и хобби, когнитивные показатели были стабильно выше. Никто не говорил им, что делать, поэтому возникает тот же вопрос: помогли занятия или тем, кто чувствовал себя лучше, просто хватало на них сил?

А что с игроками помоложе? Эти три работы не о них. Если тебе 25 и ты надеешься на более острый ум, ничто из сказанного выше его не обещает. Лучше ты станешь играть в саму игру, потому что именно ее и тренируешь. Для хобби вполне честная сделка.`,
      },
      {
        title: 'Почему слова из игры запоминаются',
        content: `Это, пожалуй, мой любимый уголок науки.

[Обзор 17 работ 2021 года](https://doi.org/10.17507/tpls.1102.01) об изучении иностранных слов через игры задался вопросом, чем игра полезна для словарного запаса. Ответом стал список довольно обычных вещей: мотивация, повторение, обратная связь, интерактивность и встреча со словом в разных видах. Хорошая игра просто собирает многое из этого вместе.

Есть и более старая идея, эффект генерации. То, что ты придумал или вывел сам, обычно запоминается лучше, чем то, что ты просто прочитал. [Обзор 86 исследований](https://doi.org/10.3758/BF03193441) оценил преимущество почти в половину стандартного отклонения, и это немало. Там изучали память, а не игры, но выудить слово из кучи букв тоже значит создать его самому.

Как этим пользоваться? Если игра показала незнакомое слово, сразу посмотри, что оно значит. Скажи с ним вслух одно предложение. Запиши и на следующий день попробуй вспомнить, не подглядывая. Игра знакомит тебя со словом, а чтобы его запомнить, нужны эти лишние полминуты.`,
      },
      {
        title: 'Что меняет практика и как это попробовать',
        content: `Чего ждать, если играешь часто? Самые ясные данные дают люди, которые играют гораздо больше любого из нас.

[Исследование игроков в Scrabble, выступающих на турнирах](https://doi.org/10.3758/s13421-011-0137-5), показало, что они узнают слова немного иначе. Они меньше опираются на значение и больше на внешний вид слова, а слова, написанные вертикально, читают быстрее других. Во всем, что игра не тренирует, они мало отличались от остальных. С этим связано и другое: [многие игроки в Scrabble признаются](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions), что не знают значения многих своих слов. Они просто знают, что слово засчитают.

Этот же навык можно развивать маленькими шагами:

Сначала ищи сочетания букв. «СТ», «ПРО», «ОСТЬ» и «ЕНИЕ» — готовые детали, и сетка из 16 букв проще, когда видишь в ней пять или шесть частей.

Читай задом наперед и по диагонали. По привычке мы ведем взгляд слева направо и пропускаем остальное.

Растягивай найденные слова. Из слова ЛЕС получаются ЛЕСА, ЛЕСОК и ЛЕСНОЙ, если нужные буквы рядом.

После раунда просмотри пропущенные слова и выбери два. Два запомнить легко, двадцать уже похоже на домашнее задание.

Если любопытно, записывай счет несколько недель, как игровой дневник. Очки сильно прыгают от поля к полю, и одна удачная сетка почти ничего не доказывает.`,
      },
      {
        title: 'Недостатки',
        content: `У словесных игр есть пределы, и о некоторых легко забыть.

Они не заменяют физические упражнения. Никакой кроссворд не сделает работу прогулки. Общения они тоже не заменят, хотя игра вдвоем уже ближе к делу. И плохой сон они точно не исправят.

Если игра вызывает стресс, поменяй то, как ты играешь. Забудь на неделю про рейтинг или открой тренировочный раунд вместо ежедневного. Хобби, которое портит настроение до завтрака, со своей задачей не справляется.

И еще есть «ну последний раунд». Очень легко засидеться допоздна в погоне за рекордом, а утром недосып ты заметишь быстрее, чем вспомнишь счет. Реши, когда остановишься, еще до начала.

И не верь тем, кто продает игру как лекарство, в том числе сайтам со словесной игрой. Например, этому.`,
      },
      {
        title: 'Так что, стоит ли играть каждый день?',
        content: `Да, думаю, стоит, если тебе нравится.

Наука дает несколько скромных поводов. Люди старшего возраста, которые часто решают словесные головоломки, обычно хорошо проходят тесты на мышление. В одном небольшом испытании кроссворды оказались чуть лучше компьютерных игр для людей с легким нарушением. Игры могут помочь учить слова. Обещания насчет твоего мозга из этого не складывается, и с моей стороны было бы глупо его давать.

Главная причина проще: пять минут чего-то немного сложного и при этом веселого. Не все нуждается в оправдании нейронаукой.

Так что сыграй сегодняшнюю доску, если хочется, посмотри значение одного незнакомого слова и иди ужинать.`,
      },
      {
        content: `Источники:
- [PROTECT: словесные головоломки и когнитивные функции у людей от 50 до 93 лет, International Journal of Geriatric Psychiatry (2019)](https://doi.org/10.1002/gps.5033)
- [Эксетерский университет: пресс-релиз об исследовании (2019)](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [Кроссворды и компьютерные игры при легком когнитивном нарушении, NEJM Evidence (2022)](https://doi.org/10.1056/EVIDoa2200121)
- [Columbia Psychiatry: сообщение об испытании с кроссвордами](https://www.columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment)
- [Texas A&M: занятия и когнитивные функции у 5932 пожилых людей, ScienceDaily (2024)](https://www.sciencedaily.com/releases/2024/09/240910155904.htm)
- [Rasti-Behbahani: почему цифровые игры могут помогать учить слова (2021)](https://doi.org/10.17507/tpls.1102.01)
- [Эффект генерации: обзор 86 исследований](https://doi.org/10.3758/BF03193441)
- [Узнавание слов у турнирных игроков в Scrabble, Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [BPS Research Digest: сравнение чемпионов по Scrabble и по кроссвордам](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)`,
      },
    ],
    backToBlog: 'Вернуться к блогу',
    playDaily: 'Слово дня',
    startPracticing: 'Практика',
  },
};
