export type LocaleContent = {
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  sections: Array<{ title?: string; content: string }>;
  backToBlog: string;
  tryDaily: string;
  practice: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'Daily Challenge Strategies: What Actually Matters',
    subtitle: 'Competitive Scrabble tactics, a little psychology, and a math YouTuber\'s take on Wordle. Distilled into something you can use on today\'s puzzle.',
    category: 'Strategy',
    readTime: '12 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `A daily challenge gives everyone the same puzzle and one day to solve it. That's most of the appeal. You can't pick an easier board, you can't blame the draw, and tomorrow this one is gone.

It also gets under your skin. What starts as "oh, I'll just do one quick round" turns into a ritual, and sooner or later you're lying in bed wondering which word you missed. If you're going to think about it that much, you may as well get a little better at it.

So this is a collection of things that help. Some are borrowed from competitive Scrabble, one comes from a math YouTuber's approach to Wordle, and a few have psychology research behind them. Where there is research, I link to it and say how far it goes, because a study about golf or chess is not a study about word games. The rest is plain advice you can test on your own board.`,
      },
      {
        title: 'When should you play?',
        content: `When you play matters. But probably not in the way productivity blogs tell you.

There's no magic hour that works for everyone. [A 2025 review of 65 studies](https://doi.org/10.1080/07420528.2025.2490495) looked at whether people do better at the time of day that fits them, morning types in the morning and evening types in the evening. For adults between 18 and 45, 29 of 64 studies found that effect. So the best hour depends on who you are, and even then the evidence is mixed.

The useful question is a simple one: when do you feel awake? Play then. If you do the daily challenge half asleep in bed, or in the two minutes before a meeting, you can't blame the board for everything. Try moving it to a calmer moment for a week and see if it feels different. Pick the same moment every day and it's also easier to remember, which your streak will appreciate.

I'm not saying you need to set an alarm to play a word game. Put it next to something you already do, like the first coffee or the train home.`,
      },
      {
        title: 'The five-second scan, stolen from chess',
        content: `This habit is borrowed from chess, and it costs you almost nothing to try.

When the grid appears, don't touch anything. Don't start tracing letters. Just look. Five seconds. Maybe ten. Let your eyes wander across the entire board without trying to form a specific word.

The chess story goes back to [a 1973 study by Chase and Simon](https://doi.org/10.1016/0010-0285%2873%2990004-2). Three players, a master, a strong club player and a beginner, looked at a position for five seconds and then rebuilt it from memory. The master was far better with positions from real games. With pieces placed at random, the advantage disappeared. What the master had was familiarity: the eye goes to groups it already knows.

Nobody has shown that a five-second look makes you better at word grids. But it solves a real problem. If you dive in on the first word you see, it's easy to stay in that corner and never look at the left side of the board. A quick look around first gives you two or three places to go next.

On a timed board, keep it short. On a puzzle without a clock, take as long as you like.`,
      },
      {
        title: 'Short words first, with one exception',
        content: `Every instinct says go for the big words. Seven letters. Eight letters. The glory words. I get it. There's something deeply satisfying about finding QUIXOTIC on a little grid.

Starting with short words is still a good habit. They're quick to find, they get you moving, and they often show you where the longer ones are. Find PLAY and you can check for PLAYER, PLAYED and REPLAY. Every short word is a question: can this grow?

The exception is the long word you can already see. Look at the numbers. In a regular LexiClash round, a 3-letter word is worth 10 points, a 5-letter word 50, and a 7-letter word 200. Three 3-letter words get you 30. The daily Word Wheel has its own table, but the gap is just as clear: 12 points for three letters, 144 for seven. So if you've spotted seven letters, don't save them for later. Play them.

What you want to avoid is the middle case, where you stare at the grid for a long word that you only suspect is there. While you wait for it, you could be picking up the small ones, and they might lead you to it.

Scrabble players have a similar trade-off. A bingo, which uses all seven tiles, is a wonderful thing to play, but you can't sit and wait for one every turn. You play a solid word, keep good letters, and take the bingo when it comes.

Don't force long words. Look for them on purpose, give them a little time, and go back to the short ones if nothing turns up.`,
      },
      {
        title: 'Chunking, or why some people seem psychic',
        content: `There's a concept in cognitive psychology called "chunking." It's a good way to understand why some players seem to find words at superhuman speed.

Look at the letters T-I-O-N. At first they're four separate letters. After a while you see one chunk: -TION. A suffix. A building block. It immediately suggests a list of words: action, motion, nation, station, portion.

This matters because working memory is small. [Nelson Cowan's review of the research](https://doi.org/10.1017/S0140525X01003922) puts the limit at about four chunks on average. Four loose letters fill it. Four familiar pieces give you a lot more to work with. So collect pieces: -ING, -ED, -NESS, UN-, RE-, PRE-. Common consonant pairs: TH, CH, SH, STR. Endings with a vowel: -ATE, -IZE, -OUS.

You can practice this. Start paying attention to letter groups instead of individual letters. During your five-second look, check for suffixes first. Then prefixes. Then common pairs. At first you'll have to remind yourself, and later you'll do it without thinking.

If you want a small exercise, take yesterday's board after you've finished it. Don't look for words at all. Only mark the groups you can see: an -ER here, an ST there. Then try to attach something to each one. It feels pointless for the first few minutes, and then you find a word you missed yesterday and get annoyed.`,
      },
      {
        title: 'The 15-second rule',
        content: `If you haven't found a word in 15 seconds, you are stuck. It doesn't feel like you're stuck. It feels like you're "almost there," like the word is right on the tip of your tongue, like if you just stare at those letters for three more seconds it'll click. It won't. Move on.

I think of this as getting stuck in a shape. You've convinced yourself that a particular arrangement of letters must form a word, and you stop considering anything else. The easiest way out is to move your attention to a different part of the board.

So give yourself a rule: after 15 seconds without a new word, look at the opposite corner of the grid. Not the adjacent area. The opposite corner. The number isn't scientific. Use ten seconds or twenty if that suits you better. The point is to have a rule, so you don't have to decide while you're busy being stubborn.

The word you're trying to find often isn't even there. It's one letter short, or two of the letters don't touch. The sooner you accept that and move on, the sooner you'll find words that actually are there.`,
      },
      {
        title: 'Take a break and come back',
        content: `This one sounds like pseudoscience, but there's real research on it.

Psychologists call it the incubation effect: you put a problem aside, do something else, and it goes better when you return. [A meta-analysis of incubation studies](https://doi.org/10.1037/a0014212) found a positive effect overall. It was larger for tasks where you come up with many ideas, and smaller for word and picture puzzles. So it's real, and it isn't magic.

Those studies were about breaks in which people really set the problem aside. They don't tell us that a two-second pause between words does anything. If you like taking a breath after each word, go ahead. It may at least stop you from tapping the same wrong path twice.

Where can you use a proper break? On a puzzle without a clock. If you're down to your last few guesses and nothing fits, put the phone down. Make coffee. Walk the dog. Then look at the letters again as if you'd never seen them. You'll often notice that you had decided something too early, like which letter comes first.

On a timed board you can't do that, so use the next best thing and change where you're looking.`,
      },
      {
        title: 'Information theory and 3Blue1Brown',
        content: `Grant Sanderson, the mathematician behind the YouTube channel 3Blue1Brown, made [a video about solving Wordle with information theory](https://www.youtube.com/watch?v=v68zYyaEmEA). It's about Wordle only. What follows is my own attempt to borrow the idea for letter grids.

The key idea: a good guess is one that tells you a lot. In Wordle, that means choosing words that are likely to rule out many possibilities, whatever the answer turns out to be. If today's daily gives you feedback on your guesses, use it that way. Don't repeat letters you already know are wrong, and try to test new letters early.

On a letter grid there are no guesses to narrow things down, but some letters narrow them down for you. A Q, Z, X, or J fits into few words. When you see a Q, check whether there's a U next to it. Then look for QUIZ, QUEEN and QUITE, or move on. Done in two seconds. A cluster of E-A-T-S, on the other hand, has a huge number of possible words in it, so it deserves more of your time.

So a sensible order is: rare letters first, a quick check of their neighbors, then the common-letter regions where you'll spend most of the round. Your brain wants to start with the easy, familiar letters. Getting the rare ones out of the way first means you won't forget them.

In the word wheel, the center letter does the same job. Every word has to include it, so start there. Ask what usually stands before that letter and what usually follows it, and build outward. Longer words are worth more, so once you have a short one, try to stretch it.`,
      },
      {
        title: 'What\'s next to your last word?',
        content: `In competitive Scrabble, "leave" means the letters that remain on your rack after you play a word. A good leave has balanced, flexible letters that can combine into many future words. A bad leave means you're stuck with Q-U-V-W and no vowels.

Does that apply to a word grid? Not directly. On an ordinary grid or wheel, nothing gets used up. The letters stay where they are, and you can use the same tile again in the next word.

But there's a smaller idea in there that does carry over. When you finish a word, you're already looking at one part of the board, and you know those letters. Before you jump away, check what touches the word you just found. Is there an S at the end? An R or a D that turns it into another form? Can you swap the first letter? CAKE gives you LAKE, BAKE and CAKES if the letters are in the right places.

Some games do clear the letters you use. In LexiClash's Blast mode, the tiles of your word leave the board and the rest move. There, the Scrabble way of thinking fits much better: if two words are possible, think about what each one leaves behind.`,
      },
      {
        title: 'Streaks will ruin your life (affectionately)',
        content: `I have complicated feelings about streaks.

A daily streak is a very effective motivator. It gets you to open the puzzle on days when you would have forgotten. But a streak can also turn a nice habit into a chore if you're not careful.

Part of the reason is loss aversion: a loss feels bigger than a gain of the same size. [An analysis of 607 estimates from 150 articles](https://doi.org/10.31222/osf.io/hnefr) put the average at a little under two to one. Those studies are mostly about money, not about games, but anyone with a long streak will recognize the feeling. Day 47 feels like nothing special. Losing day 47 feels terrible.

A long streak can push you into silly decisions. Picture someone playing with a fever, or under the table at a wedding, because the counter says so. By then you're working for the streak.

My advice: enjoy the streak, but decide in advance what your "break conditions" are. They can be simple: you're sick, you're at an event that matters, or playing would mean being rude to the person next to you. The streak can restart. Your relationships and health can't.

Also, some days you'll get a terrible board. Grid full of consonants. Layout where the best possible score is mediocre. That's not a strategy failure. The board doesn't owe you a good time. Accept the bad rounds, learn nothing from them because there's nothing to learn, and move on.`,
      },
      {
        title: 'Why it helps to care a little less',
        content: `This one comes last because it's the easiest advice to forget.

Caring too much about your ranking can make the game worse. You start checking the leaderboard instead of the board. You rush, you submit things you know aren't words, and you stop enjoying it.

There's a well-known study on pressure, [Beilock and Carr's work from 2001](https://doi.org/10.1037/0096-3445.130.4.701). They found that people choked under pressure in golf putting, and that paying close attention to a well-practiced movement hurt it. They didn't find the same choking in a mental arithmetic task with letters. So I can't tell you that pressure ruins word-finding in the same way. It's a good reminder that "try harder" isn't always the answer, and that's as far as I'd take it.

What you can do is choose a goal that you control. You don't control your rank, because you don't control how well other people play today. You do control whether you look at the whole board before you start. You control whether you leave a corner after 15 seconds. Pick one of those for today's puzzle and judge yourself on that.

And if the ranking genuinely stresses you out? Play free practice mode. The daily challenge will be back tomorrow.`,
      },
      {
        content: `That's a lot of psychology for a puzzle that takes a few minutes. You don't need all of it. Pick one idea, try it for a few days, and keep it only if the game gets more fun.

If you only take a few things from this page, take these. Look before you act. Start small, and play the long word when you see it. Don't fight with a corner that has nothing in it. Take a real break when the puzzle lets you. And play when you're actually awake.

Some days you'll crush it. Some days the board will crush you. Both are fine.`,
      },
      {
        content: `Sources:
- [3Blue1Brown: Solving Wordle using information theory (video)](https://www.youtube.com/watch?v=v68zYyaEmEA)
- [Review of 65 studies on time of day and performance: Chronobiology International (2025)](https://doi.org/10.1080/07420528.2025.2490495)
- [Chase and Simon: perception and memory in chess, Cognitive Psychology (1973)](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [Cowan: the capacity limit of short-term memory, Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [Meta-analysis of the incubation effect: Psychological Bulletin](https://doi.org/10.1037/a0014212)
- [Analysis of 607 loss-aversion estimates (preprint)](https://doi.org/10.31222/osf.io/hnefr)
- [Beilock and Carr: choking under pressure, Journal of Experimental Psychology: General (2001)](https://doi.org/10.1037/0096-3445.130.4.701)`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Daily Challenge',
    practice: 'Practice',
  },
  he: {
    title: 'אסטרטגיות לאתגר היומי: מה שבאמת חשוב',
    subtitle: 'טקטיקות מסקרבל תחרותי, קצת פסיכולוגיה ורעיון אחד מסרטון על וורדל. מה שאפשר להשתמש בו כבר באתגר של היום.',
    category: 'אסטרטגיה',
    readTime: 'זמן קריאה: 12 דקות',
    authorName: 'אוהד פישר',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `באתגר יומי כולם מקבלים את אותה חידה, ויש יום אחד לפתור אותה. זה רוב הקסם. אי אפשר לבחור לוח קל יותר, אי אפשר להאשים את המזל, ומחר הלוח הזה כבר לא יהיה כאן.

זה גם ממכר קצת. מתחילים עם "רק סיבוב אחד קצר", זה הופך להרגל קבוע, ובסוף אתם שוכבים במיטה וחושבים איזו מילה פספסתם. ואם כבר חושבים על זה כל כך הרבה, אפשר גם להשתפר קצת.

אז אספתי כאן דברים שעוזרים. חלק מהם לקוחים מסקרבל תחרותי, אחד מגיע מיוטיובר שמסביר מתמטיקה, ומאחורי כמה מהם יש מחקר בפסיכולוגיה. איפה שיש מחקר, שמתי קישור וכתבתי עד כמה אפשר להסתמך עליו, כי מחקר על גולף או על שחמט הוא לא מחקר על משחקי מילים. כל השאר הוא עצות פשוטות שאפשר לבדוק על הלוח שלכם.`,
      },
      {
        title: 'מתי לשחק',
        content: `השעה שבה משחקים משנה, אבל כנראה לא בדרך שמספרים לכם בבלוגים על פרודוקטיביות.

אין שעת קסם שמתאימה לכולם. [סקירה מ-2025 של 65 מחקרים](https://doi.org/10.1080/07420528.2025.2490495) בדקה אם אנשים מצליחים יותר בשעות שמתאימות להם: אנשי בוקר בבוקר, אנשי ערב בערב. אצל מבוגרים בני 18 עד 45, האפקט הזה נמצא ב-29 מתוך 64 מחקרים. כלומר, השעה הטובה תלויה בכם, וגם אז הראיות מעורבות.

השאלה השימושית פשוטה יותר: מתי אתם מרגישים ערניים? תשחקו אז. אם אתם פותרים את האתגר היומי חצי ישנים במיטה, או בשתי הדקות שלפני פגישה, אי אפשר להאשים את הלוח בהכול. נסו להעביר אותו לשבוע אחד לרגע רגוע יותר, ותראו אם זה מרגיש אחרת. ואם תבחרו אותו רגע בכל יום, יהיה גם קל יותר לזכור. הרצף שלכם יודה לכם.

לא צריך לכוון שעון מעורר בשביל משחק מילים. פשוט הצמידו אותו למשהו שאתם עושים ממילא, כמו הקפה הראשון או הנסיעה הביתה.`,
      },
      {
        title: 'חמש שניות של הסתכלות (רעיון מהשחמט)',
        content: `ההרגל הזה שאול מעולם השחמט, וכמעט לא עולה כלום לנסות אותו.

כשהלוח מופיע, אל תיגעו בכלום. אל תתחילו לגרור. פשוט תסתכלו. חמש שניות, אולי עשר. תנו לעיניים לעבור על כל הלוח בלי לנסות להרכיב מילה מסוימת.

הסיפור מהשחמט מתחיל ב[מחקר של צ'ייס וסיימון מ-1973](https://doi.org/10.1016/0010-0285%2873%2990004-2). שלושה שחקנים, רב-אמן, שחקן חזק ומתחיל, הסתכלו על לוח במשך חמש שניות ואז שחזרו אותו מהזיכרון. בעמדות מתוך משחקים אמיתיים רב-האמן היה טוב בהרבה. כשהכלים פוזרו באקראי, היתרון נעלם. מה שעזר לו היה היכרות: העין הולכת לקבוצות שהיא כבר מכירה.

אף אחד לא הוכיח שחמש שניות של הסתכלות משפרות תוצאות בלוח אותיות. אבל הן פותרות בעיה אמיתית. אם קופצים מיד על המילה הראשונה, קל להישאר באותה פינה ולא להסתכל בכלל על הצד השני. מבט אחד מסביב נותן לכם עוד שניים-שלושה מקומות להמשיך אליהם.

בלוח עם שעון, עשו את זה קצר. בחידה בלי שעון, קחו כמה זמן שבא לכם.`,
      },
      {
        title: 'מילים קצרות קודם, עם יוצא מן הכלל אחד',
        content: `כל אינסטינקט אומר ללכת על הגדולות. שבע אותיות. שמונה אותיות. אני מבין. יש משהו מספק מאוד במילה ענקית על לוח קטן.

ועדיין, להתחיל ממילים קצרות זה הרגל טוב. מוצאים אותן מהר, הן מכניסות אתכם לקצב, והרבה פעמים הן מראות איפה מסתתרות הארוכות. מצאתם "ספר"? בדקו אם אפשר להגיע ל"ספרים" או ל"מספר". כל מילה קצרה היא שאלה: אפשר להאריך אותי?

היוצא מן הכלל הוא מילה ארוכה שכבר ראיתם. תסתכלו על המספרים. בסיבוב רגיל ב-LexiClash, מילה בת שלוש אותיות שווה 10 נקודות, מילה בת חמש שווה 50, ומילה בת שבע שווה 200. שלוש מילים בנות שלוש אותיות נותנות לכם 30. לגלגל המילים היומי יש טבלה משלו, אבל הפער ברור באותה מידה: 12 נקודות על שלוש אותיות, 144 על שבע. אז אם ראיתם שבע אותיות, אל תשמרו אותן לאחר כך. שלחו.

ממה כן כדאי להימנע? ממצב הביניים, שבו בוהים בלוח ומחכים למילה ארוכה שרק נדמה לכם שהיא שם. בזמן הזה אפשר לאסוף את הקטנות, ואולי דווקא הן יובילו אתכם אליה.

גם שחקני סקרבל מכירים את ההתלבטות הזו. "בינגו", מהלך שמשתמש בכל שבע האותיות, הוא דבר נפלא, אבל אי אפשר לחכות לו בכל תור. משחקים מילה סבירה, שומרים אותיות טובות, ולוקחים את הבינגו כשהוא מגיע.`,
      },
      {
        title: 'צ\'אנקינג: לראות חלקי מילים',
        content: `יש בפסיכולוגיה מושג שנקרא "צ'אנקינג", קיבוץ של פריטים ליחידה אחת. הוא עוזר להבין למה יש שחקנים שנראה שהם מוצאים מילים במהירות לא אנושית.

קחו את האותיות י-ם. בהתחלה אלה שתי אותיות. אחרי קצת תרגול זו יחידה אחת, סיומת של רבים, והיא מיד שולחת אתכם לחפש שם עצם לפניה. אותו דבר קורה עם "-ות", "-ית" ו"-ון", ועם התחיליות "מ-", "ת-" ו"ה-".

זה חשוב כי זיכרון העבודה קטן. לפי [סקירה של נלסון קוואן](https://doi.org/10.1017/S0140525X01003922), הוא מחזיק בממוצע בערך ארבע יחידות. ארבע אותיות בודדות ממלאות אותו. עם ארבעה חלקים מוכרים אפשר כבר לבנות משהו.

בעברית יש גם את השורש. אם זיהיתם שלושה עיצורים שהולכים יחד, כמו כ-ת-ב או ש-מ-ר, בדקו מיד מה יש סביבם. אולי יש מ' בהתחלה, ה' בסוף או י' באמצע.

אפשר לתרגל את זה. בחמש השניות הראשונות חפשו קודם סיומות, אחר כך תחיליות, ואחר כך שורש. בהתחלה תצטרכו להזכיר לעצמכם. אחר כך זה יקרה לבד.

ותרגיל קטן: חזרו ללוח של אתמול אחרי שסיימתם אותו. אל תחפשו מילים, רק סמנו לעצמכם קבוצות של אותיות. אחר כך נסו לחבר משהו לכל קבוצה. בדקות הראשונות זה מרגיש חסר טעם, ואז מוצאים מילה שפספסתם אתמול ומתעצבנים.`,
      },
      {
        title: 'כלל 15 השניות',
        content: `אם לא מצאתם מילה כבר 15 שניות, אתם תקועים. זה לא מרגיש ככה. זה מרגיש כמו "כמעט", כאילו המילה על קצה הלשון, כאילו עוד שלוש שניות וזה ייפול לכם. זה לא ייפול. תמשיכו הלאה.

אני קורא לזה להיתקע על צורה. החלטתם שסידור מסוים של אותיות חייב להיות מילה, והפסקתם לבדוק אפשרויות אחרות. הדרך הקלה לצאת מזה היא להעביר את המבט לחלק אחר של הלוח.

לכן כדאי לקבוע כלל: עברו 15 שניות בלי מילה חדשה? הסתכלו על הפינה הנגדית. לא על האזור הסמוך, על הפינה הנגדית. המספר לא מדעי. אם נוח לכם עם עשר שניות או עם עשרים, לכו על זה. העיקר שיהיה כלל, כדי שלא תצטרכו להחליט בדיוק כשאתם עסוקים בלהתעקש.

הרבה פעמים המילה שחיפשתם בכלל לא שם. חסרה אות אחת, או ששתי אותיות לא נוגעות זו בזו. ככל שתקבלו את זה מהר יותר, תגיעו מהר יותר למילים שכן נמצאות.`,
      },
      {
        title: 'לעזוב ולחזור',
        content: `זה נשמע כמו פסאודו-מדע, אבל יש על זה מחקר אמיתי.

פסיכולוגים קוראים לזה "אפקט הדגירה": מניחים בצד בעיה, עושים משהו אחר, וכשחוזרים הולך טוב יותר. [מטא-אנליזה של מחקרים על דגירה](https://doi.org/10.1037/a0014212) מצאה אפקט חיובי באופן כללי. הוא היה גדול יותר במשימות שבהן צריך להעלות הרבה רעיונות, וקטן יותר בחידות של מילים ושל תמונות. אז זה קיים, וזה לא קסם.

המחקרים האלה עסקו בהפסקות שבהן באמת עוזבים את הבעיה. הם לא אומרים ששתי שניות בין מילה למילה עושות משהו. אם נעים לכם לקחת נשימה אחרי כל מילה, בבקשה. אולי זה לפחות ימנע מכם לגרור פעמיים את אותו מסלול שגוי.

איפה אפשר לקחת הפסקה אמיתית? בחידה בלי שעון. אם נשארו לכם ניסיונות בודדים ושום דבר לא מתאים, הניחו את הטלפון. תכינו קפה. תוציאו את הכלב. אחר כך הסתכלו על האותיות כאילו לא ראיתם אותן אף פעם. לא פעם תגלו שהחלטתם משהו מוקדם מדי, למשל איזו אות באה ראשונה.

בלוח עם שעון אין זמן לזה, אז עושים את הדבר הכי קרוב: מחליפים מקום.`,
      },
      {
        title: 'תורת המידע והאותיות הנדירות',
        content: `גרנט סנדרסון, המתמטיקאי שמאחורי ערוץ היוטיוב 3Blue1Brown, עשה [סרטון על פתרון וורדל בעזרת תורת המידע](https://www.youtube.com/watch?v=v68zYyaEmEA). הסרטון עוסק רק בוורדל. מה שכתוב כאן הוא ניסיון שלי לשאול ממנו את הרעיון בשביל לוח אותיות.

הרעיון: ניחוש טוב הוא ניחוש שמלמד אתכם הרבה. בוורדל זה אומר לבחור מילים שיפסלו כנראה הרבה אפשרויות, לא משנה מה התשובה. אם האתגר של היום נותן לכם משוב על ניחושים, השתמשו בו ככה. אל תחזרו על אותיות שכבר נפסלו, ובדקו אותיות חדשות מוקדם.

בלוח אותיות אין ניחושים שמצמצמים את האפשרויות, אבל יש אותיות שעושות את זה בשבילכם. אותיות כמו ז', ט' או צ' מופיעות בפחות מילים. כשאתם רואים אחת כזו, בדקו מהר את השכנות שלה. או שיש שם מילה, או שלא, וממשיכים. לעומת זאת, באזור עם ש', מ', ר' ו-ה' יש המון אפשרויות, ולכן מגיע לו יותר זמן.

סדר הגיוני: קודם האותיות הנדירות והשכנות שלהן, ואז האזורים של האותיות הנפוצות, ששם מבלים את רוב הסיבוב. אם מתחילים מהנדירות, גם לא שוכחים אותן.

בגלגל המילים האות המרכזית עושה את אותה עבודה. כל מילה חייבת לכלול אותה, אז תתחילו ממנה. מה בא בדרך כלל לפניה? מה בא אחריה? מילים ארוכות שוות יותר, אז אחרי שמצאתם קצרה, נסו להאריך אותה.`,
      },
      {
        title: 'מה נמצא ליד המילה האחרונה?',
        content: `בסקרבל תחרותי, "שארית" היא האותיות שנשארו לכם ביד אחרי המהלך. שארית טובה היא אותיות גמישות שישתלבו בהרבה מילים. שארית גרועה היא ארבע אותיות שלא מתחברות לכלום.

האם זה תקף גם ללוח אותיות? לא ישירות. בלוח רגיל או בגלגל שום דבר לא נגמר. האותיות נשארות במקום, ואפשר להשתמש באותה אות גם במילה הבאה.

אבל יש פה רעיון קטן שכן עובר. כשסיימתם מילה, אתם כבר מסתכלים על אזור אחד בלוח ומכירים את האותיות שלו. לפני שאתם קופצים למקום אחר, בדקו מה נוגע במילה שמצאתם. יש י' ו-ם' לידה? יש ה' בסוף? אפשר להחליף את האות הראשונה? מ"כתב" אפשר להגיע ל"כתבה" או ל"מכתב", אם האותיות נמצאות במקום הנכון.

יש משחקים שבהם האותיות כן נעלמות. במצב Blast של LexiClash, האותיות של המילה שלכם יורדות מהלוח והשאר זזות. שם החשיבה של סקרבל מתאימה הרבה יותר: אם יש לכם שתי מילים אפשריות, חשבו מה כל אחת מהן משאירה אחריה.`,
      },
      {
        title: 'רצפים: הטוב והרע',
        content: `יש לי רגשות מעורבים לגבי רצפים.

רצף יומי הוא מוטיבציה מצוינת. בזכותו פותחים את האתגר גם בימים שבהם היינו שוכחים. אבל רצף יכול גם להפוך הרגל נחמד למטלה.

חלק מההסבר הוא שנאת הפסד: הפסד מרגיש גדול יותר מרווח באותו גודל. [ניתוח של 607 אומדנים מ-150 מאמרים](https://doi.org/10.31222/osf.io/hnefr) מצא יחס ממוצע של קצת פחות משניים לאחד. המחקרים האלה עוסקים בעיקר בכסף ולא במשחקים, אבל מי שיש לו רצף ארוך יזהה את ההרגשה. היום ה-47 לא מרגיש מיוחד. לאבד אותו מרגיש נורא.

רצף ארוך יכול לגרום לאנשים לעשות דברים לא הגיוניים. דמיינו מישהו שמשחק עם חום, או מתחת לשולחן באמצע חתונה, רק כי המונה דורש. בשלב הזה אתם כבר עובדים בשביל הרצף.

העצה שלי: תיהנו מהרצף, אבל תחליטו מראש מתי מותר לו להישבר. זה יכול להיות פשוט: כשאתם חולים, כשיש אירוע חשוב, או כשכדי לשחק תצטרכו להיות לא מנומסים למי שיושב לידכם. רצף אפשר להתחיל מחדש.

ועוד משהו: יהיו ימים עם לוח נוראי. אותיות שלא מתחברות, וגם התוצאה הכי טובה שם בינונית. זה לא כישלון שלכם. הלוח לא חייב לכם כלום. קבלו את הסיבוב הגרוע והמשיכו הלאה.`,
      },
      {
        title: 'למה כדאי להתרגש פחות מהדירוג',
        content: `זה מגיע בסוף, כי זו העצה שהכי קל לשכוח.

כשאכפת לכם יותר מדי מהדירוג, המשחק נהיה פחות טוב. אתם בודקים את הטבלה במקום את הלוח. אתם ממהרים, שולחים דברים שברור לכם שהם לא מילים, ומפסיקים ליהנות.

יש מחקר ידוע על לחץ, [העבודה של ביילוק וקאר מ-2001](https://doi.org/10.1037/0096-3445.130.4.701). הם מצאו שתחת לחץ אנשים מצליחים פחות במכות גולף קצרות, ושתשומת לב צמודה לתנועה מתורגלת היטב פוגעת בה. במשימת חשבון עם אותיות הם לא מצאו את אותו אפקט. אז אני לא יכול להגיד לכם שלחץ הורס גם חיפוש מילים באותה דרך. זו תזכורת טובה לכך ש"להתאמץ יותר" לא תמיד עוזר, ולא יותר מזה.

מה כן אפשר לעשות? לבחור מטרה שבשליטתכם. הדירוג לא בשליטתכם, כי הוא תלוי גם במה שאחרים עושים היום. אבל אתם מחליטים אם להסתכל על כל הלוח לפני שמתחילים, ואם לעזוב פינה אחרי 15 שניות. בחרו אחד מאלה לאתגר של היום, ולפיו תשפטו את עצמכם.

ואם הדירוג באמת מלחיץ אתכם? שחקו במצב תרגול. האתגר היומי יחזור מחר.`,
      },
      {
        content: `זו הרבה פסיכולוגיה בשביל חידה של כמה דקות, ואתם לא צריכים את הכול. בחרו רעיון אחד, נסו אותו כמה ימים, והשאירו אותו רק אם המשחק נהיה כיף יותר.

אם אתם לוקחים מכאן רק כמה דברים, קחו את אלה. הסתכלו לפני שאתם פועלים. התחילו בקטן, ושלחו את המילה הארוכה כשאתם רואים אותה. אל תריבו עם פינה שאין בה כלום. קחו הפסקה אמיתית כשהחידה מאפשרת. ושחקו כשאתם באמת ערים.

יהיו ימים שתרסקו את הלוח. יהיו ימים שהלוח ירסק אתכם. שניהם בסדר.`,
      },
      {
        content: `מקורות:
- [3Blue1Brown, פתרון וורדל בעזרת תורת המידע (סרטון באנגלית)](https://www.youtube.com/watch?v=v68zYyaEmEA)
- [סקירה של 65 מחקרים על שעות היום וביצועים: Chronobiology International (2025)](https://doi.org/10.1080/07420528.2025.2490495)
- [צ'ייס וסיימון, תפיסה וזיכרון בשחמט: Cognitive Psychology (1973)](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [קוואן, על מגבלת הקיבולת של הזיכרון לטווח קצר: Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [מטא-אנליזה על אפקט הדגירה: Psychological Bulletin](https://doi.org/10.1037/a0014212)
- [ניתוח של 607 אומדנים של שנאת הפסד (קדם-פרסום)](https://doi.org/10.31222/osf.io/hnefr)
- [ביילוק וקאר, על ביצועים תחת לחץ: Journal of Experimental Psychology: General (2001)](https://doi.org/10.1037/0096-3445.130.4.701)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'אתגר יומי',
    practice: 'תרגול',
  },
  sv: {
    title: 'Strategier för dagliga utmaningen: Vad som faktiskt spelar roll',
    subtitle: 'Taktik från tävlings-Scrabble, lite psykologi och en matematik-youtubers syn på Wordle. Sådant du kan använda redan i dagens utmaning.',
    category: 'Strategi',
    readTime: '12 min läsning',
    authorName: 'Ordnörden',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `I en daglig utmaning får alla samma pussel och en dag på sig att lösa det. Det är en stor del av charmen. Du kan inte välja ett lättare bräde, du kan inte skylla på dragningen, och i morgon är det här brädet borta.

Det kryper också under huden på en. Det som börjar som "jag kör bara en snabb runda" blir en ritual, och till slut ligger du i sängen och undrar vilket ord du missade. Ska du ändå tänka så mycket på det kan du lika gärna bli lite bättre.

Här är därför en samling saker som hjälper. En del är lånat från tävlings-Scrabble, en del kommer från en matematik-youtubers sätt att se på Wordle, och bakom några av råden finns psykologisk forskning. Där det finns forskning länkar jag till den och skriver hur långt den räcker, för en studie om golf eller schack är ingen studie om ordspel. Resten är vanliga råd som du kan prova på ditt eget bräde.`,
      },
      {
        title: 'När ska du spela?',
        content: `När du spelar har betydelse. Men kanske inte på det sätt som produktivitetsbloggar påstår.

Det finns ingen magisk timme som passar alla. [En genomgång från 2025 av 65 studier](https://doi.org/10.1080/07420528.2025.2490495) undersökte om människor presterar bättre vid de tider som passar dem: morgonmänniskor på morgonen och kvällsmänniskor på kvällen. Bland vuxna mellan 18 och 45 år syntes effekten i 29 av 64 studier. Den bästa tiden beror alltså på vem du är, och även då är resultaten blandade.

Den användbara frågan är enklare: när känner du dig vaken? Spela då. Om du gör den dagliga utmaningen halvsovande i sängen, eller under de två minuterna före ett möte, kan du inte skylla allt på brädet. Prova att flytta den till en lugnare stund i en vecka och se om det känns annorlunda. Väljer du samma stund varje dag blir det dessutom lättare att komma ihåg den. Det tackar sviten för.

Du behöver inte ställa ett alarm för att spela ett ordspel. Koppla det hellre till något du redan gör, som morgonkaffet eller bussen hem.`,
      },
      {
        title: 'Titta i fem sekunder först, en idé från schacket',
        content: `Den här vanan är lånad från schacket, och den kostar nästan ingenting att prova.

När brädet dyker upp, rör ingenting. Börja inte svepa. Titta bara. Fem sekunder, kanske tio. Låt ögonen vandra över hela rutnätet utan att försöka bilda något bestämt ord.

Schackhistorien går tillbaka till [en studie av Chase och Simon från 1973](https://doi.org/10.1016/0010-0285%2873%2990004-2). Tre spelare, en mästare, en stark klubbspelare och en nybörjare, tittade på en ställning i fem sekunder och byggde sedan upp den ur minnet. Mästaren var mycket bättre när ställningarna kom från riktiga partier. När pjäserna stod slumpmässigt försvann försprånget. Det mästaren hade var vana: blicken går till grupper den redan känner igen.

Ingen har visat att fem sekunders tittande gör dig bättre på bokstavsrutnät. Men det löser ett verkligt problem. Om du kastar dig över det första ordet du ser är det lätt att bli kvar i det hörnet och aldrig titta på vänster sida av brädet. En snabb överblick ger dig två eller tre ställen att gå till sedan.

På ett bräde med klocka håller du det kort. I ett pussel utan klocka tar du den tid du vill.`,
      },
      {
        title: 'Korta ord först, med ett undantag',
        content: `Instinkten säger åt dig att gå på de stora orden. Sju bokstäver. Åtta bokstäver. Jag fattar. Det finns något djupt tillfredsställande i att hitta ett jättelångt ord på ett litet rutnät.

Att börja med korta ord är ändå en bra vana. De går fort att hitta, de får igång dig, och de visar ofta var de långa finns. Hittar du SPEL kan du kolla efter SPELA och SPELARE. Varje kort ord är en fråga: går det att bygga ut?

Undantaget är det långa ord du redan ser. Titta på siffrorna. I en vanlig runda i LexiClash ger ett ord på tre bokstäver 10 poäng, ett på fem bokstäver 50 och ett på sju bokstäver 200. Tre trebokstavsord ger dig 30. Det dagliga ordhjulet har en egen tabell, men skillnaden är lika tydlig: 12 poäng för tre bokstäver och 144 för sju. Så om du har fått syn på sju bokstäver, spara dem inte till senare. Spela dem.

Det du vill undvika är mellanläget, när du stirrar på rutnätet efter ett långt ord som du bara misstänker finns där. Under tiden kunde du plocka de små, och de kanske leder dig dit.

Scrabble-spelare har en liknande avvägning. En bingo, där man använder alla sju brickorna, är underbar att lägga, men man kan inte sitta och vänta på en varje tur. Man spelar ett rejält ord, behåller bra bokstäver och tar bingon när den kommer.

Leta alltså gärna efter långa ord, men ge det en begränsad tid. Dyker inget upp går du tillbaka till de korta.`,
      },
      {
        title: 'Chunking: att se orddelar i stället för bokstäver',
        content: `Det finns ett begrepp inom psykologin som heter chunking, att flera saker slås ihop till en enhet. Det hjälper till att förklara varför vissa spelare verkar hitta ord i övermänsklig fart.

Titta på bokstäverna N-I-N-G. Först är det fyra separata bokstäver. Efter ett tag ser du en enda bit: -NING. En ändelse. Den föreslår genast en rad ord: TIDNING, RÄKNING, ÖVNING, SPÄNNING.

Det har betydelse eftersom arbetsminnet är litet. [Nelson Cowans översikt av forskningen](https://doi.org/10.1017/S0140525X01003922) landar i ungefär fyra enheter i genomsnitt. Fyra lösa bokstäver fyller det. Med fyra bekanta bitar har du mycket mer att bygga med. Så samla på bitar: -HET, -LIG, -ARE, FÖR-, BE-, UT-. Vanliga konsonantpar: SK, ST, TR, BR.

Det går att öva. Under dina fem sekunder letar du först efter ändelser, sedan efter förled och sist efter konsonantpar. I början får du påminna dig själv, senare gör du det utan att tänka.

Vill du ha en liten övning kan du ta fram gårdagens bräde när du är klar med det. Leta inte efter ord alls. Lägg bara märke till grupperna: ett -ER här, ett ST där. Försök sedan koppla något till var och en. De första minuterna känns det meningslöst. Sedan hittar du ett ord du missade i går och blir irriterad.`,
      },
      {
        title: 'Fastna inte: 15-sekundersregeln',
        content: `Om du inte hittat ett ord på 15 sekunder är du fast. Det känns inte som att du är fast. Det känns som att du "nästan är där", som att du har ordet på tungan, som att det lossnar om du bara stirrar på bokstäverna tre sekunder till. Det gör det inte. Gå vidare.

Jag brukar tänka på det som att man fastnar i en form. Du har övertygat dig själv om att en viss bokstavskombination måste vara ett ord, och du slutar överväga något annat. Det enklaste sättet att ta sig ur det är att flytta blicken till en annan del av brädet.

Ge dig själv en regel: efter 15 sekunder utan ett nytt ord tittar du på det motsatta hörnet av rutnätet. Inte på området intill, utan på det motsatta hörnet. Siffran är inte vetenskaplig. Ta tio sekunder eller tjugo om det passar dig bättre. Poängen är att ha en regel, så att du slipper fatta beslutet när du är upptagen med att vara envis.

Ordet du försöker hitta finns ofta inte ens där. Det saknas en bokstav, eller så ligger två av bokstäverna inte intill varandra. Ju snabbare du accepterar det och går vidare, desto snabbare hittar du ord som faktiskt finns.`,
      },
      {
        title: 'Lägg det ifrån dig och kom tillbaka',
        content: `Det här låter som pseudovetenskap, men det finns riktig forskning om det.

Psykologer kallar det inkubationseffekten: du lägger undan ett problem, gör något annat, och det går bättre när du kommer tillbaka. [En metaanalys av studier om inkubation](https://doi.org/10.1037/a0014212) fann en positiv effekt totalt sett. Den var större i uppgifter där man ska komma på många idéer och mindre i ord- och bildgåtor. Den finns alltså, men den är ingen magi.

De studierna handlade om pauser där man verkligen lade problemet åt sidan. De säger inget om att två sekunder mellan två ord skulle hjälpa. Tycker du om att ta ett andetag efter varje ord, gör det. Det kan åtminstone hindra dig från att dra samma felaktiga väg två gånger.

Var kan du ta en riktig paus? I ett pussel utan klocka. Har du bara några gissningar kvar och inget passar, lägg ifrån dig mobilen. Koka kaffe. Gå ut med hunden. Titta sedan på bokstäverna som om du aldrig hade sett dem. Ofta märker du att du hade bestämt något för tidigt, till exempel vilken bokstav som kommer först.

På ett bräde med klocka går det inte, så gör det näst bästa och byt ställe att titta på.`,
      },
      {
        title: 'Informationsteori och de ovanliga bokstäverna',
        content: `Grant Sanderson, matematikern bakom YouTube-kanalen 3Blue1Brown, har gjort [en video om att lösa Wordle med informationsteori](https://www.youtube.com/watch?v=v68zYyaEmEA). Den handlar bara om Wordle. Det som följer är mitt eget försök att låna idén till bokstavsrutnät.

Grundtanken är att en bra gissning är en som lär dig mycket. I Wordle betyder det att välja ord som troligen utesluter många möjligheter, vilket svaret än är. Om dagens utmaning ger dig återkoppling på gissningar kan du använda den så. Upprepa inte bokstäver som du redan vet är fel, och testa nya bokstäver tidigt.

På ett rutnät finns inga gissningar som snävar in läget, men vissa bokstäver gör det åt dig. Q, Z, X och W passar i få svenska ord. När du ser en sådan, titta snabbt på grannarna. Antingen finns det ett ord där eller så går du vidare. Ett område med E, A, R och S har däremot massor av möjliga ord och förtjänar mer av din tid.

En rimlig ordning är därför: de ovanliga bokstäverna först, en snabb koll på grannarna, och sedan de vanliga områdena där du tillbringar det mesta av rundan. Börjar du med de ovanliga glömmer du inte bort dem.

I ordhjulet gör bokstaven i mitten samma jobb. Varje ord måste innehålla den, så börja där. Vad brukar stå före den? Vad brukar komma efter? Längre ord är värda mer, så när du har ett kort kan du försöka bygga ut det.`,
      },
      {
        title: 'Vad ligger bredvid ditt senaste ord?',
        content: `I tävlings-Scrabble är "leave" de bokstäver som blir kvar på stället när du har lagt ett ord. En bra leave är flexibla bokstäver som passar i många framtida ord. En dålig är fyra konsonanter som inte vill ha med varandra att göra.

Gäller det ett bokstavsrutnät? Inte direkt. På ett vanligt rutnät eller hjul tar ingenting slut. Bokstäverna ligger kvar, och du kan använda samma bricka igen i nästa ord.

Men det finns en mindre idé i det som går att ta med sig. När du är klar med ett ord tittar du redan på en del av brädet, och du känner de bokstäverna. Innan du hoppar därifrån, kolla vad som ligger intill ordet du nyss hittade. Finns det ett R eller ett N som ger en ny böjning? Går det att byta ut första bokstaven? BOK kan bli TOK, KOK och BOKEN om bokstäverna ligger rätt.

I en del spel försvinner bokstäverna du använder. I Blast-läget i LexiClash lämnar brickorna i ditt ord brädet och resten flyttar sig. Där passar Scrabble-tänket mycket bättre: har du två möjliga ord, fundera på vad vart och ett lämnar efter sig.`,
      },
      {
        title: 'Sviter på gott och ont',
        content: `Jag har komplicerade känslor om sviter.

En daglig svit är en mycket effektiv motivation. Tack vare den öppnar du utmaningen även de dagar då du annars hade glömt. Men en svit kan också göra en trevlig vana till en plikt, om man inte ser upp.

En del av förklaringen är förlustaversion: en förlust känns större än en lika stor vinst. [En analys av 607 skattningar från 150 artiklar](https://doi.org/10.31222/osf.io/hnefr) hamnade på ett genomsnitt strax under två mot ett. Studierna handlar mest om pengar och inte om spel, men den som har en lång svit känner igen känslan. Dag 47 känns inte särskilt märkvärdig. Att förlora dag 47 känns fruktansvärt.

En lång svit kan locka fram ganska dumma beslut. Tänk dig någon som spelar med feber, eller under bordet på ett bröllop, bara för att räknaren kräver det. Vid det laget är det du som arbetar för sviten.

Mitt råd: njut av sviten, men bestäm i förväg när den får brytas. Det kan vara enkelt: du är sjuk, något viktigt händer eller du skulle behöva vara ohövlig mot någon bredvid dig för att hinna spela. En svit går att börja om.

Och räkna med dåliga bräden. Vissa dagar vill bokstäverna inte samarbeta, och då är även ett bra resultat ganska lågt. Ta den rundan för vad den är och gå vidare.`,
      },
      {
        title: 'Varför det är bra att bry sig lite mindre om rankingen',
        content: `Det här kommer sist, för det är det råd som är lättast att glömma.

Att bry sig för mycket om sin ranking kan göra spelet sämre. Du kollar topplistan i stället för brädet. Du stressar, skickar in saker som du vet inte är ord, och slutar ha roligt.

Det finns en känd studie om press, [Beilock och Carrs arbete från 2001](https://doi.org/10.1037/0096-3445.130.4.701). De såg att människor presterade sämre under press när de puttade i golf, och att det störde en inövad rörelse att följa den noga steg för steg. I en huvudräkningsuppgift med bokstäver såg de inte samma sak. Jag kan därför inte påstå att press förstör ordletandet på samma sätt. Det är en bra påminnelse om att "försök hårdare" inte alltid är svaret, och längre än så drar jag det inte.

Det du kan göra är att välja ett mål som du själv styr över. Din ranking styr du inte över, eftersom den beror på hur andra spelar i dag. Men du bestämmer om du tittar på hela brädet innan du börjar, och om du lämnar ett hörn efter 15 sekunder. Välj en av de sakerna i dagens utmaning och bedöm dig själv efter den.

Och om rankingen verkligen stressar dig? Spela fritt övningsläge. Den dagliga utmaningen är tillbaka i morgon.`,
      },
      {
        content: `Det är mycket psykologi för ett pussel som tar några minuter. Du behöver inte allt. Välj en idé, prova den i några dagar och behåll den bara om spelet blir roligare.

Om du bara tar med dig några saker, ta de här. Titta innan du agerar. Börja smått, och spela det långa ordet när du ser det. Bråka inte med ett hörn som är tomt. Ta en riktig paus när pusslet tillåter det. Och för allt i världen, spela när du faktiskt är vaken.

Vissa dagar krossar du det. Vissa dagar krossar brädet dig. Båda är okej. Det är ett spel.`,
      },
      {
        content: `Källor:
- [3Blue1Brown, om att lösa Wordle med informationsteori (video på engelska)](https://www.youtube.com/watch?v=v68zYyaEmEA)
- [Genomgång av 65 studier om tid på dygnet och prestation: Chronobiology International (2025)](https://doi.org/10.1080/07420528.2025.2490495)
- [Chase och Simon, om perception och minne i schack: Cognitive Psychology (1973)](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [Cowan, om korttidsminnets kapacitet: Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [Metaanalys av inkubationseffekten: Psychological Bulletin](https://doi.org/10.1037/a0014212)
- [Analys av 607 skattningar av förlustaversion (preprint)](https://doi.org/10.31222/osf.io/hnefr)
- [Beilock och Carr, om prestation under press: Journal of Experimental Psychology: General (2001)](https://doi.org/10.1037/0096-3445.130.4.701)`,
      },
    ],
    backToBlog: 'Tillbaka till Bloggen',
    tryDaily: 'Dagens Utmaning',
    practice: 'Öva',
  },
  ja: {
    title: 'デイリーチャレンジ戦略：本当に重要なこと',
    subtitle: '競技スクラブルの戦術、少しの心理学、そして数学系YouTuberのWordleの考え方。今日のチャレンジですぐに使えるものを集めました。',
    category: '戦略',
    readTime: '読了時間：12分',
    authorName: 'ワードオタク',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `デイリーチャレンジでは、全員が同じ問題に挑む。与えられる時間は1日だけだ。面白さの大半はそこにある。簡単な盤面を選ぶことも、引きの悪さのせいにすることもできない。そして明日になれば、この盤面はもうない。

しかも、くせになる。「ちょっと1ラウンドだけ」で始めたものがいつの間にか日課になり、気がつくと布団の中で、見逃した単語は何だったのかと考えている。どうせそこまで考えるなら、少しうまくなったほうが楽しい。

そこで、役に立つことをここにまとめた。競技スクラブルから借りたもの、数学系YouTuberのWordleの考え方から借りたもの、心理学の研究が背景にあるものがある。研究があるところにはリンクを付けて、どこまで言えるのかも書いた。ゴルフやチェスの研究は、ワードゲームの研究ではないからだ。残りは、自分の盤面で試せるふつうのアドバイスだ。`,
      },
      {
        title: 'いつプレイするのがいいか',
        content: `いつプレイするかには意味がある。ただし、生産性ブログに書いてあるような意味ではないかもしれない。

誰にでも合う魔法の時間はない。[65件の研究をまとめた2025年のレビュー](https://doi.org/10.1080/07420528.2025.2490495)は、朝型の人は朝に、夜型の人は夜に成績が上がるのかを調べた。18歳から45歳の大人では、64件の研究のうち29件でその効果が見つかった。つまり、いい時間は人によって違うし、それでも結果はまちまちだということだ。

役に立つ質問はもっと単純だ。自分の頭がさえているのはいつか。そのときにプレイしよう。ベッドで半分眠りながら、あるいは会議の2分前に挑んでいるなら、全部を盤面のせいにはできない。1週間だけ、もう少し落ち着いた時間に移して、感じ方が変わるか試してほしい。毎日同じタイミングに決めれば、忘れにくくもなる。連続記録にもやさしい。

ワードゲームのためにアラームを設定する必要はない。朝のコーヒーや帰りの電車など、もともとある習慣にくっつけてしまえばいい。`,
      },
      {
        title: '最初の5秒は見るだけ：チェスから借りたアイデア',
        content: `これはチェスの世界から借りた習慣だ。試すのに手間はほとんどかからない。

盤面が表示されたら、何も触らない。スワイプも始めない。ただ見る。5秒、長くて10秒。特定の単語を作ろうとせず、グリッド全体に目を動かす。

チェスの話のもとは、[1973年のチェイスとサイモンの研究](https://doi.org/10.1016/0010-0285%2873%2990004-2)だ。名人、強いクラブプレイヤー、初心者の3人が局面を5秒間見て、記憶だけで並べ直した。実際の対局から取った局面では、名人がずっと上手だった。駒をでたらめに置くと、その差は消えた。名人が持っていたのは「見慣れている」という強みだった。目が、すでに知っているまとまりに向かうのだ。

5秒見れば文字グリッドがうまくなる、と証明した人はいない。でも、現実の問題を1つ解決してくれる。最初に見えた単語に飛びつくと、その角に居座ってしまい、盤面の左側を一度も見ないまま終わりがちだ。先にざっと見ておけば、次に行く場所が2つか3つ手に入る。

時間制限のある盤面では短めに。時計のないパズルなら、好きなだけ見ればいい。`,
      },
      {
        title: '短い単語を先に。ただし例外が1つ',
        content: `本能は「大きな単語を狙え」と言ってくる。7文字。8文字。気持ちはわかる。小さなグリッドで長い単語を見つけたときの満足感は格別だ。

それでも、短い単語から始めるのはいい習慣だ。すぐ見つかるし、調子が出るし、長い単語のありかを教えてくれることも多い。「はな」が見つかったら、「はなび」や「はなみ」を探してみる。短い単語はどれも「これは伸ばせるか」という問いになる。

例外は、もう見えている長い単語だ。数字を見てほしい。LexiClashの通常ラウンドでは、3文字の単語が10点、5文字が50点、7文字が200点。3文字の単語を3つ見つけても30点だ。毎日のワードホイールには別の得点表があるが、差がはっきりしているのは同じだ。3文字で12点、7文字で144点になる。だから、7文字が見えたなら後回しにしない。すぐに出そう。

避けたいのはその中間だ。「たぶんある」という程度の長い単語を探して、グリッドをにらみ続けること。その間に小さな単語を拾えるし、それが長い単語への道になるかもしれない。

スクラブルにも似た悩みがある。7枚のタイルを全部使う「ビンゴ」は最高の一手だが、毎ターンそれを待っているわけにはいかない。堅実な単語を出し、いい文字を残し、ビンゴが来たら逃さない。

長い単語は意識して探していい。ただし時間を区切り、出てこなければ短い単語に戻ろう。`,
      },
      {
        title: 'チャンキング：文字ではなく、かたまりを見る',
        content: `心理学に「チャンキング」という考え方がある。複数のものを1つのまとまりとして扱うことだ。一部のプレイヤーが人間離れした速さで単語を見つけるように見える理由を考えるうえで、いい手がかりになる。

「し・ょ・う」という並びを見てみよう。最初はばらばらの文字だ。慣れてくると「しょう」という1つのかたまりに見える。すると「しょうがつ」「しょうゆ」「しょうぶ」といった単語がすぐに浮かぶ。

これが大事なのは、ワーキングメモリが小さいからだ。[ネルソン・コーワンのレビュー](https://doi.org/10.1017/S0140525X01003922)では、限界は平均しておよそ4チャンクとされている。ばらばらの文字が4つあれば、もういっぱいだ。見慣れたかたまりが4つなら、使える材料はずっと増える。だから、かたまりを集めよう。語尾の「ない」「ます」「れる」。語頭の「お」「ふ」「み」。そして「きょう」「ちょう」「じゅう」。

これは練習できる。最初の5秒で、まず語尾、次に語頭、それから「しょう」のようなかたまりを探す。はじめは自分に言い聞かせる必要があるが、そのうち考えなくてもできるようになる。

小さな練習をしたいなら、終わった昨日の盤面をもう一度見てほしい。単語は探さない。かたまりだけに目を留める。それから、1つずつ何かをつなげてみる。最初の数分は無意味に感じる。そのうち昨日見逃した単語が見つかって、悔しくなる。`,
      },
      {
        title: '行き詰まったら動く：15秒ルール',
        content: `15秒以内に単語が見つからなかったら、行き詰まっている。本人にはその自覚がない。「もう少しで出そう」な気がする。喉まで出かかっていて、あと3秒この文字を見つめればひらめきそうな気がする。でも、ひらめかない。先に進もう。

私はこれを「形にハマる」と呼んでいる。この並びは単語になるはずだと思い込み、ほかの可能性を考えなくなってしまう状態だ。抜け出すいちばん簡単な方法は、盤面の別の場所に目を移すことだ。

そこで、ルールを決めておこう。新しい単語が出ないまま15秒経ったら、グリッドの反対側の角を見る。隣ではなく、反対側の角だ。15という数字に科学的な根拠はない。10秒でも20秒でも、自分に合うものでいい。大事なのはルールを決めておくことだ。意地になっている最中に判断しなくて済む。

探している単語は、そもそもそこにないことも多い。1文字足りなかったり、2つの文字が隣り合っていなかったりする。それを早く受け入れて先に進めば、実際にある単語を早く見つけられる。`,
      },
      {
        title: 'いったん離れて、戻ってくる',
        content: `疑似科学のように聞こえるが、ちゃんとした研究がある。

心理学では「インキュベーション効果」と呼ばれている。問題をいったん脇に置き、別のことをしてから戻ると、うまくいきやすくなるというものだ。[この効果の研究をまとめたメタ分析](https://doi.org/10.1037/a0014212)では、全体としてプラスの効果が見つかった。アイデアをたくさん出す課題では大きく、言葉や図のパズルでは小さかった。実在する効果だが、魔法ではない。

これらの研究が扱ったのは、問題から本当に離れる休憩だ。単語と単語の間に2秒置けば効く、とは言っていない。単語を1つ送信するたびに一呼吸置くのが好きなら、もちろんそうしていい。少なくとも、同じ間違った道を2回なぞるのは防げるかもしれない。

本物の休憩を取れるのは、時計のないパズルだ。残りの回数が少なく、何も当てはまらないなら、スマホを置こう。コーヒーをいれる。犬の散歩に行く。それから、初めて見るつもりで文字を眺める。最初の文字はこれだ、などと早く決めすぎていたことに気づくことがよくある。

時間制限のある盤面ではそれができない。だから次善の策として、見る場所を変えよう。`,
      },
      {
        title: '情報理論と珍しい文字',
        content: `YouTubeチャンネル3Blue1Brownを運営する数学者グラント・サンダーソンは、[情報理論でWordleを解く動画](https://www.youtube.com/watch?v=v68zYyaEmEA)を公開している。扱っているのはWordleだけだ。ここから先は、その考え方を文字グリッドに借りてみた私なりの試みだ。

要点は、いい推測とは多くのことを教えてくれる推測だ、ということ。Wordleなら、答えが何であっても多くの候補を消せそうな単語を選ぶ。今日のチャレンジが推測にヒントを返してくれるタイプなら、同じように使おう。違うとわかっている文字は繰り返さず、新しい文字を早めに試す。

文字グリッドには候補を絞る推測がない。でも、文字そのものが絞ってくれることがある。「ぬ」「へ」「ぺ」「ぢ」のような文字は、使われる単語が比較的少ない。見つけたら、隣の文字をさっと確認する。単語があれば出し、なければ次へ行く。反対に「い」「う」「ん」「し」が集まっている場所には可能性がたくさんあるので、もっと時間をかける価値がある。

だから、順番はこう考えるといい。まず珍しい文字、次にその隣、それからよく使う文字が集まった場所。ラウンドの大半は最後の場所で過ごす。珍しい文字を先に片づけておけば、忘れることもない。

ワードホイールでは、中央の文字が同じ役割をする。どの単語にも必ず入れなければならないので、そこから始めよう。その文字の前には何が来やすいか。後ろには何が来やすいか。長い単語ほど点が高いので、短いものが見つかったら伸ばせないか試してみる。`,
      },
      {
        title: 'さっきの単語の隣に何があるか',
        content: `競技スクラブルで「リーブ」とは、単語を出したあとラックに残る文字のことだ。いいリーブは、いろいろな単語に使える柔軟な文字。悪いリーブは、どうやってもつながらない子音4つだ。

これは文字グリッドにも当てはまるだろうか。そのままでは当てはまらない。ふつうのグリッドやホイールでは、何も減らない。文字はその場に残り、次の単語で同じタイルをまた使える。

ただ、もう少し小さなアイデアなら持ち込める。単語を1つ見つけ終えたとき、目はすでに盤面のある場所を見ていて、そこの文字もわかっている。別の場所へ飛ぶ前に、今の単語に何が触れているかを確かめよう。後ろに1文字足せないか。最初の文字を入れ替えられないか。「かき」なら、文字の位置しだいで「かきね」「さき」「あき」になる。

使った文字が消えるゲームもある。LexiClashのBlastモードでは、単語に使ったタイルが盤面からなくなり、残りが動く。そこではスクラブル式の考え方がずっとよく合う。2つの単語で迷ったら、それぞれが何を残すかを考えよう。`,
      },
      {
        title: '連続記録のいいところと困ったところ',
        content: `連続記録については、複雑な気持ちがある。

毎日の連続記録は、とてもよく効くモチベーションだ。おかげで、忘れていたはずの日にもチャレンジを開くことになる。でも気をつけないと、楽しい習慣が義務に変わってしまう。

理由の1つは「損失回避」だ。同じ大きさなら、得るよりも失うほうが強く感じられる。[150本の論文から607の推定値を集めた分析](https://doi.org/10.31222/osf.io/hnefr)では、平均は2対1を少し下回るくらいだった。研究の多くはお金の話で、ゲームの話ではない。それでも、長い連続記録を持つ人なら覚えがあるはずだ。47日目は特別に感じない。47日目を失うのは最悪に感じる。

長い記録は、人に理屈に合わないことをさせる。熱があるのにプレイする人や、結婚式の最中にテーブルの下でプレイする人を想像してほしい。カウンターを途切れさせないためだけにだ。そこまで来ると、もう記録のために働いているようなものだ。

私のアドバイスはこうだ。記録を楽しみつつ、途切れていい場合を先に決めておく。たとえば、体調が悪いとき、大事な予定があるとき、隣にいる人に失礼をしないとプレイできないとき。記録はまた始められる。

それから、ひどい盤面の日もある。文字がまったく協力してくれず、うまくやっても低い点で終わる。そういうラウンドだったと受け止めて、次に進もう。`,
      },
      {
        title: 'ランキングを気にしすぎないほうがいい理由',
        content: `これを最後に置いたのは、いちばん忘れやすいアドバイスだからだ。

順位を気にしすぎると、ゲームがつまらなくなることがある。盤面ではなくランキング表を見てしまう。焦って、単語ではないとわかっているものまで送信する。楽しくなくなる。

プレッシャーについては、[2001年のベイロックとカーの研究](https://doi.org/10.1037/0096-3445.130.4.701)がよく知られている。ゴルフのパットではプレッシャーで成績が落ち、よく練習した動作に細かく注意を向けるとかえって乱れることがわかった。一方、文字を使った暗算の課題では同じことは見られなかった。だから、プレッシャーが単語探しも同じように壊すとは言えない。「もっと頑張れ」がいつも答えとは限らない、と思い出させてくれる話ではある。言えるのはそこまでだ。

できるのは、自分で決められる目標を選ぶことだ。順位は、今日ほかの人がどうプレイするかにも左右される。でも、始める前に盤面全体を見るかどうか、15秒で角を離れるかどうかは自分で決められる。今日のチャレンジではどちらか1つを選び、それで自分を採点しよう。

ランキングが本当にストレスなら、フリー練習モードで遊べばいい。デイリーチャレンジは明日また来る。`,
      },
      {
        content: `数分で終わるパズルにしては、心理学の話が多くなった。全部を覚える必要はない。アイデアを1つ選んで何日か試し、ゲームが前より楽しくなったときだけ続ければいい。

いくつかだけ持ち帰るなら、これにしてほしい。動く前に見る。小さく始めて、長い単語が見えたらすぐ出す。何もない角とけんかしない。パズルが許すときは、ちゃんと休憩する。そして、頭がさえているときにプレイする。

圧勝する日もある。盤面に圧倒される日もある。どちらでもいい。ゲームなのだから。`,
      },
      {
        content: `参考資料：
- [3Blue1Brown、情報理論でWordleを解く（英語の動画）](https://www.youtube.com/watch?v=v68zYyaEmEA)
- [時間帯と成績に関する65件の研究のレビュー：Chronobiology International（2025年）](https://doi.org/10.1080/07420528.2025.2490495)
- [チェイスとサイモン、チェスにおける知覚と記憶：Cognitive Psychology（1973年）](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [コーワン、短期記憶の容量の限界：Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [インキュベーション効果のメタ分析：Psychological Bulletin](https://doi.org/10.1037/a0014212)
- [損失回避に関する607の推定値の分析（プレプリント）](https://doi.org/10.31222/osf.io/hnefr)
- [ベイロックとカー、プレッシャー下での成績：Journal of Experimental Psychology: General（2001年）](https://doi.org/10.1037/0096-3445.130.4.701)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジ',
    practice: '練習',
  },
  ru: {
    title: 'Стратегии ежедневного челленджа: что на самом деле помогает',
    subtitle: 'Тактика из турнирного Скрэббла, немного психологии и взгляд ютубера-математика на Wordle. То, что можно применить уже в сегодняшнем челлендже.',
    category: 'Стратегия',
    readTime: 'Читать 12 минут',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх, словарном запасе и изучении языков.',
    sections: [
      {
        content: `В ежедневном челлендже все получают одну и ту же задачу и один день на её решение. В этом и есть главная прелесть. Нельзя выбрать доску полегче, нельзя свалить всё на невезение, а завтра этой доски уже не будет.

А ещё это затягивает. Начинается с «ладно, разочек быстро сыграю», превращается в ритуал, и вот ты уже лежишь в кровати и гадаешь, какое слово пропустил. Раз уж всё равно столько об этом думаешь, можно заодно научиться играть чуть лучше.

Здесь собрано то, что помогает. Что-то взято из турнирного Скрэббла, что-то из подхода ютубера-математика к Wordle, а за некоторыми советами стоят исследования по психологии. Там, где исследование есть, я даю ссылку и пишу, что из него следует, а что нет, потому что работа про гольф или шахматы ничего не доказывает про словесные игры. Остальное — простые советы, которые можно проверить на своей доске.`,
      },
      {
        title: 'Когда лучше играть',
        content: `Время игры имеет значение. Но, скорее всего, не так, как пишут в блогах о продуктивности.

Волшебного часа, который подходит всем, нет. [Обзор 65 исследований, вышедший в 2025 году](https://doi.org/10.1080/07420528.2025.2490495), проверял, справляются ли люди лучше в «свои» часы: жаворонки утром, совы вечером. У взрослых от 18 до 45 лет такой эффект нашли в 29 из 64 исследований. Значит, лучшее время зависит от тебя, и даже тогда результаты неоднозначны.

Полезный вопрос проще: когда ты чувствуешь себя бодрым? Тогда и играй. Если ты проходишь ежедневный челлендж в полусне в кровати или за две минуты до встречи, нельзя валить всё на доску. Попробуй на неделю перенести его на более спокойное время и посмотри, изменится ли ощущение. Если играть каждый день в один и тот же момент, его ещё и легче не забыть. Серия скажет спасибо.

Ставить будильник ради словесной игры не нужно. Просто привяжи её к тому, что и так делаешь каждый день: к утреннему кофе или дороге домой.`,
      },
      {
        title: 'Сначала пять секунд смотри: идея из шахмат',
        content: `Эта привычка позаимствована из шахмат, и попробовать её почти ничего не стоит.

Когда появляется доска, ничего не трогай. Не веди пальцем. Просто смотри. Пять секунд, может быть, десять. Пусть глаза пройдут по всей сетке, не пытаясь собрать какое-то конкретное слово.

Шахматная история идёт от [исследования Чейза и Саймона 1973 года](https://doi.org/10.1016/0010-0285%2873%2990004-2). Три игрока, мастер, сильный клубный шахматист и новичок, пять секунд смотрели на позицию, а потом восстанавливали её по памяти. На позициях из настоящих партий мастер был намного лучше. Когда фигуры расставляли случайно, преимущество исчезало. У мастера был опыт: взгляд сам идёт к знакомым группам.

Никто не доказал, что пять секунд разглядывания улучшают игру на сетке с буквами. Но одну реальную проблему они решают. Если броситься на первое попавшееся слово, легко остаться в этом углу и ни разу не посмотреть на левую половину доски. Быстрый обзор даёт два-три места, куда идти дальше.

На доске с таймером делай это коротко. В головоломке без таймера смотри сколько хочешь.`,
      },
      {
        title: 'Короткие слова сначала, с одним исключением',
        content: `Инстинкт подсказывает: «Бери большие слова». Семь букв. Восемь букв. Я понимаю. Есть что-то глубоко приятное в том, чтобы найти огромное слово на маленькой сетке.

И всё же начинать с коротких слов полезно. Они быстро находятся, помогают разогнаться и часто показывают, где лежат длинные. Нашёл ДОМ? Проверь, нет ли рядом букв на ДОМИК или ДОМЕН. Каждый раз спрашивай себя: а можно его продолжить?

Есть исключение: длинное слово, которое ты уже видишь. Посмотри на цифры. В обычном раунде LexiClash слово из трёх букв стоит 10 очков, из пяти 50, а из семи целых 200. Три трёхбуквенных слова дадут тебе 30. У ежедневного колеса слов своя таблица, но разница такая же заметная: 12 очков за три буквы и 144 за семь. Так что если заметил семь букв, не откладывай. Отправляй.

Избегать стоит промежуточного варианта, когда смотришь на сетку в поисках длинного слова, которое там только предполагаешь. За это время можно собрать мелкие, и они, возможно, сами приведут к большому.

В Скрэббле похожий выбор. Бинго, когда уходят все семь фишек, — прекрасный ход, но ждать его каждый раз нельзя. Играешь нормальное слово, оставляешь хорошие буквы и берёшь бинго, когда оно приходит.

Длинные слова можно искать специально. Просто дай себе на это немного времени, а если ничего не нашлось, возвращайся к коротким.`,
      },
      {
        title: 'Чанкинг: видеть части слов, а не буквы',
        content: `В психологии есть понятие «чанкинг», когда несколько элементов объединяются в одну единицу. Оно помогает понять, почему некоторые игроки находят слова будто бы со сверхчеловеческой скоростью.

Возьми буквы О-С-Т-Ь. Сначала это четыре отдельные буквы. Через какое-то время видишь один кусок: -ОСТЬ. Это суффикс, который сразу подсказывает слова: НОВОСТЬ, РАДОСТЬ, СКОРОСТЬ, ГОРДОСТЬ.

Это важно, потому что рабочая память маленькая. [В обзоре Нельсона Коуэна](https://doi.org/10.1017/S0140525X01003922) её предел оценивается в среднем примерно в четыре единицы. Четыре отдельные буквы её заполняют. С четырьмя знакомыми кусками можно построить гораздо больше. Поэтому собирай куски: -НИЕ, -СТВО, -НИК, -КА. Приставки ПЕРЕ-, ПРИ-, ПОД-, как в словах ПЕРЕДАЧА, ПРИХОД, ПОДЪЕЗД. Частые пары согласных: СТ, СК, ТР, ПР.

Это можно тренировать. За свои пять секунд сначала ищи концы слов, потом начала, потом пары согласных. Поначалу придётся себе напоминать, а позже будет получаться само.

Если хочешь маленькое упражнение, открой вчерашнюю доску, когда уже закончил с ней. Слова не ищи вообще. Просто отмечай группы: тут -ИК, там СТ. Потом попробуй к каждой что-нибудь пристроить. Первые минуты это кажется бессмысленным. А потом находишь слово, которое вчера пропустил, и злишься.`,
      },
      {
        title: 'Не застревай: правило 15 секунд',
        content: `Если за 15 секунд ты не нашёл слово, ты застрял. Ощущается это иначе. Кажется, что ты «вот-вот найдёшь», что слово вертится на языке, что надо посмотреть на эти буквы ещё три секунды, и оно вспомнится. Не вспомнится. Иди дальше.

Я называю это «застрять в форме». Ты убедил себя, что вот эти буквы обязаны сложиться в слово, и больше ничего не рассматриваешь. Проще всего выбраться так: перевести взгляд на другую часть доски.

Поэтому заведи правило: прошло 15 секунд без нового слова — смотри в противоположный угол сетки. Не на соседние клетки, а именно в противоположный угол. Число не научное. Возьми десять секунд или двадцать, если тебе так удобнее. Главное, чтобы правило было, и тогда не придётся ничего решать, пока ты занят тем, что упрямишься.

Слова, которое ты ищешь, часто там вообще нет. Не хватает одной буквы, или две буквы не соседние. Чем раньше ты это примешь и пойдёшь дальше, тем раньше найдёшь слова, которые там действительно есть.`,
      },
      {
        title: 'Отложи и вернись',
        content: `Звучит как псевдонаука, но настоящие исследования об этом есть.

Психологи называют это эффектом инкубации: откладываешь задачу, занимаешься чем-то другим, а когда возвращаешься, дело идёт лучше. [Метаанализ таких исследований](https://doi.org/10.1037/a0014212) нашёл в целом положительный эффект. Он был больше в заданиях, где нужно придумать много идей, и меньше в словесных и зрительных головоломках. То есть эффект есть, но чудес не бывает.

В этих работах речь шла о перерывах, когда люди по-настоящему откладывали задачу. О том, что помогают две секунды между словами, там ничего нет. Если тебе нравится делать вдох после каждого слова, делай. Возможно, это хотя бы не даст дважды провести по одному и тому же неверному пути.

Где можно сделать настоящий перерыв? В головоломке без таймера. Если попыток осталось мало и ничего не подходит, отложи телефон. Свари кофе. Выгуляй собаку. Потом посмотри на буквы так, будто видишь их впервые. Часто замечаешь, что слишком рано что-то решил, например какая буква стоит первой.

На доске с таймером так не получится, поэтому сделай то, что ближе всего: смени место, куда смотришь.`,
      },
      {
        title: 'Теория информации и редкие буквы',
        content: `Грант Сандерсон, математик и автор YouTube-канала 3Blue1Brown, сделал [видео о том, как решать Wordle с помощью теории информации](https://www.youtube.com/watch?v=v68zYyaEmEA). Оно только про Wordle. Дальше идёт моя собственная попытка перенести идею на сетку с буквами.

Главная мысль: хорошая попытка — та, которая много тебе сообщает. В Wordle это значит выбирать слова, которые, скорее всего, отсекут много вариантов, каким бы ни был ответ. Если сегодняшний челлендж показывает подсказки после попыток, используй их так же. Не повторяй буквы, которые уже точно не подходят, и пораньше проверяй новые.

На сетке нет попыток, которые сужают выбор, зато некоторые буквы делают это за тебя. Щ, Ъ, Э и Ф встречаются в сравнительно небольшом числе слов. Увидел такую букву — быстро посмотри на соседей. Либо слово есть, либо идёшь дальше. А вот участок с буквами О, А, Т и Р даёт массу вариантов и заслуживает больше времени.

Поэтому разумный порядок такой: сначала редкие буквы, быстрый взгляд на их соседей, потом участки с частыми буквами, где и проходит большая часть раунда. Если начать с редких, про них не забудешь.

В колесе слов ту же работу делает буква в центре. Она обязана быть в каждом слове, так что начинай с неё. Что обычно стоит перед ней? Что обычно идёт после? Длинные слова стоят больше, поэтому, найдя короткое, попробуй его продолжить.`,
      },
      {
        title: 'Что лежит рядом с последним словом?',
        content: `В турнирном Скрэббле «остатком» называют буквы, которые остались у тебя на подставке после хода. Хороший остаток состоит из гибких букв, которые войдут во многие будущие слова. Плохой состоит из четырёх согласных, которые не дружат между собой.

Работает ли это на сетке с буквами? Напрямую нет. На обычной сетке или в колесе ничего не расходуется. Буквы остаются на месте, и ту же клетку можно использовать в следующем слове.

Но одну идею поменьше перенести можно. Когда ты закончил слово, ты уже смотришь на какой-то участок и знаешь его буквы. Прежде чем прыгать в другое место, проверь, что соприкасается с найденным словом. Нельзя ли добавить букву в конец? Нельзя ли заменить первую? Из слова КОТ получаются РОТ, КОД и КОТИК, если буквы стоят где надо.

Бывают игры, где использованные буквы исчезают. В режиме Blast в LexiClash плитки твоего слова уходят с доски, а остальные сдвигаются. Там логика Скрэббла подходит гораздо лучше: если есть два варианта, подумай, что останется после каждого.`,
      },
      {
        title: 'Серии: хорошее и плохое',
        content: `К сериям у меня сложные чувства.

Ежедневная серия отлично мотивирует. Благодаря ей открываешь челлендж даже в те дни, когда забыл бы про него. Но если не следить, серия превращает приятную привычку в обязанность.

Отчасти дело в неприятии потерь: потеря ощущается сильнее, чем такой же по размеру выигрыш. [Анализ 607 оценок из 150 статей](https://doi.org/10.31222/osf.io/hnefr) дал в среднем чуть меньше, чем два к одному. Эти исследования в основном о деньгах, а не об играх, но любой, у кого есть длинная серия, узнает это чувство. 47-й день не кажется особенным. Потерять 47-й день ужасно.

Длинная серия может толкать на странные поступки. Представь человека, который играет с температурой или под столом на чужой свадьбе, потому что так требует счётчик. В этот момент ты уже работаешь на серию.

Мой совет: радуйся серии, но заранее реши, когда её можно прервать. Условия могут быть простыми: ты болеешь, в этот день важное событие или ради игры пришлось бы нагрубить человеку рядом. Серию всегда можно начать заново.

И будь готов к плохим доскам. Бывают дни, когда буквы не хотят складываться, и даже хороший результат выходит скромным. Прими этот раунд как есть и иди дальше.`,
      },
      {
        title: 'Почему о рейтинге лучше думать поменьше',
        content: `Этот совет стоит последним, потому что его легче всего забыть.

Если слишком переживать из-за рейтинга, играть становится хуже. Смотришь в таблицу, а не на доску. Торопишься, отправляешь то, что точно не слово, и перестаёшь получать удовольствие.

Есть известная работа о том, как на людей действует психологическое давление, [исследование Бейлок и Карра 2001 года](https://doi.org/10.1037/0096-3445.130.4.701). Они увидели, что под давлением люди хуже выполняют короткие удары в гольфе и что пристальный контроль за хорошо отработанным движением ему мешает. В задании на устный счёт с буквами такого срыва не было. Поэтому я не могу сказать, что давление так же портит поиск слов. Это хорошее напоминание, что «старайся сильнее» не всегда помогает, и не больше того.

Зато можно выбрать цель, которая зависит от тебя. Место в рейтинге зависит и от того, как сегодня сыграют другие. Но только ты решаешь, посмотреть ли на всю доску перед началом и уйти ли из угла через 15 секунд. Выбери что-то одно для сегодняшнего челленджа и оценивай себя по этому.

А если рейтинг правда портит настроение? Играй в режиме свободной практики. Ежедневный челлендж вернётся завтра.`,
      },
      {
        content: `Для задачки на несколько минут психологии получилось многовато. Всё сразу и не нужно. Выбери одну идею, попробуй её несколько дней и оставь, только если играть стало веселее.

Если запомнить только несколько вещей, пусть это будут такие. Смотри, прежде чем действовать. Начинай с малого, а длинное слово отправляй сразу, как увидел. Не воюй с углом, в котором ничего нет. Делай настоящий перерыв, когда головоломка это позволяет. И ради всего святого, играй, когда ты действительно проснулся.

Иногда ты разнесёшь доску. Иногда доска разнесёт тебя. И то и другое нормально. Это игра.`,
      },
      {
        content: `Источники:
- [3Blue1Brown, как решать Wordle с помощью теории информации (видео на английском)](https://www.youtube.com/watch?v=v68zYyaEmEA)
- [Обзор 65 исследований о времени суток: Chronobiology International (2025)](https://doi.org/10.1080/07420528.2025.2490495)
- [Чейз и Саймон, восприятие и память в шахматах: Cognitive Psychology (1973)](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [Коуэн, о пределе кратковременной памяти: Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [Метаанализ эффекта инкубации: Psychological Bulletin](https://doi.org/10.1037/a0014212)
- [Анализ 607 оценок неприятия потерь (препринт)](https://doi.org/10.31222/osf.io/hnefr)
- [Бейлок и Карр, о работе под давлением: Journal of Experimental Psychology: General (2001)](https://doi.org/10.1037/0096-3445.130.4.701)`,
      },
    ],
    backToBlog: 'Вернуться в блог',
    tryDaily: 'Ежедневный челлендж',
    practice: 'Тренировка',
  },
  es: {
    title: 'Estrategias para el desafío diario: Lo que realmente importa',
    subtitle: 'Tácticas de Scrabble competitivo, un poco de psicología y la mirada de un youtuber de matemáticas sobre Wordle. Cosas que puedes usar en el desafío de hoy.',
    category: 'Estrategia',
    readTime: '12 min de lectura',
    authorName: 'El Nerd de las Palabras',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
    sections: [
      {
        content: `En un desafío diario todos reciben el mismo tablero y tienen un solo día para resolverlo. Ahí está buena parte de la gracia. No puedes elegir uno más fácil, no puedes echarle la culpa al sorteo, y mañana ese tablero ya no estará.

Además, engancha. Lo que empieza como "ah, solo haré una rondita rápida" se convierte en un ritual, y acabas en la cama preguntándote qué palabra se te escapó. Ya que vas a pensar tanto en ello, no está de más aprender a jugarlo un poco mejor.

Así que aquí hay una colección de cosas que ayudan. Algunas vienen del Scrabble competitivo, otra de la manera en que un youtuber de matemáticas mira Wordle, y detrás de unas cuantas hay investigación en psicología. Donde hay investigación, pongo el enlace y digo hasta dónde llega, porque un estudio sobre golf o sobre ajedrez no es un estudio sobre juegos de palabras. El resto son consejos sencillos que puedes probar en tu propio tablero.`,
      },
      {
        title: '¿Cuándo conviene jugar?',
        content: `El momento en que juegas importa. Pero quizá no como te lo cuentan los blogs de productividad.

No hay una hora mágica que sirva para todos. [Una revisión de 2025 con 65 estudios](https://doi.org/10.1080/07420528.2025.2490495) analizó si rendimos mejor en las horas que van con nosotros: los madrugadores por la mañana y los nocturnos por la noche. En adultos de 18 a 45 años, el efecto apareció en 29 de 64 estudios. Así que la mejor hora depende de quién eres, y aun así los resultados son variados.

La pregunta útil es más simple: ¿cuándo te sientes despierto? Juega entonces. Si haces el desafío diario medio dormido en la cama, o en los dos minutos antes de una reunión, no puedes echarle toda la culpa al tablero. Prueba a moverlo a un momento más tranquilo durante una semana y mira si se siente distinto. Si eliges el mismo momento cada día, además es más fácil acordarse. Tu racha lo agradecerá.

No hace falta poner una alarma para jugar a un juego de palabras. Basta con unirlo a algo que ya haces todos los días, como el primer café o el viaje de vuelta a casa.`,
      },
      {
        title: 'Cinco segundos para mirar, una idea del ajedrez',
        content: `Este hábito viene del ajedrez, y probarlo no cuesta casi nada.

Cuando aparezca el tablero, no toques nada. No empieces a deslizar el dedo. Solo mira. Cinco segundos, quizá diez. Deja que los ojos recorran toda la cuadrícula sin intentar formar ninguna palabra en particular.

La historia del ajedrez viene de [un estudio de Chase y Simon de 1973](https://doi.org/10.1016/0010-0285%2873%2990004-2). Tres jugadores, un maestro, un buen jugador de club y un principiante, miraban una posición durante cinco segundos y luego la reconstruían de memoria. El maestro era mucho mejor con posiciones de partidas reales. Con las piezas colocadas al azar, la ventaja desaparecía. Lo que tenía el maestro era familiaridad: la vista se va a los grupos que ya conoce.

Nadie ha demostrado que mirar cinco segundos te haga mejor en una cuadrícula de letras. Pero resuelve un problema real. Si te lanzas a la primera palabra que ves, es fácil quedarse en esa esquina y no mirar nunca el lado izquierdo del tablero. Un vistazo rápido te da dos o tres sitios a los que ir después.

En un tablero con reloj, que sea breve. En uno sin reloj, tómate el tiempo que quieras.`,
      },
      {
        title: 'Palabras cortas primero, con una excepción',
        content: `El instinto te pide ir por las palabras grandes. Siete letras. Ocho letras. Lo entiendo. Hay algo profundamente satisfactorio en encontrar MURCIÉLAGO en una cuadrícula pequeña.

Aun así, empezar con palabras cortas es un buen hábito. Se encuentran rápido, te ponen en marcha y muchas veces te enseñan dónde están las largas. Si encuentras CASA, puedes buscar CASAS, CASADO o ESCASA. Cada palabra corta es una pregunta: ¿puede crecer?

La excepción es la palabra larga que ya has visto. Mira los números. En una ronda normal de LexiClash, una palabra de tres letras vale 10 puntos, una de cinco vale 50 y una de siete vale 200. Tres palabras de tres letras te dan 30. La rueda de palabras diaria tiene su propia tabla, pero la diferencia es igual de clara: 12 puntos por tres letras y 144 por siete. Así que si has visto siete letras, no las guardes para luego. Juégalas.

Lo que conviene evitar es el caso intermedio: quedarte mirando la cuadrícula en busca de una palabra larga que solo sospechas que está ahí. Mientras esperas podrías ir recogiendo las pequeñas, y quizá ellas te lleven a la grande.

En el Scrabble hay un dilema parecido. Un bingo, que usa las siete fichas, es una maravilla, pero no puedes sentarte a esperarlo en cada turno. Juegas una palabra sólida, conservas buenas letras y aprovechas el bingo cuando llega.

Busca palabras largas a propósito, dales un rato y vuelve a las cortas si no aparece nada.`,
      },
      {
        title: 'Agrupar letras: ver trozos de palabras',
        content: `En psicología existe un concepto llamado "chunking": juntar varias cosas en una sola unidad. Ayuda a entender por qué algunos jugadores parecen encontrar palabras a una velocidad sobrehumana.

Mira las letras C-I-Ó-N. Al principio son cuatro letras sueltas. Al cabo de un tiempo ves una sola pieza: -CIÓN. Una terminación. Enseguida sugiere una lista de palabras: CANCIÓN, NACIÓN, ACCIÓN, ESTACIÓN.

Esto importa porque la memoria de trabajo es pequeña. [La revisión de Nelson Cowan](https://doi.org/10.1017/S0140525X01003922) sitúa el límite en unas cuatro unidades de media. Cuatro letras sueltas la llenan. Con cuatro piezas conocidas tienes mucho más con lo que construir. Así que colecciona piezas: -ADO, -ERO, -MENTE, DES-, RE-, IN-. Grupos frecuentes de consonantes: TR, PR, BL, CH.

Se puede practicar. Durante tus cinco segundos, busca primero terminaciones, después prefijos y después grupos de consonantes. Al principio tendrás que recordártelo. Luego lo harás sin pensar.

Si quieres un ejercicio pequeño, vuelve al tablero de ayer cuando ya lo hayas terminado. No busques palabras. Solo fíjate en los grupos: un -ER aquí, un TR allá. Después intenta unirle algo a cada uno. Los primeros minutos parece inútil. Luego encuentras una palabra que ayer no viste y te enfadas.`,
      },
      {
        title: 'No te atasques: la regla de los 15 segundos',
        content: `Si no has encontrado una palabra en 15 segundos, estás atascado. Pero no lo parece. Parece que "ya casi", que tienes la palabra en la punta de la lengua y que va a salir si miras esas letras tres segundos más. No va a salir. Sigue adelante.

Yo lo llamo quedarse atascado en una forma. Te has convencido de que cierta disposición de letras tiene que ser una palabra, y dejas de considerar cualquier otra cosa. La manera más fácil de salir es llevar la mirada a otra parte del tablero.

Por eso conviene ponerse una regla: si pasan 15 segundos sin una palabra nueva, mira la esquina opuesta de la cuadrícula. No la zona de al lado, la esquina opuesta. El número no es científico. Usa diez segundos o veinte si te va mejor. Lo importante es tener una regla, para no tener que decidirlo justo cuando estás ocupado siendo terco.

Muchas veces la palabra que intentas encontrar ni siquiera está ahí. Falta una letra, o hay dos que no se tocan. Cuanto antes lo aceptes y sigas adelante, antes encontrarás las que sí están.`,
      },
      {
        title: 'Déjalo un rato y vuelve',
        content: `Esto suena a pseudociencia, pero hay investigación de verdad sobre el tema.

Los psicólogos lo llaman efecto de incubación: dejas un problema a un lado, haces otra cosa y al volver te sale mejor. [Un metaanálisis de estudios sobre la incubación](https://doi.org/10.1037/a0014212) encontró un efecto positivo en conjunto. Fue mayor en tareas donde hay que dar muchas ideas y menor en acertijos de palabras y de imágenes. Existe, entonces, pero no hace magia.

Esos estudios trataban de pausas en las que la gente dejaba de verdad el problema. No dicen que dos segundos entre una palabra y otra sirvan de algo. Si te gusta respirar hondo después de cada palabra, hazlo. Al menos puede evitar que traces dos veces el mismo camino equivocado.

¿Dónde puedes hacer una pausa de verdad? En un puzle sin reloj. Si te quedan pocos intentos y nada encaja, deja el teléfono. Prepara café. Saca al perro. Después mira las letras como si no las hubieras visto nunca. A menudo notarás que habías decidido algo demasiado pronto, por ejemplo qué letra va primero.

En un tablero con reloj no se puede, así que haz lo más parecido: cambia de sitio la mirada.`,
      },
      {
        title: 'Teoría de la información y las letras raras',
        content: `Grant Sanderson, el matemático detrás del canal de YouTube 3Blue1Brown, hizo [un video sobre cómo resolver Wordle con teoría de la información](https://www.youtube.com/watch?v=v68zYyaEmEA). Trata solo de Wordle. Lo que sigue es mi propio intento de llevar la idea a las cuadrículas de letras.

La idea clave es que un buen intento es el que te enseña mucho. En Wordle eso significa elegir palabras que probablemente descarten muchas posibilidades, sea cual sea la respuesta. Si el desafío de hoy te da pistas sobre tus intentos, úsalas así. No repitas letras que ya sabes que están mal, y prueba pronto letras nuevas.

En una cuadrícula no hay intentos que reduzcan las opciones, pero algunas letras las reducen por ti. La Ñ, la X, la Z, la K y la W aparecen en menos palabras. La Q casi siempre va seguida de UE o UI, así que se comprueba en dos segundos. Cuando veas una de estas, mira a sus vecinas. O hay una palabra, o sigues. Una zona con E, A, R y S, en cambio, tiene muchísimas palabras posibles y merece más tiempo.

Un orden razonable es este: primero las letras raras, un vistazo a sus vecinas, y después las zonas de letras comunes, donde pasarás la mayor parte de la ronda. Si empiezas por las raras, no se te olvidan.

En la rueda de palabras, la letra del centro hace el mismo trabajo. Todas las palabras tienen que incluirla, así que empieza ahí. ¿Qué suele ir antes de esa letra? ¿Qué suele ir después? Las palabras largas valen más, así que cuando tengas una corta intenta estirarla.`,
      },
      {
        title: '¿Qué hay junto a tu última palabra?',
        content: `En el Scrabble competitivo, el "leave" son las letras que quedan en tu atril después de jugar una palabra. Uno bueno tiene letras flexibles que caben en muchas palabras futuras. Uno malo son cuatro consonantes que no se llevan bien entre ellas.

¿Sirve eso en una cuadrícula? No directamente. En una cuadrícula normal o en una rueda no se gasta nada. Las letras siguen en su sitio, y puedes volver a usar la misma casilla en la palabra siguiente.

Pero hay una idea más pequeña que sí se puede aprovechar. Cuando terminas una palabra, ya estás mirando una parte del tablero y conoces esas letras. Antes de saltar a otro lado, mira qué toca la palabra que acabas de encontrar. ¿Hay una S al final? ¿Una R que dé otra forma? ¿Se puede cambiar la primera letra? De GATO puedes llegar a PATO, RATO y GATOS, si las letras están donde hace falta.

En algunos juegos las letras sí desaparecen. En el modo Blast de LexiClash, las fichas de tu palabra salen del tablero y las demás se mueven. Ahí la forma de pensar del Scrabble encaja mucho mejor: si tienes dos palabras posibles, piensa en lo que deja cada una.`,
      },
      {
        title: 'Las rachas: lo bueno y lo malo',
        content: `Tengo sentimientos complicados sobre las rachas.

Una racha diaria es una motivación muy eficaz. Gracias a ella abres el desafío incluso los días en que se te habría olvidado. Pero una racha también puede convertir un hábito agradable en una obligación, si te descuidas.

Parte de la explicación es la aversión a la pérdida: perder algo se siente más fuerte que ganar lo mismo. [Un análisis de 607 estimaciones de 150 artículos](https://doi.org/10.31222/osf.io/hnefr) dio una media de algo menos de dos a uno. Esos estudios hablan sobre todo de dinero, no de juegos, pero quien tenga una racha larga reconocerá la sensación. El día 47 no se siente especial. Perder el día 47 se siente fatal.

Una racha larga puede empujarte a hacer tonterías. Imagina a alguien jugando con fiebre, o debajo de la mesa en plena boda, solo porque lo exige el contador. A esas alturas ya estás trabajando para la racha.

Mi consejo: disfruta de la racha, pero decide de antemano cuándo se puede romper. Puede ser algo sencillo: que estés enfermo, que tengas algo importante ese día o que para jugar tengas que ser maleducado con quien está a tu lado. Una racha se puede volver a empezar.

Y cuenta con que habrá tableros malos. Hay días en que las letras no quieren colaborar, y entonces hasta un buen resultado queda bajo. Toma esa ronda como es y sigue.`,
      },
      {
        title: 'Por qué conviene preocuparse menos por el ranking',
        content: `Esto va al final porque es el consejo más fácil de olvidar.

Darle demasiada importancia al ranking puede empeorar el juego. Miras la clasificación en lugar del tablero. Te apuras, envías cosas que sabes que no son palabras y dejas de pasarlo bien.

Hay un estudio conocido sobre la presión, [el trabajo de Beilock y Carr de 2001](https://doi.org/10.1037/0096-3445.130.4.701). Vieron que la gente fallaba más bajo presión al hacer putts de golf, y que vigilar paso a paso un movimiento muy practicado lo estropeaba. En una tarea de cálculo mental con letras no encontraron lo mismo. Por eso no puedo decirte que la presión arruine la búsqueda de palabras de la misma manera. Sirve para recordar que "esfuérzate más" no siempre es la respuesta, y hasta ahí llega.

Lo que sí puedes hacer es elegir una meta que dependa de ti. Tu puesto no depende solo de ti, porque cuenta lo que hagan los demás hoy. Pero tú decides si miras todo el tablero antes de empezar y si dejas una esquina después de 15 segundos. Elige una de esas cosas para el desafío de hoy y júzgate por ella.

¿Y si el ranking de verdad te estresa? Juega en el modo de práctica libre. El desafío diario vuelve mañana.`,
      },
      {
        content: `Es mucha psicología para un juego de unos minutos, y no necesitas toda. Elige una idea, pruébala unos días y quédate con ella solo si el juego se vuelve más divertido.

Si solo te llevas unas pocas cosas, que sean estas. Mira antes de actuar. Empieza por lo pequeño, y juega la palabra larga cuando la veas. No te pelees con una esquina que está vacía. Haz una pausa de verdad cuando el puzle te lo permita. Y por lo que más quieras, juega cuando estés despierto.

Algunos días vas a arrasar. Otros, el tablero te va a arrasar a ti. Las dos cosas están bien. Es un juego.`,
      },
      {
        content: `Fuentes:
- [3Blue1Brown, cómo resolver Wordle con teoría de la información (video en inglés)](https://www.youtube.com/watch?v=v68zYyaEmEA)
- [Revisión de 65 estudios sobre la hora del día y el rendimiento: Chronobiology International (2025)](https://doi.org/10.1080/07420528.2025.2490495)
- [Chase y Simon, sobre percepción y memoria en el ajedrez: Cognitive Psychology (1973)](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [Cowan, sobre la capacidad de la memoria a corto plazo: Behavioral and Brain Sciences](https://doi.org/10.1017/S0140525X01003922)
- [Metaanálisis del efecto de incubación: Psychological Bulletin](https://doi.org/10.1037/a0014212)
- [Análisis de 607 estimaciones de la aversión a la pérdida (prepublicación)](https://doi.org/10.31222/osf.io/hnefr)
- [Beilock y Carr, sobre el rendimiento bajo presión: Journal of Experimental Psychology: General (2001)](https://doi.org/10.1037/0096-3445.130.4.701)`,
      },
    ],
    backToBlog: 'Volver al Blog',
    tryDaily: 'Desafío Diario',
    practice: 'Practicar',
  },
};
