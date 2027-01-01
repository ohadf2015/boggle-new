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
    title: 'Why You Can\'t Stop Playing Word Games: What the Research Says',
    subtitle: 'Dopamine, flow, unfinished business and leaderboards: what research says about "just one more round," and which famous explanation falls apart.',
    category: 'Psychology',
    readTime: '8 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `Picture it. It's well past midnight, the alarm is set for early, and your phone is the only light in the room. You're hunched over a 4x4 grid of letters like Gollum cradling the One Ring.

"Just one more round," you whisper to absolutely no one.

You said that four rounds ago.

If this sounds familiar, congratulations, you're not broken. Short rounds, a fresh board every time and a list of words you almost found make a loop that is easy to start and annoyingly hard to leave. To me it feels different from doomscrolling Instagram or binge-watching Netflix.

It feels... productive? Wholesome? Like you're doing something good for yourself even as your alarm clock inches closer?

So what is going on, beyond the vague "it's fun" explanation? This article goes through the studies people usually quote. Some hold up, some were never about games at all, and one famous effect mostly fell apart when researchers pooled the evidence.`,
      },
      {
        title: 'Dopamine: what uncertainty does',
        content: `Dopamine is the obvious starting point. You've probably heard it called the "pleasure chemical," but that label leaves out a lot. Part of its story is about waiting for a reward that may or may not come.

