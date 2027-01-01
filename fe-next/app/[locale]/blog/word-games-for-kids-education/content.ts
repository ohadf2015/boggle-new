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
    title: 'Why Every Teacher Should Have a Word Game in Their Toolkit',
    subtitle: 'What the research on games and vocabulary supports, where it runs thin, and how to run a five-minute round that is part of the lesson.',
    category: 'Education',
    readTime: '9 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `Put a letter grid in front of a class and say "five minutes, find as many words as you can." Then listen. Somebody will ask if QUAIL counts. Somebody else will insist that it's a bird, and a third student will want to know how it's spelled.

That's a vocabulary conversation, and nobody had to assign it.

I make and play word games, so I'm biased, and I won't tell you that one round of Boggle changes anybody's life. What a round can do is get students handling words, arguing about them and being curious about them, which is hard to get out of a worksheet.

The research is encouraging in places and thin in others. This article goes through what a few well-known studies actually found, including one famous number that deserves a big question mark. After that come the practical parts: how to run a round so that it teaches something, how to handle a class with very different levels, and what you can and can't learn from the scores.`,
      },
      {
        title: 'Vocabulary gaps, and a famous number to be careful with',
        content: `You've probably heard that by age three, children from wealthier families have heard 30 million more words than children from poorer families. The figure comes from [Hart and Risley's study of 42 families](https://www.aft.org/ae/spring2003/hart_risley).

It's contested, and you should know that before you put it on a slide. Researchers who [revisited the question in 2019](https://doi.org/10.1111/cdev.13072) reported that their results did not support Hart and Risley's claim. Forty-two families is a small group to stand for a whole society, and the number easily turns into a judgment about parents.

What a teacher can see without any statistic is that students arrive with different words. A student who doesn't know "hypothesis" has a harder time in science. A student who is unsure about "inequality" is stuck in math before the math begins.

The [National Reading Panel](https://www.nichd.nih.gov/publications/pubs/nrp/findings) in the United States treated vocabulary as part of reading comprehension: you can't describe how a student understands a text without looking at the words the student knows.

So it's worth giving words more time than "look up ten, write ten sentences." Students need to meet a word more than once, in more than one place, and have a reason to use it. Play is one way to arrange that.`,
      },
      {
        title: 'What the research on game-based learning says',
        content: `Three reviews are useful here, and all three are more careful than the headlines.

[Acquah and Katz](https://doi.org/10.1016/j.compedu.2019.103667) reviewed 26 articles about digital games and second-language learning in students aged 6 to 18. They concluded that games may benefit language acquisition, and also how students feel about learning. Note the "may."

[A 2018 review of 50 studies](https://doi.org/10.1016/j.compedu.2018.07.001) on digital games for language and literacy came to a similar place: using them is feasible, and the studies reported positive results in various areas.

[A 2021 synthesis of 17 papers](https://doi.org/10.17507/tpls.1102.01) asked why games might help foreign-language learners with vocabulary. Among the themes it named were:

Motivation. Students want to find the next word, so they keep looking.

Repetition. The same words and patterns come back, round after round.

Interactivity. Students build words and test them instead of only reading a definition.

Feedback. The game says at once whether a word counts.

None of this says that every game teaches, or that a game beats a good teacher. The studies covered many kinds of games, and a letter grid is only one of them. Read them as a reason to try it with your own class and see what happens.`,
      },
      {
        title: 'Students who are learning English',
        content: `For students learning English, vocabulary is a long road. [Paul Nation's 2006 estimate](https://doi.org/10.3138/cmlr.63.1.59) is that you need 8,000 to 9,000 word families to understand 98% of the words in written texts, and 6,000 to 7,000 for spoken English. No game gets anyone there alone. Reading, listening and talking do most of the work.

Knowing a word also has many sides: how it's spelled, how it sounds, what it means, which words it goes with, and when it would sound odd. A flashcard usually shows one or two of those.

A word game mostly works on spelling and on recalling words quickly. You add the rest by talking. After a round, ask a student to say the word aloud, use it in a sentence, or explain it to the person next to them.

There's a direct study, too. [Aghlara and Tamjid](https://doi.org/10.1016/j.sbspro.2011.11.275) compared Iranian children who learned English words with a digital game to children taught in the traditional way, and the game group had a significantly higher average vocabulary score. It's one study with one game, so I'd call it a good sign and leave it there.

Be careful with the clock. Time pressure is fun for some students and miserable for others. Start without a timer, or let pairs play against the board instead of against each other, and add the competition later if the class asks for it.`,
      },
      {
        title: 'Making word games work in your classroom',
        content: `A common mistake is treating games as a reward. "Finish your worksheets, then Boggle" is bribery with extra steps, and the students who work slowly never get to play.

Here's another way to set it up:

Open the lesson with a 5-7 minute round. It gives latecomers a soft landing and gives everybody something to do. If you can, choose letters that hide a few words from the day's topic.

Let students meet new words in the game first. They find them, guess what they mean, and then you discuss the definition together. It turns "learn the definition, then maybe see the word one day" the other way around.

Let the game do the differentiation. Some students find three-letter words, others hunt for six-letter ones. Same board, different goal, and no separate worksheets to prepare.

Think about the pairs. A stronger and a less confident student can work well together, as long as both of them write words down: "Oh, THERMAL is a word. It means relating to heat."

Keep five minutes at the end. Ask who found a word nobody else had, and who saw one they didn't know. I'd cut the round short before I cut this part, because this is where the meanings come in.`,
      },
      {
        title: 'One board, many levels',
        content: `Every class has a range of levels, and a single word list fits only the middle of it. Some students are bored, others are lost.

A letter grid is more forgiving. In Boggle or LexiClash everyone looks at the same letters, and each player works with the words they know. One student finds THE, CAT and RAN. Another finds CATCHER and STRANGE. Both have something real to write down, and nobody had to be handed the "easy" version.

That doesn't mean everybody will love it. In [a large study in Chile](https://doi.org/10.1016/S0360-1315%2802%2900099-4), 1,274 pupils from poor schools took part, and some of them played educational games for about 30 hours over three months. Their teachers reported better motivation. But the pupils who played did not learn more than the comparison group inside the same schools. Keep both halves of that result in mind: engagement is valuable, and it isn't the same as learning.

For a student who reads slowly or gets tired by dense text, a grid can be welcome or it can be one more wall of letters. Ask, and adjust. Larger print, a smaller grid, no clock, a partner who writes, or points for the most interesting word and not for the longest list all change the game.

It also helps to change what winning means. Try "the team with the most words nobody else found" one week and "the best sentence using a word from the board" the next. Different students will shine.`,
      },
      {
        title: 'What a round can tell you',
        content: `"How do you grade this?" is a fair question. My answer: I wouldn't grade it. I'd use it to notice things.

One five-minute round gives you a few clues. How many words did the student write? Were they all very common, or did a rare one turn up? Which spelling mistakes keep coming back? Does the student search the board in some order, or jump around?

A clue is not a measurement. The letters were different last week, the student may have been tired, and some people simply freeze when a clock is running. Look at several rounds before you decide anything, and compare a student with their own earlier rounds and not with the rest of the class.

Digital games save you some paper. After a classroom game in LexiClash you can see the results and the words that were found, which makes it easier to choose what to talk about next. Paper lists have an advantage of their own: you see the words the student tried that were wrong, and those are often the most interesting ones.

Whatever you use, keep your regular assessment. A game shows which words a student could spot and spell under those conditions. Whether the student understands the word and can use it in writing needs a separate look.`,
      },
      {
        title: 'Paper or screen?',
        content: `Physical games (Boggle, Scrabble tiles, a grid drawn on the board) need no devices, no accounts and no Wi-Fi. Students sit around a table, touch the letters and argue about the rules, which is half the fun.

Digital games check words instantly, keep the score, and let everyone start at the same moment. They're handy for individual practice and for a class that is spread out.

I'd use the table for group work and the screen for quick warm-ups. Mixing them is fine.

LexiClash, the game I work on, has boards in six languages: Hebrew, English, Swedish, Japanese, Spanish, and Russian. In a class where several languages are spoken at home, a student can play a round in the language they know best and then try one in English. It's also a nice moment to let that student be the expert for once. The daily challenge gives everyone the same puzzle on the same day, so there's something to compare when they walk in.

Is any of this a complete vocabulary program? No. Put it next to direct teaching, plenty of reading, and conversation.

If you want to try it tomorrow, here's the small version. Draw a 4x4 grid on the board. Give the class four minutes, in pairs. Collect the words, choose two that not everyone knows, and talk about them. Next week, do it again and see whether those two words come back.`,
      },
      {
        content: `Sources:
- [Hart & Risley: The Early Catastrophe, the 30 Million Word Gap by Age 3, American Educator (2003)](https://www.aft.org/ae/spring2003/hart_risley)
- [Sperry and colleagues: a re-examination of the 30 million word gap, Child Development (2019)](https://doi.org/10.1111/cdev.13072)
- [National Reading Panel: findings, NICHD](https://www.nichd.nih.gov/publications/pubs/nrp/findings)
- [Acquah & Katz: digital game-based second-language learning, 26 articles, Computers & Education (2020)](https://doi.org/10.1016/j.compedu.2019.103667)
- [Hung and colleagues: review of 50 studies on digital games in language learning, Computers & Education (2018)](https://doi.org/10.1016/j.compedu.2018.07.001)
- [Rasti-Behbahani: why digital games can help vocabulary learning, Theory and Practice in Language Studies (2021)](https://doi.org/10.17507/tpls.1102.01)
- [Nation: How Large a Vocabulary Is Needed for Reading and Listening?, Canadian Modern Language Review (2006)](https://doi.org/10.3138/cmlr.63.1.59)
- [Aghlara & Tamjid: digital games and Iranian children's vocabulary, Procedia (2011)](https://doi.org/10.1016/j.sbspro.2011.11.275)
- [Rosas and colleagues: Beyond Nintendo, Computers & Education (2003)](https://doi.org/10.1016/S0360-1315%2802%2900099-4)`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Daily Challenge',
    practice: 'Practice',
  },
  he: {
    title: 'למה כל מורה צריך משחק מילים בארגז הכלים שלו',
    subtitle: 'מה המחקר על משחקים ואוצר מילים באמת תומך בו, איפה הוא דל, ואיך מריצים סיבוב של חמש דקות שהוא חלק מהשיעור.',
    category: 'חינוך',
    readTime: 'זמן קריאה: 12 דקות',
    authorName: 'Ohad Fisher',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `שימו רשת אותיות מול כיתה ותגידו: "חמש דקות, כמה שיותר מילים." ואז תקשיבו. מישהו ישאל אם "שליו" זו מילה. מישהי אחרת תתעקש שזו ציפור, ותלמיד שלישי ירצה לדעת איך כותבים את זה.

הרגע התחילה שיחה על אוצר מילים, ואף אחד לא נתן אותה כשיעורי בית.

אני בונה משחקי מילים ומשחק בהם, אז אני משוחד, ולא אספר לכם שסיבוב אחד משנה למישהו את החיים. מה שסיבוב כן יכול לעשות הוא לגרום לתלמידים לגעת במילים, להתווכח עליהן ולהסתקרן. מדף עבודה קשה לקבל את זה.

המחקר מעודד במקומות מסוימים ודל באחרים. נעבור כאן על מה שכמה מחקרים ידועים מצאו בפועל, כולל מספר מפורסם אחד שמגיע לו סימן שאלה גדול, ומשם לחלק המעשי.`,
      },
      {
        title: 'פערים באוצר מילים, ומספר מפורסם שכדאי להיזהר איתו',
        content: `כנראה שמעתם שעד גיל שלוש ילדים ממשפחות מבוססות שומעים 30 מיליון מילים יותר מילדים ממשפחות עניות. המספר מגיע מ[מחקר של הארט וריסלי על 42 משפחות](https://www.aft.org/ae/spring2003/hart_risley).

הוא שנוי במחלוקת, וכדאי לדעת את זה לפני ששמים אותו על שקף. חוקרים ש[בדקו את השאלה מחדש ב-2019](https://doi.org/10.1111/cdev.13072) דיווחו שהתוצאות שלהם לא תומכות בטענה. 42 משפחות הן קבוצה קטנה מכדי לייצג חברה שלמה, והמספר הזה הופך בקלות לשיפוט של הורים.

מה שמורה רואה גם בלי סטטיסטיקה הוא שתלמידים מגיעים לכיתה עם מילים שונות. תלמיד שלא מכיר את המילה "השערה" יתקשה יותר במדעים. תלמיד שלא בטוח מה זה "אי-שוויון" נתקע במתמטיקה עוד לפני שהגיע למתמטיקה.

[הפאנל הלאומי לקריאה](https://www.nichd.nih.gov/publications/pubs/nrp/findings) בארצות הברית התייחס לאוצר מילים כחלק מהבנת הנקרא: אי אפשר לתאר איך תלמיד מבין טקסט בלי להסתכל על המילים שהוא מכיר. לכן שווה לתת למילים יותר זמן מאשר "חפשו עשר מילים במילון וכתבו עשרה משפטים".`,
      },
      {
        title: 'מה אומר המחקר על למידה ממשחקים',
        content: `"למידה מבוססת משחקים" הפכה לסיסמה שחוקה, שכמעט איבדה את המשמעות שלה. הרבה מוצרים פשוט מוסיפים ניקוד לדף עבודה. אז כדאי לבדוק מה כתוב במחקרים עצמם.

[אקווה וכץ](https://doi.org/10.1016/j.compedu.2019.103667) סקרו 26 מאמרים על משחקים דיגיטליים ולמידת שפה שנייה אצל תלמידים בני 6 עד 18. המסקנה שלהם: משחקים עשויים לתרום לרכישת השפה וגם ליחס שלהם ללמידה. שימו לב למילה "עשויים".

[סקירה של 50 מחקרים מ-2018](https://doi.org/10.1016/j.compedu.2018.07.001) על משחקים דיגיטליים בלימוד שפה ואוריינות הגיעה למקום דומה: אפשר להשתמש בהם, והמחקרים דיווחו על תוצאות חיוביות בתחומים שונים.

ולמה זה עשוי לעבוד? [סיכום של 17 מאמרים מ-2021](https://doi.org/10.17507/tpls.1102.01) על לומדי שפה זרה מנה כמה גורמים: מוטיבציה (רוצים למצוא את המילה הבאה), חזרה (אותן מילים ואותם דפוסים חוזרים), אינטראקטיביות (בונים מילים ובודקים אותן) ומשוב (המשחק אומר מיד אם המילה תקפה).

שום דבר מזה לא אומר שכל משחק מלמד, או שמשחק עדיף על מורה טוב. המחקרים עסקו בהרבה סוגי משחקים, ורשת אותיות היא רק אחד מהם.`,
      },
      {
        title: 'תלמידים שלומדים אנגלית',
        content: `למי שלומד אנגלית כשפה שנייה, אוצר מילים הוא דרך ארוכה. לפי [ההערכה של פול ניישן מ-2006](https://doi.org/10.3138/cmlr.63.1.59), כדי להבין 98% מהמילים בטקסט כתוב צריך להכיר 8,000 עד 9,000 משפחות מילים, ובאנגלית מדוברת 6,000 עד 7,000. אף משחק לא יביא לשם לבדו. את רוב העבודה עושות קריאה, האזנה ושיחה.

גם להכיר מילה אחת זה הרבה דברים: איך כותבים אותה, איך היא נשמעת, מה היא אומרת, עם אילו מילים היא הולכת ומתי היא תישמע מוזר. כרטיסייה מראה בדרך כלל צד אחד או שניים.

משחק מילים עובד בעיקר על האיות ועל השליפה המהירה. את השאר מוסיפים בדיבור: אחרי הסיבוב בקשו מתלמיד לומר את המילה בקול, לשים אותה במשפט או להסביר אותה למי שיושב לידו.

יש גם מחקר ישיר בנושא. [אגלרה ותמג'יד](https://doi.org/10.1016/j.sbspro.2011.11.275) השוו בין ילדים באיראן שלמדו מילים באנגלית בעזרת משחק דיגיטלי לבין ילדים שלמדו בשיטה המסורתית. הציון הממוצע באוצר מילים היה גבוה באופן מובהק בקבוצת המשחק. זה מחקר אחד על משחק אחד, סימן טוב ולא יותר.

ותיזהרו עם השעון. לחץ זמן הוא כיף לחלק מהתלמידים וסיוט לאחרים. התחילו בלי טיימר, או תנו לזוגות לשחק נגד הלוח ולא זה נגד זה.`,
      },
      {
        title: 'משחקי מילים בכיתה: איך עושים את זה',
        content: `מספיק תיאוריה. איך מריצים סיבוב בלי שהשיעור יהפוך לכאוס?

הטעות הנפוצה היא להתייחס למשחק כפרס. "אם תסיימו את דפי העבודה, תוכלו לשחק בוגל" זה שוחד בתחפושת, ומי שעובד לאט אף פעם לא מגיע לשחק.

הנה דרך אחרת:

חימום של חמש עד שבע דקות. פתחו את השיעור בסיבוב קצר. מי שמאחר נכנס ברכות, ולכולם יש מה לעשות. אם אפשר, בחרו אותיות שמסתירות כמה מילים מנושא היום.

מילים חדשות דרך המשחק. תנו לתלמידים למצוא אותן ולנחש מה הן אומרות, ורק אז דברו יחד על ההגדרה.

אתגר לפי רמה. באותו לוח תלמיד אחד מחפש מילים בנות שלוש אותיות ותלמיד אחר רודף אחרי מילים בנות שש. אותה פעילות, יעד שונה, בלי להכין דפים נפרדים.

עבודה בזוגות. תלמיד חזק ותלמיד בטוח פחות יכולים לעבוד יפה יחד, כל עוד שניהם כותבים מילים.

ולבסוף, שיחה. השאירו חמש דקות. "מישהו מצא מילה שלא הכיר? מה לדעתכם היא אומרת?" אם הזמן לוחץ, קצרו את המשחק ולא את השיחה, כי כאן נכנסת המשמעות.`,
      },
      {
        title: 'לוח אחד, הרבה רמות',
        content: `בכל כיתה יש טווח של רמות, ורשימת מילים אחת מתאימה רק לאמצע. חלק משתעממים וחלק הולכים לאיבוד.

רשת אותיות סלחנית יותר. בבוגל או בלקסיקלאש כולם מסתכלים על אותן אותיות, וכל אחד עובד עם המילים שהוא מכיר. תלמיד אחד ימצא מילים קצרות ונפוצות, אחר ימצא ארוכות ונדירות. לשניהם יש מה לכתוב, ואף אחד לא קיבל את "הגרסה הקלה".

זה לא אומר שכולם ילמדו יותר. [במחקר גדול בצ'ילה](https://doi.org/10.1016/S0360-1315%2802%2900099-4) השתתפו 1,274 תלמידים מבתי ספר עניים, וחלקם שיחקו במשחקים לימודיים כ-30 שעות לאורך שלושה חודשים. המורים דיווחו על מוטיבציה טובה יותר. אבל התלמידים ששיחקו לא למדו יותר מקבוצת ההשוואה באותם בתי ספר. שווה לזכור את שני החצאים: מעורבות היא דבר טוב, והיא לא אותו דבר כמו למידה.

לתלמיד שקורא לאט או מתעייף מטקסט צפוף, הרשת יכולה להיות הפוגה או עוד קיר של אותיות. תשאלו אותו ותתאימו: אותיות גדולות, רשת קטנה, משחק בלי שעון, או שותף שכותב.

אפשר גם לשנות את ההגדרה של ניצחון. שבוע אחד מנצחת הקבוצה עם הכי הרבה מילים שאף אחד אחר לא מצא, ובשבוע הבא המשפט הכי טוב עם מילה מהלוח. בכל פעם יזרחו תלמידים אחרים.`,
      },
      {
        title: 'מה סיבוב אחד יכול לספר לכם',
        content: `"נחמד, אבל איך נותנים על זה ציון?" שאלה הוגנת. התשובה שלי: לא הייתי נותן ציון. הייתי משתמש בזה כדי לשים לב לדברים.

סיבוב של חמש דקות נותן כמה רמזים:

כמה מילים התלמיד כתב?

האם כולן נפוצות, או שהופיעה גם אחת נדירה?

אילו שגיאות כתיב חוזרות שוב ושוב?

האם הוא סורק את הלוח בסדר כלשהו, או קופץ ממקום למקום?

רמז הוא לא מדידה. בשבוע שעבר היו אותיות אחרות, אולי התלמיד היה עייף, ויש אנשים שפשוט קופאים מול שעון. הסתכלו על כמה סיבובים לפני שאתם מסיקים משהו, והשוו תלמיד לעצמו ולא לכיתה.

משחקים דיגיטליים חוסכים קצת נייר. אחרי משחק כיתתי בלקסיקלאש אפשר לראות את התוצאות ואת המילים שנמצאו, וקל יותר לבחור על מה לדבר. לנייר יש יתרון משלו: רואים גם את המילים השגויות שהתלמיד ניסה, ולפעמים הן המעניינות ביותר.

ובכל מקרה, השאירו את ההערכה הרגילה שלכם. המשחק מראה אילו מילים התלמיד זיהה ואיית. אם הוא מבין אותן ויודע להשתמש בהן, צריך לבדוק בנפרד.`,
      },
      {
        title: 'נייר או מסך?',
        content: `משחקים פיזיים (אריחי סקרבל, בוגל, רשת שמציירים על הלוח) לא דורשים מכשירים, חשבונות או Wi-Fi. יושבים סביב שולחן, נוגעים באותיות ומתווכחים על החוקים, וזה חצי מהכיף.

משחקים דיגיטליים בודקים מילים מיד, סופרים ניקוד ומאפשרים לכולם להתחיל באותו רגע.

אני הייתי משתמש בשולחן לעבודה בקבוצות ובמסך לחימום קצר ולתרגול אישי. אפשר לערבב.

בלקסיקלאש, המשחק שאני עובד עליו, יש לוחות בשש שפות: עברית, אנגלית, שוודית, יפנית, ספרדית ורוסית. בכיתה שבה מדברים כמה שפות בבית, תלמיד יכול לשחק סיבוב בשפה שהוא הכי חזק בה ואז לנסות באנגלית. זו גם הזדמנות לתת לו להיות המומחה פעם אחת.

האם זו תוכנית שלמה ללימוד אוצר מילים? לא. זה משהו ששמים ליד הוראה ישירה, הרבה קריאה ושיחה.

רוצים לנסות מחר? הנה הגרסה הקטנה. ציירו רשת 4x4 על הלוח, תנו ארבע דקות בזוגות, אספו את המילים, בחרו שתיים שלא כולם מכירים ודברו עליהן. בשבוע הבא חזרו על זה, ובדקו אם שתי המילים האלה חוזרות.`,
      },
      {
        content: `מקורות:
- [הארט וריסלי: פער 30 מיליון המילים עד גיל 3, American Educator (2003)](https://www.aft.org/ae/spring2003/hart_risley)
- [ספרי ושותפיו: בחינה מחדש של פער 30 מיליון המילים, Child Development (2019)](https://doi.org/10.1111/cdev.13072)
- [הפאנל הלאומי לקריאה: ממצאים, NICHD](https://www.nichd.nih.gov/publications/pubs/nrp/findings)
- [אקווה וכץ: למידת שפה שנייה במשחקים דיגיטליים, Computers & Education (2020)](https://doi.org/10.1016/j.compedu.2019.103667)
- [הונג ושותפיו: סקירה של 50 מחקרים, Computers & Education (2018)](https://doi.org/10.1016/j.compedu.2018.07.001)
- [רסטי-בהבהאני: משחקים דיגיטליים ואוצר מילים, Theory and Practice in Language Studies (2021)](https://doi.org/10.17507/tpls.1102.01)
- [ניישן: כמה מילים צריך כדי לקרוא ולהאזין, Canadian Modern Language Review (2006)](https://doi.org/10.3138/cmlr.63.1.59)
- [אגלרה ותמג'יד: משחקים דיגיטליים ואוצר מילים של ילדים באיראן, Procedia (2011)](https://doi.org/10.1016/j.sbspro.2011.11.275)
- [רוזאס ושותפיו: מעבר לנינטנדו, Computers & Education (2003)](https://doi.org/10.1016/S0360-1315%2802%2900099-4)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'אתגר יומי',
    practice: 'תרגול',
  },
  sv: {
    title: 'Varför Varje Lärare Borde Ha ett Ordspel i sin Verktygslåda',
    subtitle: 'Vad forskningen om spel och ordförråd ger stöd för, var den är tunn, och hur du kör en femminutersrunda som är en del av lektionen.',
    category: 'Utbildning',
    readTime: '12 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `Sätt upp ett bokstavsrutnät framför en klass och säg: "Fem minuter, hitta så många ord ni kan." Lyssna sedan. Någon frågar om "vaktel" räknas. Någon annan förklarar att det är en fågel, och en tredje vill veta hur det stavas.

Där har du ett samtal om ord, och ingen behövde få det i läxa.

Jag bygger och spelar ordspel, så jag är partisk. Jag tänker inte påstå att en runda Boggle förändrar någons liv. Det en runda kan göra är att få elever att ta i ord, bråka om dem och bli nyfikna på dem. Det är svårt att få ut av ett arbetsblad.

Forskningen är uppmuntrande på vissa punkter och tunn på andra. Här går vi igenom vad några kända studier faktiskt visade, bland annat en berömd siffra som förtjänar ett stort frågetecken, och sedan hur du kan göra i klassrummet.`,
      },
      {
        title: 'Skillnader i ordförråd, och en berömd siffra att vara försiktig med',
        content: `Du har säkert hört att barn från välbeställda familjer vid tre års ålder har hört 30 miljoner fler ord än barn från fattiga familjer. Siffran kommer från [Hart och Risleys studie av 42 familjer](https://www.aft.org/ae/spring2003/hart_risley).

Den är omstridd, och det är bra att veta innan du lägger den i en presentation. Forskare som [undersökte frågan på nytt 2019](https://doi.org/10.1111/cdev.13072) rapporterade att deras resultat inte stödde påståendet. Fyrtiotvå familjer är en liten grupp för att beskriva ett helt samhälle, och siffran blir lätt en dom över föräldrar.

Det en lärare ser utan statistik är att elever kommer med olika ord. Den som inte känner till "hypotes" får det svårare i naturkunskap.

Den amerikanska [National Reading Panel](https://www.nichd.nih.gov/publications/pubs/nrp/findings) behandlade ordförrådet som en del av läsförståelsen: det går inte att beskriva hur en elev förstår en text utan att titta på vilka ord eleven kan. Därför är ord värda mer tid än "slå upp tio, skriv tio meningar".`,
      },
      {
        title: 'Vad forskningen säger om spel och lärande',
        content: `"Spelbaserat lärande" har blivit ett sådant modeord att det nästan har tappat sin betydelse. Så låt oss titta på vad översikterna säger.

[Acquah och Katz](https://doi.org/10.1016/j.compedu.2019.103667) gick igenom 26 artiklar om digitala spel och andraspråksinlärning för elever mellan 6 och 18 år. Slutsatsen var att spel kan gynna språkinlärningen och även hur eleverna känner inför den. Lägg märke till ordet "kan".

[En översikt från 2018 av 50 studier](https://doi.org/10.1016/j.compedu.2018.07.001) kom till något liknande: digitala spel går att använda i språkundervisning, och studierna rapporterade positiva resultat på flera områden.

Varför skulle det fungera? [En sammanställning av 17 artiklar](https://doi.org/10.17507/tpls.1102.01) om elever som lär sig främmande språk lyfter bland annat motivation, repetition, interaktivitet och återkoppling. I ett ordspel vill man hitta nästa ord, samma mönster kommer tillbaka, man prövar själv, och spelet svarar direkt.

Inget av detta säger att alla spel lär ut något, eller att ett spel slår en bra lärare. Se det som ett skäl att prova med din egen klass.`,
      },
      {
        title: 'Elever som lär sig engelska',
        content: `För den som lär sig engelska är ordförrådet en lång väg. Enligt [Paul Nations uppskattning från 2006](https://doi.org/10.3138/cmlr.63.1.59) behövs 8 000 till 9 000 ordfamiljer för att förstå 98 % av orden i skriven text, och 6 000 till 7 000 för talad engelska. Inget spel tar någon dit på egen hand. Läsning, lyssnande och samtal gör det mesta av jobbet.

Ett ordspel tränar främst stavning och att plocka fram ord snabbt. Resten lägger du till genom att prata: be en elev säga ordet högt, använda det i en mening eller förklara det för grannen.

Det finns också en direkt studie. [Aghlara och Tamjid](https://doi.org/10.1016/j.sbspro.2011.11.275) jämförde iranska barn som lärde sig engelska ord med ett digitalt spel med barn som fick traditionell undervisning. Spelgruppen hade ett signifikant högre medelresultat på ordförråd. Det är en studie av ett spel, alltså ett gott tecken och inte mer.

Var försiktig med klockan. Tidspress är roligt för en del och plågsamt för andra. Börja utan timer, eller låt par spela mot brädet i stället för mot varandra.`,
      },
      {
        title: 'Så använder du ordspel i klassrummet',
        content: `Nog med teori. Nu till det praktiska.

Ett vanligt misstag är att behandla spelet som belöning. "Om ni gör färdigt era arbetsblad får ni spela Boggle" är en muta i fin förpackning, och den som arbetar långsamt får aldrig spela.

Så här kan du göra i stället:

Uppvärmning (5-7 minuter): Börja lektionen med en snabb runda. Alla har något att göra direkt. Välj gärna bokstäver som gömmer några ord från dagens ämne.

Nya ord genom spelet: Låt eleverna hitta orden och gissa vad de betyder. Prata om definitionen efteråt.

Olika mål på samma bräde: En elev letar trebokstavsord medan en annan jagar sexbokstavsord. Du slipper göra två versioner.

Par: En starkare och en osäkrare elev kan arbeta bra ihop, så länge båda skriver ner ord.

Samtal efteråt: Spara fem minuter. "Hittade någon ett ord de inte kände till?" Är tiden knapp, korta rundan och inte samtalet. Det är där betydelsen kommer in.`,
      },
      {
        title: 'Ett bräde, många nivåer',
        content: `I varje klass finns ett spann av nivåer, och en enda ordlista passar bara mitten.

Ett bokstavsrutnät är mer förlåtande. I Boggle eller LexiClash ser alla samma bokstäver och var och en arbetar med de ord de kan. En elev hittar korta, vanliga ord, en annan hittar långa och ovanliga. Båda har något att skriva ner, och ingen fick "den lätta versionen".

Det betyder inte att alla lär sig mer. [I en stor studie i Chile](https://doi.org/10.1016/S0360-1315%2802%2900099-4) deltog 1 274 elever från fattiga skolor, och en del av dem spelade lärospel i ungefär 30 timmar under tre månader. Lärarna rapporterade bättre motivation, men eleverna som spelade lärde sig inte mer än jämförelsegruppen på samma skolor. Kom ihåg båda delarna: engagemang är värdefullt, men det är inte samma sak som lärande.

För en elev som läser långsamt kan rutnätet vara en paus eller ännu en vägg av bokstäver. Fråga, och anpassa: större bokstäver, mindre rutnät, ingen klocka eller en kompis som skriver.

Du kan också ändra vad det innebär att vinna. En vecka vinner laget med flest ord som ingen annan hittade, nästa vecka den bästa meningen med ett ord från brädet.`,
      },
      {
        title: 'Vad en runda kan berätta',
        content: `Ska man betygsätta det här? Jag skulle inte göra det. Jag skulle använda det för att lägga märke till saker. En femminutersrunda ger några ledtrådar: hur många ord eleven skrev, om något ovanligt dök upp, vilka stavfel som återkommer och om eleven söker i någon ordning.

En ledtråd är ingen mätning. Bokstäverna var andra förra veckan, och vissa låser sig när klockan går. Titta på flera rundor och jämför eleven med sig själv. Behåll dina vanliga bedömningar, för spelet visar vilka ord en elev kunde se och stava, inte om eleven förstår dem.

Digitala spel sparar papper. Efter ett klassrumsspel i LexiClash kan du se resultaten och vilka ord som hittades, så det är lättare att välja vad ni ska prata om. Brädena finns på sex språk: svenska, engelska, hebreiska, japanska, spanska och ryska. En elev kan alltså spela en runda på sitt starkaste språk och sedan prova på engelska.

Min rekommendation: fysiska spel för grupparbete, digitala för korta uppvärmningar och egen övning.

Vill du prova i morgon? Rita ett 4x4-rutnät på tavlan, ge klassen fyra minuter i par, välj två ord som inte alla kan och prata om dem. Gör om det nästa vecka och se om de två orden dyker upp igen.`,
      },
      {
        content: `Källor:
- [Hart och Risley: 30 miljoner ord vid tre års ålder, American Educator (2003)](https://www.aft.org/ae/spring2003/hart_risley)
- [Sperry med flera: ny granskning av ordgapet, Child Development (2019)](https://doi.org/10.1111/cdev.13072)
- [National Reading Panel: resultat, NICHD](https://www.nichd.nih.gov/publications/pubs/nrp/findings)
- [Acquah och Katz: digitala spel och andraspråk, Computers & Education (2020)](https://doi.org/10.1016/j.compedu.2019.103667)
- [Hung med flera: översikt av 50 studier, Computers & Education (2018)](https://doi.org/10.1016/j.compedu.2018.07.001)
- [Rasti-Behbahani: digitala spel och ordinlärning, Theory and Practice in Language Studies (2021)](https://doi.org/10.17507/tpls.1102.01)
- [Nation: hur stort ordförråd som behövs, Canadian Modern Language Review (2006)](https://doi.org/10.3138/cmlr.63.1.59)
- [Aghlara och Tamjid: digitala spel och ordförråd, Procedia (2011)](https://doi.org/10.1016/j.sbspro.2011.11.275)
- [Rosas med flera: Beyond Nintendo, Computers & Education (2003)](https://doi.org/10.1016/S0360-1315%2802%2900099-4)`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    tryDaily: 'Daglig utmaning',
    practice: 'Öva',
  },
  ja: {
    title: 'すべての教師がツールキットにワードゲームを持つべき理由',
    subtitle: 'ゲームと語彙の研究で言えること、まだ言えないこと、そして5分のゲームを授業の一部にする方法。',
    category: '教育',
    readTime: '読了時間：12分',
    authorName: 'Ohad Fisher',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `クラスの前に文字グリッドを出して、「5分間、できるだけ多くの単語を見つけてください」と言ってみてほしい。そして耳を澄ませる。誰かが「"うずら"って単語に入る？」と聞き、別の子が「鳥だよ」と答え、もう一人が「どう書くの？」と言い出す。

もう語彙の会話が始まっている。宿題に出したわけでもないのに。

私はワードゲームを作り、遊んでいる側なので、公平とは言えない。ボグル1回で誰かの人生が変わる、とも言わない。ただ、ゲームには、生徒が言葉に触れ、言葉について言い合い、興味を持つきっかけを作る力がある。プリントではなかなか難しいことだ。

研究には、心強い部分もあれば、まだ頼りない部分もある。この記事では、よく知られた研究が実際に何を示したのかを見ていく。その中には、大きな疑問符をつけるべき有名な数字もある。そのあとで、教室での使い方に移ろう。`,
      },
      {
        title: '語彙の差と、注意が必要な有名な数字',
        content: `「3歳までに、裕福な家庭の子供は貧しい家庭の子供より3000万語多く言葉を聞いている」という話を聞いたことがあるかもしれない。元になったのは、[ハートとリスリーによる42家族の研究](https://www.aft.org/ae/spring2003/hart_risley)だ。

この数字には異論がある。スライドに載せる前に知っておきたい点だ。[2019年にこの問題を調べ直した研究者たち](https://doi.org/10.1111/cdev.13072)は、自分たちの結果はこの主張を支持しなかったと報告した。42家族は社会全体を語るには小さな集団だし、この数字は親を責める材料にもなりがちだ。

統計がなくても先生に見えるのは、生徒の持っている言葉が一人ひとり違うということだ。「仮説」という言葉を知らない生徒は理科で苦労する。「不等式」があやふやな生徒は、計算を始める前に止まってしまう。

アメリカの[全米読解委員会（National Reading Panel）](https://www.nichd.nih.gov/publications/pubs/nrp/findings)は、語彙を読解の一部として扱った。生徒が文章をどう理解しているかは、知っている言葉を見ずには説明できない、という考え方だ。言葉には「10個調べて例文を書く」以上の時間をかける価値がある。`,
      },
      {
        title: '研究は何を言っているのか',
        content: `「ゲームベースの学習」という言葉は使われすぎて、もはや意味がぼやけている。だから、研究をまとめた論文が何と書いているかを見てみよう。

[Acquah & Katzのレビュー](https://doi.org/10.1016/j.compedu.2019.103667)は、6〜18歳を対象に、デジタルゲームと第二言語学習に関する26本の論文を調べた。結論は、ゲームは言語の習得や学習への気持ちに良い影響を与える「可能性がある」というものだ。断定はしていない。

[50件の研究を集めた2018年のレビュー](https://doi.org/10.1016/j.compedu.2018.07.001)も近い結論で、デジタルゲームは言語や読み書きの学習に使うことができ、さまざまな面で良い結果が報告されている、としている。

なぜ役立つ可能性があるのか。外国語学習者に関する[17本の論文をまとめた2021年の研究](https://doi.org/10.17507/tpls.1102.01)は、動機づけ、繰り返し、双方向性、フィードバックなどを挙げている。次の単語を見つけたくなる。同じパターンが何度も出てくる。自分で組み立てて試す。正しいかどうかがすぐわかる。

どんなゲームでも学べるとか、ゲームが良い先生に勝るという話ではない。自分のクラスで試してみる理由、くらいに受け取ってほしい。`,
      },
      {
        title: '英語を学んでいる生徒の場合',
        content: `英語を学ぶ生徒にとって、語彙は長い道のりだ。[Nationの2006年の推計](https://doi.org/10.3138/cmlr.63.1.59)によると、文章に出てくる語の98%がわかるには8,000〜9,000のワードファミリー、話し言葉なら6,000〜7,000が必要になる。ゲームだけでそこへ行ける人はいない。読む、聞く、話すことが大部分を担う。

ワードゲームが主に鍛えるのは、スペルと、単語を素早く思い出すことだ。残りは会話で補う。ラウンドのあとで、声に出して読む、文の中で使う、隣の人に意味を説明する、といった活動を足してみよう。

直接調べた研究もある。[Aghlara & Tamjid](https://doi.org/10.1016/j.sbspro.2011.11.275)は、デジタルゲームで英単語を学んだイランの子供たちと、従来の方法で学んだ子供たちを比べた。語彙テストの平均点はゲームの組のほうが有意に高かった。一つのゲームについての一つの研究なので、良い兆し、くらいに受け止めるのがいい。

制限時間には気をつけたい。時間との勝負は、楽しい子もいれば、つらい子もいる。最初はタイマーなしで始めるか、ペアで協力してボードに挑む形にするといい。`,
      },
      {
        title: '教室でどう使う？',
        content: `理論はここまで。実践の話をしよう。

よくある失敗は、ゲームを「ご褒美」にしてしまうこと。「プリントが終わったらボグルやっていいよ」は、手の込んだ「エサ」でしかない。しかも、作業の遅い子はいつまでも遊べない。

代わりに、こんなやり方がある。

ウォームアップに使う（5〜7分）：授業の最初に短く1ラウンド。全員にすぐやることができる。その日のテーマの単語がいくつか隠れる文字を選べると、なおいい。

新しい言葉とゲームで出会う：まずゲームの中で見つけて、意味を予想してもらう。定義の話はそのあと。

同じボードで別の目標：3文字の単語を探す子もいれば、6文字を狙う子もいる。プリントを何種類も作る必要はない。

ペアで遊ぶ：得意な子とそうでない子の組み合わせもうまくいく。ただし、二人とも単語を書くこと。

終わったあとに話す：5分は残しておこう。「知らない単語を見つけた人はいる？」時間が足りないときは、会話ではなくゲームのほうを短くする。意味が入ってくるのは、この時間だからだ。`,
      },
      {
        title: '一つのボード、いろいろなレベル',
        content: `どの教室にもレベル差はある。単語リストが一つだけだと、合うのは真ん中の子だけだ。

文字グリッドはもう少し融通がきく。ボグルやLexiClashでは、全員が同じ文字を見て、それぞれが知っている言葉で取り組む。短くて身近な単語を見つける子も、長くて珍しい単語を見つける子もいる。「簡単なほうのプリント」を渡される子はいない。

だからといって、全員がより多く学ぶわけではない。[チリの大規模な研究](https://doi.org/10.1016/S0360-1315%2802%2900099-4)では、貧しい地域の学校の生徒1,274人が参加し、その一部が3か月で約30時間、学習用ゲームを使った。先生たちは意欲が高まったと報告した。しかし学習の成果は、同じ学校の中で比較した生徒たちと差がなかった。両方とも覚えておきたい。夢中になることには価値があるが、学ぶことと同じではない。

ゆっくり読む生徒にとって、グリッドは息抜きにも、もう一つの文字の壁にもなる。本人に聞いて調整しよう。文字を大きくする、グリッドを小さくする、時間制限をなくす、書く係のパートナーをつける、などだ。

勝ち方を変えるのもいい。ある週は「他の誰も見つけなかった単語が多いチーム」、次の週は「ボードの単語を使ったいちばん良い文」。輝く子が変わる。`,
      },
      {
        title: '1ラウンドからわかること',
        content: `成績をつけるべきか？私ならつけない。気づくために使う。5分のラウンドからは、いくつかの手がかりが得られる。何語書いたか、珍しい単語はあったか、同じ綴りの間違いが続いていないか、順序立てて探しているか。

手がかりは測定ではない。先週とは文字が違うし、時計が動くと固まってしまう人もいる。何回か見てから判断し、他の生徒ではなく本人の前回と比べよう。普段の評価もそのまま続けてほしい。ゲームでわかるのは見つけて綴れた単語であって、意味を理解しているかどうかは別に確かめる必要がある。

デジタル版は紙の節約になる。LexiClashのクラス用ゲームでは、終わったあとに結果と見つかった単語を見られるので、次に話す単語を選びやすい。ボードは日本語、英語、ヘブライ語、スウェーデン語、スペイン語、ロシア語の6言語。得意な言語で1ラウンド遊んでから、英語に挑戦することもできる。

おすすめは、グループ活動にはアナログ、短いウォームアップや個人練習にはデジタルだ。

明日試すなら、こんな小さな形で。黒板に4x4のグリッドを描き、ペアで4分間。出てきた単語から、全員は知らないものを二つ選んで話す。来週もう一度やって、その二つがまた出てくるか見てみよう。`,
      },
      {
        content: `出典：
- [Hart & Risley：3歳までの3000万語の差、American Educator（2003年）](https://www.aft.org/ae/spring2003/hart_risley)
- [Sperryら：3000万語の差の再検討、Child Development（2019年）](https://doi.org/10.1111/cdev.13072)
- [National Reading Panel：調査結果、NICHD](https://www.nichd.nih.gov/publications/pubs/nrp/findings)
- [Acquah & Katz：デジタルゲームと第二言語学習、Computers & Education（2020年）](https://doi.org/10.1016/j.compedu.2019.103667)
- [Hungら：50研究のレビュー、Computers & Education（2018年）](https://doi.org/10.1016/j.compedu.2018.07.001)
- [Rasti-Behbahani：デジタルゲームと語彙学習、Theory and Practice in Language Studies（2021年）](https://doi.org/10.17507/tpls.1102.01)
- [Nation：読む・聞くために必要な語彙の量、Canadian Modern Language Review（2006年）](https://doi.org/10.3138/cmlr.63.1.59)
- [Aghlara & Tamjid：デジタルゲームと子供の語彙、Procedia（2011年）](https://doi.org/10.1016/j.sbspro.2011.11.275)
- [Rosasら：Beyond Nintendo、Computers & Education（2003年）](https://doi.org/10.1016/S0360-1315%2802%2900099-4)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジ',
    practice: '練習',
  },
  es: {
    title: 'Por Qué Cada Profesor Debería Tener un Juego de Palabras en su Kit',
    subtitle: 'Qué respalda la investigación sobre juegos y vocabulario, dónde se queda corta, y cómo hacer que una ronda de cinco minutos sea parte de la clase.',
    category: 'Educación',
    readTime: '12 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
    sections: [
      {
        content: `Pongan una cuadrícula de letras delante de la clase y digan: "Cinco minutos, encuentren todas las palabras que puedan." Después, escuchen. Alguien preguntará si "codorniz" cuenta. Otra persona explicará que es un ave, y una tercera querrá saber si termina en zeta.

Eso ya es una conversación sobre vocabulario, y nadie tuvo que mandarla de tarea.

Yo hago juegos de palabras y los juego, así que no soy imparcial. Tampoco voy a decirles que una ronda de Boggle le cambia la vida a nadie. Lo que sí puede hacer una ronda es que los estudiantes manejen palabras, discutan por ellas y sientan curiosidad. Eso cuesta conseguirlo con una hoja de trabajo.

La investigación es alentadora en algunos puntos y escasa en otros. Aquí repasamos qué encontraron en realidad varios estudios conocidos, incluida una cifra famosa que merece un gran signo de interrogación, y luego pasamos a la práctica.`,
      },
      {
        title: 'Diferencias de vocabulario, y una cifra famosa que pide cautela',
        content: `Seguramente han oído que, a los tres años, los niños de familias acomodadas han escuchado 30 millones de palabras más que los de familias pobres. La cifra viene de [un estudio de Hart y Risley con 42 familias](https://www.aft.org/ae/spring2003/hart_risley).

Está en disputa, y conviene saberlo antes de ponerla en una diapositiva. Los investigadores que [volvieron a estudiar la cuestión en 2019](https://doi.org/10.1111/cdev.13072) informaron que sus resultados no respaldaban esa afirmación. Cuarenta y dos familias son pocas para describir a toda una sociedad, y la cifra se convierte fácilmente en un juicio sobre los padres.

Lo que un profesor ve sin necesidad de estadísticas es que los estudiantes llegan con palabras distintas. A quien no conoce la palabra "hipótesis" le cuesta más la clase de ciencias. Quien duda con "desigualdad" se atasca en matemáticas antes de empezar a calcular.

En Estados Unidos, el [National Reading Panel](https://www.nichd.nih.gov/publications/pubs/nrp/findings) trató el vocabulario como parte de la comprensión lectora: no se puede describir cómo entiende un texto un estudiante sin mirar qué palabras conoce. Por eso las palabras merecen más tiempo que "busquen diez y escriban diez oraciones".`,
      },
      {
        title: 'Qué dice la investigación sobre aprender jugando',
        content: `La etiqueta "aprendizaje basado en juegos" se ha usado tanto que casi ya no significa nada. Veamos entonces qué dicen las revisiones.

[Acquah y Katz](https://doi.org/10.1016/j.compedu.2019.103667) revisaron 26 artículos sobre juegos digitales y aprendizaje de una segunda lengua en estudiantes de 6 a 18 años. Concluyeron que los juegos pueden beneficiar la adquisición del idioma y también la actitud de los estudiantes. Fíjense en el "pueden".

[Una revisión de 50 estudios de 2018](https://doi.org/10.1016/j.compedu.2018.07.001) llegó a algo parecido: es viable usar juegos digitales para trabajar la lengua y la lectoescritura, y los estudios informaron resultados positivos en varios aspectos.

¿Por qué podría funcionar? [Una síntesis de 17 artículos](https://doi.org/10.17507/tpls.1102.01) sobre estudiantes de lenguas extranjeras menciona, entre otros factores, la motivación, la repetición, la interactividad y la retroalimentación. En un juego de palabras uno quiere encontrar la siguiente, los mismos patrones vuelven, hay que probar por cuenta propia y la respuesta llega enseguida.

Nada de esto significa que todos los juegos enseñen, ni que un juego supere a un buen profesor. Tómenlo como una razón para probar con su propia clase.`,
      },
      {
        title: 'Estudiantes que aprenden inglés',
        content: `Para quien aprende inglés, el vocabulario es un camino largo. Según [la estimación de Paul Nation de 2006](https://doi.org/10.3138/cmlr.63.1.59), hacen falta entre 8,000 y 9,000 familias de palabras para entender el 98% de las palabras de un texto escrito, y entre 6,000 y 7,000 para el inglés hablado. Ningún juego lleva a nadie hasta ahí por sí solo. Leer, escuchar y conversar hacen la mayor parte del trabajo.

Un juego de palabras entrena sobre todo la ortografía y la rapidez para recordar palabras. El resto se añade hablando: después de la ronda, pidan a un estudiante que diga la palabra en voz alta, la use en una oración o se la explique a quien tiene al lado.

También hay un estudio directo. [Aghlara y Tamjid](https://doi.org/10.1016/j.sbspro.2011.11.275) compararon a niños iraníes que aprendieron palabras en inglés con un juego digital y a niños que siguieron la enseñanza tradicional. La puntuación media de vocabulario fue significativamente más alta en el grupo del juego. Es un solo estudio con un solo juego: una buena señal, y nada más.

Cuidado con el reloj. La presión del tiempo divierte a unos y angustia a otros. Empiecen sin cronómetro, o hagan que las parejas jueguen contra el tablero y no entre ellas.`,
      },
      {
        title: 'Cómo usar juegos de palabras en el aula',
        content: `Suficiente teoría. Hablemos de práctica.

Un error frecuente es tratar el juego como recompensa. "Si terminan sus hojas de trabajo, pueden jugar Boggle" es un soborno disimulado, y quien trabaja despacio nunca llega a jugar.

Otra forma de organizarlo:

Empiecen la clase con una ronda de 5-7 minutos. Todos tienen algo que hacer desde el primer momento. Si pueden, elijan letras que escondan algunas palabras del tema del día.

Dejen que las palabras nuevas aparezcan primero en el juego. Los estudiantes las encuentran, adivinan qué significan y después comentan juntos la definición.

Usen el mismo tablero con metas distintas. Unos buscan palabras de tres letras y otros persiguen las de seis, sin preparar hojas aparte.

Piensen bien las parejas. Un estudiante fuerte y uno menos seguro pueden trabajar bien juntos, siempre que los dos escriban palabras.

Guarden cinco minutos para conversar. "¿Alguien encontró una palabra que no conocía?" Si falta tiempo, acorten la ronda y no la conversación, porque ahí es donde entran los significados.`,
      },
      {
        title: 'Un tablero, muchos niveles',
        content: `En cualquier aula hay niveles muy distintos, y una sola lista de palabras solo le sirve al grupo del medio.

Una cuadrícula de letras es más flexible. En Boggle o LexiClash todos miran las mismas letras y cada quien trabaja con las palabras que conoce. Un estudiante encontrará palabras cortas y comunes; otro, largas y raras. Los dos tienen algo que anotar, y a nadie le tocó "la versión fácil".

Eso no quiere decir que todos aprendan más. En [un estudio grande en Chile](https://doi.org/10.1016/S0360-1315%2802%2900099-4), participaron 1274 alumnos de escuelas pobres, y una parte usó juegos educativos durante unas 30 horas a lo largo de tres meses. Los profesores notaron más motivación, pero los alumnos que jugaron no aprendieron más que el grupo de comparación de sus mismas escuelas. Vale la pena recordar las dos mitades: el entusiasmo es valioso, y no es lo mismo que aprender.

Para un estudiante que lee despacio, la cuadrícula puede ser un respiro u otro muro de letras. Pregunten y adapten: letras más grandes, menos casillas, sin reloj o con un compañero que escriba.

También se puede cambiar lo que significa ganar. Una semana gana el equipo con más palabras que nadie más encontró; la siguiente, la mejor oración con una palabra del tablero.`,
      },
      {
        title: 'Qué puede contarles una ronda',
        content: `¿Se califica esto? Yo no lo haría. Lo usaría para fijarme en cosas. Una ronda de cinco minutos da algunas pistas: cuántas palabras escribió el estudiante, si apareció alguna poco común, qué faltas de ortografía se repiten y si busca con algún orden.

Una pista no es una medición. La semana pasada las letras eran otras, y hay quien se bloquea cuando corre el reloj. Miren varias rondas y comparen al estudiante consigo mismo. Mantengan su evaluación habitual: el juego muestra qué palabras pudo ver y escribir, y queda por comprobar si las entiende.

Los juegos digitales ahorran papel. Después de una partida de clase en LexiClash se pueden ver los resultados y las palabras encontradas, así que es más fácil elegir de qué hablar. Hay tableros en seis idiomas: español, inglés, hebreo, sueco, japonés y ruso. Un estudiante puede jugar una ronda en su lengua más fuerte y luego probar en inglés.

Mi recomendación: juegos físicos para el trabajo en grupo, y digitales para calentamientos cortos y práctica individual.

¿Quieren probar mañana? Dibujen una cuadrícula de 4x4 en la pizarra, den cuatro minutos por parejas, elijan dos palabras que no todos conozcan y hablen de ellas. Repítanlo la semana siguiente y vean si esas dos palabras vuelven a aparecer.`,
      },
      {
        content: `Fuentes:
- [Hart y Risley: la brecha de 30 millones de palabras a los 3 años, American Educator (2003)](https://www.aft.org/ae/spring2003/hart_risley)
- [Sperry y colegas: nueva revisión de esa brecha, Child Development (2019)](https://doi.org/10.1111/cdev.13072)
- [National Reading Panel: conclusiones, NICHD](https://www.nichd.nih.gov/publications/pubs/nrp/findings)
- [Acquah y Katz: juegos digitales y segunda lengua, Computers & Education (2020)](https://doi.org/10.1016/j.compedu.2019.103667)
- [Hung y colegas: revisión de 50 estudios, Computers & Education (2018)](https://doi.org/10.1016/j.compedu.2018.07.001)
- [Rasti-Behbahani: juegos digitales y vocabulario, Theory and Practice in Language Studies (2021)](https://doi.org/10.17507/tpls.1102.01)
- [Nation: cuánto vocabulario hace falta para leer y escuchar, Canadian Modern Language Review (2006)](https://doi.org/10.3138/cmlr.63.1.59)
- [Aghlara y Tamjid: juegos digitales y vocabulario infantil, Procedia (2011)](https://doi.org/10.1016/j.sbspro.2011.11.275)
- [Rosas y colegas: Beyond Nintendo, Computers & Education (2003)](https://doi.org/10.1016/S0360-1315%2802%2900099-4)`,
      },
    ],
    backToBlog: 'Volver al blog',
    tryDaily: 'Desafío diario',
    practice: 'Practicar',
  },
  ru: {
    title: 'Почему каждому учителю нужна словесная игра в своем арсенале',
    subtitle: 'Что исследования об играх и словарном запасе действительно подтверждают, где данных мало и как сделать пятиминутный раунд частью урока.',
    category: 'Образование',
    readTime: 'Время чтения: 12 минут',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх, словарном запасе и изучении языков.',
    sections: [
      {
        content: `Покажите классу сетку букв и скажите: «Пять минут, найдите как можно больше слов». А потом послушайте. Кто-нибудь спросит, считается ли слово «перепел». Другой объяснит, что это птица, а третий захочет узнать, как оно пишется.

Вот вам и разговор о словах, и никто не задавал его на дом.

Я делаю словесные игры и сам в них играю, так что я пристрастен. Я не стану уверять вас, что одна игра в Boggle меняет чью-то жизнь. Но раунд может сделать другое: ученики берутся за слова, спорят о них, начинают ими интересоваться. От рабочего листа такого добиться трудно.

Исследования местами обнадёживают, а местами их просто мало. В этой статье разберём, что на самом деле показали несколько известных работ, включая одну знаменитую цифру, к которой нужен большой вопросительный знак. А потом перейдём к практике.`,
      },
      {
        title: 'Разница в словарном запасе и знаменитая цифра, с которой нужна осторожность',
        content: `Вы наверняка слышали, что к трём годам дети из обеспеченных семей слышат на 30 миллионов слов больше, чем дети из бедных. Эта цифра взята из [исследования Харт и Рисли, в котором участвовали 42 семьи](https://www.aft.org/ae/spring2003/hart_risley).

Она спорная, и это полезно знать до того, как ставить её на слайд. Учёные, которые [заново изучили вопрос в 2019 году](https://doi.org/10.1111/cdev.13072), сообщили, что их результаты не подтверждают это утверждение. Сорок две семьи — слишком маленькая группа, чтобы судить о целом обществе, а сама цифра легко превращается в упрёк родителям.

Что учитель видит и без статистики: ученики приходят с разным набором слов. Тому, кто не знает слова «гипотеза», труднее на естественных науках. Тот, кто не уверен, что такое «неравенство», застревает на математике ещё до вычислений.

Американская [Национальная группа по чтению](https://www.nichd.nih.gov/publications/pubs/nrp/findings) рассматривала словарный запас как часть понимания прочитанного: нельзя описать, как ученик понимает текст, не посмотрев, какие слова он знает. Поэтому слова заслуживают больше времени, чем «найдите десять в словаре и напишите десять предложений».`,
      },
      {
        title: 'Что исследования говорят об обучении через игру',
        content: `«Игровое обучение» стало таким модным выражением, что почти потеряло смысл. Поэтому посмотрим, что написано в самих обзорах.

[Аква и Кац](https://doi.org/10.1016/j.compedu.2019.103667) рассмотрели 26 статей о цифровых играх и изучении второго языка у учеников от 6 до 18 лет. Их вывод: игры могут помогать в освоении языка и улучшать отношение к учёбе. Обратите внимание на слово «могут».

[Обзор 50 исследований 2018 года](https://doi.org/10.1016/j.compedu.2018.07.001) пришёл к похожему выводу: цифровые игры вполне можно использовать для изучения языка и развития грамотности, и в работах сообщалось о положительных результатах в разных областях.

Почему это может работать? [Обобщение 17 статей](https://doi.org/10.17507/tpls.1102.01) об изучающих иностранный язык называет среди прочего мотивацию, повторение, интерактивность и обратную связь. В словесной игре хочется найти следующее слово, одни и те же сочетания возвращаются, пробовать приходится самому, а ответ приходит сразу.

Это не значит, что любая игра учит или что игра лучше хорошего учителя. Считайте это поводом попробовать со своим классом.`,
      },
      {
        title: 'Если ученики изучают английский',
        content: `Для тех, кто учит английский, словарный запас — долгая дорога. По [оценке Пола Нейшна 2006 года](https://doi.org/10.3138/cmlr.63.1.59), чтобы понимать 98% слов в письменном тексте, нужно знать от 8 до 9 тысяч словарных семей, а для устной речи от 6 до 7 тысяч. Ни одна игра сама по себе туда не приведёт. Основную работу делают чтение, слушание и разговор.

К тому же знать слово — значит знать многое: как оно пишется, как звучит, что означает, с какими словами сочетается и когда прозвучит странно. Карточка обычно показывает одну-две стороны.

Словесная игра тренирует в основном правописание и умение быстро вспоминать слова. Остальное добавляет разговор. После раунда попросите ученика произнести слово вслух, составить с ним предложение или объяснить его соседу.

Есть и прямое исследование. [Аглара и Тамджид](https://doi.org/10.1016/j.sbspro.2011.11.275) сравнили иранских детей, учивших английские слова с помощью цифровой игры, с детьми, которых учили традиционно. Средний балл по словарному запасу в игровой группе оказался значимо выше. Это одно исследование одной игры: добрый знак, не более того.

Осторожнее с часами. Одним спешка в радость, другим в тягость. Начните без таймера или пусть пары играют против доски, а не друг против друга.`,
      },
      {
        title: 'Как использовать словесные игры в классе',
        content: `Достаточно теории. Поговорим о практике.

Часто игру превращают в награду. «Закончите рабочие листы, потом поиграете в Boggle» — это просто взятка, и тот, кто работает медленно, до игры так и не добирается.

Можно устроить всё иначе:

Начните урок с раунда на 5–7 минут. У всех сразу есть дело, а опоздавшие спокойно включаются. Если получится, подберите буквы так, чтобы в них пряталось несколько слов по теме дня.

Пусть новые слова сначала встретятся в игре. Ученики находят их, угадывают значение, и только потом вы вместе обсуждаете определение. Обычный порядок переворачивается.

Используйте одну доску с разными целями. Кто-то ищет слова из трёх букв, кто-то охотится за шестибуквенными. Отдельные листы готовить не нужно.

Продумайте пары. Сильный и менее уверенный ученик могут хорошо работать вместе, если слова записывают оба: «О, THERMAL — это слово. Оно связано с теплом».

Оставьте пять минут на разговор. Кто нашёл слово, которого нет ни у кого? Кто увидел незнакомое? Если времени мало, сократите раунд, а не обсуждение: именно здесь появляется значение.`,
      },
      {
        title: 'Одна доска, много уровней',
        content: `В любом классе уровни разные, а один общий список слов подходит только середине. Одним скучно, другие теряются.

Сетка букв гибче. В Boggle или LexiClash все смотрят на одни и те же буквы, и каждый работает с теми словами, которые знает. Один ученик находит THE, CAT, RAN, другой CATCHER и STRANGE. Обоим есть что записать, и никому не выдали «облегчённый вариант».

Это не значит, что все выучат больше. [В большом исследовании в Чили](https://doi.org/10.1016/S0360-1315%2802%2900099-4) участвовали 1274 ученика из бедных школ, и часть из них играла в обучающие игры около 30 часов за три месяца. Учителя отметили, что мотивация выросла. Но игравшие ученики не выучили больше, чем группа сравнения в тех же школах. Стоит помнить обе половины: увлечённость ценна, но это ещё не обучение.

Для ученика, который читает медленно, сетка может стать передышкой, а может оказаться ещё одной стеной из букв. Спросите его и подстройте игру: крупнее буквы, меньше клеток, без часов или с напарником, который записывает.

Можно поменять и само понятие победы. На одной неделе выигрывает команда, у которой больше слов, не найденных никем другим, на следующей лучшее предложение со словом с доски. Каждый раз блеснут разные ученики.`,
      },
      {
        title: 'Что может рассказать один раунд',
        content: `«А как это оценивать?» Справедливый вопрос. Я бы не ставил за это оценок. Я бы использовал раунд, чтобы кое-что заметить.

Пять минут дают несколько подсказок: сколько слов записал ученик, попалось ли среди них редкое, какие ошибки повторяются, ищет ли он в каком-то порядке или прыгает по доске.

Подсказка — не измерение. На прошлой неделе буквы были другими, ученик мог устать, а некоторые просто замирают, когда идут часы. Посмотрите несколько раундов и сравнивайте ученика с ним самим.

Цифровые игры экономят бумагу. После классной игры в LexiClash видны результаты и найденные слова, поэтому легче выбрать, о чём поговорить. У бумаги своё преимущество: на ней остаются и неверные слова, а они порой самые интересные.

Обычные проверки всё равно нужны. Игра показывает, какие слова ученик сумел увидеть и правильно написать. Понимает ли он их, надо выяснять отдельно.`,
      },
      {
        title: 'Бумага или экран?',
        content: `Настольным играм (Boggle, фишки Scrabble, сетка на доске) не нужны устройства, учётные записи и Wi-Fi. Ученики сидят за одним столом, трогают буквы и спорят о правилах, а это половина удовольствия. Цифровые игры сразу проверяют слова, считают очки и позволяют всем начать одновременно.

Я бы оставил стол для работы в группах, а экран для коротких разминок и самостоятельной практики. Их можно и смешивать.

В LexiClash, игре, над которой я работаю, есть доски на шести языках: русском, английском, иврите, шведском, японском и испанском. Ученик может сыграть раунд на самом сильном своём языке, а потом попробовать на английском. Задача дня одна для всех, так что утром есть что обсудить.

Полноценная ли это программа по словарному запасу? Нет. Это дополнение к объяснениям учителя, чтению и разговору.

Хотите попробовать завтра? Нарисуйте на доске сетку 4x4, дайте парам четыре минуты, выберите два слова, которые знают не все, и поговорите о них. Через неделю повторите и посмотрите, вернутся ли эти два слова.`,
      },
      {
        content: `Источники:
- [Харт и Рисли: разрыв в 30 миллионов слов к трём годам, American Educator (2003)](https://www.aft.org/ae/spring2003/hart_risley)
- [Сперри и соавторы: повторная проверка этого разрыва, Child Development (2019)](https://doi.org/10.1111/cdev.13072)
- [Национальная группа по чтению: выводы, NICHD](https://www.nichd.nih.gov/publications/pubs/nrp/findings)
- [Аква и Кац: цифровые игры и второй язык, Computers & Education (2020)](https://doi.org/10.1016/j.compedu.2019.103667)
- [Хун и соавторы: обзор 50 исследований, Computers & Education (2018)](https://doi.org/10.1016/j.compedu.2018.07.001)
- [Расти-Бехбахани: цифровые игры и словарный запас, Theory and Practice in Language Studies (2021)](https://doi.org/10.17507/tpls.1102.01)
- [Нейшн: какой словарный запас нужен для чтения и слушания, Canadian Modern Language Review (2006)](https://doi.org/10.3138/cmlr.63.1.59)
- [Аглара и Тамджид: цифровые игры и словарный запас детей, Procedia (2011)](https://doi.org/10.1016/j.sbspro.2011.11.275)
- [Росас и соавторы: Beyond Nintendo, Computers & Education (2003)](https://doi.org/10.1016/S0360-1315%2802%2900099-4)`,
      },
    ],
    backToBlog: 'Вернуться к блогу',
    tryDaily: 'Ежедневное испытание',
    practice: 'Практика',
  },
};
