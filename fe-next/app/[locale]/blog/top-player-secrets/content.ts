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
    title: 'What a Scrabble Tournament Taught Me About How Top Players Really Think',
    heading: 'How Top Scrabble Players Think, and What You Can Borrow',
    subtitle: 'Chess chunking, tile tracking, and what studies say about how strong Scrabble players see words.',
    category: 'Competitive Play',
    readTime: '7 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `Picture two people looking at the same seven tiles. One sees a mess with too many vowels. The other sees a prefix, an ending, and a place on the board where they fit.

Most families have someone who is good at Scrabble, who knows QI and ZA and wins most holidays. Strong tournament players are doing something else entirely. They play the same game with the same tiles, and they look at the rack in a different way. Psychologists have studied them for years, partly because Scrabble experts are a neat example of what long practice does to a very ordinary skill, which is reading words. This article goes through what those studies found, how tournament players plan a turn, and which of their habits are worth stealing for a casual game.`,
      },
      {
        title: 'Expert players see words as patterns, not meanings',
        content: `Take the word CWMS. It's the plural of cwm, a geological term for a hollow in a mountainside, and it's valid in Scrabble. It's also a handy way out when your rack has no vowels at all.

You might expect expert players to know what a word like that means. Often they don't. [The British Psychological Society's research digest](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions) notes that many Scrabble players admit to not knowing the meaning of many of the words they play. For the board it makes no difference. A word is either valid or it isn't.