The study I find most useful here recorded dopamine neurons in monkeys. [In that 2003 experiment](https://doi.org/10.1126/science.1077349), some of the activity built up gradually while the animals waited for a possible reward, and how strong it was depended on how uncertain the reward was. Those were monkeys waiting for a reward in a lab, not people playing Boggle, so treat the jump to word games as my guess and not as a finding.

Still, it's a guess that matches how a round feels. You see a cluster: T, R, A, I... could that be TRAIN? You trace the path... N is right there. Five letters. Lovely.

The devious part: you never know when you'll find the next word. Sometimes they come in rapid clusters, BAT, CAT, CHAT, boom boom boom. Other times you stare for thirty seconds seeing nothing, and then a long word appears diagonally and the whole board looks different.

Psychologists have a name for rewards that arrive after an unpredictable number of tries: a variable ratio schedule. Slot machines are the textbook example. A letter grid shares the unpredictable part, with one big difference: looking harder, and knowing more words, actually helps. If you want the suspense without losing the evening, decide how many boards you'll play before you open the first one.

Evolution did not prepare us for 4x4 letter grids.`,
      },
      {
        title: 'Flow: when time disappears',
        content: `Ever looked up from a word game and realized an hour has passed? There's a word for being that absorbed: flow.

The psychologist Mihaly Csikszentmihalyi made the idea famous with his book Flow: The Psychology of Optimal Experience (1990). He described being so absorbed in an activity that you lose track of time and stop thinking about yourself.

Flow depends on balance: the challenge has to be just hard enough. Too easy and you get bored. Too hard and you get frustrated. The sweet spot is where the task asks for about as much skill as you have.

I think word games land there easily. A 4x4 grid can hold hundreds of words, from trivially easy (AT, TO, IN) to fiendishly difficult (that eight-letter word winding around the edge). Nobody tells you which ones to go for, so you set your own difficulty as you play. The easy words keep you feeling competent. The hard ones keep you looking.

You can nudge that balance yourself. If you're bored, ignore everything under five letters for a round. If you're stuck and grumpy, go back to short words and plurals until the board opens up again. A bigger grid or a shorter timer changes the difficulty too.

Flow is also why "just one more round" is so easy to say. A round is short, the next grid is one tap away, and you're still in the mood from the last one. If you want to stop, the gap between rounds is the moment to do it. Put the phone down before the next board loads, because once it's on screen you've already started looking for words.`,
      },
      {
        title: 'The Zeigarnik effect: the famous explanation that didn\'t hold up',
        content: `Here's the story you'll find in almost every article on this subject. In the 1920s the psychologist Bluma Zeigarnik became interested in waiters who seemed to remember open orders and forget them once the bill was paid. From that came the Zeigarnik effect: unfinished tasks stick in memory better than finished ones.

It's a great story. The trouble is that it doesn't hold up. [A 2025 meta-analysis](https://doi.org/10.1057/s41599-025-05000-w) pooled the studies on it and found no memory advantage for unfinished tasks. So if you read that missed words haunt you because your brain stores unfinished business more deeply, you can cross that one out.

The same analysis did find something else: people have a general tendency to go back to a task that was interrupted. That's known as the Ovsiankina effect, and it fits word games better anyway.

"QUANTUM was on that board?! I saw the Q-U-A! Why didn't I see it?!"

When a round ends and the game shows you every word you missed, the board feels unfinished. You don't need special memory for that. You only need the itch to go back, and the next round is right there.

My suggestion is to use the list of missed words as an ending instead of a beginning. Pick one word you didn't know, look up what it means, and say it in a sentence. That finishes the board in a way that another round never will, because the next board comes with its own list of missed words.`,
      },
      {
        title: 'Social comparison: the leaderboard effect',
        content: `Humans like to compare. Leon Festinger described it in [his 1954 theory of social comparison](https://doi.org/10.1177/001872675400700202): when we want to know how good we are at something and there's no clear yardstick, we measure ourselves against other people.

A leaderboard hands you that yardstick. Finding 30 words was fine until you saw that your friend found 34. Now you want to climb from 7th place to 5th.

There's some brain research on comparison too. [A 2007 study](https://doi.org/10.1126/science.1145876) paid people for a simple task while scanning their brains, and the response in the ventral striatum, a region involved in reward, changed depending on how much the other person was paid. The same payment counted differently next to somebody else's. That was about money, and nobody in the scanner was playing a word game, but anyone who has come second by one word will recognise the feeling.

So a round offers two kinds of suspense at once: will I find the word, and will it be enough? I think of it as a suspense sandwich.

Daily challenges add one more layer. Everyone gets the same board on the same day, so there's something to talk about afterwards. If the ranking starts to spoil your mood, compare yourself with your own last week, or swap favourite words with a friend instead of scores.`,
      },
      {
        title: 'The "aha" moment: why finding words feels so good',
        content: `There's a specific instant when you spot a word, especially a long one, where everything clicks. Researchers call it insight, and it's one of the better studied parts of this story.

[A 2004 study](https://doi.org/10.1371/journal.pbio.0020097) measured brain activity while people solved verbal problems. When the answer arrived as an insight, there was a sudden burst of high-frequency activity over the right temporal lobe, starting about 0.3 seconds before the solution. [A 2020 study](https://doi.org/10.1016/j.neuroimage.2020.116757) comes even closer to our subject, because its participants were solving anagrams. It reported a reward signal linked to insight.

That matches my experience of the game. Finding "AT" is recognition. Finding "ATMOSPHERE" winding across a big board is a small event.

There's a memory angle as well, called the generation effect. Across [86 studies](https://doi.org/10.3758/BF03193441), people remembered material they had produced themselves better than material they had only read, by almost half a standard deviation. Word games weren't the topic of that review, but it's a good argument for searching a little longer before you look at the answers.

One way to get more of those moments: when you feel stuck, stop going letter by letter. Look at the board from the other side, start from an unusual letter, or look for an ending such as -ING or -ER and work backwards.`,
      },
      {
        title: 'When "addictive" becomes a problem',
        content: `Uncertain rewards, absorption, unfinished boards, other people's scores. Some of the same ingredients turn up in slot machines and social media feeds, so it's fair to ask when a word game habit stops being funny.

I use the word "addiction" loosely in this article, the way people do about chocolate. My own test is interference. Does the game regularly take something you value more, such as sleep, work, or time with people you love? Playing for an hour because you're enjoying yourself is fine. Playing until 3am before an early meeting because you can't stop is worth examining. If you're curious about how apps in general are built to hold on to us, Adam Alter, a marketing professor at NYU, wrote a whole book about it: Irresistible (2017).

Word games do have a few things going for them. Rounds are short and they end. There's no infinite scroll, and no lost money to win back.

A few simple limits help: set a number of rounds and not a number of minutes, keep the phone out of bed, and treat the daily challenge as one and done.

If missed words bother you for hours, if you feel anxious when you can't play, or if the game keeps getting in the way of sleep, work or relationships and you can't change that on your own, talk to a doctor or a mental health professional. That's what they're there for.`,
      },
      {
        title: 'Is it at least a better habit than scrolling?',
        content: `I think so, but that's an opinion, so here's what it rests on.

When I scroll, things happen to me. When I play, I have to do something: look, guess, test, reject, try again. A few rounds also give you a fair chance of meeting a word you didn't know. For me that's reason enough.

What I can't tell you is that it protects your brain. The study people usually quote is [a trial in NEJM Evidence](https://doi.org/10.1056/EVIDoa2200121) from 2022. It compared crosswords with computer games in 107 people who already had mild cognitive impairment. They trained intensively for 12 weeks, with booster sessions later. At week 78 the crossword group had improved slightly on a cognitive test, while the games group had got slightly worse. It was a small trial with a small difference, there was no untreated group to compare with, and the participants weren't healthy players. It's an interesting result for that group of patients. It doesn't show that a letter grid will keep you or me sharp.

So play because you like it. If you also learn that QUOIN is a word, good for you.

And when it's late and you're sure there's a seven-letter word hiding in that grid? It can wait. Tomorrow's board will have one of its own.`,
      },
      {
        content: `Sources:
- [Fiorillo, Tobler & Schultz: dopamine neurons and uncertain rewards, Science (2003)](https://doi.org/10.1126/science.1077349)
- [Meta-analysis of the Zeigarnik and Ovsiankina effects: Humanities and Social Sciences Communications (2025)](https://doi.org/10.1057/s41599-025-05000-w)
- [Festinger: A Theory of Social Comparison Processes, Human Relations (1954)](https://doi.org/10.1177/001872675400700202)
- [Fliessbach and colleagues: social comparison and the ventral striatum, Science (2007)](https://doi.org/10.1126/science.1145876)
- [Jung-Beeman and colleagues: solving verbal problems with insight, PLoS Biology (2004)](https://doi.org/10.1371/journal.pbio.0020097)
- [Oh and colleagues: insight and reward while solving anagrams, NeuroImage (2020)](https://doi.org/10.1016/j.neuroimage.2020.116757)
- [Meta-analysis of the generation effect, 86 studies: Memory & Cognition (2007)](https://doi.org/10.3758/BF03193441)
- [Crosswords and computer games in mild cognitive impairment: NEJM Evidence (2022)](https://doi.org/10.1056/EVIDoa2200121)`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Daily Challenge',
    practice: 'Practice',
  },
  he: {
    title: 'למה אתם לא מצליחים להפסיק לשחק משחקי מילים: מה המחקר אומר',
    subtitle: 'דופמין, זרימה, עניינים לא גמורים וטבלאות מובילים: מה המחקר אומר על "עוד סיבוב אחד", ואיזה הסבר מפורסם מתפרק בדרך.',
    category: 'פסיכולוגיה',
    readTime: 'זמן קריאה: 9 דקות',
    authorName: 'Ohad Fisher',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `דמיינו את זה: כבר הרבה אחרי חצות, השעון מכוון למוקדם, והאור היחיד בחדר מגיע מהטלפון. אתם כפופים מעל לוח אותיות 4x4 כמו גולום שמחבק את הטבעת.

"עוד סיבוב אחד", אתם לוחשים לאף אחד.

אמרתם את זה גם לפני ארבעה סיבובים.

אם זה נשמע לכם מוכר, הכול בסדר איתכם. סיבובים קצרים, לוח חדש בכל פעם ורשימה של מילים שכמעט מצאתם: קל מאוד להיכנס ללולאה הזו וקשה לצאת ממנה. אצלי זה מרגיש אחרת מגלילה באינסטגרם או מבינג' בנטפליקס.

זה מרגיש... פרודוקטיבי? בריא? כאילו אתם עושים משהו טוב לעצמכם גם כשהצלצול של השעון המעורר מתקרב?

אז מה קורה כאן, מעבר להסבר המעורפל של "זה כיף"? המאמר הזה עובר על המחקרים שכולם מצטטים בנושא. חלקם מחזיקים, חלקם בכלל לא עסקו במשחקים, ואפקט מפורסם אחד התפרק כמעט לגמרי כשחוקרים אספו את כל הראיות יחד.`,
      },
      {
        title: 'דופמין: מה חוסר ודאות עושה לנו',
        content: `בואו נתחיל עם הגדול: דופמין.

בטח שמעתם שדופמין הוא "כימיקל ההנאה". הכינוי הזה מפספס הרבה. חלק מהסיפור שלו קשור להמתנה לפרס שאולי יגיע ואולי לא.

המחקר שהכי עזר לי להבין את זה נעשה בקופים. [בניסוי מ-2003](https://doi.org/10.1126/science.1077349) החוקרים הקליטו תאי עצב של דופמין, וראו שחלק מהפעילות עולה בהדרגה בזמן שהקוף מחכה לפרס אפשרי. עוצמת העלייה הייתה תלויה במידת אי-הוודאות. אלה היו קופים במעבדה ולא אנשים מול לוח אותיות, אז המעבר מכאן למשחקי מילים הוא ניחוש שלי ולא ממצא.

ובכל זאת, הניחוש הזה מתאים לאיך שסיבוב מרגיש. אתם סורקים את הלוח ורואים צביר: מ, ש, ח... אולי משחק? עוקבים אחרי הנתיב, והנה ק, ממש שם. ארבע אותיות. איזה יופי.

והנה החלק הערמומי: אתם אף פעם לא יודעים מתי תמצאו את המילה הבאה. לפעמים הן באות במקבצים מהירים: גם, שם, שמש, בום בום בום. ופעמים אחרות אתם בוהים שלושים שניות בלי לראות כלום, ואז "התגלות" מופיעה פתאום באלכסון והלוח כולו נדלק כמו כיכר דיזנגוף בחנוכה.

לפרסים שמגיעים אחרי מספר לא צפוי של ניסיונות יש שם בפסיכולוגיה: חיזוק ביחס משתנה. מכונות מזל הן הדוגמה הקלאסית. ללוח אותיות יש חוסר צפיות דומה, עם הבדל אחד גדול: כאן באמת עוזר להסתכל טוב יותר ולהכיר יותר מילים. אם אתם רוצים את המתח בלי לאבד את כל הערב, החליטו כמה לוחות תשחקו לפני שאתם פותחים את הראשון.

האבולוציה לא הכינה אותנו לרשתות אותיות 4x4.`,
      },
      {
        title: 'מצב זרימה: כשהזמן נעלם',
        content: `קרה לכם שהרמתם את העיניים ממשחק מילים וגיליתם ששעה עברה? לשקיעה כזו יש שם: זרימה.

הפסיכולוג מיהאי צ'יקסנטמיהאי הפך את הרעיון למוכר בספרו "זרימה" (1990). הוא תיאר מצב של ספיגה מוחלטת בפעילות, שבו אתם מאבדים את תחושת הזמן ומפסיקים לחשוב על עצמכם.

זרימה תלויה באיזון: האתגר צריך להיות קשה בדיוק במידה. קל מדי ואתם משתעממים. קשה מדי ואתם מתוסכלים. הנקודה המתוקה היא כשהמשימה דורשת בערך את הכישורים שיש לכם.

נדמה לי שמשחקי מילים מגיעים לשם בקלות. ברשת 4x4 יכולות להסתתר מאות מילים, מקלות במיוחד (אם, גם, לא) ועד למילה בת שמונה אותיות שמתפתלת לאורך השוליים. אף אחד לא אומר לכם אחרי איזו מהן לרדוף, אז אתם קובעים לעצמכם את רמת הקושי תוך כדי משחק. המילים הקלות נותנות תחושה שאתם יודעים מה אתם עושים, והקשות גורמות לכם להמשיך לחפש.

אפשר גם לכוון את האיזון הזה בעצמכם. משעמם? סיבוב אחד בלי מילים קצרות מארבע אותיות. נתקעתם והתעצבנתם? חזרו למילים קצרות ולצורות רבים עד שהלוח נפתח שוב. גם לוח גדול יותר או טיימר קצר יותר משנים את רמת הקושי.

הזרימה היא גם הסיבה שכל כך קל להגיד "עוד סיבוב אחד". הסיבוב קצר, הלוח הבא במרחק נגיעה, ואתם עדיין במצב הרוח של הסיבוב הקודם. אם רוצים לעצור, הרווח בין הסיבובים הוא הזמן. הניחו את הטלפון לפני שהלוח הבא נטען, כי ברגע שהוא על המסך כבר התחלתם לחפש.`,
      },
      {
        title: 'אפקט זייגרניק: ההסבר המפורסם שלא החזיק מעמד',
        content: `את הסיפור הזה תמצאו כמעט בכל כתבה על הנושא. בשנות ה-20 של המאה הקודמת הפסיכולוגית בלומה זייגרניק התעניינה במלצרים שזכרו הזמנות פתוחות ושכחו אותן ברגע ששילמו. משם נולד אפקט זייגרניק: משימות לא גמורות נחרתות בזיכרון טוב יותר ממשימות שהושלמו.

סיפור נהדר. הבעיה היא שהוא לא מחזיק. [מטא-אנליזה מ-2025](https://doi.org/10.1057/s41599-025-05000-w) ריכזה את המחקרים בנושא ולא מצאה שום יתרון בזיכרון למשימות לא גמורות. אז אם קראתם שמילים שפספסתם רודפות אתכם כי המוח שומר עסקים לא גמורים עמוק יותר, את זה אפשר למחוק.

אותה עבודה כן מצאה משהו אחר: לאנשים יש נטייה כללית לחזור למשימה שנקטעה. לזה קוראים אפקט אובסיאנקינה, והוא ממילא מתאים יותר למשחקי מילים.

"קטסטרופה הייתה על הלוח?! ראיתי את ה-ק-ט-ס! למה לא ראיתי את זה?!"

כשהסיבוב נגמר והמשחק מראה לכם את כל המילים שפספסתם, הלוח מרגיש לא גמור. לא צריך בשביל זה זיכרון מיוחד. מספיק החשק לחזור, והסיבוב הבא כבר מחכה.

וגם בלי אפקט מפורסם, יש מילים שמציקות. מי שפספס פעם "אנציקלופדיה" על לוח גדול יודע שאחר כך רואים ספרים עבים בכל מקום.

הצעה שלי: תנו לרשימת המילים שפספסתם להיות סוף ולא התחלה. בחרו מילה אחת שלא הכרתם, בדקו מה היא אומרת, ואמרו משפט איתה. כך הלוח הזה באמת נגמר. עוד סיבוב לא יסגור אותו, כי גם ללוח הבא תהיה רשימה של מילים שפספסתם.`,
      },
      {
        title: 'השוואה חברתית: אפקט טבלת המובילים',
        content: `בני אדם אוהבים להשוות. לאון פסטינגר תיאר את זה ב[תיאוריית ההשוואה החברתית מ-1954](https://doi.org/10.1177/001872675400700202): כשאנחנו רוצים לדעת כמה אנחנו טובים במשהו ואין לנו סרגל ברור, אנחנו מודדים את עצמנו מול אחרים.

טבלת מובילים נותנת לכם בדיוק את הסרגל הזה.

שלושים מילים היו תוצאה מצוינת עד שראיתם שלחבר יש 34. עכשיו צריך לטפס ממקום 7 למקום 5. ואם אין מול מי להתחרות, יש תמיד את השיא הקודם שלכם.

יש גם מחקר מוח על השוואה. [במחקר מ-2007](https://doi.org/10.1126/science.1145876) אנשים קיבלו תשלום על משימה פשוטה בזמן סריקת מוח, והתגובה בסטריאטום הוונטרלי, אזור שקשור לתגמול, השתנתה לפי הסכום שקיבל האדם השני. אותו תשלום נחווה אחרת ליד תשלום של מישהו אחר. המחקר עסק בכסף, ואף אחד שם לא שיחק במשחק מילים, אבל מי שסיים פעם שני בהפרש של מילה אחת יזהה את ההרגשה.

אז בסיבוב אחד יש שני סוגי מתח: האם אמצא את המילה, והאם זה יספיק. סנדוויץ' של מתח.

האתגר היומי מוסיף עוד שכבה, כי כולם מקבלים אותו לוח באותו יום ויש על מה לדבר אחר כך. נסו לפתוח קבוצת וואטסאפ קטנה לציונים היומיים. קצת עקיצות זה חלק מהכיף. ואם הדירוג מתחיל לקלקל לכם את מצב הרוח, השוו את עצמכם לשבוע שעבר, או שלחו לחברים את המילה היפה ביותר שמצאתם במקום את הניקוד.`,
      },
      {
        title: 'רגע ה"אהה!": למה למצוא מילים מרגיש כל כך טוב',
        content: `יש רגע ספציפי שבו אתם מזהים מילה, במיוחד ארוכה, והכול מתחבר. חוקרים קוראים לזה תובנה, וזה אחד החלקים שנחקרו יותר בסיפור הזה.

[מחקר מ-2004](https://doi.org/10.1371/journal.pbio.0020097) מדד פעילות מוחית אצל אנשים שפתרו בעיות מילוליות. כשהפתרון הגיע כתובנה, נרשם פרץ פתאומי של פעילות בתדר גבוה מעל האונה הטמפורלית הימנית, בערך 0.3 שניות לפני הפתרון. [מחקר מ-2020](https://doi.org/10.1016/j.neuroimage.2020.116757) קרוב עוד יותר לענייננו, כי המשתתפים בו פתרו אנגרמות. הוא דיווח על אות תגמול שקשור לתובנה.

זה מתאים למה שאני מרגיש במשחק. למצוא "גם" זה זיהוי. למצוא "אנציקלופדיה" שמתפתלת לרוחב לוח גדול זה כבר אירוע קטן.

יש כאן גם עניין של זיכרון, שנקרא אפקט ההפקה. [בסקירה של 86 מחקרים](https://doi.org/10.3758/BF03193441) אנשים זכרו חומר שהפיקו בעצמם טוב יותר מחומר שרק קראו, בהפרש של כמעט חצי סטיית תקן. הסקירה לא עסקה במשחקי מילים, אבל היא סיבה טובה לחפש עוד קצת לפני שמציצים בתשובות.

אולי בגלל זה משחקי מילים מספקים אותי יותר מטריוויה אמריקאית. בטריוויה התשובה מוצגת לכם ואתם בוחרים אותה. במשחק מילים אתם שולפים אותה מתוך רעש.

נתקעתם? הפסיקו לעבור אות אחרי אות. הסתכלו על הלוח מהצד השני, התחילו מאות נדירה, או חפשו סיומת כמו ־ות או ־ים ולכו אחורה ממנה.`,
      },
      {
        title: 'בריא או לא בריא: מתי ההתלהבות הופכת לבעיה',
        content: `בואו נדבר על הצד הפחות נעים.

פרסים לא ודאיים, שקיעה במשחק, לוחות לא גמורים, ציונים של אחרים. חלק מהמרכיבים האלה נמצאים גם במכונות מזל וברשתות חברתיות, אז הוגן לשאול מתי ההרגל מפסיק להיות מצחיק.

במאמר הזה אני משתמש במילה "התמכרות" בחופשיות, כמו שאומרים על שוקולד. המבחן שלי הוא הפרעה: האם המשחק לוקח לכם בקביעות משהו שחשוב לכם יותר, כמו שינה, עבודה או זמן עם אנשים שאתם אוהבים? מי שרוצה לקרוא על הדרך שבה אפליקציות בנויות להחזיק בנו ימצא ספר שלם על זה, Irresistible (2017) של אדם אלטר, פרופסור לשיווק באוניברסיטת ניו יורק.

למשחקי מילים יש כמה יתרונות. הסיבובים קצרים ויש להם סוף. אין גלילה אינסופית, ואין כסף שהפסדתם ואתם מנסים להחזיר.

כמה גבולות פשוטים שאפשר לנסות:
- לא משחקים במיטה
- קובעים מגבלת סיבובים, לא מגבלת זמן (שלושה סיבובים, ואז עוצרים)
- האתגר היומי הוא "אחד וגמרנו"
- הרגשתם את הדחף ל"עוד סיבוב אחד" יותר מפעמיים? מניחים את הטלפון

סביר שתפרו אותם מדי פעם. אבל כשהגבול מוגדר, לפחות תשימו לב שחציתם אותו.

ואם מילים שפספסתם מטרידות אתכם שעות, אם אתם חרדים כשאי אפשר לשחק, או אם המשחק פוגע בשינה, בעבודה או בקשרים ואתם לא מצליחים לשנות את זה לבד, דברו עם רופא או עם איש מקצוע בתחום בריאות הנפש.`,
      },
      {
        title: 'אז זה לפחות הרגל טוב יותר מגלילה?',
        content: `לדעתי כן. אבל זו דעה, אז הנה על מה היא נשענת.

כשאני גולל, דברים קורים לי. כשאני משחק, אני צריך לעשות משהו: להסתכל, לנחש, לבדוק, לפסול, לנסות שוב. אחרי כמה סיבובים יש סיכוי טוב שאצא עם מילה שלא הכרתי. אחרי שעה של סרטונים, הרבה פחות. מבחינתי זו סיבה מספיקה.

מה שאני לא יכול להגיד לכם הוא שזה שומר על המוח.

המחקר שבדרך כלל מצטטים הוא [ניסוי שהתפרסם ב-NEJM Evidence](https://doi.org/10.1056/EVIDoa2200121) ב-2022. הוא השווה בין תשבצים למשחקי מחשב אצל 107 אנשים שכבר הייתה להם ירידה קוגניטיבית קלה. הם התאמנו באופן אינטנסיבי 12 שבועות, עם מפגשי חיזוק בהמשך. בשבוע ה-78 קבוצת התשבצים השתפרה מעט במבחן קוגניטיבי, וקבוצת המשחקים הידרדרה מעט. זה היה ניסוי קטן עם הבדל קטן, לא הייתה בו קבוצה בלי טיפול, והמשתתפים לא היו שחקנים בריאים. זו תוצאה מעניינת עבור החולים האלה. היא לא מראה שלוח אותיות ישמור עליכם או עליי חדים.

אז תשחקו כי אתם נהנים. ואם בדרך למדתם מילה חדשה, הרווחתם.

ואם אתם מתלבטים בין עוד רבע שעה של סרטונים לבין לוח אחד, אני הייתי הולך על הלוח. אחד. בערך.

ואם כבר מאוחר ואתם בטוחים שמסתתרת בלוח מילה בת שבע אותיות? היא יכולה לחכות. גם בלוח של מחר תהיה אחת.`,
      },
      {
        content: `מקורות:
- [פיורילו, טובלר ושולץ: תאי דופמין ותגמול לא ודאי, Science (2003)](https://doi.org/10.1126/science.1077349)
- [מטא-אנליזה על אפקט זייגרניק ואפקט אובסיאנקינה: Humanities and Social Sciences Communications (2025)](https://doi.org/10.1057/s41599-025-05000-w)
- [פסטינגר: תיאוריה של תהליכי השוואה חברתית, Human Relations (1954)](https://doi.org/10.1177/001872675400700202)
- [פליסבך ושותפיו: השוואה חברתית והסטריאטום הוונטרלי, Science (2007)](https://doi.org/10.1126/science.1145876)
- [יונג-בימן ושותפיו: פתרון בעיות מילוליות בתובנה, PLoS Biology (2004)](https://doi.org/10.1371/journal.pbio.0020097)
- [Oh ושותפיו: תובנה ותגמול בפתרון אנגרמות, NeuroImage (2020)](https://doi.org/10.1016/j.neuroimage.2020.116757)
- [מטא-אנליזה של 86 מחקרים על אפקט ההפקה: Memory & Cognition (2007)](https://doi.org/10.3758/BF03193441)
- [תשבצים ומשחקי מחשב בירידה קוגניטיבית קלה: NEJM Evidence (2022)](https://doi.org/10.1056/EVIDoa2200121)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'אתגר יומי',
    practice: 'תרגול',
  },
  sv: {
    title: 'Varför du inte kan sluta spela ordspel: vad forskningen säger',
    subtitle: 'Dopamin, flow, oavslutade bräden och topplistor: vad forskningen säger om "bara en runda till", och vilken berömd förklaring som faller ihop.',
    category: 'Psykologi',
    readTime: '11 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `Tänk dig scenen: klockan är långt över midnatt, väckarklockan är ställd på tidigt och det enda ljuset i rummet kommer från telefonen. Du sitter böjd över ett 4x4-rutnät av bokstäver som Gollum över sin ring.

"Bara en runda till", viskar du till absolut ingen.

Det sa du för fyra rundor sedan också.

Om det här låter bekant är det inget fel på dig. Korta rundor, ett nytt bräde varje gång och en lista med ord du nästan hittade: det är lätt att kliva in i den loopen och irriterande svårt att kliva ur. För mig känns det annorlunda än att doomscrolla Instagram eller sträcktitta på Netflix.

Det känns... produktivt? Hälsosamt? Som om du gör något bra för dig själv även när väckarklockan kryper närmare?

Vad är det som händer, bortom den vaga förklaringen "det är kul"? Den här artikeln går igenom studierna som brukar citeras i ämnet. Några håller, några handlade aldrig om spel över huvud taget, och en berömd effekt föll nästan helt ihop när forskare lade samman all evidens.`,
      },
      {
        title: 'Dopamin: vad ovissheten gör',
        content: `Vi börjar med det stora: dopamin.

Du har förmodligen hört dopamin beskrivas som "njutningskemikalien". Det namnet missar en hel del. En del av historien handlar om att vänta på en belöning som kanske kommer, kanske inte.

Studien som hjälpte mig mest gjordes på apor. [I experimentet från 2003](https://doi.org/10.1126/science.1077349) registrerade forskarna dopaminceller och såg att en del av aktiviteten steg gradvis medan djuren väntade på en möjlig belöning. Hur stark den blev berodde på hur oviss belöningen var. Det var apor i ett labb och inte människor framför ett bokstavsrutnät, så steget till ordspel är min gissning och inget forskningsresultat.

Men gissningen stämmer med hur en runda känns.

Du ser ett kluster: S, T, A, R... kan det vara STARK? Du följer vägen... K är precis där! Fem bokstäver. Underbart.

Och här är det luriga: du vet aldrig när du hittar nästa ord. Ibland kommer de i snabba kluster: OM, ROM, MOR, bom bom bom. Andra gånger stirrar du i trettio sekunder utan att se något, och sedan dyker KATASTROFAL upp på diagonalen och hela brädet lyser som Sergels torg på nyårsafton.

Psykologer har ett namn på belöningar som kommer efter ett oförutsägbart antal försök: variabel kvotförstärkning. Spelautomater är skolexemplet. Ett bokstavsrutnät har samma oförutsägbarhet, med en stor skillnad: här hjälper det faktiskt att titta noggrannare och att kunna fler ord. Vill du ha spänningen utan att förlora hela kvällen, bestäm hur många bräden du ska spela innan du öppnar det första.

Evolutionen har inte förberett oss på bokstavsrutnät i 4x4.`,
      },
      {
        title: 'Flow: när tiden försvinner',
        content: `Har du någonsin tittat upp från ett ordspel och insett att en timme har gått? Det finns ett ord för att vara så uppslukad: flow.

Psykologen Mihaly Csikszentmihalyi gjorde idén känd med sin bok Flow (1990). Han beskrev hur man kan gå upp så helt i en aktivitet att man tappar tidsuppfattningen och slutar tänka på sig själv.

Flow handlar om balans: utmaningen måste vara precis lagom svår. För lätt och du blir uttråkad. För svår och du blir frustrerad. Det bästa läget är när uppgiften kräver ungefär den skicklighet du har.

Jag tycker att ordspel hamnar där av sig själva.

Ett 4x4-rutnät kan innehålla hundratals ord, från trivialt lätta (OM, PÅ, EN) till det där åttabokstavsordet som ringlar sig längs kanten. Ingen säger åt dig vilka du ska jaga, så du ställer in svårigheten själv medan du spelar. De lätta orden gör att du känner dig duktig. De svåra gör att du fortsätter leta.

Du kan också skruva på balansen själv. Är du uttråkad, strunta i allt under fem bokstäver en runda. Sitter du fast och blir sur, gå tillbaka till korta ord och pluralformer tills brädet öppnar sig igen.

Flow är också skälet till att det är så lätt att säga "bara en runda till". Rundan är kort, nästa bräde är ett tryck bort och du är kvar i stämningen från den förra. Vill du sluta är glappet mellan rundorna rätt tillfälle. Lägg ner telefonen innan nästa bräde laddas, för när det väl syns har du redan börjat leta.`,
      },
      {
        title: 'Zeigarnikeffekten: den berömda förklaringen som inte höll',
        content: `Den här historien finns i nästan varje artikel om ämnet. På 1920-talet blev psykologen Bluma Zeigarnik intresserad av servitörer som kom ihåg öppna beställningar men glömde dem så fort notan var betald. Därifrån kommer Zeigarnikeffekten: oavslutade uppgifter skulle fastna bättre i minnet än färdiga.

Det är en härlig historia. Problemet är att den inte håller. [En metaanalys från 2025](https://doi.org/10.1057/s41599-025-05000-w) lade samman studierna och fann ingen minnesfördel för oavslutade uppgifter. Har du läst att missade ord förföljer dig för att hjärnan lagrar oavslutade ärenden djupare kan du alltså stryka det.

Samma analys fann däremot något annat: människor har en allmän tendens att återuppta en uppgift som avbrutits. Det kallas Ovsiankinaeffekten, och den passar ändå bättre in på ordspel.

"SYMMETRI fanns på det brädet?! Jag såg S-Y-M! Varför såg jag det inte?!"

När rundan är slut och spelet visar alla ord du missade känns brädet oavslutat. Det krävs inget särskilt minne för det. Det räcker med lusten att gå tillbaka, och nästa runda ligger redan där.

Mitt förslag är att låta listan med missade ord bli ett slut och ingen början. Välj ett ord du inte kunde, slå upp vad det betyder och säg en mening med det. Då är brädet avslutat på riktigt. En runda till gör inte det jobbet, för nästa bräde har sin egen lista med missade ord.`,
      },
      {
        title: 'Social jämförelse: topplisteeffekten',
        content: `Människor jämför sig gärna. Leon Festinger beskrev det i [sin teori om social jämförelse från 1954](https://doi.org/10.1177/001872675400700202): när vi vill veta hur bra vi är på något och det saknas en tydlig måttstock, mäter vi oss mot andra.

En topplista ger dig precis den måttstocken.

Trettio ord var ett fint resultat tills du såg att din kompis hade 34. Nu ska du klättra från sjunde till femte plats. Och saknas motståndare finns alltid ditt eget gamla rekord.

Det finns hjärnforskning om jämförelser också. [I en studie från 2007](https://doi.org/10.1126/science.1145876) fick deltagare betalt för en enkel uppgift medan deras hjärnor skannades. Reaktionen i ventrala striatum, ett område som hör ihop med belöning, förändrades beroende på hur mycket den andra personen fick. Studien handlade om pengar och ingen spelade ordspel i skannern, men den som har kommit tvåa med ett enda ord känner nog igen sig.

Så en runda bjuder på två sorters spänning samtidigt: hittar jag ordet, och räcker det? En riktig spänningssmörgås.

Den dagliga utmaningen lägger till ett lager. Alla får samma bräde samma dag, så det finns något att prata om efteråt. Starta gärna en liten gruppchatt för dagens poäng, några gliringar hör till. Börjar rankningen förstöra humöret kan du jämföra dig med din egen förra vecka, eller dela dagens finaste ord i stället för poängen.`,
      },
      {
        title: 'Aha-ögonblicket: därför känns det så bra att hitta ord',
        content: `Det finns ett specifikt ögonblick när du ser ett ord, särskilt ett långt, där allt klickar. Forskare kallar det insikt, och det är en av de mer välstuderade delarna av den här historien.

[En studie från 2004](https://doi.org/10.1371/journal.pbio.0020097) mätte hjärnaktivitet medan människor löste språkliga problem. När svaret kom som en insikt syntes en plötslig skur av högfrekvent aktivitet över höger temporallob, ungefär 0,3 sekunder före lösningen. [En studie från 2020](https://doi.org/10.1016/j.neuroimage.2020.116757) ligger ännu närmare vårt ämne, för där löste deltagarna anagram. Den rapporterade en belöningssignal kopplad till insikt.

Det stämmer med hur jag upplever spelet. Att hitta "OM" är igenkänning. Att hitta "KATASTROFAL" som slingrar sig över ett stort bräde är en liten händelse.

Det finns en minnesvinkel också, genereringseffekten. [I en genomgång av 86 studier](https://doi.org/10.3758/BF03193441) mindes människor sådant de själva tagit fram bättre än sådant de bara läst, med nästan en halv standardavvikelse. Genomgången handlade inte om ordspel, men den är ett bra skäl att leta lite till innan du tittar på svaren.

Vill du få fler sådana ögonblick? Sluta gå bokstav för bokstav när du kör fast. Titta på brädet från andra hållet, utgå från en ovanlig bokstav, eller leta efter en ändelse som -ING eller -AR och arbeta dig bakåt.`,
      },
      {
        title: 'Hälsosamt eller ohälsosamt: när "beroendeframkallande" blir ett problem',
        content: `Ovissa belöningar, uppslukande rundor, oavslutade bräden, andras poäng. En del av samma ingredienser finns i spelautomater och sociala medier, så det är rimligt att fråga när vanan slutar vara rolig.

Jag använder ordet "beroende" löst i den här artikeln, ungefär som folk gör om choklad. Mitt eget test är störning: tar spelet regelbundet något du värderar högre, som sömn, arbete eller tid med dem du tycker om? Den som vill läsa mer om hur appar byggs för att hålla kvar oss kan leta upp Irresistible (2017) av Adam Alter, professor i marknadsföring vid NYU.

Ordspel har några saker som talar för sig. Rundorna är korta och tar slut. Det finns ingen oändlig scrollning och inga förlorade pengar att vinna tillbaka.

Några enkla gränser att prova:
- Spela inte i sängen
- Sätt en rundgräns, inte en tidsgräns (tre rundor, sedan stopp)
- Behandla den dagliga utmaningen som "en och klar"
- Har du känt suget efter "bara en runda till" mer än två gånger, lägg ner telefonen

Du kommer säkert att bryta mot dem ibland. Men när gränserna är uttalade märker du åtminstone att du gör det.

Om missade ord stör dig i timmar, om du får ångest när du inte kan spela, eller om spelet går ut över sömn, arbete eller relationer och du inte får ordning på det själv, prata med en läkare eller psykolog.`,
      },
      {
        title: 'Är det i alla fall en bättre vana än att scrolla?',
        content: `Jag tycker det. Men det är en åsikt, så här är vad den vilar på.

När jag scrollar händer saker med mig. När jag spelar måste jag göra något: titta, gissa, pröva, förkasta, försöka igen. Efter några rundor finns det en rimlig chans att jag har stött på ett ord jag inte kunde. Efter en timmes videoklipp är chansen mindre. Det räcker som skäl för mig.

Vad jag inte kan säga är att det skyddar hjärnan.

Studien som brukar citeras är [en prövning i NEJM Evidence](https://doi.org/10.1056/EVIDoa2200121) från 2022. Den jämförde korsord med datorspel hos 107 personer som redan hade lindrig kognitiv störning. De tränade intensivt i 12 veckor, med uppföljande träningspass senare. Vid vecka 78 hade korsordsgruppen förbättrats något på ett kognitivt test, medan spelgruppen hade försämrats något. Det var en liten studie med en liten skillnad, det fanns ingen obehandlad grupp att jämföra med, och deltagarna var inte friska spelare. Resultatet är intressant för den patientgruppen. Det visar inte att ett bokstavsrutnät håller dig eller mig skarpa.

Så spela för att du tycker om det. Lär du dig ett nytt ord på vägen är det en bonus.

Och om du tvekar mellan en kvart till med videor och ett bräde, så skulle jag ta brädet. Ett. Ungefär.

Och om det är sent och du är säker på att det finns ett sjubokstavsord gömt i rutnätet? Det kan vänta. Morgondagens bräde har ett eget.`,
      },
      {
        content: `Källor:
- [Fiorillo, Tobler och Schultz: dopaminceller och ovissa belöningar, Science (2003)](https://doi.org/10.1126/science.1077349)
- [Metaanalys av Zeigarnik- och Ovsiankinaeffekten: Humanities and Social Sciences Communications (2025)](https://doi.org/10.1057/s41599-025-05000-w)
- [Festinger: teorin om social jämförelse, Human Relations (1954)](https://doi.org/10.1177/001872675400700202)
- [Fliessbach med flera: social jämförelse och ventrala striatum, Science (2007)](https://doi.org/10.1126/science.1145876)
- [Jung-Beeman med flera: språkliga problem och insikt, PLoS Biology (2004)](https://doi.org/10.1371/journal.pbio.0020097)
- [Oh med flera: insikt och belöning vid anagramlösning, NeuroImage (2020)](https://doi.org/10.1016/j.neuroimage.2020.116757)
- [Metaanalys av genereringseffekten, 86 studier: Memory & Cognition (2007)](https://doi.org/10.3758/BF03193441)
- [Korsord och datorspel vid lindrig kognitiv störning: NEJM Evidence (2022)](https://doi.org/10.1056/EVIDoa2200121)`,
      },
    ],
    backToBlog: 'Tillbaka till Bloggen',
    tryDaily: 'Daglig Utmaning',
    practice: 'Öva',
  },
  ja: {
    title: 'ワードゲームがやめられない理由：研究からわかること',
    subtitle: 'ドーパミン、フロー、やり残し、リーダーボード。「あと1ラウンドだけ」について研究が言っていること、そして崩れてしまった有名な説明。',
    category: '心理学',
    readTime: '11分で読めます',
    authorName: 'Ohad Fisher',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `こんな場面を思い浮かべてほしい。時刻はとっくに真夜中を過ぎ、明日の朝は早い。部屋の明かりはスマホの画面だけ。4x4の文字グリッドの上にかがみ込む姿は、まるで指輪を抱きしめるゴラムだ。

「あと1ラウンドだけ」と、誰もいない部屋で呟く。

4ラウンド前にも、同じことを言っていた。

心当たりがあっても大丈夫、おかしいのはあなたではない。短いラウンド、毎回新しいボード、そして「もう少しで見つけられた」単語のリスト。入るのは簡単で、抜けるのがやっかいなループだ。私にとっては、Instagramを延々とスクロールするのやNetflixのイッキ見とは少し違う感覚がある。

なんだか...生産的？健全？目覚ましの鳴る時間が近づいているのに、自分のためになることをしている気がする？

「楽しいから」という漠然とした説明の先には、何があるのか。この記事では、この話題でよく引用される研究を見ていく。今でも通用するものもあれば、そもそもゲームの研究ではなかったものもある。そして有名な効果の一つは、研究をまとめて調べ直したところ、ほとんど崩れてしまっていた。`,
      },
      {
        title: 'ドーパミン：「わからない」が生むもの',
        content: `まずは大物から始めよう。ドーパミンだ。

ドーパミンは「快楽物質」と呼ばれることが多いが、その呼び名では抜け落ちる部分がある。来るかもしれないし来ないかもしれない報酬を待つことも、ドーパミンの話の一部なのだ。

私がいちばん参考になったのは、サルのドーパミン神経細胞を記録した研究だ。[2003年のこの実験](https://doi.org/10.1126/science.1077349)では、報酬が来るかもしれない時間に向けて活動の一部が少しずつ高まり、その強さは報酬がどれだけ不確実かによって変わった。実験室で報酬を待つサルの話であって、文字グリッドの前の人間の話ではない。だからワードゲームに当てはめるのは私の推測であり、研究結果ではない。

それでも、ラウンド中の感覚とはよく合う。

文字の塊が見える。た、す、か...「たすか」？その隣に「る」がある。「たすかる」！4文字。気持ちいい。

やっかいなのは、次の単語がいつ見つかるかわからないことだ。あめ、かめ、さめ、と立て続けに来ることもある。30秒間何も見えず、突然「きょうかしょ」が斜めに現れて、ボード全体が花火のように見えることもある。

何回目の挑戦で報酬が来るか予測できない仕組みを、心理学では「変動比率強化スケジュール」と呼ぶ。教科書的な例はスロットマシンだ。文字グリッドにも似た予測のつかなさがあるが、大きな違いが一つある。よく見ること、単語を多く知っていることが、ちゃんと結果につながるのだ。夜をまるごと失わずにドキドキだけ楽しみたいなら、最初のボードを開く前に何枚遊ぶか決めておくといい。

人類の進化も、4x4の文字グリッドまでは想定していなかったらしい。`,
      },
      {
        title: 'フロー状態：時間が消える時',
        content: `ワードゲームから顔を上げて、1時間が経っていた、という経験はないだろうか。それほど没頭した状態には名前がある。フローだ。

この考えを広めたのは、心理学者ミハイ・チクセントミハイの著書『フロー』（1990年）だ。活動にすっかり没頭し、時間の感覚を失い、自分のことも気にならなくなる状態を描いている。

フローの鍵はバランスだ。簡単すぎると退屈する。難しすぎるとイライラする。ちょうどいいのは、今の自分の力と同じくらいの手応えがあるところだ。

ワードゲームは、わりと自然にそこへ着地すると思う。

4x4のグリッドには、「あめ」「かぜ」のような簡単な単語から、端をぐるりと回る長い単語まで、たくさんの単語が隠れている。どれを狙えとは誰も言わないので、遊びながら自分で難易度を決めることになる。簡単な単語は「できている」という気分をくれて、難しい単語は探し続ける理由をくれる。

バランスは自分でも調整できる。退屈なら、1ラウンドだけ短い単語を全部無視してみる。行き詰まってイライラしてきたら、短い単語に戻って、ボードがまた見えてくるのを待つ。グリッドの大きさや制限時間を変えるのも手だ。

「あと1ラウンドだけ」と言いやすいのもフローのせいだろう。ラウンドは短く、次のボードはタップ一つで始まり、気分は前のラウンドのままだ。やめたいなら、ラウンドの合間がチャンスになる。次のボードが出る前にスマホを置こう。画面に出てしまったら、もう単語を探し始めているのだから。`,
      },
      {
        title: 'ツァイガルニク効果：成り立たなかった有名な説明',
        content: `この話題の記事には、ほぼ必ずこの逸話が出てくる。1920年代、心理学者ブルマ・ツァイガルニクは、まだ会計の済んでいない注文は覚えているのに、支払いが終わると忘れてしまうウェイターに興味を持った。そこから生まれたのがツァイガルニク効果、つまり「終わっていない課題は、終わった課題よりも記憶に残る」という説だ。

よくできた話だ。ただ、成り立たない。[2025年のメタ分析](https://doi.org/10.1057/s41599-025-05000-w)がこれまでの研究をまとめたところ、未完了の課題が記憶に残りやすいという結果は出なかった。「見逃した単語が頭を離れないのは、脳が未完了の仕事を深く記憶するから」という説明を読んだことがあるなら、それは忘れていい。

一方で、同じ分析は別のことを見つけている。中断された課題に戻ろうとする傾向は、全体として確かにあった。オヴシアンキナ効果と呼ばれるもので、ワードゲームにはむしろこちらのほうがしっくりくる。

「"ひゃっかじてん"があのボードにあったの？！"ひゃっか"は見えたのに！なぜ気づかなかった？！」

ラウンドが終わって見逃した単語が並ぶと、ボードがまだ終わっていないように感じる。特別な記憶の働きは必要ない。戻りたいという気持ちだけで十分で、次のラウンドはもう目の前にある。

そこで提案がある。見逃した単語のリストを、次の始まりではなく、終わりの合図にしてみよう。知らなかった単語を一つ選び、意味を調べ、短い文を作ってみる。これでそのボードは本当に終わる。もう1ラウンド遊んでも終わりにはならない。次のボードにも、見逃した単語のリストが付いてくるからだ。`,
      },
      {
        title: '社会的比較：リーダーボード効果',
        content: `人間は比べるのが好きだ。レオン・フェスティンガーは[1954年の社会的比較理論](https://doi.org/10.1177/001872675400700202)で、自分の実力を知りたいのにはっきりした物差しがないとき、私たちは他の人と比べて自分を測る、と述べた。

リーダーボードは、まさにその物差しを渡してくれる。

30語は立派な成績だった。友達が34語だと知るまでは。今度は7位から5位に上がりたくなる。競う相手がいなくても、自分の過去の記録がある。

比較については脳の研究もある。[2007年の研究](https://doi.org/10.1126/science.1145876)では、簡単な課題をこなして報酬のお金をもらう人の脳を調べた。すると、報酬に関わる腹側線条体の反応は、もう一人がいくらもらったかによって変わった。お金の研究であって、ワードゲームをしていた人はいない。それでも、1語差で2位になったことのある人なら、わかる気がするはずだ。

つまり1ラウンドには二つのドキドキがある。単語は見つかるか。そして、それで足りるか。ドキドキのサンドイッチだ。

デイリーチャレンジでは、さらにもう一つ加わる。全員が同じ日に同じボードで遊ぶので、あとで話のタネになる。その日のスコアを見せ合う小さなグループチャットを作ってみるのもいい。軽いからかい合いも楽しみのうちだ。順位のせいで気分が悪くなってきたら、比べる相手を先週の自分にするか、スコアの代わりに今日いちばん気に入った単語を送り合ってみよう。`,
      },
      {
        title: '「アハ！」の瞬間：単語発見がなぜこんなに気持ちいいのか',
        content: `単語を、特に長い単語を見つけたとき、すべてがカチッとはまる瞬間がある。研究者はこれを「洞察」と呼び、この記事の話の中では比較的よく調べられている部分だ。

[2004年の研究](https://doi.org/10.1371/journal.pbio.0020097)は、言葉の問題を解いている人の脳活動を測った。答えがひらめきとして訪れたとき、右側頭葉のあたりで、解答の約0.3秒前から高い周波数の活動が急に強まった。[2020年の研究](https://doi.org/10.1016/j.neuroimage.2020.116757)はさらに私たちの話題に近い。参加者が解いていたのはアナグラムだったからだ。この研究は、洞察に関連した報酬の信号を報告している。

これは遊んでいるときの実感とも合う。「あめ」を見つけるのは、見覚えのあるものに気づくこと。大きなボードをくねくねと横切る「ひゃっかじてん」を見つけるのは、ちょっとした事件だ。

記憶に関する話もある。「生成効果」と呼ばれるものだ。[86件の研究をまとめた分析](https://doi.org/10.3758/BF03193441)では、自分で作り出したもののほうが、ただ読んだだけのものよりよく覚えられていた。差は標準偏差の半分近くだった。ワードゲームを扱った分析ではないが、答えを見る前にもう少し粘ってみる理由にはなる。

ひらめきを増やしたいなら、行き詰まったときに一文字ずつ追うのをやめてみよう。ボードを反対側から眺める、珍しい文字から始める、「〜する」「〜い」のような語尾を先に見つけてさかのぼる。見方を変えるだけで、さっきまで見えなかった単語が出てくることがある。`,
      },
      {
        title: '健全 vs 不健全：「中毒」が問題になる時',
        content: `少し立ち止まって、あまり楽しくない面についても話そう。

不確実な報酬、没頭、終わっていないボード、他人のスコア。同じような要素はスロットマシンやSNSにも見られる。だから、この習慣がいつ笑えなくなるのかを考えておくのは大事なことだ。

この記事では「中毒」という言葉を、チョコレートについて言うときのように軽い意味で使っている。私の目安は「邪魔をしているかどうか」だ。睡眠、仕事、大切な人との時間など、もっと大事なものをゲームが繰り返し奪っていないだろうか。アプリが人を引きつけておく仕組みについてもっと知りたい人には、ニューヨーク大学のマーケティング教授アダム・アルターの著書『Irresistible』（2017年）がある。

ワードゲームには良いところもある。ラウンドは短く、ちゃんと終わる。無限スクロールはないし、取り返したくなる負け金もない。

試しやすい線引きをいくつか挙げておく。
- ベッドではプレイしない
- 時間ではなくラウンド数で区切る（3ラウンドで終わり）
- デイリーチャレンジは「1回で終了」
- 「あと1ラウンドだけ」を2回以上感じたら、スマホを置く

ときどき破ってしまうこともあるだろう。それでも線を引いておけば、破ったことには気づける。

見逃した単語が何時間も気になる、遊べないと不安になる、睡眠や仕事や人間関係に支障が出ているのに自分では変えられない。そんなときは、医師や心の健康の専門家に相談してほしい。`,
      },
      {
        title: 'それでも、スクロールよりは良い習慣？',
        content: `私はそう思う。ただしこれは意見なので、根拠も書いておく。

スクロールしているとき、私は受け身だ。ワードゲームでは自分が動かなければならない。見る、予想する、試す、捨てる、もう一度やる。何ラウンドか遊べば、知らなかった単語に出会えることもある。動画を1時間見たあとより、その可能性は高い気がする。私にはそれで十分な理由だ。

一方で、「脳を守ってくれる」とは言えない。

よく引用されるのは、2022年に[NEJM Evidenceに掲載された臨床試験](https://doi.org/10.1056/EVIDoa2200121)だ。すでに軽度認知障害のある107人を対象に、クロスワードとコンピューターゲームを比べた。集中的なトレーニングは12週間で、その後に追加のセッションがあった。78週目の認知テストでは、クロスワードの組がわずかに良くなり、ゲームの組はわずかに悪くなっていた。小さな試験の小さな差で、何もしない組との比較はなく、参加者は健康なプレイヤーでもない。こうした患者さんにとっては興味深い結果だが、文字グリッドがあなたや私の頭を鋭く保ってくれるという証拠ではない。

だから、好きだから遊ぶ、でいい。途中で新しい単語を一つ覚えたら、それはおまけだ。

では、もう夜も遅いのに、グリッドに7文字の単語が隠れている気がしてならないときは？待たせておけばいい。明日のボードにも、きっと長い単語が隠れている。`,
      },
      {
        content: `参考文献：
- [Fiorillo・Tobler・Schultz：ドーパミン神経細胞と不確実な報酬、Science（2003年）](https://doi.org/10.1126/science.1077349)
- [ツァイガルニク効果とオヴシアンキナ効果のメタ分析：Humanities and Social Sciences Communications（2025年）](https://doi.org/10.1057/s41599-025-05000-w)
- [フェスティンガー：社会的比較過程の理論、Human Relations（1954年）](https://doi.org/10.1177/001872675400700202)
- [Fliessbachら：社会的比較と腹側線条体、Science（2007年）](https://doi.org/10.1126/science.1145876)
- [Jung-Beemanら：言葉の問題を解くときの洞察、PLoS Biology（2004年）](https://doi.org/10.1371/journal.pbio.0020097)
- [Ohら：アナグラムを解くときの洞察と報酬、NeuroImage（2020年）](https://doi.org/10.1016/j.neuroimage.2020.116757)
- [生成効果に関する86研究のメタ分析：Memory & Cognition（2007年）](https://doi.org/10.3758/BF03193441)
- [軽度認知障害におけるクロスワードとコンピューターゲーム：NEJM Evidence（2022年）](https://doi.org/10.1056/EVIDoa2200121)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジ',
    practice: '練習する',
  },
  ru: {
    title: 'Почему так трудно перестать играть в слова: что говорят исследования',
    subtitle: 'Дофамин, поток, незаконченные дела и таблицы лидеров: что исследования говорят про «еще один раунд» и какое знаменитое объяснение рассыпалось.',
    category: 'Психология',
    readTime: '11 минут',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх, словарном запасе и изучении языков.',
    sections: [
      {
        content: `Представь: давно за полночь, вставать рано, и единственный свет в комнате идет от телефона. Ты согнулся над сеткой букв 4x4, как Голлум над Кольцом.

«Еще один раунд», — шепчешь ты в пустоту.

Четыре раунда назад ты говорил то же самое.

Если это звучит знакомо, с тобой все в порядке. Короткие раунды, каждый раз новая доска и список слов, которые ты почти нашел: в такой цикл легко войти и досадно трудно выйти. Для меня это ощущается иначе, чем лента Instagram или запойный просмотр Netflix.

Это ощущается... продуктивным? Полезным? Как будто ты делаешь что-то хорошее для себя, хотя до будильника все меньше времени?

Почему так, если не довольствоваться ответом «это же весело»? В этой статье разобраны исследования, на которые обычно ссылаются. Одни из них выдерживают проверку, другие вообще были не про игры, а один знаменитый эффект почти полностью рассыпался, когда ученые свели все данные вместе.`,
      },
      {
        title: 'Дофамин: что делает неопределенность',
        content: `Начнем с главного: дофамин.

Наверное, ты слышал, что дофамин — это «гормон удовольствия». Такое прозвище многое упускает. Часть его истории связана с ожиданием награды, которая может прийти, а может и не прийти.

Больше всего мне помогло исследование на обезьянах. [В эксперименте 2003 года](https://doi.org/10.1126/science.1077349) ученые записывали активность дофаминовых нейронов и увидели, что часть ее постепенно растет, пока животное ждет возможной награды. Сила этого роста зависела от того, насколько награда неопределенна. Это были обезьяны в лаборатории, а не люди перед сеткой букв, так что перенос на словесные игры — моя догадка, а не научный результат.

Но догадка хорошо совпадает с тем, как ощущается раунд.

Ты видишь скопление: Г, О, Л, О... ведешь пальцем дальше... В, А — и это ГОЛОВА! Шесть букв. Красота.

А вот коварная часть: ты никогда не знаешь, когда найдешь следующее слово. Иногда они идут очередью: КОТ, РОТ, ТОК, бах-бах-бах. В другой раз ты смотришь тридцать секунд и ничего не видишь, а потом по диагонали вдруг проступает КАТАСТРОФА, и вся доска светится как елка.

У психологов есть название для наград, которые приходят после непредсказуемого числа попыток: переменное подкрепление. Классический пример — игровые автоматы. В сетке букв есть похожая непредсказуемость, но с одной большой разницей: здесь действительно помогает смотреть внимательнее и знать больше слов. Если хочется азарта без потерянного вечера, реши, сколько досок сыграешь, до того как откроешь первую.

Эволюция не готовила нас к сеткам букв 4x4.`,
      },
      {
        title: 'Состояние потока: когда время исчезает',
        content: `Случалось ли тебе поднять голову от словесной игры и понять, что прошел час? У такой погруженности есть название: поток.

Известной эту идею сделал психолог Михай Чиксентмихайи в книге «Поток» (1990). Он описал состояние, когда человек так поглощен делом, что теряет счет времени и перестает думать о себе.

Поток держится на балансе: задача должна быть сложной ровно в меру. Слишком просто, и ты скучаешь. Слишком сложно, и ты злишься. Лучше всего, когда задача требует примерно того, что ты уже умеешь.

Мне кажется, словесные игры попадают в эту точку сами собой.

В сетке 4x4 могут прятаться сотни слов, от самых простых (УЖ, КОТ, НОС) до того восьмибуквенного, которое вьется по краю. Никто не говорит тебе, за каким гнаться, поэтому сложность ты выбираешь сам прямо по ходу игры. Легкие слова дают почувствовать, что все получается. Сложные заставляют искать дальше.

Этот баланс можно подкручивать. Если скучно, один раунд не бери слова короче пяти букв. Если застрял и злишься, вернись к коротким словам, пока доска снова не откроется. Размер сетки и длина таймера тоже меняют сложность.

Из-за потока так легко сказать «еще один раунд». Раунд короткий, следующая доска на расстоянии одного нажатия, а настроение осталось от предыдущей. Если хочешь остановиться, лучший момент — пауза между раундами. Отложи телефон до того, как загрузится новая доска: стоит ей появиться на экране, и ты уже ищешь слова.`,
      },
      {
        title: 'Эффект Зейгарник: знаменитое объяснение, которое не подтвердилось',
        content: `Эту историю ты найдешь почти в каждой статье на эту тему. В 1920-х годах психолог Блюма Зейгарник заинтересовалась официантами, которые помнили открытые заказы и забывали их, как только счет был оплачен. Отсюда и эффект Зейгарник: незавершенные дела будто бы запоминаются лучше завершенных.

История прекрасная. Беда в том, что она не подтверждается. [Метаанализ 2025 года](https://doi.org/10.1057/s41599-025-05000-w) объединил исследования на эту тему и не нашел у незавершенных задач никакого преимущества в памяти. Так что если ты читал, что пропущенные слова преследуют тебя, потому что мозг глубже хранит незаконченное, это можно вычеркнуть.

Зато в той же работе нашлось другое: люди в целом склонны возвращаться к прерванной задаче. Это называют эффектом Овсянкиной, и к словесным играм он подходит даже лучше.

«ВСЕЛЕННАЯ была на доске?! Я видел В-С-Е! Почему я не заметил?!»

Когда раунд заканчивается и игра показывает все пропущенные слова, доска кажется незаконченной. Особая память для этого не нужна. Хватает желания вернуться, а следующий раунд уже ждет.

Мой совет: пусть список пропущенных слов станет концом, а не началом. Выбери одно слово, которого ты не знал, посмотри, что оно значит, и составь с ним предложение. Вот теперь доска закончена. Еще один раунд ее не закроет, ведь у следующей доски будет собственный список пропущенных слов.`,
      },
      {
        title: 'Социальное сравнение: эффект таблицы лидеров',
        content: `Люди любят сравнивать. Леон Фестингер описал это в [теории социального сравнения 1954 года](https://doi.org/10.1177/001872675400700202): когда мы хотим понять, насколько хороши в чем-то, а ясной мерки нет, мы меряем себя по другим.

Таблица лидеров как раз и дает такую мерку.

Тридцать слов были отличным результатом, пока ты не увидел, что у друга 34. Теперь надо подняться с седьмого места на пятое. А если соперников нет, всегда остается твой собственный прошлый рекорд.

Сравнение изучали и с помощью сканирования мозга. [В исследовании 2007 года](https://doi.org/10.1126/science.1145876) участникам платили за простое задание, и отклик вентрального стриатума, области, связанной с наградой, менялся в зависимости от того, сколько получил второй человек. Речь шла о деньгах, и в словесные игры там никто не играл. Но всякий, кто проигрывал с разницей в одно слово, узнает это чувство.

Получается, что в одном раунде два вида напряжения сразу: найду ли я слово и хватит ли этого? Такой бутерброд из азарта.

Ежедневное испытание добавляет еще один слой. В один день у всех одна и та же доска, поэтому потом есть что обсудить. Попробуй завести небольшой чат, где вы делитесь результатами дня: немного подколок только на пользу веселью. А если рейтинг начинает портить настроение, сравнивай себя с собой же неделю назад или присылай друзьям самое красивое слово дня вместо очков.`,
      },
      {
        title: 'Момент озарения: почему находить слова ТАК приятно',
        content: `Есть особый миг, когда ты видишь слово, особенно длинное, и все сходится. Исследователи называют это озарением, или инсайтом, и эта часть истории изучена сравнительно хорошо.

[В исследовании 2004 года](https://doi.org/10.1371/journal.pbio.0020097) измеряли активность мозга у людей, решавших словесные задачи. Когда ответ приходил как озарение, над правой височной долей возникал внезапный всплеск высокочастотной активности, примерно за 0,3 секунды до решения. [Исследование 2020 года](https://doi.org/10.1016/j.neuroimage.2020.116757) еще ближе к нашей теме: его участники решали анаграммы. Авторы сообщили о сигнале награды, связанном с озарением.

Это совпадает с моими ощущениями от игры. Найти «КОТ» значит просто узнать знакомое. А вот «ВСЕЛЕННАЯ», которая вьется через большую доску, уже маленькое событие.

Есть здесь и кое-что о памяти: эффект генерации. [По данным 86 исследований](https://doi.org/10.3758/BF03193441), люди лучше помнят то, что придумали сами, чем то, что просто прочитали; разница составила почти половину стандартного отклонения. Словесных игр этот обзор не касался, но это хороший повод поискать еще немного, прежде чем смотреть ответы.

Если хочешь больше таких моментов, перестань идти буква за буквой, когда застрял. Посмотри на доску с другой стороны, начни с редкой буквы или найди окончание вроде -НИК или -ОСТЬ и двигайся от него назад.`,
      },
      {
        title: 'Здоровое и нездоровое: когда «зависимость» становится проблемой',
        content: `Давай на минуту остановимся и поговорим о менее приятной стороне.

Неопределенные награды, погружение, незаконченные доски, чужие очки. Часть тех же ингредиентов есть в игровых автоматах и соцсетях, поэтому честно спросить, когда привычка перестает быть забавной.

В этой статье я использую слово «зависимость» вольно, как говорят о шоколаде. Мой собственный критерий — помехи. Отнимает ли игра регулярно то, что для тебя важнее: сон, работу, время с близкими? Тем, кому интересно, как приложения вообще устроены, чтобы нас удерживать, пригодится книга Irresistible (2017) Адама Альтера, профессора маркетинга Нью-Йоркского университета.

У словесных игр есть свои плюсы. Раунды короткие, и они заканчиваются. Нет бесконечной ленты и нет проигранных денег, которые хочется отыграть.

Несколько простых границ, которые можно попробовать:
- Не играть в кровати
- Ставить лимит на раунды, а не на время (три раунда — и стоп)
- Относиться к ежедневному испытанию как к «одному и готово»
- Если желание сыграть «еще один раунд» возникло больше двух раз, откладывать телефон

Иногда ты их, скорее всего, нарушишь. Но когда граница проведена, хотя бы замечаешь, что перешел ее.

Если пропущенные слова не дают тебе покоя часами, если ты тревожишься, когда не можешь поиграть, или если игра мешает сну, работе и отношениям, а изменить это самому не получается, поговори с врачом или психологом.`,
      },
      {
        title: 'Но это хотя бы лучше, чем листать ленту?',
        content: `По-моему, да. Но это мнение, поэтому вот на чем оно держится.

Когда я листаю ленту, что-то происходит со мной. Когда играю, действовать приходится мне самому: смотреть, угадывать, проверять, отбрасывать, пробовать снова. После нескольких раундов есть неплохой шанс, что мне встретится незнакомое слово. После часа коротких видео шанс поменьше. Мне этого достаточно.

Чего я не могу сказать, так это того, что игра защищает мозг.

Обычно ссылаются на [испытание, опубликованное в NEJM Evidence](https://doi.org/10.1056/EVIDoa2200121) в 2022 году. В нем сравнивали кроссворды и компьютерные игры у 107 человек, у которых уже были умеренные когнитивные нарушения. Интенсивные занятия длились 12 недель, позже добавлялись поддерживающие сеансы. К 78-й неделе группа кроссвордов немного улучшила результат когнитивного теста, а группа игр немного ухудшила. Испытание было небольшим, разница тоже, группы без занятий для сравнения не было, и участники не были здоровыми игроками. Для таких пациентов это интересный результат. Но он не доказывает, что сетка букв сохранит остроту ума тебе или мне.

Так что играй, потому что нравится. А если по дороге выучишь новое слово, считай это подарком.

А если уже поздно и ты уверен, что в сетке спряталось слово из семи букв? Оно подождет. На завтрашней доске найдется свое.`,
      },
      {
        content: `Источники:
- [Фиорилло, Тоблер и Шульц: дофаминовые нейроны и неопределенная награда, Science (2003)](https://doi.org/10.1126/science.1077349)
- [Метаанализ эффектов Зейгарник и Овсянкиной: Humanities and Social Sciences Communications (2025)](https://doi.org/10.1057/s41599-025-05000-w)
- [Фестингер: теория процессов социального сравнения, Human Relations (1954)](https://doi.org/10.1177/001872675400700202)
- [Флиссбах и соавторы: социальное сравнение и вентральный стриатум, Science (2007)](https://doi.org/10.1126/science.1145876)
- [Юнг-Биман и соавторы: озарение при решении словесных задач, PLoS Biology (2004)](https://doi.org/10.1371/journal.pbio.0020097)
- [Oh и соавторы: озарение и награда при решении анаграмм, NeuroImage (2020)](https://doi.org/10.1016/j.neuroimage.2020.116757)
- [Метаанализ эффекта генерации, 86 исследований: Memory & Cognition (2007)](https://doi.org/10.3758/BF03193441)
- [Кроссворды и компьютерные игры при умеренных когнитивных нарушениях: NEJM Evidence (2022)](https://doi.org/10.1056/EVIDoa2200121)`,
      },
    ],
    backToBlog: 'Вернуться в блог',
    tryDaily: 'Ежедневное испытание',
    practice: 'Практика',
  },
};
