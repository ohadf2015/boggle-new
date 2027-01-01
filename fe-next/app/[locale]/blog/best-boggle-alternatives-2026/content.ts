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
    slug?: string;
    title?: string;
    content: string;
  }>;
  backToBlog: string;
  playDaily: string;
  startPracticing: string;
  playBoggle: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'I Tried Every Boggle Alternative I Could Find. Most of Them Suck.',
    heading: 'Six Boggle Alternatives, and Who Each One Suits',
    subtitle: 'My honest, slightly unhinged opinion of six word games in 2026.',
    category: 'Reviews',
    readTime: '10 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Builds LexiClash, a word game played on a letter grid, and has strong opinions about the others.',
    sections: [
      {
        slug: 'intro',
        content: `A good round of Boggle is hard to replace. There's the plastic grid, the sand timer, and somebody insisting "QAT" is a word (it is). That mix of time pressure, pattern recognition and competitive spite is what people are looking for when they search for games like Boggle.

Plenty of digital word games promise that feeling. Some get close, and some bury a good idea under things to buy.

What follows is my opinion of six of them, plus a few others worth knowing about in 2026. You should also know that I build LexiClash, which is number six on the list, so read that part with extra suspicion.`,
      },
      {
        slug: 'what-makes-good-word-game',
        title: 'What makes a good word game',
        content: `Before I criticize anybody, three things matter. A great word game needs that "aha" moment when you spot a word nobody else sees, time pressure that makes your palms sweat, and a reason to come back tomorrow.

Bonus: it doesn't beg for money every time you lose.`,
      },
      {
        slug: 'wordle',
        title: '1. Wordle',
        content: `Wordle is brilliant. One puzzle a day, six guesses. The constraint is the game. Josh Wardle created something genuinely perfect, and the shared experience of millions solving the same puzzle every day worldwide is why it became a cultural phenomenon when the New York Times acquired it in early 2022.

My actual problem with it is that it's over in a few minutes.

You can finish it before the coffee is ready, and that's it for the entire day.

Also, and this will be controversial, it's more of a logic puzzle wearing word-game clothes than a "word game" in the classic Boggle sense. You eliminate options methodically instead of searching a grid for words, which is a different skill entirely. It's still great, just different.

Verdict: Perfect for what it is. Terrible if you want sustained daily entertainment.`,
      },
      {
        slug: 'words-with-friends-2',
        title: '2. Words With Friends 2',
        content: `Words With Friends has been around since 2009 (ancient in app years), and it's one of the best-known word games on phones. There's a fair chance somebody in your family has played it.

The core game is solid. It's Scrabble with a different board layout, which means the gameplay mechanics are proven. If you don't have a friend to play, the app can match you with someone.

My problem is with what it sells.

[Power-ups such as Word Radar, Word Clue and Swap+ can be bought from the game board during a match](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). Word Radar helps you spot where words can be played, and Swap+ lets you trade tiles without losing a turn. To me that is paying for an advantage.

It's also turn-based, so you may wait hours, sometimes days, between plays. Some people love that. If you came here looking for Boggle, you probably won't.

Verdict: A solid Scrabble-style game at a relaxed pace, as long as you can live with the power-ups.`,
      },
      {
        slug: 'wordscapes',
        title: '3. Wordscapes',
        content: `Wordscapes is genuinely beautiful. The backgrounds are gorgeous, and reaching a new landscape scratches that completionist itch.

The puzzles follow one pattern: find words from a wheel of letters, fill in the crossword, move to the next landscape. You go at your own pace, with no timer on the puzzle. It's word game meditation, which is lovely if that's what you want. I'd rather have a race.

It's free to start, and like most free apps it makes its money from ads and in-app purchases.

Verdict: Beautiful, relaxing, about as exciting as alphabetizing your spice rack.`,
      },
      {
        slug: 'boggle-with-friends',
        title: '4. Boggle With Friends',
        content: `This is literally Boggle, with the name on it. You get the grid and the timer, and you play three rounds against an opponent to see who finds the most words.

Then come the power-ups.

Zynga's own help page lists [a Freeze that stops the clock and an Inspiration that highlights a word you haven't found, and it describes power-ups as a way to gain an edge over your opponent](https://zyngasupport.helpshift.com/hc/en/65-boggle-with-friends/faq/10250-what-are-power-ups). That's the part I don't like. In plain Boggle, the only edge is seeing the word first.

There's still a lot here: daily and weekly challenges, solo rounds against a coach, and live tournaments. If you play with friends, you can simply agree not to use power-ups.

Verdict: The official one, and the closest in format. Agree on the power-ups first.`,
      },
      {
        slug: 'word-blitz',
        title: '5. Word Blitz',
        content: `Word Blitz keeps it simple: a grid of letters, a countdown, and as many words as your thumbs can swipe. You can challenge friends or get matched with random players, and [there's a daily round that compares you with players in your country, plus a league](https://apps.apple.com/us/app/word-blitz/id1489340645).

The rounds are short, which makes it easy to fit in a spare minute. It does one thing, fast Boggle-style matches, and it sticks to it. The app is free and sells gem packs.

It's like a restaurant that serves amazing fries and not much else.

Verdict: Fast and fun. Pick it if quick matches are all you want.`,
      },
      {
        slug: 'lexiclash',
        title: '6. LexiClash',
        content: `Full disclosure: I build this one. I'll try to be fair, but you should judge it for yourself.

LexiClash is what happens when someone looks at Boggle and says "what if this, but more?" Everyone plays the same board with actual humans at the same time, with no turns to wait for.

Then there's the variety. Daily challenges with global leaderboards. Boss battles against AI with special abilities. A blast mode that's basically Boggle with combos and chain reactions. Word Hunt where everyone races to find target words.

It supports six languages (English, Hebrew, Swedish, Japanese, Spanish, Russian), which is useful if you want vocabulary practice in another language while native speakers destroy you. Educational masochism.

Most importantly, it's free, with no pay-to-win power-ups.

Honest part: it's newer, so during off-peak hours you might wait for a match. Solo modes fill the gap (and they're good), but if you specifically want opponents at 3 AM on Tuesday, Words With Friends still wins on player count, at least for now.

UI can feel overwhelming at first—boss battles, daily challenges, practice mode, multiplayer lobbies, and more. There's a real learning curve, so start with one mode and ignore the rest for a day.

Verdict: I'm biased, so here is the short version. Try it if you want live rounds on a shared grid and several modes. Skip it if you want one quiet puzzle a day.`,
      },
      {
        slug: 'comparison',
        title: 'How the games similar to Boggle compare',
        content: `For raw gameplay, pick Wordle for logic puzzles, Word Blitz for pure speed and LexiClash for depth and variety. Words With Friends is the one for slow games with family, Wordscapes is the one for relaxing, and Boggle With Friends is the one with the official name.

What matters most to me when evaluating alternatives: does the game respect my time investment and my wallet? Let me break it down.

Wordle respects both, and it's over quickly. Words With Friends fits around your day, but it sells help during a match. Boggle With Friends has power-ups during a match too. Wordscapes asks for nothing but patience with the ads. Word Blitz is quick and light. LexiClash has several modes, which is a plus or a minus depending on how much you want to learn.

Your own pick will depend on what matters most to you.`,
      },
      {
        slug: 'which-one-right-for-you',
        title: 'Which one is right for you',
        content: `If you want one daily puzzle to obsess over, Wordle is perfect for that and nothing else.

If you want turn-based games with family or friends, go with Words With Friends.

If you want real-time chaos with actual competition, LexiClash has that Boggle energy.

If you want relaxing solo play, try Wordscapes.

If you want the classic Boggle feel without pay-to-win mechanics, that's LexiClash again. Wordshake and Lexica, further down, are worth a look too.`,
      },
      {
        slug: 'games-like-boggle-online',
        title: 'Games like Boggle you can play online for free',
        content: `Two of the six are made to run in a web browser with nothing to install: Wordle, on the New York Times site, and LexiClash. The other four are mainly phone apps. All six are free to start, and the apps make their money from ads and in-app purchases.

If you want the actual Boggle part, a grid of letters where you trace words through neighbouring tiles, the list gets shorter. Boggle With Friends, Word Blitz and LexiClash all use a grid like that. Wordle is a guessing puzzle, Words With Friends 2 is a Scrabble-style board, and Wordscapes fills a crossword from a wheel of letters.

LexiClash opens straight into a game in any browser, on a phone or a laptop, and the word lists come in six languages: English, Hebrew, Swedish, Japanese, Spanish and Russian.

Four more letter-grid games like Boggle are worth knowing. They aren't ranked, and the notes come from each game's own page.

Wordshake runs in a browser and says it was inspired by Boggle's 4x4 grid. There's one daily board, a mode with endless random boards, and a live game against other players.

Squaredle is the slow one. You get a daily grid and a count of the words still missing, so it feels closer to a crossword than a race. It also runs in a browser.

Word Shaker is an Android app with ads. Grids go from 4x4 to 8x8, timers run from 1 to 30 minutes, and you can switch the timer off.

Lexica is an open source Android app with no ads, purchases or tracking. Boards are 4x4, 5x5 or 6x6, and you play friends by sending them a challenge instead of meeting live.`,
      },
      {
        slug: 'games-like-boggle-party',
        title: 'Games like Boggle for a party',
        content: `For a group in the same room, the easiest setup is a LexiClash room. The host opens Multiplayer and creates a room. The lobby shows a 6-character room code, a QR code of the join link and a share button. Everyone else scans the QR or types the code on their own phone and lands on the same live grid. Guests don't need an account, a room holds up to 50 players, and a small group can add up to three bots.

Classic follows Boggle rules: connect neighbouring letters, diagonals included, and use each tile once per word. Blast adds tile bonuses that clear tiles as you score. Word Hunt is a race to one target word with letter feedback after every guess. Wheel Rush puts everyone on the same letter wheel, and the first person to find a word gets a bonus.`,
      },
      {
        slug: 'boggle-on-netflix',
        title: 'Is there Boggle on Netflix?',
        content: `Yes. Boggle Party is in the Netflix games catalog and comes with a Netflix subscription. It carries the Boggle name, so it isn't one of the six alternatives above, but it belongs on this page because many people searching for games like Boggle are really looking for it.

It plays on a TV or in a computer browser through Netflix, for one to eight players. Each player finds and swipes words on their own phone or tablet, and the TV keeps score. That makes it a good fit for a living room with a TV and a Netflix account. With more than eight people, or no TV, a browser game you join by code does the same job.`,
      },
      {
        slug: 'best-boggle-app',
        title: 'What is the best Boggle app?',
        content: `Boggle With Friends is the app with the Boggle name on it. Zynga made it together with Hasbro, the owner of Boggle, and it is free to download with in-app purchases. Word Blitz, from LOTUM, is the quickest fix: you swipe adjacent letters against the clock and get matched with random opponents. It is also free, and it sells gem packs.

If you would rather not install anything, LexiClash runs in your phone's browser, with no pay-to-win power-ups and no account needed to join a friend's room.`,
      },
      {
        slug: 'getting-sentimental',
        title: 'Why this matters',
        content: `Word games make you feel genuinely smart. You trace a long word through a 4x4 grid, nobody else saw it, and for a few seconds you're the cleverest person in the room.

The best games preserve that feeling. The worst bury it under monetization and gimmicks.

There's no single perfect word game. Pick by what you want out of it: a daily ritual or a competitive obsession, solo meditation or multiplayer mayhem.

But whatever you pick, make sure it's one where you actually feel something when you find a great word. That's the whole point.

Now go and find a few words.`,
      },
    ],
    backToBlog: 'Back to Blog',
    playDaily: 'Try LexiClash Free',
    startPracticing: 'Play Now',
    playBoggle: 'Play Boggle Free',
  },
  he: {
    title: 'ניסיתי כל משחק מילים שמצאתי. רובם מאכזבים.',
    heading: 'שש חלופות לבוגל, ולמי כל אחת מתאימה',
    subtitle: 'דעה כנה (ומעט מטורפת) על שישה משחקי מילים ב-2026.',
    category: 'ביקורות',
    readTime: '6 דקות קריאה',
    authorName: 'אוהד פישר',
    authorBio: 'בונה את LexiClash, משחק מילים על לוח אותיות, ויש לו דעות נחרצות על האחרים.',
    sections: [
      {
        slug: 'intro',
        content: `קשה למצוא תחליף לסיבוב טוב של באגל.

אתם יודעים את ההרגשה. הקוביות שמתערבבות, שעון החול שמתהפך, כולם רכונים מעל הדף ומישהו מתעקש שהמילה שלו קיימת. זה השילוב של לחץ זמן, זיהוי דפוסים ותחרותיות שאנשים מחפשים כשהם מחפשים משחקים כמו באגל.

הרבה משחקי מילים דיגיטליים מבטיחים את ההרגשה הזו. חלקם מתקרבים, וחלקם קוברים רעיון טוב מתחת לדברים שאפשר לקנות.

מה שכתוב כאן הוא דעה אישית על שישה מהם. וכדאי שתדעו שאני בונה את LexiClash, מספר שש ברשימה, אז קראו את החלק הזה בחשדנות.`,
      },
      {
        slug: 'what-makes-good-word-game',
        title: 'קודם כל — מה הופך משחק מילים לטוב?',
        content: `לפני שמתחילים לבקר, הנה מה שחשוב בעיניי. משחק מילים טוב צריך את הרגע שבו מזהים מילה שאף אחד אחר לא ראה, לחץ זמן שגורם ללב לפעום מהר, וסיבה לחזור מחר.

בונוס אם הוא לא מבקש כסף בכל פעם שמפסידים.`,
      },
      {
        slug: 'wordle',
        title: '1. Wordle — זה שכולם מכירים',
        content: `בואו נתחיל עם הברור. Wordle הוא גאוני. חידה אחת ביום, שישה ניחושים, לא יותר. ההגבלה היא המשחק. העובדה שכולם פותרים את אותה חידה היא מה שהפך אותו לתופעה תרבותית.

אבל הבעיה שלי: זה נגמר תוך כמה דקות.

אפשר לסיים לפני שהקפה מוכן, וזהו להיום.

וגם, וזה שנוי במחלוקת, Wordle הוא יותר חידת היגיון בתחפושת של משחק מילים מאשר "משחק מילים" במובן הקלאסי. פוסלים אפשרויות במקום לחפש מילים בלוח, וזו מיומנות אחרת.

פסק דין: מושלם במה שהוא עושה. גרוע אם אתם רוצים יותר משלוש דקות של בידור ביום.`,
      },
      {
        slug: 'words-with-friends-2',
        title: '2. Words With Friends 2 — זה שאמא שלך משחקת',
        content: `Words With Friends קיים מ-2009. בשנות אפליקציה זה בערך 400 שנה. הוא אחד ממשחקי המילים המוכרים בטלפון, ויש סיכוי לא רע שמישהו במשפחה שלכם כבר שיחק בו.

המשחק עצמו טוב ומוכח. זה בעצם שבץ נא עם לוח אחר. אם אין לכם חבר לשחק איתו, האפליקציה יכולה למצוא לכם יריב.

הבעיה שלי היא עם מה שנמכר שם.

[אפשר לקנות פאוור-אפים כמו Word Radar, Word Clue ו-Swap+ מתוך הלוח, באמצע משחק](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). Word Radar עוזר לזהות איפה אפשר לשים מילים, ו-Swap+ מחליף אותיות בלי להפסיד תור. בעיניי זה תשלום על יתרון.

המשחק גם מבוסס תורות, אז לפעמים מחכים ליריב שעות, ולפעמים ימים. יש מי שאוהב את זה. אם הגעתם לכאן בשביל באגל, כנראה שלא.

פסק דין: משחק טוב בסגנון שבץ נא בקצב נינוח, אם הפאוור-אפים לא מפריעים לכם.`,
      },
      {
        slug: 'wordscapes',
        title: '3. Wordscapes — היפה',
        content: `Wordscapes באמת יפה. הרקעים מדהימים, וכל נוף חדש שמגיעים אליו עושה נחת למי שאוהב להשלים הכול.

החידות בנויות על אותו רעיון: מוצאים מילים מגלגל אותיות וממלאים תשבץ, בקצב שלכם ובלי שעון. זה משחק מילים למי שרוצה להירגע. אני מעדיף מרוץ.

ההתחלה חינמית, וכמו רוב האפליקציות החינמיות הוא מתפרנס מפרסומות ומרכישות בתוך המשחק.

פסק דין: יפה, מרגיע, ומרגש כמו לסדר ארון תבלינים לפי א"ב.`,
      },
      {
        slug: 'boggle-with-friends',
        title: '4. Boggle With Friends (Zynga) — הבגידה',
        content: `זה פשוט באגל, עם השם הרשמי. יש לוח וטיימר, ומשחקים שלושה סיבובים מול יריב כדי לראות מי מוצא יותר מילים.

ואז מגיעים הפאוור-אפים.

עמוד העזרה של Zynga עצמה מתאר [Freeze שעוצר את השעון ו-Inspiration שמסמן מילה שעוד לא מצאתם, ומציג פאוור-אפים כדרך להשיג יתרון על היריב](https://zyngasupport.helpshift.com/hc/en/65-boggle-with-friends/faq/10250-what-are-power-ups). את החלק הזה אני לא אוהב. בבאגל רגיל היתרון היחיד הוא לראות את המילה ראשון.

יש שם עדיין הרבה: אתגרים יומיים ושבועיים, סיבובי סולו מול מאמן וטורנירים חיים. אם משחקים עם חברים, אפשר פשוט לסכם שלא משתמשים בפאוור-אפים.

פסק דין: הגרסה הרשמית, והקרובה ביותר בפורמט. סכמו מראש על הפאוור-אפים.`,
      },
      {
        slug: 'word-blitz',
        title: '5. Word Blitz — הספרינטר',
        content: `Word Blitz פשוט מאוד: לוח אותיות, ספירה לאחור, וכמה מילים שהאצבעות מספיקות להחליק. אפשר לאתגר חברים או לקבל יריב אקראי, ויש גם [סיבוב יומי שמשווה אתכם לשחקנים במדינה שלכם וליגה](https://apps.apple.com/us/app/word-blitz/id1489340645).

הסיבובים קצרים, אז קל להכניס אחד לדקה פנויה. הוא עושה דבר אחד, משחקים מהירים בסגנון באגל, ונשאר איתו. האפליקציה חינמית ומוכרת חבילות אבני חן.

פסק דין: מהיר וכיף. בחרו בו אם כל מה שאתם רוצים זה משחקים קצרים.`,
      },
      {
        slug: 'lexiclash',
        title: '6. LexiClash — הילד החדש עם מה להוכיח',
        content: `גילוי נאות: אני בונה את המשחק הזה. אנסה להיות הוגן, אבל תשפטו בעצמכם.

LexiClash זה מה שקורה כשמישהו מסתכל על באגל ואומר "ומה אם נוסיף עוד?" כולם משחקים על אותו לוח באותו זמן, בלי לחכות לתור.

ויש גם מגוון. אתגרים יומיים שמשתנים כל יום (עם לוחות תוצאות גלובליים). קרבות בוסים נגד AI עם יכולות מיוחדות. מצב Blast שזה בעצם "מה אם לבאגל היו קומבוס ותגובות שרשרת." Word Hunt שבו כולם מתחרים למצוא מילות מטרה.

הוא תומך בשש שפות (אנגלית, עברית, שוודית, יפנית, ספרדית ורוסית), אז אפשר לתרגל אוצר מילים בשפה אחרת בזמן שדוברי השפה מוחצים אתכם. מזוכיזם חינוכי.

והוא חינמי, בלי pay-to-win.

עכשיו הנה החלק הכנה: הוא חדש יותר, אז הקהילה עדיין גדלה. בשעות שקטות, אולי תחכו קצת למשחק מולטיפלייר. מצבי הסולו ממלאים את הפער (והם טובים), אבל אם אתם מחפשים משחק עם יריבים בשלוש בלילה ביום שלישי, ל-Words With Friends עדיין יש יתרון בכמות שחקנים, לפחות בינתיים.

ועוד דבר קטן: הממשק יכול להרגיש עמוס בפעם הראשונה. קרבות בוסים ואתגרים יומיים ומצב תרגול ולובי מולטיפלייר. לוקח זמן להתרגל, אז התחילו ממצב אחד.

פסק דין: אני משוחד, אז בקצרה. נסו אותו אם אתם רוצים סיבובים חיים על לוח משותף וכמה מצבי משחק. דלגו אם אתם רוצים חידה שקטה אחת ביום.`,
      },
      {
        slug: 'comparison',
        title: 'השוואה כנה שאף אחד לא ביקש',
        content: `אני אחסוך לכם זמן.

אם הולכים רק לפי המשחק עצמו: Wordle ללוגיקה, Word Blitz למהירות ו-LexiClash לעומק. Words With Friends הוא למשחקים איטיים עם המשפחה, Wordscapes הוא המשחק להירגע איתו, ו-Boggle With Friends הוא זה עם השם הרשמי.

מה שבאמת חשוב לי: האם המשחק מכבד את הזמן שלי ואת הארנק שלי? Wordle מכבד את שניהם ונגמר מהר. ב-Words With Friends נמכרת עזרה באמצע משחק, וגם ב-Boggle With Friends יש פאוור-אפים תוך כדי משחק. ב-LexiClash יש כמה מצבי משחק, וזה יתרון או חיסרון לפי כמה בא לכם ללמוד.`,
      },
      {
        slug: 'which-one-right-for-you',
        title: 'איזה משחק מילים מתאים לך?',
        content: `בואו נעשה את זה קל.

אם אתם רוצים חידה יומית אחת שמשגעת — Wordle. מושלם לזה ולשום דבר אחר.

אם אתם רוצים משחקים מבוססי תורות עם חברים ומשפחה — Words With Friends.

אם אתם רוצים כאוס בזמן אמת עם חברים, סוג המשחק שגורם לכם לצעוק על הטלפון — LexiClash. זו אנרגיית הבאגל.

אם אתם רוצים מצב זן סולו, משהו להירגע איתו בזמן האזנה לפודקאסט — Wordscapes.

אם אתם רוצים את תחושת הבאגל הקלאסית בלי pay-to-win — גם LexiClash, ושוב, אני בונה אותו.`,
      },
      {
        slug: 'getting-sentimental',
        title: 'החלק שבו אני נהיה רגשני',
        content: `משחקי מילים גורמים לכם להרגיש חכמים. מצאתם מילה ארוכה בלוח של 4x4, אף אחד אחר לא ראה אותה, ולכמה שניות אתם הכי חכמים בחדר.

משחקי המילים הטובים שומרים על ההרגשה הזו. הגרועים קוברים אותה מתחת לרכישות ולגימיקים.

אין משחק מילים מושלם אחד. תבחרו לפי מה שאתם מחפשים: טקס יומי או אובססיה תחרותית, מדיטציה סולו או טירוף מולטיפלייר.

אבל מה שלא תבחרו, ודאו שזה משחק שבו אתם באמת מרגישים משהו כשמוצאים מילה מדהימה. זו כל הפואנטה.

עכשיו לכו למצוא כמה מילים.`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    playDaily: 'נסו את LexiClash בחינם',
    startPracticing: 'שחקו עכשיו',
    playBoggle: 'שחקו בבאגל בחינם',
  },

  sv: {
    title: 'Jag testade alla Boggle-alternativ jag kunde hitta. De flesta suger.',
    heading: 'Sex alternativ till Boggle, och vem de passar',
    subtitle: 'Min ärliga (och lite galna) åsikt om sex ordspel 2026.',
    category: 'Recensioner',
    readTime: '10 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Bygger LexiClash, ett ordspel på ett bokstavsrutnät, och har starka åsikter om de andra.',
    sections: [
      {
        slug: 'intro',
        content: `En riktigt bra Boggle-runda är svår att ersätta.

Ni vet vilken känsla jag menar. Det skramliga plastgallret, sandklockan som vänds, alla lutade över sina block och någon som insisterar på att ordet visst finns. Det är den blandningen av tidspress, mönsterigenkänning och tävlingsinstinkt folk är ute efter när de söker efter spel som Boggle.

Många digitala ordspel lovar den känslan. Några kommer nära, och några begraver en bra idé under saker att köpa.

Det här är min personliga åsikt om sex av dem. Ni bör också veta att jag bygger LexiClash, nummer sex på listan, så läs den delen med viss misstänksamhet.`,
      },
      {
        slug: 'what-makes-good-word-game',
        title: 'Först — vad gör ett ordspel bra?',
        content: `Innan jag börjar kritisera vill jag förklara vad jag tycker är viktigt. Ett bra ordspel behöver den där "aha"-stunden när du hittar ett ord som ingen annan ser, tidspress som får handflatorna att svettas och en anledning att komma tillbaka imorgon.

Bonuspoäng om det inte ber om pengar varje gång man förlorar.`,
      },
      {
        slug: 'wordle',
        title: '1. Wordle — Den alla känner till',
        content: `Wordle är briljant. Ett pussel om dagen, sex gissningar, inte mer, inte mindre. Begränsningen ÄR spelet. Den delade upplevelsen av att alla löser samma pussel är vad som gjorde det till ett kulturfenomen.

Men mitt problem: det är över på några minuter.

Man hinner klart innan kaffet är färdigt, och sen är det slut för dagen.

Och — det här blir kontroversiellt — det är mer ett logikpussel i ordspelskläder än ett "ordspel" i Boggle-bemärkelsen.

Omdöme: Perfekt för vad det är. Uselt om du vill ha mer än tre minuters daglig underhållning.`,
      },
      {
        slug: 'words-with-friends-2',
        title: '2. Words With Friends 2 — Det din mamma spelar',
        content: `Words With Friends har funnits sedan 2009. I app-år är det ungefär 400 år gammalt. Det är ett av de mest kända ordspelen på mobilen, och chansen är god att någon i din familj har spelat det.

Grundspelet är gediget. Det är Alfapet med en annan brädlayout. Har du ingen vän att spela mot kan appen hitta en motståndare.

Mitt problem är det som säljs där.

[Power-ups som Word Radar, Word Clue och Swap+ går att köpa direkt från spelbrädet under en match](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). Word Radar hjälper dig att se var ord kan läggas, och med Swap+ byter du brickor utan att förlora en tur. För mig är det att betala för en fördel.

Spelet är dessutom turbaserat, så ibland väntar du i timmar eller dagar på nästa drag. Vissa älskar det. Kom du hit för Boggle gör du nog inte det.

Omdöme: Ett stabilt spel i Alfapet-stil i lugnt tempo, om du kan leva med power-upsen.`,
      },
      {
        slug: 'wordscapes',
        title: '3. Wordscapes — Den snygga',
        content: `Wordscapes är riktigt vackert. Bakgrunderna är fantastiska, och varje nytt landskap man når när man löser pussel tilltalar samlaren i en.

Pusslen bygger på samma idé: hitta ord i ett bokstavshjul och fyll i korsordet, i din egen takt och utan klocka. Det är ett ordspel för den som vill slappna av. Själv vill jag hellre ha ett lopp.

Det är gratis att börja, och som de flesta gratisappar tjänar det pengar på annonser och köp i appen.

Omdöme: Vackert, avslappnande, och ungefär lika spännande som att sortera kryddburkar i bokstavsordning.`,
      },
      {
        slug: 'boggle-with-friends',
        title: '4. Boggle With Friends (Zynga) — Sveket',
        content: `Det här är bokstavligen Boggle, med det officiella namnet. Du får rutnätet och timern, och spelar tre rundor mot en motståndare för att se vem som hittar flest ord.

Sedan kommer power-upsen.

Zyngas egen hjälpsida beskriver [Freeze som stoppar klockan och Inspiration som markerar ett ord du inte har hittat, och säger att power-ups ger ett övertag mot motståndaren](https://zyngasupport.helpshift.com/hc/en/65-boggle-with-friends/faq/10250-what-are-power-ups). Den delen gillar jag inte. I vanlig Boggle är det enda övertaget att se ordet först.

Det finns ändå mycket här: dagliga och veckovisa utmaningar, solorundor mot en coach och liveturneringar. Spelar du med vänner kan ni helt enkelt komma överens om att inte använda power-ups.

Omdöme: Den officiella versionen, och närmast i format. Kom överens om power-upsen först.`,
      },
      {
        slug: 'word-blitz',
        title: '5. Word Blitz — Sprintern',
        content: `Word Blitz är enkelt: ett bokstavsrutnät, en nedräkning och så många ord som tummarna hinner svepa. Du kan utmana vänner eller få en slumpad motståndare, och det finns [en daglig runda där du jämförs med spelare i ditt land och en liga](https://apps.apple.com/us/app/word-blitz/id1489340645).

Rundorna är korta, så det är lätt att få in en när du har en minut över. Spelet gör en sak, snabba matcher i Boggle-stil, och håller sig till den. Appen är gratis och säljer paket med ädelstenar.

Omdöme: Snabbt och kul. Välj det om snabba matcher är allt du vill ha.`,
      },
      {
        slug: 'lexiclash',
        title: '6. LexiClash — Nykomlingen med något att bevisa',
        content: `För öppenhetens skull: det är jag som bygger det här. Jag ska försöka vara rättvis, men bilda dig en egen uppfattning.

LexiClash är vad som händer när någon tittar på Boggle och säger "tänk om det här, fast mer?". Multiplayer i realtid där du tävlar mot riktiga människor på samma bräde samtidigt, utan att vänta på någon tur.

Sedan har vi variationen. Dagliga utmaningar som ändras varje dag (med globala topplistor). Boss-strider mot AI-motståndare med specialförmågor. Ett blast-läge som i princip är "tänk om Boggle hade kombos och kedjereaktioner". Ordjakt, där alla tävlar om att hitta ett hemligt målord.

Det stöder sex språk (engelska, hebreiska, svenska, japanska, spanska och ryska), vilket betyder att du kan öva ordförråd på ett annat språk. Du kan förstås också spela på svenska.

Och det är gratis, utan pay-to-win-power-ups.

Nu den ärliga delen: det är nyare, så communityn växer fortfarande. Under lugna timmar kan du behöva vänta lite på multiplayer-matcher. Solo-lägena fyller gapet (och de är bra), men om du specifikt vill hitta motståndare klockan tre på natten har Words With Friends fortfarande fler spelare, åtminstone tills vidare.

En annan sak — gränssnittet kan kännas som mycket när du öppnar det första gången. Börja med ett läge och ta resten senare.

Omdöme: Jag är partisk, så här är kortversionen. Testa det om du vill ha liverundor på ett gemensamt rutnät och flera spellägen. Hoppa över det om du vill ha ett enda lugnt pussel om dagen.`,
      },
      {
        slug: 'comparison',
        title: 'Den ärliga jämförelsen ingen bad om',
        content: `Jag sparar er tid.

För rå spelkänsla: Wordle för logik, Word Blitz för hastighet och LexiClash för djup. Words With Friends är för långsamma partier med familjen, Wordscapes är spelet att slappna av med, och Boggle With Friends är det med det officiella namnet.

Det som faktiskt spelar roll för mig: respekterar spelet min tid och min plånbok? Wordle respekterar båda och är snabbt klart. Words With Friends säljer hjälp mitt i en match, och även Boggle With Friends har power-ups under matchen. LexiClash har flera spellägen, vilket är ett plus eller ett minus beroende på hur mycket du vill lära dig.`,
      },
      {
        slug: 'which-one-right-for-you',
        title: 'Vilket ordspel passar dig?',
        content: `Vi gör det enkelt.

Om du vill ha ett dagligt pussel att tjata om på lunchen — Wordle.

Om du vill ha turbaserade spel med vänner och familj — Words With Friends.

Om du vill ha realtidskaos med vänner, den sortens spel där du skriker åt telefonen — LexiClash. Det är Boggle-energin.

Om du vill ha solo-zen, något att varva ner med — Wordscapes.

Om du vill ha den klassiska Boggle-känslan utan pay-to-win — också LexiClash, och återigen: jag bygger det.`,
      },
      {
        slug: 'getting-sentimental',
        title: 'Delen där jag blir sentimental',
        content: `Ordspel får dig att känna dig smart. Du följer ett långt ord genom ett 4x4-rutnät, ingen annan såg det, och i några sekunder är du smartast i rummet.

De bästa ordspelen bevarar den känslan. De sämsta begraver den under monetarisering och gimmickar.

Det finns inget enskilt perfekt ordspel. Välj efter vad du vill ha: en daglig ritual eller en tävlingsbesatthet, solo-meditation eller multiplayer-kaos.

Men vad du än väljer, se till att det är ett spel där du faktiskt känner något när du hittar ett fantastiskt ord. Det är hela poängen.

Gå och hitta några ord nu.`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    playDaily: 'Prova LexiClash gratis',
    startPracticing: 'Spela nu',
    playBoggle: 'Spela Boggle gratis',
  },

  ja: {
    title: 'Boggle系ゲームを片っ端から試した。ほとんどハズレだった。',
    heading: 'Boggle系ゲーム6本、それぞれどんな人に合うか',
    subtitle: '2026年のワードゲーム6本について、本音の意見。忖度なし。',
    category: 'レビュー',
    readTime: '10分で読める',
    authorName: 'オハド・フィッシャー',
    authorBio: '文字グリッドのワードゲーム「LexiClash」を開発中。ほかのゲームにもいろいろ意見がある。',
    sections: [
      {
        slug: 'intro',
        content: `Boggleのいいラウンドの代わりになるものは、なかなかない。

あの感覚、わかるでしょう。プラスチックのグリッドがカタカタ鳴って、砂時計がひっくり返って、みんな必死に書いていて、誰かが「この単語は絶対ある」と言い張る。Boggleに似たゲームを探す人が求めているのは、あの時間のプレッシャーとパターン認識と負けん気の組み合わせだと思う。

その感覚をうたうデジタルゲームは多い。近いところまで行くものもあれば、いいアイデアが課金要素に埋もれているものもある。

ここに書くのは、6本についての個人的な意見だ。それと、6番目のLexiClashは僕が作っている。そこは特に疑いの目で読んでほしい。`,
      },
      {
        slug: 'what-makes-good-word-game',
        title: 'まず — 良いワードゲームの条件',
        content: `あれこれ言う前に、何を大事にしているか説明させてほしい。良いワードゲームに必要なのは、誰も見つけていない単語を発見した時の「あっ！」という瞬間と、手のひらが汗ばむ時間のプレッシャーと、明日もやりたくなる理由だ。

負けるたびに課金を勧めてこないなら、さらに加点。`,
      },
      {
        slug: 'wordle',
        title: '1. Wordle — みんなが知っているやつ',
        content: `まずこれから片付けよう。Wordleは天才的だ。1日1問、6回の推測、それ以上でもそれ以下でもない。制約こそがゲームだ。全員が同じパズルを解くという共有体験が、これを文化現象にした。

でも不満もある。数分で終わってしまう。

コーヒーができる前に解き終わって、その日はもうおしまい。

それに、異論はあるだろうけど、これはBoggleのような「ワードゲーム」というより、ワードゲームの皮をかぶった論理パズルだ。グリッドから単語を探すのではなく消去法で絞り込むので、使うスキルが違う。それでも素晴らしいゲームだ。

日本語で遊べるWordle系のパズルもある。

結論：これはこれで完璧。毎日もっと長く遊びたいなら物足りない。`,
      },
      {
        slug: 'words-with-friends-2',
        title: '2. Words With Friends 2 — お母さんがやっているやつ',
        content: `Words With Friendsは2009年から存在している。アプリ年齢では約400歳だ。スマホのワードゲームの定番の一つだ。

基本ゲームは堅実。別のボードレイアウトのScrabbleだ。一緒に遊ぶ友達がいなくても、アプリが対戦相手を探してくれる。

気になるのは、売られているものだ。

[Word Radar、Word Clue、Swap+などのパワーアップは、対局中にゲーム画面から購入できる](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/)。Word Radarは単語を置ける場所を見つける手助けをし、Swap+はターンを失わずにタイルを交換できる。僕にとっては、有利さをお金で買う仕組みだ。

ターン制なので、相手の一手を何時間も、ときには何日も待つことがある。それが好きな人もいる。Boggleを求めて来た人には、たぶん合わない。

英語を勉強している人なら、知っている単語を使う練習にもなる。

結論：パワーアップが気にならなければ、ゆったり遊べる堅実なScrabble系ゲーム。`,
      },
      {
        slug: 'wordscapes',
        title: '3. Wordscapes — きれいなやつ',
        content: `Wordscapesは本当に美しい。背景は素晴らしいし、パズルを解くたびに新しい風景にたどり着く進行システムは、コンプリート欲を満たしてくれる。

パズルの作りはどれも同じで、文字の輪から単語を見つけてクロスワードを埋めていく。自分のペースで進められ、パズルに時間制限はない。リラックスしたい人向けのワードゲームだ。僕は競走のほうが好きだけど。

無料で始められるが、多くの無料アプリと同じく、広告とアプリ内購入で成り立っている。

結論：美しくて、リラックスできて、調味料の棚を五十音順に並べるのと同じくらいスリリング。`,
      },
      {
        slug: 'boggle-with-friends',
        title: '4. Boggle With Friends (Zynga) — 裏切り',
        content: `これは文字通りBoggleで、公式の名前がついている。グリッドとタイマーがあり、相手と3ラウンド戦って、どちらが多く単語を見つけるかを競う。

そこにパワーアップが加わる。

Zynga自身のヘルプページには、[時計を止めるFreezeや、まだ見つけていない単語を示すInspirationが載っていて、パワーアップは相手より優位に立つためのものだと説明されている](https://zyngasupport.helpshift.com/hc/en/65-boggle-with-friends/faq/10250-what-are-power-ups)。僕が好きになれないのはここだ。普通のBoggleなら、優位に立つ方法は先に単語を見つけることだけだから。

それでも内容は豊富だ。デイリーとウィークリーのチャレンジ、コーチと対戦するソロ、ライブトーナメントがある。友達と遊ぶなら、パワーアップなしと決めておけばいい。

結論：公式版で、形式はいちばん近い。パワーアップをどうするかは先に決めておこう。`,
      },
      {
        slug: 'word-blitz',
        title: '5. Word Blitz — スプリンター',
        content: `Word Blitzはシンプルだ。文字のグリッドとカウントダウンがあって、指が追いつく限り単語をスワイプする。友達に挑戦することも、ランダムな相手と対戦することもできる。[自分の国のプレイヤーと比べられる1日1回の挑戦と、リーグもある](https://apps.apple.com/us/app/word-blitz/id1489340645)。

ラウンドは短いので、少し空いた時間に遊びやすい。速いBoggle系の対戦という一つのことに絞ったゲームだ。アプリは無料で、ジェムのパックを販売している。

結論：速くて楽しい。短い対戦だけで十分ならこれ。`,
      },
      {
        slug: 'lexiclash',
        title: '6. LexiClash — 何かを証明しようとしている新顔',
        content: `先に言っておくと、これは僕が作っているゲームだ。公平に書くつもりだが、判断は自分でしてほしい。

LexiClashは誰かがBoggleを見て「これをもっと膨らませたら？」と言った結果だ。全員が同じボードで同時にプレイし、順番を待つ必要がない。

モードの種類も多い。毎日変わるデイリーチャレンジ（グローバルリーダーボードつき）。特殊能力を持つAI相手のボスバトル。コンボとチェインリアクションのあるBlastモード。全員が特定のターゲットワードを探すWord Huntモード。

英語、ヘブライ語、スウェーデン語、日本語、スペイン語、ロシア語の6言語に対応している。日本には「ことばのパズル もじぴったん」のような素晴らしいワードゲームがある。LexiClashは、リアルタイム対戦で文字をつなぐタイプのゲームを日本語で遊べるようにしている。

そして無料で、課金で勝てるパワーアップもない。

正直に言うと、まだ新しいゲームなので、人の少ない時間帯は対戦相手が見つかるまで少し待つかもしれない。その間はソロモードで遊べるし、そちらも良い出来だ。ただ、火曜の午前3時に対戦相手を探すなら、今のところはWords With Friendsのほうがプレイヤー数で上だ。

もう一つ。最初に開いたときは、画面の情報量が多いと感じるかもしれない。ボスバトル、デイリーチャレンジ、練習モード、マルチプレイヤーロビーなどが並んでいる。慣れるまでは少しかかるので、まず一つのモードから始めるのがおすすめだ。

結論：ひいき目があるので手短に。同じ盤面でのライブ対戦といろいろなモードが欲しいなら試してほしい。1日1問の静かなパズルが欲しいなら、ほかを選ぼう。`,
      },
      {
        slug: 'comparison',
        title: '誰も頼んでいない正直な比較',
        content: `手短にいこう。

ゲームプレイで選ぶなら、ロジックはWordle、スピードはWord Blitz、深さはLexiClash。家族とゆっくり遊ぶならWords With Friends、リラックスするならWordscapes、公式の名前がついているのはBoggle With Friends。

僕がいちばん気にするのは、そのゲームが遊ぶ人の時間と財布を大切にしているかどうかだ。Wordleはどちらも大切にしていて、すぐ終わる。Words With Friendsは対局中に使える手助けを売っていて、Boggle With Friendsにも対戦中のパワーアップがある。LexiClashにはいくつかのモードがあり、それが長所になるか短所になるかは、どれだけ覚えたいかによる。`,
      },
      {
        slug: 'which-one-right-for-you',
        title: 'あなたに合うワードゲームは？',
        content: `シンプルにまとめよう。

1日1問のパズルに夢中になりたいなら、Wordle。そのためなら完璧で、それ以外には向かない。

友達や家族とターン制のゲームがしたいなら、Words With Friends。

友達とリアルタイムで大騒ぎしながら本気で競いたいなら、LexiClash。Boggleの勢いがある。

一人で、ポッドキャストでも聴きながらのんびり遊びたいなら、Wordscapes。

課金で有利になる仕組みなしで昔ながらのBoggleの感覚が欲しいなら、これもLexiClash。繰り返すが、作っているのは僕だ。`,
      },
      {
        slug: 'getting-sentimental',
        title: 'センチメンタルになるパート',
        content: `ワードゲームは、自分が賢くなった気分にさせてくれる。4x4のグリッドで長い単語をたどり、ほかの誰も気づいていない。その数秒だけは、部屋でいちばん頭がいい人になれる。

良いワードゲームはその感覚を大切にする。悪いものは、課金と小細工の下に埋もれさせてしまう。

誰にとっても完璧なワードゲームはない。毎日の日課か、本気の競争か。一人の静かな時間か、みんなでの大騒ぎか。欲しいもので選べばいい。

でも何を選んでも、すごい単語を見つけたときに心が動くゲームを選んでほしい。大事なのはそこだ。

さあ、単語を探しに行こう。`,
      },
    ],
    backToBlog: 'ブログに戻る',
    playDaily: 'LexiClashを無料で試す',
    startPracticing: '今すぐプレイ',
    playBoggle: 'ボグルを無料でプレイ',
  },
};
