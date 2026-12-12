import type { TeacherBlogPost } from '../types';

export const post: TeacherBlogPost = {
  slug: 'run-word-game-on-the-projector',
  status: 'draft',
  date: '2026-12-11',
  dateModified: '2026-12-11',
  copy: {
    he: {
      title: 'איך מפעילים משחק לוח אותיות לכל הכיתה על המקרן',
      metaTitle: 'משחק לוח אותיות לכל הכיתה על המקרן: מדריך למורים',
      metaDescription: 'מדריך צעד אחר צעד להפעלת משחק מילים על לוח אותיות לכל הכיתה עם LexiClash: הכנה, קוד הצטרפות, אורך סיבוב, דיון אחרי הסיבוב וטיפים לניהול כיתה.',
      excerpt: 'מה עושים מהרגע שהמקרן נדלק ועד שהכיתה מבקשת עוד סיבוב: הכנה, הצטרפות מהטלפון או מהכרומבוק, הגדרות, דיון בתוצאות ומה עושים כשמשהו נתקע.',
      readMinutes: 8,
      category: 'מדריך',
      intro: 'כדי להפעיל משחק לוח אותיות לכל הכיתה מספיקים מקרן, מכשיר לכל תלמיד או לכל זוג, ובערך חמש דקות. ב־LexiClash אתם לוחצים ״מתחילים משחק חי״, קוד הצטרפות עולה על הלוח, התלמידים נכנסים מהדפדפן בלי חשבון, וכולם מחפשים מילים על אותו לוח אותיות בזמן שהמקרן מציג את השעון ואת הטבלה. מי שחיפש ״בוגל לכיתה״ ימצא כאן בדיוק את הרעיון הזה, בהפעלה מסודרת מתחילתה ועד סופה.',
      sections: [
        {
          heading: 'מה צריך לפני השיעור',
          paragraphs: [
            'חשבון מורה חינמי, מחשב שמחובר למקרן, ומכשיר עם דפדפן לכל משתתף: טלפון, טאבלט, כרומבוק או מחשב נייד. לא צריך להתקין שום אפליקציה, לא אצלכם ולא אצל התלמידים.',
            'כדאי לעשות פעם אחת הרצה יבשה בבית: להיכנס לחמ״ל המורה, ללחוץ ״מתחילים משחק חי״, ולהצטרף מהטלפון שלכם עם הקוד. חמש דקות כאלה חוסכות את הרגע שבו שלושים ילדים מסתכלים עליכם מחכים שהמקרן יתעורר.',
          ],
          list: [
            'בדקו שהמקרן מציג את המסך כולו ולא רק חלק ממנו. הקוד צריך להיות קריא מהשורה האחרונה.',
            'אם הרשת בבית הספר איטית, בקשו מהתלמידים לפתוח את lexiclash.live/join עוד לפני שאתם מתחילים.',
            'הכינו רשימת מילים מהיחידה, או החליטו מראש על חבילה מוכנה. זה הדבר היחיד שדורש מחשבה.',
          ],
        },
        {
          heading: 'שלב 1: בוחרים משחק ומילים',
          paragraphs: [
            'בחמ״ל המורה, תחת ״התחלת משחק״, בוחרים ״זירת מילים״. זה המשחק עם לוח אותיות משותף אחד, שבו כל תלמיד מחפש כמה שיותר מילים. אחר כך בוחרים מילים: אחת הרשימות שלכם, ״חבילות מוכנות״, או ״הדביקו מילים״ ומדביקים מילים מהיחידה.',
            'המילים שבחרתם חשובות גם אם התלמידים יכולים למצוא כל מילה תקינה על הלוח. מילים מהרשימה מקבלות בונוס, ובסוף הסיבוב תראו אילו מהן נמצאו ואילו לא. ככה המשחק נשאר קשור לשיעור ולא רק לקבוצת הילדים שיודעים הכי הרבה מילים.',
            'שימו לב לשפת הכיתה: זו השפה שבה הכיתה משחקת. כיתת אנגלית תשחק על לוח באנגלית גם אם הממשק שלכם בעברית.',
          ],
        },
        {
          heading: 'שלב 2: מגדירים את הסיבוב',
          paragraphs: [
            'לפני שלוחצים התחל, פותחים את ״הגדרות משחק״. יש שם ארבע החלטות שמשנות את כל החוויה:',
          ],
          list: [
            'טיימר: דקה או שתי דקות. לסיבוב ראשון עם כיתה חדשה, שתי דקות. כשהם כבר מכירים את המשחק, דקה אחת יוצרת לחץ טוב.',
            'גודל לוח: קטן (5×5), בינוני (6×6) או גדול (7×7). בכיתות הנמוכות לוח קטן. לוח גדול מתאים לכיתות גבוהות שמחפשות מילים ארוכות.',
            'אורך המילה הקצרה ביותר: בין 2 ל־5 אותיות. 3 אותיות זו נקודת פתיחה טובה ברוב הכיתות. ב־4 אותיות נעלמות המילים הקטנות שכולם מוצאים.',
            'סגנון משחק: ״כולם נגד כולם״ או ״קבוצות״. בקבוצות המשחק מחלק את התלמידים בעצמו לשתיים עד ארבע קבוצות מאוזנות ומחבר את הנקודות.',
          ],
        },
        {
          heading: 'שלב 3: התלמידים מצטרפים',
          paragraphs: [
            'לוחצים ״מתחילים משחק חי״, והלובי ממלא את המסך: קוד בן שישה תווים, קישור וקוד QR. התלמידים נכנסים ל־lexiclash.live/join ומקלידים את הקוד, או סורקים את ה־QR מהטלפון. אחר כך הם רואים לאיזו כיתה הם מצטרפים, מקלידים שם ולוחצים ״יאללה, נכנסים״. אין סיסמה, אין מייל ואין הרשמה.',
            'השמות קופצים על המסך אחד אחד. זה הרגע לקבוע כלל שמות: שם פרטי או הכינוי שמשתמשים בו בכיתה. כל הכיתה רואה את השמות בטבלה, וכדאי להגיד את זה בקול לפני שמישהו מתחכם.',
            'בזמן שמחכים למאחרים אפשר ללחוץ ״סיבוב תרגול עם בוטים״. שני בוטים משחקים על הלוח שעל המקרן, ואתם מסבירים תוך כדי איך מחברים אותיות לשכנות. הסיבוב הזה לא נספר בתוצאות הכיתה.',
            'אם חלק מהתלמידים משחקים מכרומבוקים, אפשר להדפיס מראש את דף ההצטרפות מאפשרויות ״שיתוף הקוד״ ולהניח אותו על השולחנות.',
          ],
        },
        {
          heading: 'שלב 4: הסיבוב עצמו',
          paragraphs: [
            'לוחצים ״התחילו משחק״, והסיבוב מתחיל אצל כולם באותו רגע. על המקרן מופיעים לוח האותיות, השעון וטבלת המובילים, ולצדם זרם של מילים שנמצאו. מילים רגילות מוסתרות בזרם, כדי שהמסך לא יגלה לכולם את התשובות.',
            'בסרגל שבתחתית המסך יש ״השהיה״, כפתור שמוסיף 30 שניות, ו״סיום הסיבוב״ (צריך ללחוץ פעמיים, כדי שזה לא יקרה בטעות). אם תלמיד מפריע או נכנס עם שם לא מתאים, אפשר להוציא אותו מהמשחק מרשימת השחקנים.',
            'בזמן הסיבוב כדאי לעבור בין השולחנות ולא לעמוד ליד המחשב. זה הזמן לראות מי בוהה במסך בלי למצוא כלום, ולהצביע בשקט על פינה בלוח.',
          ],
        },
        {
          heading: 'שלב 5: הדיון אחרי הסיבוב',
          paragraphs: [
            'כשהזמן נגמר עולה מסך התוצאות: פודיום עם המובילים, וכמה ממילות הרשימה הכיתה מצאה ואילו אף אחד לא מצא. אל תמהרו לסיבוב הבא. שתי דקות של דיון כאן שוות יותר מעוד סיבוב.',
          ],
          list: [
            'שאלו את מי שבפודיום מה המילה הכי ארוכה שמצאו, ובקשו מהם להראות על הלוח המוקרן איך היא בנויה.',
            'קחו מילה מהרשימה שאף אחד לא מצא, ובקשו מהכיתה לחפש אותה על הלוח יחד.',
            'שאלו מה שווה יותר: הרבה מילים קצרות או כמה ארוכות. מילה ארוכה שווה יותר נקודות, ומילים מהרשימה מקבלות בונוס, וכדאי שהם יגיעו לזה בעצמם.',
            'רשמו את המילים שהתפספסו. הן הפתיחה של השיעור הבא.',
          ],
        },
        {
          heading: 'ניהול כיתה: זוגות, קבוצות ומי שאין לו מכשיר',
          paragraphs: [
            'כשאין מכשיר לכל תלמיד, עובדים בזוגות על מכשיר אחד בשם משותף. כלל פשוט עוזר: אחד מחפש והשני מקליד, ומתחלפים בכל סיבוב. ככה גם מי שהביא טלפון לא משחק לבד בזמן שהשני מסתכל.',
            'מצב ״קבוצות״ מתאים במיוחד לכיתה עם פערים גדולים. תלמיד שמוצא שתי מילים בלבד עדיין מוסיף לקבוצה שלו, והתחרות עוברת מ״מי הכי טוב בכיתה״ ל״איזו קבוצה מנצחת״.',
            'כלל המסכים שעובד אצל הרבה מורים: מכשירים הפוכים על השולחן עד שאתם לוחצים התחל, ומיד כשהזמן נגמר. מי שעדיין מקליד אחרי הצלצול מפסיד את הסיבוב הבא.',
          ],
        },
        {
          heading: 'בעיות נפוצות ואיך פותרים אותן',
          paragraphs: [
            'רוב התקלות בשיעור הראשון חוזרות על עצמן, ולכל אחת יש פתרון של עשר שניות:',
          ],
          list: [
            'תלמיד לא מצליח להיכנס: בדקו שהקוד שהוקלד הוא הקוד שבלובי, שש אותיות ומספרים. אם הדף נטען רק בחלקו, ריענון פותר את זה כמעט תמיד.',
            'מישהו הגיע אחרי שהסיבוב התחיל: אם ״הצטרפות מאוחרת״ פועלת, והיא פועלת כברירת מחדל, הוא יכול להיכנס עם אותו קוד גם באמצע.',
            'סיימתם את המשחק ותלמידים עוד מנסים להיכנס: סיום המשחק סוגר את החדר. לוחצים שוב ״מתחילים משחק חי״ ומשתפים את הקוד החדש.',
            'רוצים עוד סיבוב: ״שחקו שוב״ במסך התוצאות מתחיל סיבוב עם אותן מילים ואותו קוד, בלי שאף אחד צריך להצטרף מחדש. ״החלפת משחק״ שומר את החדר ואת המילים ומחליף רק את סוג המשחק.',
          ],
        },
      ],
      faq: [
        {
          question: 'התלמידים צריכים חשבון או אפליקציה?',
          answer: 'לא. מצטרפים מהדפדפן עם קוד, קישור או QR ובוחרים שם. רק למורה יש חשבון, והוא חינמי.',
        },
        {
          question: 'אפשר לשחק בעברית?',
          answer: 'כן. לוח האותיות בעברית, מימין לשמאל, והמילים נבדקות מול מילון עברי. אפשר לשחק גם באנגלית ובעוד כמה שפות, לפי שפת הכיתה.',
        },
        {
          question: 'כמה זמן לוקח סיבוב אחד?',
          answer: 'הסיבוב עצמו נמשך דקה או שתיים, לפי מה שבחרתם. עם הצטרפות ודיון אחרי, תכננו עשר דקות לסיבוב הראשון ופחות מזה לסיבובים הבאים.',
        },
      ],
      cta: {
        label: 'פתחו את חמ״ל המורה',
        href: '/teacher',
      },
    },
    en: {
      title: 'How to Run a Whole-Class Letter-Grid Word Game on the Projector',
      metaTitle: 'Whole-Class Letter-Grid Word Game Online: How to Run It',
      metaDescription: 'A step-by-step guide to running a whole-class letter-grid word game on the projector with LexiClash: setup, join code, round length, debrief and fixes.',
      excerpt: 'From switching on the projector to the class begging for another round: setup, joining from phones or Chromebooks, settings, talking through the results, and what to do when something sticks.',
      readMinutes: 8,
      category: 'How-to',
      intro: 'To run a letter-grid word game for the whole class you need a projector, one device per student or per pair, and about five minutes. In LexiClash you press Start live, a join code goes up on the board, students join from a browser with no account, and everyone hunts for words on the same grid while the projector shows the clock and the leaderboard. If you have been searching for "classroom Boggle", this is that idea, run properly from start to finish.',
      sections: [
        {
          heading: 'What you need before the lesson',
          paragraphs: [
            'A free teacher account, a computer connected to the projector, and a device with a browser for every player: phone, tablet, Chromebook or laptop. Nobody installs anything, you included.',
            'Do one dry run at home: open Teacher HQ, press Start live and join from your own phone with the code. Those five minutes spare you the moment when thirty kids are staring at you while the projector wakes up.',
          ],
          list: [
            'Check that the projector shows your whole screen, not a cropped part of it. The code has to be readable from the back row.',
            'If the school Wi-Fi is slow, ask students to open lexiclash.live/join before you start.',
            'Have a word list from your unit ready, or decide on a starter pack in advance. That is the only part that takes any thought.',
          ],
        },
        {
          heading: 'Step 1: Choose the game and the words',
          paragraphs: [
            'In Teacher HQ, under Start a game, choose Classic. That is the game with one shared letter grid where every student finds as many words as they can. Then choose your words: one of your lists, Starter packs, or Paste words to drop in the words from your unit.',
            'Your list matters even though students can score any valid word on the grid. Words from your list earn a bonus, and at the end you see which ones were found and which were not. That keeps the game tied to the lesson, not just to the kids who already know the most words.',
            'Check the class language: it is the language the class plays in. An English class plays on an English grid even if your own screen is set to another language.',
          ],
        },
        {
          heading: 'Step 2: Set up the round',
          paragraphs: [
            'Before you start, open Game options. Four choices there shape the whole experience:',
          ],
          list: [
            'Timer: one or two minutes. For a first round with a new class, use two. Once they know the game, one minute creates good pressure.',
            'Board size: small (5×5), medium (6×6) or large (7×7). Younger classes do best on the small board. The large board suits older students chasing long words.',
            'Shortest word: 2 to 5 letters. Three letters is a good starting point for most classes. At four, the tiny words everybody finds disappear.',
            'Play style: Everyone vs everyone, or Teams. With Teams, the game splits students into two to four balanced teams and adds up their points.',
          ],
        },
        {
          heading: 'Step 3: Students join',
          paragraphs: [
            'Press Start live and the lobby fills the screen: a six-character code, a link and a QR code. Students go to lexiclash.live/join and type the code, or scan the QR with a phone. They see which class they are joining, type a name and press Let\'s go. No password, no email, no sign-up.',
            'Names pop up on the screen one by one. This is the moment for a naming rule: first name or the nickname you use in class. The whole room sees the names on the leaderboard, so say it out loud before someone gets creative.',
            'While you wait for stragglers, press Try a practice round (bots). Two bots play on the projected grid while you explain how letters connect to their neighbours. The practice round does not count toward class results.',
            'If some students play on Chromebooks, print the join sheet from the Share code options ahead of time and leave it on their desks.',
          ],
        },
        {
          heading: 'Step 4: The round itself',
          paragraphs: [
            'Press Start game and the round begins on every device at the same moment. The projector shows the letter grid, the clock and the leaderboard, next to a stream of words being found. Ordinary words are masked in that stream, so the screen never hands out the answers.',
            'The bar at the bottom has Pause, a button that adds 30 seconds, and End round (tap it twice, so it never happens by accident). If a student is disruptive or joins with an unsuitable name, you can remove them from the game from the player list.',
            'During the round, walk the room instead of standing by the computer. It is the best time to spot who is staring at the grid without finding anything, and to quietly point at a corner of the board.',
          ],
        },
        {
          heading: 'Step 5: Talk through the results',
          paragraphs: [
            'When time is up, the results screen shows a podium and how many of your list words the class found, with the ones nobody did. Do not rush into the next round. Two minutes of discussion here are worth more than another game.',
          ],
          list: [
            'Ask the podium players for their longest word, and have them show on the projected grid how it was built.',
            'Pick a list word that nobody found and have the class search for it on the grid together.',
            'Ask what scores better, lots of short words or a few long ones. Longer words are worth more and list words earn a bonus, but let them reason it out.',
            'Write down the missed words. They are tomorrow\'s warm-up.',
          ],
        },
        {
          heading: 'Classroom management: pairs, teams and students without devices',
          paragraphs: [
            'When there are not enough devices, pairs share one under a joint name. A simple rule helps: one spots, one types, and they swap every round. That way the child who brought the phone is not playing alone while the other watches.',
            'Teams mode works especially well in a mixed-ability class. A student who finds only two words still adds to their team, and the competition shifts from "who is best in the class" to "which team wins".',
            'A screen rule many teachers use: devices face down on the desk until you press start, and again the moment time runs out. Anyone still typing after the buzzer sits out the next round.',
          ],
        },
        {
          heading: 'Common problems and quick fixes',
          paragraphs: [
            'Most first-lesson hiccups are the same few, and each has a ten-second fix:',
          ],
          list: [
            'A student cannot get in: check they typed the code shown in the lobby, six letters and numbers. If the page only half loaded, a reload almost always fixes it.',
            'Someone arrives after the round has started: if Late join is on, and it is by default, they can join with the same code mid-game.',
            'You ended the game and students are still trying to join: ending the game closes the room. Press Start live again and share the new code.',
            'You want another round: Play again on the results screen starts a new round with the same words and the same code, so nobody rejoins. Switch game keeps the room and the words and changes only the game.',
          ],
        },
      ],
      faq: [
        {
          question: 'Do students need an account or an app?',
          answer: 'No. They join from a browser with a code, a link or a QR code and pick a name. Only the teacher has an account, and it is free.',
        },
        {
          question: 'Which languages can the class play in?',
          answer: 'English, Hebrew, Spanish, Swedish, Japanese and Russian. Each class has its own language, and words are checked against a dictionary for that language.',
        },
        {
          question: 'How long does one round take?',
          answer: 'The round itself lasts one or two minutes, depending on your timer setting. With joining and a short debrief, plan ten minutes for the first round and less for the ones after.',
        },
      ],
      cta: {
        label: 'Open Teacher HQ',
        href: '/teacher',
      },
    },
  },
};