[A Memory & Cognition study of competitive players](https://doi.org/10.3758/s13421-011-0137-5) found the same thing in the lab. When experts decided whether a string of letters was a word, its meaning counted for less than it did for other people. They were also better at reading words written vertically, which makes sense if you spend your weekends reading down a board.

The same study has a useful limit in it. The experts differed from the others only in Scrabble-specific skills such as solving anagrams. They weren't better at everything to do with words. They were better at the thing they practice.`,
      },
      {
        title: 'Chunking: why pattern recognition beats memory',
        content: `To see why patterns matter so much, it helps to start with chess, and with [a 1973 study by William Chase and Herbert Simon](https://doi.org/10.1016/0010-0285%2873%2990004-2).

They worked with just three players: a master, a strong club player, and a beginner. Each looked at a chess position for five seconds and then tried to rebuild it from memory. With positions from real games, the master was far better than the other two. With pieces scattered at random, that advantage was gone.

So the master didn't have a better memory in general. The explanation is that a strong player sees familiar groups of pieces, which Chase and Simon called chunks. A pawn structure. A common opening. Random pieces contain no familiar groups, so there is nothing to hold on to.

It's easy to see the same idea on a rack of letters. A beginner sees seven tiles. A practiced player sees pieces of words: UN-, RE-, -ING, -TION, QU. [A brain-imaging study of 12 Scrabble experts and 12 other people](https://doi.org/10.1016/j.cortex.2015.03.015) fits that picture. While judging words, the experts used brain regions linked with working memory and visual perception, rather than the ones usually linked with finding a word's meaning.

Want to try it? Take a rack you're stuck on and stop looking for a word. Look for an ending first. Move -ING or -ED or -ER to the right-hand side, and see what the letters that remain can do. Then try a beginning.`,
      },
      {
        title: 'Tile tracking: the skill nobody warns you about',
        content: `Competitive players count tiles. Not metaphorically. They track which letters have been played and work out what remains in the bag. Once the bag is empty, a player who has tracked everything knows exactly which tiles the opponent is holding.

An English Scrabble set has 100 tiles, and the usual tool is a sheet of paper with all of them printed on it. You cross each one off as it hits the board. Nothing about it is clever. It's bookkeeping, and that's why it works even when you're tired.

What you do with the information is the interesting part. If both blanks and all four S's are gone, a risky opening near a triple word score is a lot less risky. If the Q hasn't appeared and there are six tiles left, you should think about where you'd put it, and where your opponent would.

You can start much smaller than 100 tiles. Track only the blanks, the S's, and the Q, J, X and Z. That's ten tiles, you can do it in your head, and it already changes how you play the last few turns.`,
      },
      {
        title: 'Speed comes from practice',
        content: `Strong players often look fast. They aren't rushing. Much of the work of finding words has become automatic, the same way you recognize a friend's face without checking the nose first.

That takes a lot of hours. According to [a Scientific American article on Scrabble expertise](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/), one group of elite players had spent an average of over 5,000 hours on Scrabble study, compared with about 1,300 hours for average competitive players. The same article says competitive players devoted an average of nearly 5 hours a week to memorizing words.

It also doesn't spill over into everything. [A 2016 study](https://doi.org/10.3389/fnhum.2016.00564) gave Scrabble experts a task with symbols instead of letters. Despite years of intensive practice, they were no faster and no more accurate than anyone else. Practice made them good at words on a board.

I find that comforting. The speed isn't a mysterious gift, it's something that was trained, and you can train a small piece of it. Pick one group of words, such as the two-letter words or the short words with a Z, and go over it until you stop having to think. Then use the time you save on the harder questions: what to keep, what to block, and how much clock you have left.`,
      },
      {
        title: 'Leave values: the math behind every strong turn',
        content: `Every turn has two results. One is the score you write down. The other is the set of letters you keep, which players call your leave.

A balanced mix of vowels and consonants is usually better than a rack of high-point tiles. An S is worth far more than its one point because it can make a plural and hook onto a word that's already there. A blank scores zero and is the most useful tile in the bag, because it can be anything.

This is why a strong player will sometimes choose the lower-scoring word on purpose. Say one play scores 24 and leaves you with V, V, W and K. Another scores 20 and leaves E, R, S and T. The second play costs four points today and gives you a real chance at a big word next turn.

Most of us evaluate a turn by asking "how many points did I score?" The better question is "how many points did I score AND how good is my leave?" It takes a while to get used to. Try it with two candidate words per turn: find both, compare the scores, then look at what's left on the rack before you choose.`,
      },
      {
        title: 'The clock is part of the game',
        content: `Tournament games use chess clocks. Under [the NASPA rules](https://www.scrabbleplayers.org/rules/rules-20161201.pdf), each player gets 25 minutes for the whole game, and going over costs 10 points for every minute.

Do the math and it's tight. If a game takes you thirteen turns, you have a little under two minutes for each, and that includes placing the tiles, adding the score and drawing new ones. Spend five minutes on a beautiful play in the middle and you'll pay for it at the end, when the tile counting matters most.

There's a lot to hold in your head at once: the tiles that are left, your leave, the open spots on the board, and your own mood when you've just drawn five vowels. So a simple plan helps. Play the early turns briskly, because there are usually several good options and the difference between them is small. Save time for the endgame, where one careful turn can decide the result.

If you play at home, try one game with a phone timer. It's a different game.`,
      },
      {
        title: 'What casual players can steal from the pros',
        content: `Here's what I'd borrow:

1. Look for patterns, not complete words. Train yourself to see common letter combinations: prefixes, suffixes, two-letter words. It's easier than trying to conjure whole words out of nothing.

2. Practice a little and often. You don't need nearly 5 hours a week of study to enjoy the game more. Ten minutes with one small list is a fine start, and a list you've finished is worth more than a big one you gave up on.

3. Meaning is optional for game purposes. If you're playing to win, learn which letter patterns are valid and move on. If you like knowing what a cwm is, look it up after the game.

4. Think about your leave. Even in casual play, notice which tiles you keep. Don't dump all your good tiles for a flashy word if it leaves you with VVWK.

5. Track a few tiles. Blanks, S's, and the big letters are enough.

6. Expect the gap. Somebody who has studied for thousands of hours will beat somebody who plays at Thanksgiving. That's how it should be, and losing to a player like that is a good chance to ask what they saw on their rack.

In a grid game like LexiClash there's no rack and no bag, so leaves and tile tracking don't carry over directly. The pattern part does. Before you trace anything, look for the endings and beginnings you know, and build from there. What looks like natural talent in expert players comes with a great deal of practice behind it, and you can start yours with one suffix.`,
      },
      {
        content: `Sources:
- [Study of word recognition in competitive Scrabble players: Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [fMRI study of 12 Scrabble experts and 12 controls: Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Study of Scrabble experts on a symbol task: Frontiers in Human Neuroscience (2016)](https://doi.org/10.3389/fnhum.2016.00564)
- [Chase and Simon: chess and memory for positions, Cognitive Psychology (1973)](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [Winning Scrabble and the nature of expertise: Scientific American](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/)
- [Comparing Scrabble and crossword champions: British Psychological Society Research Digest](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)
- [NASPA tournament rules (2016)](https://www.scrabbleplayers.org/rules/rules-20161201.pdf)`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Daily Challenge',
    practice: 'Practice',
  },
  he: {
    title: 'ביליתי סופ"ש בטורניר סקרבל תחרותי. לא הייתי מוכן.',
    heading: 'איך חושבים שחקני סקרבל חזקים, ומה אפשר ללמוד מהם',
    subtitle: 'מה סריקות מוח, ספירת אותיות ומחקר על שחמט מלמדים על הדרך שבה שחקני סקרבל חזקים חושבים.',
    category: 'משחק תחרותי',
    readTime: 'זמן קריאה: 10 דקות',
    authorName: 'אוהד פישר',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `דמיינו שני אנשים שמסתכלים על אותן שבע אותיות. אחד רואה בלגן. השני רואה תחילית, סיומת, ומקום על הלוח שבו הן מסתדרות.

כמעט בכל משפחה יש מישהו שטוב בסקרבל, שמכיר את כל המילים הקצרות ומנצח ברוב ערבי החג. שחקני טורנירים חזקים עושים משהו אחר לגמרי. הם משחקים באותו משחק ועם אותן אותיות, אבל מסתכלים עליהן אחרת. פסיכולוגים חוקרים אותם כבר שנים, כי הם דוגמה יפה למה שתרגול ארוך עושה ליכולת רגילה מאוד: לקרוא מילים. בכתבה הזו תמצאו מה המחקרים האלה גילו, איך שחקני טורנירים מתכננים תור, ואילו הרגלים שלהם שווה לגנוב גם למשחק בסלון.`,
      },
      {
        title: 'המשמעות של המילה פחות חשובה ממה שחשבתם',
        content: `הייתם מצפים ששחקן סקרבל תחרותי ידע מה פירוש כל מילה שהוא מניח על הלוח. הרבה פעמים הוא לא יודע. [סקירה של האגודה הפסיכולוגית הבריטית](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions) מציינת ששחקני סקרבל רבים מודים שהם לא מכירים את המשמעות של רבות מהמילים שהם משחקים.

מבחינת המשחק זה הגיוני. הלוח לא שואל מה המילה אומרת. הוא שואל רק אם היא חוקית.

[מחקר על שחקנים תחרותיים שפורסם ב-Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5) מצא משהו דומה במעבדה. כשהמומחים החליטו אם רצף אותיות הוא מילה, המשמעות שלה השפיעה עליהם פחות מאשר על אנשים אחרים. הם גם היו יעילים יותר בקריאת מילים שכתובות במאונך, וזה לא מפתיע אצל מי שמבלה את סוף השבוע בקריאת לוח מלמעלה למטה.

באותו מחקר יש גם הסתייגות חשובה. המומחים נבדלו מהאחרים רק במיומנויות של סקרבל, כמו פתרון אנגרמות. הם לא היו טובים יותר בכל דבר שקשור למילים. הם היו טובים יותר במה שהם מתרגלים.

מה עושים עם זה? אם אתם משחקים כדי לנצח, מספיק לדעת שמילה קיימת ואיך היא נכתבת. אם אתם סקרנים, תבדקו את הפירוש אחרי המשחק.`,
      },
      {
        title: 'מה ראו בסריקות המוח',
        content: `כאן זה נהיה מעניין באמת.

[מחקר fMRI שפורסם בכתב העת Cortex](https://doi.org/10.1016/j.cortex.2015.03.015) השווה בין 12 מומחי סקרבל ל-12 אנשים אחרים בזמן שזיהו מילים. fMRI היא שיטה שמראה אילו אזורים במוח פעילים יותר בזמן משימה.

כשהמומחים החליטו אם רצף אותיות הוא מילה אמיתית, הם נעזרו באזורים שבדרך כלל לא קשורים לשליפת משמעות, אלא לזיכרון עבודה ולתפיסה חזותית.

במילים פשוטות, נראה שהמומחים נשענים יותר על איך שהמילה נראית. קורא רגיל פוגש מילה ומיד חושב על מה שהיא מתארת. שחקן סקרבל מנוסה יכול לטפל בה קודם כול כצורה.

כדאי לזכור שזה מחקר קטן, והוא לא אומר שהמוח של השחקנים טוב יותר. הוא מראה שאחרי תרגול ארוך הם ניגשים למשימה הזו בדרך קצת אחרת.`,
      },
      {
        title: 'קיבוץ (Chunking): מה שחמט מלמד על אותיות',
        content: `כדי להבין למה דפוסים כל כך חשובים, כדאי להתחיל דווקא משחמט.

ב[מחקר משנת 1973 של ויליאם צ'ייס והרברט סיימון](https://doi.org/10.1016/0010-0285%2873%2990004-2) השתתפו שלושה שחקנים בלבד: רב-אמן, שחקן חזק ומתחיל. כל אחד מהם הסתכל על לוח חמש שניות, ואז ניסה לשחזר אותו מהזיכרון. בעמדות מתוך משחקים אמיתיים, הרב-אמן היה טוב בהרבה מהאחרים.

אבל כשהכלים פוזרו באקראי, היתרון שלו נעלם.

כלומר, לא היה לו זיכרון טוב יותר באופן כללי. ההסבר הוא ששחקן חזק רואה קבוצות מוכרות של כלים, מה שצ'ייס וסיימון קראו לו chunks. מבנה רגלים מסוים, פתיחה נפוצה. בפיזור אקראי אין קבוצות מוכרות, ולכן אין במה להיאחז.

קל לראות את אותו רעיון באותיות. מתחיל רואה שבע אותיות נפרדות. שחקן מתורגל רואה חלקים של מילים: "הת-" או "מ-" בהתחלה, "-ות" או "-ים" בסוף, ושורש באמצע.

רוצים לנסות? בפעם הבאה שאתם תקועים, אל תחפשו מילה. חפשו סיומת. הזיזו את "-ים" או "-ות" לקצה, ותבדקו מה אפשר לעשות עם האותיות שנשארו. אחר כך נסו תחילית. העברית נוחה לזה במיוחד, כי משורש אחד אפשר להגיע להרבה מילים.`,
      },
      {
        title: 'ספירת אותיות: המיומנות שכמעט לא מדברים עליה',
        content: `שחקנים תחרותיים סופרים אותיות. לא באופן מטפורי, ממש סופרים. הם עוקבים אחרי האותיות שכבר שוחקו ומחשבים מה נשאר בשק. כשהשק מתרוקן, מי שעקב אחרי הכול יודע בדיוק אילו אותיות יש ליריב.

הכלי הוא דף פשוט שמודפסות עליו כל האותיות. בכל פעם שאות יורדת ללוח, מסמנים אותה. אין בזה שום דבר מתוחכם. זו הנהלת חשבונות, ולכן זה עובד גם כשאתם עייפים.

החלק המעניין הוא מה עושים עם המידע. אם האותיות הריקות כבר שוחקו, פתיחה מסוכנת ליד משבצת משולשת מסוכנת הרבה פחות. אם אות יקרה עדיין לא הופיעה ונשארו שש אותיות בשק, כדאי לחשוב איפה הייתם מניחים אותה, ואיפה היריב היה מניח אותה.

לא חייבים להתחיל מכל האותיות. עקבו רק אחרי האותיות הריקות ואחרי שתיים-שלוש האותיות היקרות ביותר. את זה אפשר לעשות בראש, וזה כבר משנה את הדרך שבה משחקים את התורות האחרונים.`,
      },
      {
        title: 'ערכי שארית: המתמטיקה מאחורי כל תור של שחקן מעולה',
        content: `בכל תור יש שתי תוצאות. הראשונה היא הניקוד שרשמתם. השנייה היא האותיות שנשארו לכם ביד. שחקנים קוראים להן "השארית".

תמהיל מאוזן של אותיות שמשתלבות בקלות עדיף בדרך כלל על יד מלאה באותיות יקרות. אות שאפשר להוסיף לסוף של מילה קיימת שווה יותר מהנקודות שכתובות עליה. אות ריקה שווה אפס נקודות, והיא האות השימושית ביותר בשק, כי היא יכולה להיות כל דבר.

לכן שחקן חזק יבחר לפעמים, בכוונה, במילה ששווה פחות. נניח שמילה אחת נותנת 24 נקודות ומשאירה לכם ארבע אותיות שלא מתחברות לכלום. מילה אחרת נותנת 20 נקודות ומשאירה אותיות נוחות. המהלך השני עולה לכם ארבע נקודות היום, ונותן סיכוי טוב למילה גדולה בתור הבא.

רובנו שואלים בסוף תור "כמה נקודות עשיתי?" השאלה הטובה יותר היא "כמה נקודות עשיתי, ומה נשאר לי?" לוקח זמן להתרגל לזה. נסו לחפש שתי מילים בכל תור, להשוות את הניקוד, ואז להסתכל על מה שנשאר לפני שאתם בוחרים.`,
      },
      {
        title: 'בלופים בסקרבל: כן, באמת',
        content: `יש בסקרבל תחרותי דבר שנקרא "פוני" (phony).

מותר לשחק מילה שלא קיימת. גם בכוונה. אם היריב לא מערער, המילה נשארת על הלוח ואתם מקבלים את הנקודות.

זו אסטרטגיה מקובלת, והיא מוסיפה למשחק שכבה שלמה. מולכם מונחת מילה שנראית סבירה. היא שווה הרבה נקודות. לערער או לא?

בכללי הטורנירים בצפון אמריקה, ערעור על מילה שמתבררת כחוקית עולה לכם בתור. אז כל ערעור הוא הימור: לבזבז תור על מילה שאולי אמיתית, או לתת לזיוף לעבור.

זיוף טוב נראה כמו מילה. יש לו סיומת מוכרת, שורש שנשמע נכון, ואורך סביר. לכן מי שמכיר היטב את הדפוסים של השפה גם מזייף טוב יותר וגם נופל פחות בפח.

יש לי רגשות מעורבים לגבי זה. חלק ממני חושב שזה לא ספורטיבי. חלק אחר חושב שזה הצד הכי משעשע של המשחק: אתם משחקים גם נגד הלוח וגם נגד הביטחון של מי שיושב מולכם. במשחק משפחתי, סכמו מראש אם זה מותר. זה יחסוך ריב.`,
      },
      {
        title: 'מלחמת המילונים: Collins נגד TWL',
        content: `שני שחקני סקרבל באנגלית יכולים לא להסכים אם מילה חוקית, ושניהם יהיו צודקים. זה תלוי במילון.

טורנירים בצפון אמריקה משתמשים ברשימת מילים אחת, שרבים עדיין קוראים לה TWL. בבריטניה, באוסטרליה וברוב שאר העולם דובר האנגלית משחקים לפי Collins, שכוללת מילים רבות נוספות.

לכן "המילה הטובה ביותר" תלויה גם במקום שבו משחקים. מי שמתחרה בשני העולמות צריך לזכור לא רק אילו מילים קיימות, אלא גם איפה מותר להשתמש בהן.

גם בעברית הוויכוח הזה מוכר מכל ערב משחקים. האם סלנג נחשב? שמות מותגים? כתיב מלא או חסר? אין תשובה אחת נכונה, אבל יש פתרון פשוט: בוחרים מילון אחד לפני שמתחילים, וכשיש ויכוח הוא מחליט. אחרת הערב נגמר בהצבעה, ובהצבעות כאלה תמיד מנצח מי שמדבר הכי חזק.`,
      },
      {
        title: 'כמה זמן הם מתאמנים',
        content: `לפי [כתבה ב-Scientific American על מומחיות בסקרבל](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/), שחקנים תחרותיים הקדישו בממוצע כמעט 5 שעות בשבוע לשינון מילים. לא למשחקים, לשינון.

באותה כתבה מסופר שקבוצה של שחקני צמרת צברה בממוצע יותר מ-5,000 שעות לימוד. אצל שחקנים תחרותיים ממוצעים היו בערך 1,300 שעות.

המספרים האלה לא אמורים להפחיד אתכם. הם רק מסבירים למה הפער בין שחקן טורנירים לבין שחקן של ערב חג כל כך גדול.

חשוב להבין גם מה האימון הזה לא עושה. ב[מחקר משנת 2016](https://doi.org/10.3389/fnhum.2016.00564) קיבלו מומחי סקרבל משימה עם סמלים במקום אותיות. למרות שנים של תרגול אינטנסיבי, הם לא היו מהירים יותר או מדויקים יותר מאנשים אחרים.

במילים אחרות, שעות של סקרבל משפרות בעיקר סקרבל. מי שרוצה להשתפר במשחק מילים צריך לתרגל את המשחק הזה, ואת החלק המסוים שקשה לו בו. עשר דקות עם רשימה קצרה אחת הן התחלה טובה, ורשימה קצרה שסיימתם שווה יותר מרשימה ארוכה שנטשתם.`,
      },
      {
        title: 'השעון, הלחץ והמזל',
        content: `במשחקי טורניר משתמשים בשעון שחמט. לפי [כללי NASPA](https://www.scrabbleplayers.org/rules/rules-20161201.pdf), לכל שחקן יש 25 דקות לכל המשחק, וכל דקה נוספת עולה 10 נקודות.

אם המשחק נמשך שלושה עשר תורות, יש לכם קצת פחות משתי דקות לתור. זה כולל להניח את האותיות, לחשב ניקוד ולשלוף אותיות חדשות. מי שמשקיע חמש דקות במהלך יפה באמצע המשחק ישלם על זה בסוף, בדיוק כשספירת האותיות הכי חשובה.

לכן כדאי תוכנית פשוטה. בתחילת המשחק שחקו מהר יחסית, כי בדרך כלל יש כמה אפשרויות טובות וההבדל ביניהן קטן. את הזמן שמרו לסוף.

ויש גם מזל. אתם שולפים אותיות שרובן לא מתחברות, או שהיריב מניח את כל שבע האותיות פעמיים ברצף. בזה אי אפשר לשלוט. אפשר רק לשחק את האותיות שיש, ולהפסיק לחשוב על אלה שרציתם.

משחק כזה הוא גם שקט מאוד. יושבים מול מישהו, כמעט לא מדברים, ובסוף לוחצים ידיים. אם אתם משחקים בבית, נסו פעם אחת עם טיימר בטלפון. זה מרגיש כמו משחק אחר.`,
      },
      {
        title: 'מה כדאי לגנוב מהם למשחק בבית',
        content: `הנה מה שהייתי לוקח:

1. חפשו דפוסים, לא מילים שלמות. אמנו את העין לראות תחיליות, סיומות ומילים קצרות. זה קל יותר מלהמציא מילה שלמה מאפס.

2. תרגלו קצת, אבל לעיתים קרובות. לא צריך כמעט 5 שעות בשבוע כדי ליהנות יותר מהמשחק. בחרו קבוצה קטנה אחת של מילים ועברו עליה עד שהיא יושבת טוב.

3. המשמעות היא בונוס. אם אתם משחקים כדי לנצח, למדו אילו צירופי אותיות חוקיים. את הפירוש אפשר לבדוק אחר כך.

4. חשבו על השארית. גם במשחק רגוע, שימו לב אילו אותיות אתם משאירים לעצמכם לתור הבא.

5. עקבו אחרי כמה אותיות. האותיות הריקות והיקרות מספיקות.

6. קבלו את הפער. מי שלמד אלפי שעות ינצח את מי שמשחק בחגים, וזה בסדר גמור. הפסד לשחקן כזה הוא הזדמנות טובה לשאול אותו מה הוא ראה באותיות שלו.

במשחק לוח אותיות כמו LexiClash אין אותיות ביד ואין שק, ולכן השארית וספירת האותיות לא עוברות אליו ישירות. הדפוסים כן. לפני שאתם מתחילים לגרור, חפשו את הסיומות והתחיליות שאתם מכירים, ובנו משם.

מה שנראה כמו כישרון טבעי אצל שחקנים חזקים מגיע עם הרבה מאוד תרגול מאחוריו. אתם יכולים להתחיל את שלכם מסיומת אחת.`,
      },
      {
        content: `מקורות:
- [מחקר על זיהוי מילים אצל שחקני סקרבל תחרותיים: Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [מחקר fMRI על 12 מומחי סקרבל ו-12 נבדקי השוואה: Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [מחקר על מומחי סקרבל במשימת סמלים: Frontiers in Human Neuroscience (2016)](https://doi.org/10.3389/fnhum.2016.00564)
- [צ'ייס וסיימון, תפיסה וזיכרון בשחמט: Cognitive Psychology (1973)](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [כתבה על סקרבל ומומחיות: Scientific American](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/)
- [השוואה בין אלופי סקרבל לאלופי תשבצים: האגודה הפסיכולוגית הבריטית](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)
- [כללי הטורנירים של NASPA (2016)](https://www.scrabbleplayers.org/rules/rules-20161201.pdf)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'אתגר יומי',
    practice: 'תרגול',
  },
  sv: {
    title: 'Jag Tillbringade en Helg på en Scrabble-tävling. Jag Var Inte Redo.',
    heading: 'Så tänker skickliga Scrabble-spelare, och det här kan du låna av dem',
    subtitle: 'Vad hjärnavbildning, brickräkning och en gammal schackstudie säger om hur starka Scrabble-spelare tänker.',
    category: 'Tävlingsspel',
    readTime: '10 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `Tänk dig två personer som tittar på samma sju brickor. Den ena ser en enda röra. Den andra ser en förled, en ändelse och en plats på brädet där de passar in.

I nästan varje familj finns det någon som är bra på Scrabble, som kan de korta orden och brukar vinna på julafton. Starka tävlingsspelare gör något helt annat. De spelar samma spel med samma brickor, men de ser på dem på ett annat sätt. Psykologer har studerat dem i flera år, för de är ett bra exempel på vad lång övning gör med något så vardagligt som att läsa ord. Här går jag igenom vad studierna kom fram till, hur tävlingsspelare planerar en tur och vilka av deras vanor som är värda att stjäla till köksbordet.`,
      },
      {
        title: 'Ordens betydelse spelar mindre roll än man tror',
        content: `Man kunde tro att en tävlingsspelare vet vad alla ord på brädet betyder. Ofta gör de inte det. [Brittiska psykologförbundets forskningsblogg](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions) skriver att många Scrabble-spelare medger att de inte kan betydelsen av många av orden de lägger.

För spelet är det helt rimligt. Brädet frågar inte vad ordet betyder. Det enda som räknas är om det är giltigt.

[En studie av tävlingsspelare i Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5) hittade något liknande i labbet. När experterna avgjorde om en bokstavsföljd var ett ord påverkades de mindre av ordets betydelse än andra gjorde. De var också skickligare på att läsa lodrätt skrivna ord, vilket är logiskt om man ägnar helgerna åt att läsa ett bräde uppifrån och ner.

Samma studie har en viktig begränsning. Experterna skilde sig bara från de andra i färdigheter som hör till Scrabble, till exempel att lösa anagram. De var alltså inte bättre på allt som har med ord att göra. De var bättre på det de tränar.

Vad gör man med det? Spelar du för att vinna räcker det att veta att ordet finns och hur det stavas. Är du nyfiken slår du upp det efteråt.`,
      },
      {
        title: 'Vad som syntes i hjärnavbildningen',
        content: `Det är här det blir riktigt intressant.

[En fMRI-studie i tidskriften Cortex](https://doi.org/10.1016/j.cortex.2015.03.015) jämförde 12 Scrabble-experter med 12 andra personer medan de kände igen ord. fMRI är en metod som visar vilka delar av hjärnan som är mer aktiva under en uppgift.

När experterna avgjorde om en bokstavsföljd var ett riktigt ord använde de områden som vanligtvis inte förknippas med att hämta fram betydelser. I stället var det områden som hör ihop med arbetsminne och visuell perception.

Enkelt uttryckt verkar experterna luta sig mer mot hur ordet ser ut. En vanlig läsare möter ett ord och tänker genast på vad det beskriver. En van Scrabble-spelare kan behandla det som en form i första hand.

Kom ihåg att det är en liten studie, och att den inte säger att spelarnas hjärnor är bättre. Den visar att de efter lång övning tar sig an just den här uppgiften på ett lite annat sätt.`,
      },
      {
        title: 'Chunking: vad schack lär oss om bokstäver',
        content: `För att förstå varför mönster är så viktiga är det bra att börja med schack.

I [en studie från 1973 av William Chase och Herbert Simon](https://doi.org/10.1016/0010-0285%2873%2990004-2) deltog bara tre spelare: en mästare, en stark klubbspelare och en nybörjare. Var och en fick titta på en ställning i fem sekunder och sedan försöka bygga upp den ur minnet. När ställningen kom från ett riktigt parti var mästaren mycket bättre än de andra.

När pjäserna stod slumpmässigt utplacerade försvann det försprånget.

Mästaren hade alltså inte bättre minne i allmänhet. Förklaringen är att en stark spelare ser bekanta grupper av pjäser, det som Chase och Simon kallade chunks. En bondestruktur, en vanlig öppning. Bland slumpvisa pjäser finns inga bekanta grupper, och då finns det inget att hålla fast vid.

Det är lätt att se samma idé i ett ställ med bokstäver. Nybörjaren ser sju brickor. Den vane spelaren ser delar av ord: FÖR- eller O- i början, -NING eller -HET på slutet.

Vill du prova? Nästa gång du kör fast, sluta leta efter ett ord. Leta efter en ändelse. Flytta -NING eller -ADE längst till höger och se vad de andra bokstäverna räcker till. Prova sedan med en förled i början.`,
      },
      {
        title: 'Brickräkning: färdigheten som få pratar om',
        content: `Tävlingsspelare räknar brickor. Inte bildligt, utan på riktigt. De håller reda på vilka bokstäver som har lagts och räknar ut vad som finns kvar i påsen. När påsen är tom vet den som har noterat allt exakt vilka brickor motståndaren sitter med.

Verktyget är ett papper där alla brickor står uppräknade. Varje gång en bricka läggs på brädet stryker man den. Det är inget märkvärdigt med det. Det är bokföring, och därför fungerar det även när man är trött.

Det intressanta är vad man gör med informationen. Om båda de blanka brickorna redan är borta är det mycket mindre farligt att öppna en trippelordruta. Om en dyr bokstav inte har dykt upp och det är sex brickor kvar i påsen bör du fundera på var du själv skulle lägga den, och var motståndaren skulle göra det.

Du behöver inte börja med hela påsen. Håll bara koll på de blanka brickorna och de två eller tre dyraste bokstäverna. Det klarar man i huvudet, och det räcker för att förändra hur du spelar de sista turerna.`,
      },
      {
        title: 'Restvärden: matematiken bakom en stark tur',
        content: `Varje tur har två resultat. Det ena är poängen du skriver upp. Det andra är bokstäverna du har kvar på stället, det som spelare brukar kalla resten.

En jämn blandning av vokaler och konsonanter är oftast bättre än ett ställ fullt av dyra brickor. En bokstav som går att haka på ett ord som redan ligger på brädet är värd mer än siffran i hörnet. En blank bricka ger noll poäng och är ändå den mest användbara i påsen, eftersom den kan vara vad som helst.

Därför väljer en stark spelare ibland det billigare ordet med flit. Säg att ett ord ger 24 poäng och lämnar fyra konsonanter som inte går ihop med någonting. Ett annat ger 20 poäng och lämnar E, R, S och T. Det andra draget kostar fyra poäng i dag och ger dig en verklig chans till ett stort ord nästa tur.

De flesta av oss frågar "hur många poäng fick jag?" Den bättre frågan är "hur många poäng fick jag, och vad har jag kvar?" Det tar ett tag att vänja sig. Prova att leta fram två möjliga ord varje tur, jämför poängen och titta sedan på resten innan du bestämmer dig.`,
      },
      {
        title: 'Bluffar i Scrabble: ja, på riktigt',
        content: `I tävlings-Scrabble finns något som kallas "phonies".

Du får lägga ett ord som inte finns. Även med flit. Om motståndaren inte protesterar ligger ordet kvar och du får poängen.

Det är en accepterad strategi, och den lägger till ett helt nytt lager i spelet. Framför dig ligger ett ord som ser trovärdigt ut. Det ger många poäng. Ska du protestera eller inte?

Enligt de nordamerikanska tävlingsreglerna förlorar du din tur om du protesterar och ordet visar sig vara giltigt. Varje protest är alltså en chansning. Antingen riskerar du en tur på ett ord som kan vara riktigt, eller så släpper du igenom en bluff.

En bra bluff ser ut som ett ord. Den har en bekant ändelse, en rimlig längd och inga konstiga bokstavspar. Den som kan språkets mönster väl blir därför både bättre på att bluffa och svårare att lura.

Jag har blandade känslor inför det här. En del av mig tycker att det är osportsligt. En annan del tycker att det är spelets roligaste sida, för du spelar mot motståndarens självförtroende lika mycket som mot brädet. Hemma är det klokt att komma överens i förväg om det är tillåtet. Det sparar ett gräl.`,
      },
      {
        title: 'Ordbokskriget: Collins mot TWL',
        content: `Två engelskspråkiga Scrabble-spelare kan vara oense om huruvida ett ord är giltigt, och båda kan ha rätt. Det beror på ordlistan.

Tävlingar i Nordamerika använder en ordlista som många fortfarande kallar TWL. I Storbritannien, Australien och större delen av den övriga engelskspråkiga världen spelar man efter Collins, som innehåller många fler ord.

"Det bästa ordet" beror alltså också på var du spelar. Den som tävlar i båda världarna måste komma ihåg vilka ord som finns och dessutom var de får användas.

I Sverige har vi vår egen variant av diskussionen. Många utgår från SAOL, Svenska Akademiens ordlista, när de ska avgöra om ett ord gäller, och när en ny upplaga kommer kan ord läggas till eller försvinna. Sedan återstår de eviga frågorna vid köksbordet. Räknas slang? Böjningsformer? Sammansättningar som ingen har hört förut?

Det finns en enkel lösning. Välj en ordlista innan ni börjar och låt den avgöra. Annars slutar kvällen med en omröstning, och den vinner alltid den som pratar högst.`,
      },
      {
        title: 'Övningsvanan: så mycket pluggar de',
        content: `Enligt [en artikel i Scientific American om expertis i Scrabble](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/) lade tävlingsspelare i genomsnitt nästan 5 timmar i veckan på att memorera ord. Inte på att spela, utan på att plugga.

I samma artikel berättas att en grupp elitspelare i genomsnitt hade lagt över 5 000 timmar på Scrabble-studier. För genomsnittliga tävlingsspelare var siffran ungefär 1 300 timmar.

Siffrorna ska inte skrämma någon. De förklarar mest varför avståndet är så stort mellan en tävlingsspelare och någon som spelar på julafton.

Det är också bra att veta vad träningen inte gör. I [en studie från 2016](https://doi.org/10.3389/fnhum.2016.00564) fick Scrabble-experter en uppgift med symboler i stället för bokstäver. Trots flera års intensiv övning var de varken snabbare eller säkrare än andra.

Timmar med Scrabble gör dig med andra ord främst bättre på Scrabble. Vill du bli bättre på ett ordspel bör du öva på just det spelet, och på den del av det som du tycker är svår. Tio minuter med en kort lista är en bra början, och en kort lista du har lärt dig är värd mer än en lång som du gav upp.`,
      },
      {
        title: 'Klockan, nerverna och oturen',
        content: `I tävlingsmatcher används schackklocka. Enligt [NASPA:s regler](https://www.scrabbleplayers.org/rules/rules-20161201.pdf) har varje spelare 25 minuter för hela matchen, och varje minut därutöver kostar 10 poäng.

Om matchen tar tretton turer har du knappt två minuter per tur. Då ingår att lägga brickorna, räkna poängen och dra nya. Den som lägger fem minuter på ett vackert drag mitt i matchen får betala för det på slutet, just när brickräkningen är som viktigast.

En enkel plan hjälper. Spela de första turerna ganska raskt, för då finns det oftast flera bra alternativ och skillnaden mellan dem är liten. Spara tiden till slutet.

Sedan är det turen. Du drar ett ställ med bara vokaler när det är jämnt, eller så lägger motståndaren alla sju brickorna två gånger i rad. Det går inte att styra över. Du kan bara spela de bokstäver du har och sluta tänka på dem du ville ha.

Det är också ett väldigt tyst spel. Man sitter mitt emot någon, säger nästan ingenting och skakar hand efteråt. Om ni spelar hemma, prova en gång med timer på mobilen. Det känns som ett annat spel.`,
      },
      {
        title: 'Vad vi vardagsspelare kan stjäla av dem',
        content: `Det här skulle jag ta med mig:

1. Leta efter mönster, inte hela ord. Träna ögat på förleder, ändelser och korta ord. Det är lättare än att trolla fram ett helt ord ur tomma intet.

2. Öva lite, men ofta. Du behöver inte nästan 5 timmar i veckan för att få roligare när du spelar. Välj en liten grupp ord och gå igenom den tills den sitter.

3. Betydelsen är en bonus. Spelar du för att vinna räcker det att veta vilka bokstavsföljder som är giltiga. Vad ordet betyder kan du slå upp efteråt.

4. Tänk på resten. Även i ett avslappnat parti kan du lägga märke till vilka brickor du sparar till nästa tur.

5. Håll koll på några få brickor. De blanka och de dyraste räcker.

6. Acceptera avståndet. Den som har pluggat i tusentals timmar slår den som spelar på julafton, och så ska det vara. En förlust mot en sådan spelare är ett bra tillfälle att fråga vad hen såg på sitt ställ.

I ett rutnätsspel som LexiClash finns varken ställ eller påse, så resten och brickräkningen går inte att flytta över rakt av. Mönstren gör det. Leta upp de ändelser och förleder du känner igen innan du börjar dra, och bygg vidare därifrån.

Det som ser ut som naturlig talang hos starka spelare har väldigt mycket övning bakom sig. Du kan börja din med en enda ändelse.`,
      },
      {
        content: `Källor:
- [Studie av ordigenkänning hos tävlingsspelare i Scrabble: Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [fMRI-studie av 12 Scrabble-experter och 12 kontrollpersoner: Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Studie av Scrabble-experter i en symboluppgift: Frontiers in Human Neuroscience (2016)](https://doi.org/10.3389/fnhum.2016.00564)
- [Chase och Simon, om perception och minne i schack: Cognitive Psychology (1973)](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [Artikel om Scrabble och expertis: Scientific American](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/)
- [Jämförelse mellan mästare i Scrabble och korsord: British Psychological Society](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)
- [NASPA:s tävlingsregler (2016)](https://www.scrabbleplayers.org/rules/rules-20161201.pdf)`,
      },
    ],
    backToBlog: 'Tillbaka till Bloggen',
    tryDaily: 'Dagens Utmaning',
    practice: 'Öva',
  },
  ja: {
    title: '競技スクラブル大会に参加してみた。全く準備不足だった。',
    heading: '強いスクラブルプレイヤーの考え方と、真似できる習慣',
    subtitle: '脳の画像研究、タイルの数え方、そして古いチェスの実験から見えてくる、強いスクラブルプレイヤーの考え方。',
    category: '競技プレイ',
    readTime: '読了時間：10分',
    authorName: 'オハド・フィッシャー',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `同じ7枚のタイルを、2人の人が見ているところを想像してほしい。1人にはただのごちゃごちゃした文字に見える。もう1人には、語頭と語尾、そしてそれが収まるボード上の場所が見えている。

家族や友人の中に1人くらいは、スクラブルが得意な人がいるものだ。短い単語をよく知っていて、集まるたびにたいてい勝つ。でも、大会に出るような強いプレイヤーがやっていることは、まったく別物だ。同じゲームを同じタイルで遊んでいるのに、見ているところが違う。長い練習が「単語を読む」というごく普通の能力をどう変えるのか。それを知るのにちょうどいい相手なので、心理学者は以前から彼らを研究してきた。この記事では、その研究でわかったこと、競技プレイヤーが1ターンをどう組み立てるか、そして家で遊ぶ私たちが真似できる習慣を紹介する。`,
      },
      {
        title: '単語の意味は、思ったほど重要ではない',
        content: `競技プレイヤーなら、置いた単語の意味を全部知っていそうなものだ。ところが、そうでもない。[英国心理学会の研究紹介記事](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)によると、多くのスクラブルプレイヤーが、自分の使う単語の多くについて意味を知らないと認めているという。

ゲームとして考えれば、これは自然なことだ。ボードは意味を聞いてこない。問われるのは、その単語が有効かどうかだけだ。

[Memory & Cognitionに掲載された競技プレイヤーの研究](https://doi.org/10.3758/s13421-011-0137-5)でも、似た結果が出ている。文字の並びが単語かどうかを判断するとき、エキスパートはほかの人に比べて意味の影響を受けにくかった。縦に書かれた単語を読むのも得意だった。週末のたびにボードを上から下へ読んでいるなら、納得のいく話だ。

この研究には大事な但し書きもある。エキスパートがほかの人と違っていたのは、アナグラムを解くといったスクラブル特有の技能だけだった。言葉に関することなら何でも優れている、というわけではない。練習していることが上手なのだ。

では、どう活かすか。勝つために遊ぶなら、その単語が存在することと、つづりを知っていれば足りる。気になったら、ゲームのあとで意味を調べればいい。`,
      },
      {
        title: '脳の画像研究でわかったこと',
        content: `ここからが本当に面白い。

[Cortex誌に掲載されたfMRI研究](https://doi.org/10.1016/j.cortex.2015.03.015)は、スクラブルのエキスパート12人とそれ以外の12人を、単語を見分ける課題で比べた。fMRIは、課題の最中に脳のどの部分がより活発に働いているかを調べる方法だ。

文字の並びが本物の単語かどうかを判断するとき、エキスパートは、ふつう意味の検索とは結びつけられていない領域を使っていた。作業記憶や視覚に関わる領域だ。

簡単に言うと、エキスパートは単語の「見た目」をより頼りにしているらしい。ふつうの読み手は、単語を見るとすぐにそれが指すものを思い浮かべる。慣れたスクラブルプレイヤーは、まず形として扱うことができる。

ただし、これは小さな研究だ。プレイヤーの脳のほうが優れている、と言っているわけでもない。長く練習した人は、この課題に少し違うやり方で取り組む。わかるのはそこまでだ。`,
      },
      {
        title: 'チャンキング：チェスの実験が文字について教えてくれること',
        content: `パターンがなぜ大事なのかを知るには、チェスの話から始めるとわかりやすい。

[ウィリアム・チェイスとハーバート・サイモンの1973年の研究](https://doi.org/10.1016/0010-0285%2873%2990004-2)に参加したのは、たった3人だった。マスターが1人、強いクラブプレイヤーが1人、初心者が1人。それぞれが盤面を5秒間だけ見て、記憶を頼りに再現した。実際の対局から取った盤面では、マスターがほかの2人を大きく上回った。

ところが、駒をでたらめに並べた盤面では、その差が消えてしまった。

つまり、マスターの記憶力が何に対しても優れていたわけではない。強いプレイヤーには、駒の見慣れたまとまりが見える、というのがその説明だ。チェイスとサイモンはこれを「チャンク」と呼んだ。よくあるポーンの形や、定番の序盤などだ。でたらめな配置には見慣れたまとまりがないので、手がかりがない。

文字でも、同じ考え方はイメージしやすい。初心者には7枚のタイルが見える。慣れた人には単語の部品が見える。英語ならUN-やRE-、-INGや-TION。日本語なら、語頭の「お」、語尾の「ます」や「ない」だ。

試してみたい人は、次に行き詰まったとき、単語を探すのをやめてみよう。代わりに語尾を探す。見つけたら端に寄せて、残りの文字で何が作れるかを見る。それでもだめなら、今度は語頭から考えてみる。`,
      },
      {
        title: 'タイルを数える：あまり語られない技術',
        content: `競技プレイヤーはタイルを数える。比喩ではなく、本当に数える。どの文字がもう使われたかを記録し、袋の中に何が残っているかを割り出す。袋が空になれば、すべて記録していた人には、相手の手持ちが正確にわかる。

道具は、全タイルが書かれた紙が1枚あればいい。ボードに置かれるたびに、その文字に線を引いて消していく。難しいことは何もない。いわば帳簿つけで、だからこそ疲れているときにも役に立つ。

面白いのは、その情報の使い方だ。ブランクが2枚とも使われたあとなら、三倍マスの近くを開けてもそれほど怖くない。高得点の文字がまだ出ていなくて、袋に6枚しか残っていないなら、自分ならどこに置くか、相手ならどこに置くかを考えておきたい。

最初から全部を数える必要はない。ブランクと、いちばん点の高い文字を2、3種類だけ追ってみよう。それなら頭の中でできるし、終盤の打ち方が変わってくる。`,
      },
      {
        title: 'リーブ：強いターンの裏にある計算',
        content: `どのターンにも結果が2つある。1つは記録する得点。もう1つは、ラックに残る文字だ。プレイヤーはこれを「リーブ」と呼ぶ。

母音と子音がほどよく混ざっているほうが、高得点のタイルばかりのラックよりたいてい扱いやすい。英語のSは1点しかないが、複数形を作ったり、すでにある単語の後ろにつけたりできるので、点数以上の価値がある。ブランクは0点なのに、何にでもなれるから、袋の中でいちばん役に立つ。

だから、強いプレイヤーはあえて点の低い単語を選ぶことがある。ある手は24点で、V、V、W、Kが残る。別の手は20点で、E、R、S、Tが残るとしよう。後者は今の4点を捨てる代わりに、次のターンで大きな単語を作れる見込みを残してくれる。

ふつうは「何点取れたか」でターンを評価する。もっといい問いは「何点取れて、何が残ったか」だ。慣れるまでには少し時間がかかる。毎ターン候補を2つ見つけて、得点を比べ、それから残る文字を見て決める。そんな練習から始めるといい。`,
      },
      {
        title: 'スクラブルのブラフ：本当にある',
        content: `競技スクラブルには「フォニー」と呼ばれるものがある。

存在しない単語を置いてもいいのだ。わざとでもかまわない。相手が異議を唱えなければ、その単語はそのまま残り、得点も入る。

これは認められた戦略で、ゲームに新しい駆け引きを加えている。目の前に、いかにもありそうな単語が置かれた。得点は高い。異議を唱えるべきだろうか。

北米の大会ルールでは、異議を唱えた単語が有効だった場合、自分のターンを失う。だから異議はいつも賭けになる。本物かもしれない単語にターンを賭けるか、偽物かもしれない単語を見逃すか。

うまい偽物は、単語らしい顔をしている。見慣れた語尾があり、長さも自然で、不自然な文字の並びがない。だから言葉のパターンをよく知っている人ほど、偽物を作るのもうまく、だまされにくくもなる。

個人的には複雑な気持ちだ。スポーツマンらしくないと思う自分もいる。一方で、ここがいちばん面白いと思う自分もいる。ボードだけでなく、相手の自信とも勝負しているのだから。家で遊ぶときは、ありかなしかを先に決めておこう。けんかが1つ減る。`,
      },
      {
        title: '辞書をめぐる争い：CollinsとTWL',
        content: `英語のスクラブルでは、ある単語が有効かどうかで2人の意見が割れ、しかも両方とも正しいということが起こる。使っている辞書が違うからだ。

北米の大会では、今もTWLと呼ばれることの多い単語リストを使う。イギリスやオーストラリアなど、ほかの英語圏の多くではCollinsを使う。こちらのほうが収録語がずっと多い。

だから「いちばんいい単語」は、どこで遊ぶかによっても変わる。両方の世界で戦う人は、どんな単語があるかだけでなく、どこで使えるかまで覚えておかなければならない。

日本語の言葉遊びにも、似た悩みがある。しりとりで「それは認める？」ともめた経験は、誰にでもあるだろう。固有名詞はありか。外来語は。略語は。どの辞書を基準にするかで答えは変わる。

解決法は簡単だ。始める前に辞書を1つ決めて、もめたらそれに従う。決めておかないと、最後は多数決になる。そして多数決で勝つのは、たいていいちばん声の大きい人だ。`,
      },
      {
        title: 'どれくらい練習しているのか',
        content: `[スクラブルと熟達についてのScientific Americanの記事](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/)によると、競技プレイヤーは単語の暗記に週平均で5時間近くを使っていた。対戦ではなく、暗記だけでだ。

同じ記事には、トップ層のグループがスクラブルの勉強に費やした時間は平均5,000時間を超え、平均的な競技プレイヤーでは約1,300時間だった、とも書かれている。

この数字を見て気後れする必要はない。大会プレイヤーと、お正月にだけ遊ぶ人との差がなぜあれほど大きいのか、その理由がわかるだけだ。

練習しても変わらないことも知っておきたい。[2016年の研究](https://doi.org/10.3389/fnhum.2016.00564)では、スクラブルのエキスパートに、文字ではなく記号を使った課題をやってもらった。何年も集中的に練習してきたにもかかわらず、速さも正確さもほかの人と変わらなかった。

つまり、スクラブルに使った時間で伸びるのは、主にスクラブルの力だ。あるワードゲームがうまくなりたいなら、そのゲームを、それも自分が苦手な部分を練習するのがいい。短いリストを1つ、10分だけ。それで十分なスタートになる。途中で投げ出した長いリストより、覚えきった短いリストのほうが役に立つ。`,
      },
      {
        title: '時計、緊張、そして運',
        content: `大会ではチェスクロックを使う。[NASPAのルール](https://www.scrabbleplayers.org/rules/rules-20161201.pdf)では、持ち時間は1試合につき各プレイヤー25分で、超過すると1分ごとに10点引かれる。

1試合が13ターンだとすると、1ターンに使えるのは2分弱だ。タイルを置き、得点を計算し、新しいタイルを引く時間もそこに含まれる。中盤の美しい一手に5分かけると、そのつけは終盤に回ってくる。タイルを数えることがいちばん大事な場面でだ。

簡単な計画があると楽になる。序盤はテンポよく打つ。いい手がいくつかあることが多く、差も小さいからだ。時間は終盤のために取っておく。

それから、運もある。接戦なのに母音ばかり引く。相手が7枚すべてを使う手を2回続けて決める。これは自分ではどうにもできない。できるのは、今ある文字で打つことと、欲しかった文字のことを考えるのをやめることだけだ。

とても静かなゲームでもある。向かい合って座り、ほとんど話さず、終わったら握手をする。家で遊ぶなら、一度スマホのタイマーを使ってみてほしい。まるで別のゲームに感じられる。`,
      },
      {
        title: '家で遊ぶ私たちが真似できること',
        content: `私なら、次のことを持ち帰る。

1. 単語全体ではなく、パターンを探す。語頭、語尾、短い単語に目を慣らしておく。何もないところから長い単語をひねり出すより、ずっと楽だ。

2. 少しずつ、こまめに練習する。もっと楽しく遊ぶために、週に5時間近くも勉強する必要はない。小さな単語のグループを1つ選び、身につくまで繰り返す。

3. 意味はおまけと考える。勝つために遊ぶなら、どの文字の並びが有効かを知っていればいい。意味はあとで調べられる。

4. 残る文字を考える。気楽な対戦でも、次のターンに何を残すかを意識してみよう。

5. 何枚かだけ数える。ブランクと高得点の文字で十分だ。

6. 差があることを受け入れる。何千時間も勉強した人が、お正月にだけ遊ぶ人に勝つのは当然だ。そういう人に負けたら、手持ちの文字がどう見えていたのか聞いてみるといい。

LexiClashのような文字盤のゲームには、ラックも袋もない。だから、リーブやタイル数えをそのまま持ち込むことはできない。でも、パターンは使える。なぞり始める前に、知っている語尾や語頭を探し、そこから組み立てていこう。

強いプレイヤーの「生まれつきの才能」に見えるものの裏には、とても長い練習がある。あなたの練習は、語尾1つから始めればいい。`,
      },
      {
        content: `参考資料：
- [競技スクラブルプレイヤーの単語認識に関する研究：Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [エキスパート12人と対照群12人のfMRI研究：Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [記号課題におけるスクラブルエキスパートの研究：Frontiers in Human Neuroscience（2016年）](https://doi.org/10.3389/fnhum.2016.00564)
- [チェイスとサイモン、チェスの知覚と記憶：Cognitive Psychology（1973年）](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [スクラブルと熟達についての記事：Scientific American](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/)
- [スクラブルとクロスワードの強豪を比べた研究の紹介：英国心理学会](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)
- [NASPAの大会ルール（2016年）](https://www.scrabbleplayers.org/rules/rules-20161201.pdf)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジ',
    practice: '練習',
  },
  es: {
    title: '¿Mis Grandes Secretos en Juegos de Palabras? Un Torneo Competitivo Me Los Arrebató en un Fin de Semana.',
    heading: 'Cómo piensan los mejores jugadores de Scrabble y qué puedes copiarles',
    subtitle: 'Qué dicen los escáneres cerebrales, el conteo de fichas y un viejo estudio de ajedrez sobre cómo piensan los buenos jugadores de Scrabble.',
    category: 'Juego Competitivo',
    readTime: '8 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
    sections: [
      {
        content: `Imagina a dos personas mirando las mismas siete fichas. Una ve un lío con demasiadas vocales. La otra ve un prefijo, una terminación y un hueco en el tablero donde encajan.

En casi todas las familias hay alguien a quien se le da bien el Scrabble, que se sabe todas las palabras cortas y gana casi siempre en Navidad. Los buenos jugadores de torneo hacen otra cosa. Juegan al mismo juego y con las mismas fichas, pero las miran de otra manera. Los psicólogos llevan años estudiándolos, porque son un buen ejemplo de lo que hace la práctica larga con una habilidad tan corriente como leer palabras. Aquí te cuento qué encontraron esos estudios, cómo planea un turno un jugador de torneo y qué costumbres suyas vale la pena robar para jugar en casa.`,
      },
      {
        title: 'El significado importa menos de lo que parece',
        content: `Uno esperaría que un jugador de competición supiera qué significa cada palabra que pone. Muchas veces no lo sabe. [La revista digital de la Sociedad Británica de Psicología](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions) cuenta que muchos jugadores de Scrabble admiten no conocer el significado de muchas de las palabras que juegan.

Para el juego tiene sentido. El tablero no pregunta qué quiere decir la palabra. Solo importa si es válida.

[Un estudio con jugadores de competición publicado en Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5) encontró algo parecido en el laboratorio. Cuando los expertos decidían si una serie de letras era una palabra, el significado influía menos en ellos que en otras personas. También leían con más soltura las palabras escritas en vertical, lo cual es lógico si pasas los fines de semana leyendo un tablero de arriba abajo.

El mismo estudio tiene un límite importante. Los expertos solo se diferenciaban de los demás en habilidades propias del Scrabble, como resolver anagramas. No eran mejores en todo lo que tiene que ver con las palabras. Eran mejores en lo que practican.

¿Y qué hacemos con eso? Si juegas para ganar, te basta con saber que la palabra existe y cómo se escribe. Si eres curioso, búscala después de la partida.`,
      },
      {
        title: 'Lo que se vio en los escáneres cerebrales',
        content: `Aquí es donde se pone interesante de verdad.

[Un estudio de resonancia funcional publicado en la revista Cortex](https://doi.org/10.1016/j.cortex.2015.03.015) comparó a 12 expertos en Scrabble con otras 12 personas mientras reconocían palabras. La resonancia funcional (fMRI) muestra qué zonas del cerebro están más activas durante una tarea.

Al decidir si una serie de letras era una palabra real, los expertos usaban zonas que normalmente no se asocian con recuperar significados, sino con la memoria de trabajo y la percepción visual.

Dicho con palabras sencillas: parece que los expertos se apoyan más en el aspecto de la palabra. Un lector corriente ve una palabra y piensa enseguida en lo que describe. Un jugador con mucha práctica puede tratarla primero como una forma.

Conviene recordar que es un estudio pequeño y que no dice que el cerebro de los jugadores sea mejor. Muestra que, después de mucha práctica, abordan esta tarea concreta de un modo algo distinto.`,
      },
      {
        title: 'Chunking: lo que el ajedrez enseña sobre las letras',
        content: `Para entender por qué los patrones importan tanto, ayuda empezar por el ajedrez.

En [un estudio de 1973 de William Chase y Herbert Simon](https://doi.org/10.1016/0010-0285%2873%2990004-2) participaron solo tres jugadores: un maestro, un buen jugador de club y un principiante. Cada uno miraba una posición durante cinco segundos y luego intentaba reconstruirla de memoria. Con posiciones de partidas reales, el maestro era mucho mejor que los otros dos.

Con las piezas colocadas al azar, esa ventaja desaparecía.

Es decir, el maestro no tenía mejor memoria para todo. La explicación es que un jugador fuerte ve grupos de piezas conocidos, lo que Chase y Simon llamaron "chunks". Una estructura de peones, una apertura habitual. En una posición al azar no hay grupos conocidos, así que no hay de dónde agarrarse.

Es fácil ver la misma idea en un atril. Un principiante ve siete fichas sueltas. Un jugador con práctica ve trozos de palabras: RE- o DES- al principio, -CIÓN, -MENTE o -ABLE al final.

¿Quieres probarlo? La próxima vez que te atasques, deja de buscar una palabra. Busca una terminación. Lleva -ADO o -CIÓN al extremo derecho del atril y mira qué puedes hacer con las letras que quedan. Después prueba con un prefijo.`,
      },
      {
        title: 'Contar fichas: la habilidad de la que casi nadie habla',
        content: `Los jugadores de competición cuentan fichas. No es una metáfora. Anotan qué letras ya se han jugado y calculan qué queda en la bolsa. Cuando la bolsa se vacía, quien lo ha anotado todo sabe exactamente qué fichas tiene el rival.

La herramienta es una hoja con todas las fichas impresas. Cada vez que una llega al tablero, se tacha. No tiene nada de genial. Es contabilidad, y por eso funciona incluso cuando estás cansado.

Lo interesante es qué haces con esa información. Si los dos comodines ya salieron, abrir una casilla triple es mucho menos peligroso. Si la Q todavía no ha aparecido y quedan seis fichas en la bolsa, conviene pensar dónde la pondrías tú y dónde la pondría tu rival.

No hace falta empezar con toda la bolsa. Sigue solo los comodines y las dos o tres letras más caras. Eso se puede hacer de memoria, y ya cambia la manera de jugar los últimos turnos.`,
      },
      {
        title: 'Lo que dejas en el atril: la cuenta detrás de un buen turno',
        content: `Cada turno tiene dos resultados. Uno es la puntuación que apuntas. El otro son las letras que te quedan, lo que en inglés se llama "leave".

Una mezcla equilibrada de vocales y consonantes suele ser mejor que un atril lleno de fichas caras. Una S vale mucho más que su punto, porque forma plurales y se engancha a palabras que ya están en el tablero. Un comodín vale cero y es la ficha más útil de la bolsa, porque puede ser cualquier cosa.

Por eso un buen jugador elige a veces, a propósito, la palabra que da menos puntos. Imagina que una jugada te da 24 puntos y te deja cuatro consonantes que no combinan con nada. Otra te da 20 y te deja E, R, S y A. La segunda te cuesta cuatro puntos hoy y te da una buena oportunidad de formar una palabra grande en el turno siguiente.

Casi todos evaluamos un turno con la pregunta "¿cuántos puntos hice?" La pregunta mejor es "¿cuántos puntos hice y con qué me quedé?" Lleva un tiempo acostumbrarse. Prueba a buscar dos palabras posibles en cada turno, compara los puntos y luego mira lo que queda en el atril antes de decidir.`,
      },
      {
        title: 'Los faroles son legales',
        content: `En el Scrabble de competición existen los "phonies", que son faroles hechos con fichas.

Puedes jugar una palabra que no existe. Incluso a propósito. Si el rival no la impugna, la palabra se queda en el tablero y te llevas los puntos.

Es una estrategia aceptada y le añade otra capa al juego. Tienes delante una palabra que suena creíble. Vale muchos puntos. ¿La impugnas o no?

Según las reglas de torneo norteamericanas, si impugnas una palabra y resulta que es válida, pierdes el turno. Así que cada impugnación es una apuesta: arriesgas un turno por una palabra que quizá sea real, o dejas pasar un farol.

Un buen farol parece una palabra. Tiene una terminación conocida, una longitud normal y ninguna combinación rara de letras. Por eso quien conoce bien los patrones del idioma engaña mejor y también cae menos en la trampa.

Tengo sentimientos encontrados. Una parte de mí piensa que es poco deportivo. La otra piensa que es lo más divertido del juego, porque juegas contra la confianza del rival tanto como contra el tablero. En casa, acuerden antes de empezar si se permite. Se ahorrarán una pelea.`,
      },
      {
        title: 'La guerra de los diccionarios',
        content: `Dos jugadores de Scrabble en inglés pueden discutir si una palabra vale y tener razón los dos. Depende del diccionario.

En los torneos de Norteamérica se usa una lista que mucha gente sigue llamando TWL. En el Reino Unido, Australia y buena parte del resto del mundo de habla inglesa se juega con Collins, que incluye bastantes más palabras.

Así que "la mejor palabra" también depende de dónde juegas. Quien compite en los dos mundos tiene que recordar qué palabras existen y, además, dónde se pueden usar.

En español la discusión es todavía más entretenida. Muchos tomamos como referencia el diccionario de la RAE, pero los debates no se acaban nunca: ¿vale "tiktok"? ¿Y "guasapear"? A eso súmale las diferencias entre países. Una palabra de todos los días en México puede sonar inventada en Madrid, y al revés.

La solución es sencilla. Elijan un diccionario antes de empezar y que él decida. Si no, la noche acaba en votación, y las votaciones las gana siempre el que habla más fuerte.`,
      },
      {
        title: 'Cuánto estudian los mejores',
        content: `Según [un artículo de Scientific American sobre la pericia en el Scrabble](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/), los jugadores de competición dedicaban de media casi 5 horas semanales a memorizar palabras. No a jugar. A memorizar.

El mismo artículo cuenta que un grupo de élite había dedicado de media más de 5.000 horas al estudio del Scrabble. En los jugadores de competición normales eran unas 1.300.

Estas cifras no tienen por qué asustarte. Solo explican por qué hay tanta distancia entre un jugador de torneo y alguien que juega en Navidad.

También conviene saber lo que esa práctica no hace. En [un estudio de 2016](https://doi.org/10.3389/fnhum.2016.00564), varios expertos en Scrabble hicieron una tarea con símbolos en lugar de letras. Pese a sus años de práctica intensiva, no fueron ni más rápidos ni más precisos que los demás.

En otras palabras, las horas de Scrabble te hacen mejor sobre todo en Scrabble. Si quieres mejorar en un juego de palabras, practica ese juego, y en especial la parte que te cuesta. Diez minutos con una lista corta son un buen comienzo, y una lista corta que terminas vale más que una larga que abandonas.`,
      },
      {
        title: 'El reloj, los nervios y la mala suerte',
        content: `En los torneos se juega con reloj de ajedrez. Según [las reglas de NASPA](https://www.scrabbleplayers.org/rules/rules-20161201.pdf), cada jugador tiene 25 minutos para toda la partida y cada minuto de más le cuesta 10 puntos.

Si la partida dura trece turnos, tienes algo menos de dos minutos para cada uno. Ahí entra colocar las fichas, sumar los puntos y sacar fichas nuevas. Quien gasta cinco minutos en una jugada preciosa a mitad de partida lo paga al final, justo cuando contar fichas es más importante.

Ayuda tener un plan sencillo. Juega los primeros turnos con cierta rapidez, porque suele haber varias opciones buenas y la diferencia entre ellas es pequeña. Guarda el tiempo para el final.

Luego está la suerte. Te toca un atril lleno de vocales cuando la partida está igualada, o sacas la Q sin ninguna U. O el rival coloca las siete fichas dos turnos seguidos. Eso no se puede controlar. Solo puedes jugar las letras que tienes y dejar de pensar en las que querías.

También es un juego muy silencioso. Te sientas frente a alguien, casi no hablas y al final le das la mano. Si juegas en casa, prueba una vez con el temporizador del móvil. Parece otro juego.`,
      },
      {
        title: 'Qué puedes robarles a los campeones',
        content: `Esto es lo que yo me llevaría:

1. Busca patrones, no palabras completas. Acostumbra el ojo a ver prefijos, terminaciones y palabras de dos letras. Es más fácil que inventarse una palabra entera de la nada.

2. Practica poco, pero a menudo. No necesitas casi 5 horas por semana para disfrutar más del juego. Elige un grupo pequeño de palabras y repásalo hasta que te salga solo.

3. El significado es un extra. Si juegas para ganar, aprende qué combinaciones de letras son válidas. Lo que quieren decir lo puedes mirar luego.

4. Piensa en lo que dejas en el atril. Hasta en una partida tranquila, fíjate en qué letras guardas para el turno siguiente.

5. Sigue unas pocas fichas. Con los comodines y las letras caras basta.

6. Acepta la distancia. Quien ha estudiado miles de horas le gana a quien juega en Navidad, y está bien que sea así. Perder contra alguien así es una buena ocasión para preguntarle qué vio en su atril.

En un juego de cuadrícula como LexiClash no hay atril ni bolsa, así que esas dos ideas no se trasladan tal cual. Los patrones sí. Antes de empezar a trazar, busca las terminaciones y los prefijos que conoces y construye a partir de ahí.

Lo que parece talento natural en los mejores jugadores lleva muchísima práctica detrás. La tuya puede empezar con una sola terminación.`,
      },
      {
        content: `Fuentes:
- [Estudio sobre el reconocimiento de palabras en jugadores de Scrabble de competición: Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [Estudio de fMRI con 12 expertos en Scrabble y 12 personas de control: Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Estudio de expertos en Scrabble en una tarea con símbolos: Frontiers in Human Neuroscience (2016)](https://doi.org/10.3389/fnhum.2016.00564)
- [Chase y Simon, percepción y memoria en el ajedrez: Cognitive Psychology (1973)](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [Artículo sobre Scrabble y pericia: Scientific American](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/)
- [Comparación entre campeones de Scrabble y de crucigramas: Sociedad Británica de Psicología](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)
- [Reglas de torneo de NASPA (2016)](https://www.scrabbleplayers.org/rules/rules-20161201.pdf)`,
      },
    ],
    backToBlog: 'Volver al Blog',
    tryDaily: 'Desafío Diario',
    practice: 'Practicar',
  },
  ru: {
    title: 'Я дошёл до финала турнира по Скрэбблу. Вот что было дальше.',
    heading: 'Как думают сильные игроки в Скрэббл и чему у них можно научиться',
    subtitle: 'Что снимки мозга, подсчёт фишек и старое исследование о шахматах говорят о том, как думают сильные игроки в Скрэббл.',
    category: 'Конкурентная игра',
    readTime: 'Время чтения: 10 минут',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх, словарном запасе и изучении языков.',
    sections: [
      {
        content: `Представь двух людей, которые смотрят на одни и те же семь фишек. Один видит кашу из букв. Другой видит приставку, суффикс и место на доске, куда они встанут.

Почти в каждой семье есть кто-то, кто хорошо играет в Скрэббл, знает все короткие слова и обычно выигрывает по праздникам. Сильные турнирные игроки делают что-то совсем другое. Игра та же, фишки те же, но смотрят они на них иначе. Психологи изучают таких игроков уже много лет: это удобный пример того, что долгая практика делает с самым обычным умением читать слова. В этой статье я расскажу, что показали исследования, как турнирный игрок планирует ход и какие его привычки стоит украсть для игры на кухне.`,
      },
      {
        title: 'Смысл слова важен меньше, чем кажется',
        content: `Казалось бы, турнирный игрок должен знать значение каждого слова, которое выкладывает. Часто он его не знает. [В обзоре Британского психологического общества](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions) говорится, что многие игроки в Скрэббл признаются: значения многих своих слов им неизвестны.

Для игры это логично. Доска не спрашивает, что слово значит. Важно только, есть ли оно в словаре.

[Исследование турнирных игроков в журнале Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5) показало похожую картину в лаборатории. Когда эксперты решали, слово перед ними или нет, его смысл влиял на них меньше, чем на других людей. Ещё они увереннее читали слова, написанные по вертикали. Неудивительно, если каждые выходные читаешь доску сверху вниз.

В той же работе есть важная оговорка. Эксперты отличались от остальных только навыками, нужными для Скрэббла, например решением анаграмм. Они не были лучше во всём, что связано со словами. Они были лучше в том, что тренируют.

Что с этим делать? Если играешь ради победы, достаточно знать, что слово существует и как оно пишется. Если любопытно, посмотри значение после партии.`,
      },
      {
        title: 'Что увидели на снимках мозга',
        content: `Вот тут становится по-настоящему интересно.

[Исследование с помощью фМРТ в журнале Cortex](https://doi.org/10.1016/j.cortex.2015.03.015) сравнило 12 экспертов по Скрэбблу и 12 других людей, пока те узнавали слова. ФМРТ показывает, какие области мозга активнее работают во время задания.

Решая, настоящее ли слово перед ними, эксперты использовали области, которые обычно не связывают с поиском смысла. Это были области, связанные с рабочей памятью и зрительным восприятием.

Проще говоря, эксперты, похоже, больше опираются на то, как слово выглядит. Обычный читатель видит слово и сразу думает о том, что оно обозначает. Опытный игрок может сначала отнестись к нему как к форме.

Стоит помнить, что исследование маленькое и не говорит, что мозг у игроков лучше. Оно показывает, что после долгой практики они подходят к этой конкретной задаче немного иначе.`,
      },
      {
        title: 'Чанкинг: чему шахматы учат в игре с буквами',
        content: `Чтобы понять, почему так важны знакомые сочетания, удобно начать с шахмат.

В [исследовании Уильяма Чейза и Герберта Саймона 1973 года](https://doi.org/10.1016/0010-0285%2873%2990004-2) участвовали всего три игрока: мастер, сильный клубный игрок и новичок. Каждый пять секунд смотрел на позицию, а потом пытался восстановить её по памяти. На позициях из настоящих партий мастер был намного лучше двух остальных.

Когда фигуры расставили случайно, это преимущество исчезло.

Значит, дело было не в хорошей памяти вообще. Объяснение такое: сильный игрок видит знакомые группы фигур, которые Чейз и Саймон назвали чанками. Пешечная структура, привычный дебют. В случайной расстановке знакомых групп нет, и зацепиться не за что.

Ту же идею легко увидеть и на буквах. Новичок видит семь отдельных фишек. Опытный игрок видит куски слов: ПЕРЕ- или ПРИ- в начале, -НИЕ, -ОСТЬ или -НИК в конце.

Хочешь попробовать? Когда в следующий раз застрянешь, перестань искать слово. Поищи окончание или суффикс. Сдвинь -НИК или -КА к правому краю и посмотри, что можно сделать из оставшихся букв. Потом попробуй начать с приставки.`,
      },
      {
        title: 'Подсчёт букв: навык, о котором редко говорят',
        content: `Турнирные игроки считают буквы. Это не метафора. Они отмечают, какие буквы уже сыграны, и вычисляют, что осталось в мешке. Когда мешок пустеет, тот, кто отмечал всё, точно знает, какие фишки на руках у соперника.

Инструмент простой: лист, на котором напечатаны все фишки. Появилась буква на доске — вычеркнул. Ничего гениального тут нет. Это бухгалтерия, поэтому она работает, даже когда ты устал.

Интереснее, что делать с этими сведениями. Если обе пустые фишки уже сыграны, открывать тройную клетку гораздо менее опасно. Если дорогая буква ещё не появилась, а в мешке осталось шесть фишек, подумай, куда бы её поставил ты и куда поставит соперник.

Начинать со всего мешка не нужно. Следи только за пустыми фишками и двумя-тремя самыми дорогими буквами. Это можно держать в голове, и последние ходы сразу играются по-другому.`,
      },
      {
        title: 'Что остаётся на руках: расчёт за сильным ходом',
        content: `У каждого хода два результата. Первый ты записываешь: это очки. Второй лежит перед тобой: это буквы, которые остались у тебя на подставке. По-английски это называют leave, «остаток».

Ровная смесь гласных и согласных обычно лучше, чем подставка с одними дорогими буквами. Буква, которую легко добавить к слову на доске, стоит больше, чем на ней написано. Пустая фишка даёт ноль очков и при этом полезнее всех остальных, потому что может стать чем угодно.

Поэтому сильный игрок иногда нарочно выбирает слово подешевле. Допустим, один ход даёт 24 очка и оставляет тебе четыре согласные, которые ни с чем не сочетаются. Другой даёт 20 очков и оставляет О, С, Т и А. Второй ход стоит четыре очка сейчас, зато даёт хороший шанс на длинное слово в следующий раз.

Обычно мы спрашиваем себя: «Сколько я набрал?» Вопрос получше: «Сколько я набрал и что у меня осталось?» К нему надо привыкнуть. Попробуй на каждом ходу находить два варианта, сравнивать очки, а потом смотреть на остаток и только тогда выбирать.`,
      },
      {
        title: 'Блеф в Скрэббле: да, правда',
        content: `В турнирном Скрэббле есть понятие «фони» (phony), то есть выдуманное слово.

Его можно выложить. Даже нарочно. Если соперник не оспорит ход, слово останется на доске, а ты получишь очки.

Это признанная стратегия, и она добавляет игре ещё один слой. Перед тобой слово, которое выглядит правдоподобно. Стоит оно много. Оспаривать или нет?

По североамериканским турнирным правилам тот, кто оспорил настоящее слово, теряет ход. Поэтому каждый спор — ставка: либо рискуешь ходом ради слова, которое может оказаться настоящим, либо пропускаешь подделку.

Хорошая подделка похожа на слово. У неё знакомый суффикс, обычная длина и никаких странных сочетаний букв. Поэтому тот, кто хорошо чувствует язык, и блефует лучше, и попадается реже.

У меня к этому смешанные чувства. Одна часть меня считает, что так нечестно. Другая думает, что это самое весёлое в игре: играешь против уверенности соперника не меньше, чем против доски. Дома лучше заранее договориться, можно так или нельзя. Сэкономите одну ссору.`,
      },
      {
        title: 'Война словарей',
        content: `Два человека, играющие в английский Скрэббл, могут спорить, есть ли такое слово, и оба будут правы. Всё зависит от словаря.

На турнирах в Северной Америке пользуются списком, который многие по привычке называют TWL. В Великобритании, Австралии и почти во всём остальном англоязычном мире играют по словарю Collins, и слов в нём заметно больше.

Так что «лучшее слово» зависит ещё и от того, где ты играешь. Тому, кто выступает и там и там, нужно помнить, какие слова существуют и где их можно выкладывать.

В русских словесных играх споры не менее горячие. Можно ли ставить сленг? А уменьшительные формы? А имена собственные? Е и Ё — одна буква или две? В разных словарях и разных компаниях отвечают по-разному.

Решение простое: выберите один словарь до начала партии, и пусть он решает. Иначе вечер закончится голосованием, а в голосовании всегда побеждает тот, кто громче говорит.`,
      },
      {
        title: 'Сколько они занимаются',
        content: `Как пишет [Scientific American в статье о мастерстве в Скрэббле](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/), турнирные игроки в среднем тратили почти 5 часов в неделю на заучивание слов. Не на партии, а именно на заучивание.

Там же сказано, что группа элитных игроков потратила на изучение Скрэббла в среднем больше 5000 часов. У средних турнирных игроков набралось около 1300.

Пугаться этих чисел не стоит. Они просто объясняют, почему между турнирным игроком и тем, кто садится за доску на Новый год, такая большая разница.

Полезно знать и то, чего такая практика не даёт. В [исследовании 2016 года](https://doi.org/10.3389/fnhum.2016.00564) эксперты по Скрэбблу выполняли задание с символами вместо букв. Несмотря на годы упорных занятий, они справились не быстрее и не точнее других.

Иными словами, часы Скрэббла улучшают в первую очередь Скрэббл. Хочешь лучше играть в какую-то словесную игру — тренируй именно её и то место в ней, которое даётся труднее всего. Десять минут с коротким списком уже хорошее начало, а выученный короткий список полезнее длинного, который ты забросил.`,
      },
      {
        title: 'Часы, нервы и невезение',
        content: `На турнирах играют с шахматными часами. По [правилам NASPA](https://www.scrabbleplayers.org/rules/rules-20161201.pdf) у каждого игрока 25 минут на всю партию, а каждая лишняя минута стоит 10 очков.

Если партия длится тринадцать ходов, на ход остаётся чуть меньше двух минут. За это время нужно выложить фишки, посчитать очки и взять новые. Кто потратит пять минут на красивый ход в середине, заплатит за него в конце, как раз когда подсчёт букв важнее всего.

Помогает простой план. Первые ходы играй довольно быстро: обычно есть несколько хороших вариантов, и разница между ними невелика. Время береги для концовки.

Ещё есть везение. При равном счёте приходят одни гласные. Или соперник два хода подряд выкладывает все семь букв. На это не повлиять. Остаётся играть теми буквами, что есть, и не думать о тех, которых хотелось.

И это очень тихая игра. Сидишь напротив человека, почти не разговариваешь, потом жмёшь ему руку. Если играете дома, попробуйте разок с таймером на телефоне. Ощущается как другая игра.`,
      },
      {
        title: 'Что можно у них украсть',
        content: `Вот что я бы взял себе:

1. Ищи сочетания, а не целые слова. Приучи глаз видеть приставки, суффиксы и короткие слова. Это легче, чем придумывать длинное слово из воздуха.

2. Занимайся понемногу, но часто. Чтобы получать от игры больше удовольствия, не нужны почти 5 часов в неделю. Возьми одну небольшую группу слов и повторяй, пока не запомнишь.

3. Смысл слова — приятное дополнение. Если играешь ради победы, учи, какие слова допустимы. Значение можно посмотреть потом.

4. Думай об остатке. Даже в спокойной партии замечай, какие буквы оставляешь себе на следующий ход.

5. Следи за несколькими буквами. Пустых и самых дорогих хватит.

6. Прими разницу. Тот, кто занимался тысячи часов, обыграет того, кто садится за доску на Новый год, и это нормально. Проиграл такому игроку — спроси, что он увидел на своей подставке.

В игре с сеткой букв, как LexiClash, нет ни подставки, ни мешка, поэтому остаток и подсчёт букв напрямую туда не перенести. А вот сочетания работают. Прежде чем вести пальцем по буквам, найди знакомые суффиксы и приставки и строй слово от них.

За тем, что у сильных игроков кажется природным талантом, стоит очень много практики. Свою можно начать с одного суффикса.`,
      },
      {
        content: `Источники:
- [Исследование узнавания слов у турнирных игроков в Скрэббл: Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [ФМРТ-исследование 12 экспертов по Скрэбблу и 12 человек из контрольной группы: Cortex](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Исследование экспертов по Скрэбблу в задании с символами: Frontiers in Human Neuroscience (2016)](https://doi.org/10.3389/fnhum.2016.00564)
- [Чейз и Саймон, восприятие и память в шахматах: Cognitive Psychology (1973)](https://doi.org/10.1016/0010-0285%2873%2990004-2)
- [Статья о Скрэббле и мастерстве: Scientific American](https://www.scientificamerican.com/article/winning-scrabble-and-the-nature-of-expertise/)
- [Сравнение чемпионов по Скрэбблу и кроссвордам: Британское психологическое общество](https://www.bps.org.uk/research-digest/psychologists-compare-mental-abilities-scrabble-and-crossword-champions)
- [Турнирные правила NASPA (2016)](https://www.scrabbleplayers.org/rules/rules-20161201.pdf)`,
      },
    ],
    backToBlog: 'Вернуться к блогу',
    tryDaily: 'Ежедневный вызов',
    practice: 'Практика',
  },

};
