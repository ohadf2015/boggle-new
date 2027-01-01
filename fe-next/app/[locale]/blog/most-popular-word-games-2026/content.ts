// Article content — culturally adapted per locale.
// Hebrew written with native idiom (per project rule); he/sv/ja/es hand-styled
// from research, native review pending. Facts sourced — see citations in page.tsx.

export type Section = {
  title?: string;
  content: string;
  image?: { src: string; alt: string };
};

export type LocaleContent = {
  title: string;
  heading?: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  sections: Section[];
  backToBlog: string;
  tryDaily: string;
  practice: string;
  playMultiplayer: string;
};

const HERO = '/images/blog/most-popular-word-games-2026.jpg';
const IMG_MULTIPLAYER = '/images/blog/multiplayer-social.jpg';
const IMG_BRAIN = '/images/blog/brain-training-words.jpg';
const IMG_VOCAB = '/images/blog/vocabulary-building.jpg';

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'The Most Popular Online Word Games of 2026 — and Why They Exploded',
    heading: 'Popular Online Word Games of 2026, and Why They Took Off',
    subtitle:
      'It started with a puzzle one developer built for his partner. These are some of the best-known word games online in 2026, and the surprisingly human reasons each one took off.',
    category: 'Trends',
    readTime: '8 min read',
    authorName: 'Ohad Fisher',
    authorBio:
      "I build LexiClash, a word game, so I have a stake in this subject. Bias fully acknowledged.",
    sections: [
      {
        content: `Five years ago, "word game" meant the crossword your grandparent does in pen. Now millions of people open one every day, and the games they open are deceptively simple.

I build word games for a living, so the question I care about is why *these* games took off. Here's a field guide to the word games people talk about in 2026, with the origin story behind each one. It isn't a ranking by player numbers, because most companies don't publish comparable ones.`,
        image: { src: '/images/blog/most-popular-word-games-2026.jpg', alt: 'Neo-brutalist illustration of word game letter tiles exploding upward like a rocket' },
      },
      {
        title: 'Wordle — the puzzle that went from 90 players to 2 million',
        content: `You cannot tell this story without starting here.

Josh Wardle, a software engineer from Wales, built Wordle in 2021 as a gift for his partner, who loved word games. He named it after himself — Wardle, Wordle, you get it. No ads. No accounts. No leaderboard. Just one five-letter word a day.

[On November 1, 2021, it had 90 players. By January 2, 2022 it had more than 300,000, and a week after that more than 2 million](https://en.wikipedia.org/wiki/Wordle). It had no ad campaign behind it. People found it because their friends kept posting little colored squares.

The New York Times bought it at the end of January 2022 for a price in the "low seven figures." It is still the biggest title in the paper's games section: [Wordle was played 5.3 billion times in 2024](https://en.wikipedia.org/wiki/The_New_York_Times_Games).

The genius wasn't the puzzle. It was the constraint: one game a day. You physically cannot binge it. Scarcity turned a simple word guess into a daily ritual.`,
      },
      {
        title: 'Connections — the second daily hit',
        content: `The New York Times followed up with a second daily game that became a hit of its own.

Connections launched in June 2023, created by NYT puzzle editor Wyna Liu. The format is deceptively mean: 16 words, sort them into 4 hidden groups of 4. The catch is that the puzzle deliberately plants overlap — words that look like they belong together but don't — so your first instinct is usually a trap.

It settled in as the second-most-played game at NYT Games, behind Wordle. In 2024 it was [played 3.3 billion times](https://en.wikipedia.org/wiki/The_New_York_Times_Games).

Why did it hit? Because it's argument fuel. Wordle is solitary. Connections is the puzzle you scream about in the group chat — "how did you not see the purple category?" — and arguing about it is half the fun.`,
        image: { src: '/images/blog/multiplayer-social.jpg', alt: 'Friends arguing playfully over a word puzzle on their phones' },
      },
      {
        title: 'Word games like Wordle, but harder: the multi-grid arms race',
        content: `Wordle's success spawned a whole genre of "but harder" variants.

**Quordle** (2022): four Wordles at once, nine guesses total. **Octordle** (also 2022): *eight* grids, thirteen guesses. These exist for players who found one Wordle too easy and wanted their morning coffee to come with a small panic attack.

**Squaredle** took a different approach — a Boggle-style 4×4 grid where you trace adjacent letters to find every word hidden in the board. No single answer, no limited guesses; just you versus the grid, hunting for the long words that score big.

Not everyone wants a puzzle that's over in two minutes. Some players want a grid they can really chew on.

A word wheel scratches the same itch with fewer letters. In LexiClash's [Daily Word Wheel](/en/daily-word-wheel) everyone gets the same wheel at midnight UTC, and every word has to use the letter in the middle.`,
        image: { src: '/images/blog/brain-training-words.jpg', alt: 'A dense letter grid puzzle illustration' },
      },
      {
        title: 'Words With Friends: the lane that never died',
        content: `While daily puzzles were getting all the attention, an older hit just kept... going.

Words With Friends, now under Take-Two Interactive, [passed 200 million downloads around its eighth birthday in 2017](https://www.pocketgamer.biz/words-with-friends-200-million-downloads). In November 2024 it [added four single-player modes](https://www.take2games.com/ir/news/words-friends-launches-new-suite-game-modes), including a mini crossword and a word search.

It plays a completely different game from Wordle, literally and strategically. It's asynchronous, it's tile-based, and the whole point is *who* you're playing — your mum, your college roommate, that one friend who takes four days per turn. Wordle is a ritual. Words With Friends is a relationship.

That distinction matters, because the two kinds of game do different jobs: the daily puzzle gives you the habit, but the multiplayer game gives you the people.`,
      },
      {
        title: 'New word games to play online in 2026, alone or with friends',
        content: `The big newcomer came from the New York Times again. [Crossplay launched on January 21](https://www.editorandpublisher.com/stories/new-york-times-games-introduces-first-2-player-word-game-crossplay,259792) as the paper's first two-player game. You take turns laying letter tiles on a shared board, Scrabble style. It lives in its own free app for iOS and Android, so it isn't one you open in a browser tab.

Josh Wardle came back too. [Parseword arrived in March](https://wordfinder.yourdictionary.com/blog/parseword-the-new-logic-bender-from-the-mind-behind-wordle) and teaches you cryptic crossword clues, one puzzle at a time. It's free in the browser and you don't need an account, but you play it alone.

For playing in the browser at the same moment as your friends, there's LexiClash, which is the one I build, so weigh that accordingly. In Classic, everyone in the room hunts for words on the same letter grid at the same time. A round in a new room lasts one minute unless the host changes it. There's no download and no sign-up: open a room, send the link, and wait for people to show up. More on that in [online word games with friends](/en/online-word-games-with-friends).`,
      },
      {
        title: 'Why do word games explode? The same four forces, every time.',
        content: `Step back and the same four things keep coming up. This is my reading of it, as someone who builds these games.

**1. The daily habit loop.** One puzzle a day, a streak you'd hate to break. Scarcity beats abundance — you can't doom-scroll a thing that only exists once every 24 hours.

**2. Screen time that feels better.** Word games have a wholesome reputation, and there is some research behind it. In [a study of more than 19,000 people aged 50 to 93](https://doi.org/10.1002/gps.5033), those who did word puzzles more often scored better on online thinking tests. It was a single snapshot, so it can't tell you whether the puzzles caused the difference. Either way, it's an app few people feel bad about opening.

**3. The share button.** Wordle's spoiler-free emoji grid turned every solve into free marketing. People film themselves solving puzzles too, and it turns out that can be fun to watch.

**4. Going multilingual, finally.** The best-known word games started out in English. Now you can find daily word games in Hebrew, Japanese, Spanish and plenty of other languages, and they need their own word lists and rules, which is harder than translating the buttons.`,
        image: { src: '/images/blog/vocabulary-building.jpg', alt: 'Word games spreading across multiple languages illustration' },
      },
      {
        content: `What strikes me about 2026 is how ordinary this has become. A daily word puzzle is now something you expect to find next to the news, and even next to your TV shows.

Netflix has one as well: [a new version of Scattergories, playable on its Tudum site and in the Netflix Puzzled app](https://best-of-netflix.com/what-to-know-about-scattegories-on-netflix-puzzled/). It's all built on the simple pleasure of finding a word that wasn't obvious a second ago.

Grandma was right all along. The pen was just optional.`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Try the Daily Challenge',
    practice: 'Practice Solo',
    playMultiplayer: 'Play Multiplayer',
  },
  he: {
    title: 'משחקי המילים הכי פופולריים אונליין ב-2026 — ולמה הם התפוצצו',
    heading: 'משחקי מילים פופולריים אונליין ב-2026, ולמה הם הצליחו',
    subtitle:
      'הכול התחיל בחידה שמפתח אחד בנה לבת הזוג שלו. אלה כמה ממשחקי המילים המוכרים ביותר ב-2026, והסיבות האנושיות המפתיעות שכל אחד מהם המריא.',
    category: 'מגמות',
    readTime: '10 דקות קריאה',
    authorName: 'אוהד פישר',
    authorBio:
      'אני בונה את LexiClash, משחק מילים, אז יש לי עניין אישי בנושא. ההטיה מוצהרת.',
    sections: [
      {
        content: `לפני חמש שנים "משחק מילים" היה בעצם התשבץ שסבתא פותרת בעט. היום מיליוני אנשים פותחים משחק כזה כל יום.

אני בונה משחקי מילים למחייתי, אז השאלה שמעניינת אותי היא למה דווקא המשחקים האלה המריאו. הנה מדריך למשחקי המילים שמדברים עליהם ב-2026, עם סיפור המקור של כל אחד. זה לא דירוג לפי מספר שחקנים, כי רוב החברות לא מפרסמות נתונים שאפשר להשוות.`,
        image: { src: HERO, alt: 'איור נאו-ברוטליסטי של אריחי אותיות מתפוצצים כלפי מעלה כמו טיל' },
      },
      {
        title: 'Wordle — החידה שעברה מ-90 שחקנים ל-2 מיליון',
        content: `אי אפשר לספר את הסיפור הזה בלי להתחיל מכאן.

ג'וש וורדל, מהנדס תוכנה מוויילס, בנה את Wordle ב-2021 כמתנה לבת זוגו שאהבה משחקי מילים. הוא קרא לו על שמו — Wardle, Wordle, הבנתם. בלי פרסומות. בלי חשבונות. בלי טבלת מובילים. רק מילה בת חמש אותיות ביום.

[ב-1 בנובמבר 2021 היו לו 90 שחקנים. ב-2 בינואר 2022 כבר היו יותר מ-300,000, ושבוע אחר כך יותר מ-2 מיליון](https://en.wikipedia.org/wiki/Wordle). לא היה מאחוריו קמפיין פרסום. אנשים גילו אותו כי החברים שלהם המשיכו לפרסם ריבועים צבעוניים.

הניו יורק טיימס קנה אותו בסוף ינואר 2022 בסכום "נמוך בן שבע ספרות". הוא עדיין המשחק הגדול ביותר במדור המשחקים של העיתון: [ב-2024 שיחקו בו 5.3 מיליארד פעמים](https://en.wikipedia.org/wiki/The_New_York_Times_Games).

הגאונות לא הייתה החידה. היא הייתה המגבלה: משחק אחד ביום. פשוט אי אפשר לבלוע עוד אחד. המחסור הפך ניחוש מילה פשוט לטקס יומי.`,
      },
      {
        title: 'Connections — הלהיט היומי השני',
        content: `הניו יורק טיימס המשיך עם משחק יומי שני, שהפך ללהיט בזכות עצמו.

Connections יצא ביוני 2023, ויצרה אותו עורכת החידות וינה ליו. הפורמט מרושע בערמומיות: 16 מילים, מיינו אותן ל-4 קבוצות נסתרות של 4. הקטע הוא שהחידה שותלת חפיפה בכוונה — מילים שנראות שייכות יחד אבל לא — אז האינסטינקט הראשון שלכם הוא בדרך כלל מלכודת.

הוא התבסס במקום השני ב-NYT Games, אחרי Wordle. ב-2024 [שיחקו בו 3.3 מיליארד פעמים](https://en.wikipedia.org/wiki/The_New_York_Times_Games).

למה זה תפס? כי זה דלק לוויכוחים. ב-Wordle כל אחד לבד. Connections הוא החידה שצורחים עליה בקבוצת הוואטסאפ — "איך לא ראית את הקטגוריה הסגולה" — והוויכוח הוא חצי מהכיף.`,
        image: { src: IMG_MULTIPLAYER, alt: 'חברים מתווכחים בכיף על חידת מילים בטלפונים' },
      },
      {
        title: 'Strands ו-Spelling Bee — שאר אימפריית החידות',
        content: `הניו יורק טיימס לא עצר בשניים.

**Spelling Bee** הוא הוותיק — חידה שבועית מודפסת מאז 2015, ומשחק דיגיטלי יומי מאז 2018. שבע אותיות, אות מרכזית אחת חובה, בנו כמה שיותר מילים. זה האנטי-Wordle: במקום תשובה אחת אתם רודפים אחרי עשרות, ותמיד יש "עוד מילה אחת" שמושכת אתכם בחזרה.

**Strands** הגיע במרץ 2024 — תפזורת סביב נושא על לוח 6×8, עם "ספנגרם" שמתפתל על כל הלוח וקושר את הנושא. זה הנינוח שבחבורה. אין טיימר ואי אפשר להפסיד, יש רק נושא לפצח.

אנשים משלמים היום על *משחקים* מעיתון, ולא רק על התשבץ.`,
      },
      {
        title: 'מרוץ החימוש של ריבוי הלוחות — Quordle, Octordle, Squaredle',
        content: `כל להיט מוליד גרסת "אבל קשה יותר", ו-Wordle הוליד ז'אנר שלם כזה.

**Quordle** (2022): ארבעה לוחות Wordle בו-זמנית, תשעה ניחושים סך הכול. **Octordle** (גם 2022): *שמונה* לוחות, שלושה-עשר ניחושים. הם נועדו לשחקנים ש-Wordle אחד קל להם מדי ורצו שהקפה של הבוקר יגיע עם התקף חרדה קטן.

**Squaredle** הלך לכיוון אחר: לוח 4×4 בסגנון בוגל שבו מחברים אותיות סמוכות כדי למצוא כל מילה שמוסתרת בו. אין תשובה אחת ואין הגבלה על ניחושים; רק אתם מול הלוח, צדים את המילים הארוכות ששוות הרבה נקודות.

לא כולם רוצים חידה שנגמרת בשתי דקות. יש שחקנים שרוצים לוח שאפשר באמת לשקוע בו.`,
        image: { src: IMG_BRAIN, alt: 'איור של חידת רשת אותיות צפופה' },
      },
      {
        title: 'משחקי מילים מרובי משתתפים — המסלול החברתי שלא מת',
        content: `בזמן שהחידות היומיות קיבלו את כל תשומת הלב, להיט ותיק יותר פשוט המשיך... להתקדם.

Words With Friends, היום תחת Take-Two Interactive, [עבר 200 מיליון הורדות סביב יום הולדתו השמיני ב-2017](https://www.pocketgamer.biz/words-with-friends-200-million-downloads). בנובמבר 2024 [נוספו לו ארבעה מצבים לשחקן יחיד](https://www.take2games.com/ir/news/words-friends-launches-new-suite-game-modes), בהם מיני-תשבץ ותפזורת.

זה משחק שונה לגמרי מ-Wordle, גם בכללים וגם באסטרטגיה. הוא אסינכרוני, מבוסס אריחים, וכל הפואנטה היא *מי* אתם משחקים נגדו — אמא שלכם, השותף לדירה מהלימודים, החבר ההוא שלוקח לו ארבעה ימים לכל תור.

ההבחנה הזו חשובה, כי לשני סוגי המשחקים יש תפקיד שונה: החידה היומית נותנת לכם את ההרגל, ומשחק מרובה משתתפים נותן לכם את האנשים.`,
      },
      {
        title: 'נטפליקס מצטרפת למסיבה — Scattergories',
        content: `גם נטפליקס הצטרפה לחידות היומיות.

באפריל 2026 היא הוסיפה [גרסה מחודשת של Scattergories, שאפשר לשחק באתר Tudum ובאפליקציית Netflix Puzzled](https://best-of-netflix.com/what-to-know-about-scattegories-on-netflix-puzzled/). יש בה נושאים מיוחדים ורמיזות לסדרות של נטפליקס.

למה ששירות סטרימינג יעשה את זה? הניחוש שלי: סדרה נותנת סיבה לפתוח את האפליקציה לכמה שבועות, וחידה יומית נותנת סיבה לחזור גם מחר.

למי שבונה משחקי מילים, זה סימן נחמד שהז'אנר כבר לא נחשב נישה.`,
      },
      {
        title: 'אז למה כולם התפוצצו? ארבעה כוחות.',
        content: `כשמתרחקים, אותם ארבעה דברים חוזרים שוב ושוב. זו הקריאה שלי, כמי שבונה משחקים כאלה.

**1. לולאת ההרגל היומית.** חידה אחת ביום, רצף שחבל לשבור. מחסור מנצח שפע: אי אפשר לשקוע בגלילה אינסופית של משהו שמופיע רק פעם ב-24 שעות.

**2. זמן מסך שמרגיש טוב יותר.** למשחקי מילים יש שם טוב, ויש מאחוריו קצת מחקר. [במחקר על יותר מ-19,000 אנשים בני 50 עד 93](https://doi.org/10.1002/gps.5033), מי שפתרו חידות מילים לעיתים קרובות יותר קיבלו ציונים טובים יותר במבחני חשיבה מקוונים. זו הייתה מדידה חד-פעמית, אז אי אפשר לדעת ממנה אם החידות הן הסיבה להבדל. כך או כך, זו אפליקציה שמעטים מרגישים רע לפתוח.

**3. כפתור השיתוף.** רשת האימוג'י הקטנה ונטולת הספוילרים של Wordle הפכה כל פתרון לשיווק חינם. אנשים גם מצלמים את עצמם פותרים, ומתברר שזה יכול להיות כיף לצפייה.

**4. סוף-סוף רב-לשוני.** משחקי המילים המוכרים ביותר התחילו באנגלית. היום אפשר למצוא משחקי מילים יומיים בעברית, ביפנית, בספרדית ובעוד הרבה שפות, וכל שפה צריכה רשימת מילים וכללים משלה. זה קשה יותר מלתרגם את הכפתורים.`,
        image: { src: IMG_VOCAB, alt: 'איור של משחקי מילים מתפשטים על פני שפות רבות' },
      },
      {
        title: 'איפה LexiClash משתלב בכל זה',
        content: `גילוי נאות קצר: אני בונה את LexiClash, אז כמובן שאני חושב שיש כאן פער ששווה למלא.

משחקי החידה היומית טובים ב*הרגל*. משחקים מרובי משתתפים טובים ב*אנשים*. אני רוצה את שניהם יחד: משחק מילים תחרותי בזמן אמת שהוא גם טקס יומי, ושעובד בשש שפות כולל עברית מימין לשמאל.

זה המסלול שאנחנו בונים בו: המהירות והעקיצות של משחק עם אחרים, הסיבה לחזור מחר של אתגר יומי, בלי פאוור-אפים של pay-to-win, בחינם בדפדפן. אם המאמר הזה עשה לכם חשק לשחק, לא צריך אפילו לעזוב את הטאב.`,
      },
      {
        content: `מה שבולט לי ב-2026 הוא כמה זה נהיה רגיל. חידת מילים יומית היא כבר משהו שמצפים למצוא ליד החדשות, ואפילו ליד הסדרות.

והכול בנוי על העונג הפשוט של למצוא מילה שלא הייתה ברורה לפני שנייה.

סבתא צדקה כל הזמן. העט פשוט היה אופציונלי.`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'נסו את האתגר היומי',
    practice: 'תרגלו לבד',
    playMultiplayer: 'שחקו עם אחרים',
  },

  sv: {
    title: 'De populäraste ordspelen online 2026 — och varför de exploderade',
    heading: 'Populära ordspel online 2026, och varför de slog igenom',
    subtitle:
      'Det började med ett pussel som en utvecklare byggde åt sin partner. Här är några av de mest kända ordspelen 2026, och de förvånansvärt mänskliga skälen till varför vart och ett tog fart.',
    category: 'Trender',
    readTime: '10 min läsning',
    authorName: 'Ohad Fisher',
    authorBio:
      'Jag bygger ordspelet LexiClash, så jag har ett eget intresse i ämnet. Partiskhet noterad.',
    sections: [
      {
        content: `För fem år sedan betydde "ordspel" i princip korsordet som din mormor löser med penna. I dag öppnar miljontals människor ett varje dag.

Jag bygger ordspel för mitt levebröd, så frågan som intresserar mig är varför just de här spelen tog fart. Här är en guide till ordspelen folk pratar om 2026, med ursprungshistorien bakom varje. Det är ingen rankning efter antal spelare, eftersom de flesta företag inte publicerar siffror som går att jämföra.`,
        image: { src: HERO, alt: 'Neo-brutalistisk illustration av bokstavsbrickor som exploderar uppåt som en raket' },
      },
      {
        title: 'Wordle — pusslet som gick från 90 spelare till 2 miljoner',
        content: `Man kan inte berätta den här historien utan att börja här.

Josh Wardle, en mjukvaruingenjör från Wales, byggde Wordle 2021 som en gåva till sin partner som älskade ordspel. Han döpte det efter sig själv — Wardle, Wordle, ni fattar. Inga annonser. Inga konton. Ingen topplista. Bara ett fembokstavsord om dagen.

[Den 1 november 2021 hade det 90 spelare. Den 2 januari 2022 var de över 300 000, och en vecka senare över 2 miljoner](https://en.wikipedia.org/wiki/Wordle). Det fanns ingen reklamkampanj bakom. Folk hittade spelet för att deras vänner fortsatte att lägga upp små färgade rutor.

New York Times köpte det i slutet av januari 2022 för ett "lågt sjusiffrigt belopp". Det är fortfarande störst bland tidningens spel: [Wordle spelades 5,3 miljarder gånger under 2024](https://en.wikipedia.org/wiki/The_New_York_Times_Games).

Det geniala var inte pusslet. Det var begränsningen: ett spel om dagen. Det går helt enkelt inte att sträckspela det. Knappheten gjorde en enkel ordgissning till en daglig ritual.`,
      },
      {
        title: 'Connections — den andra dagliga succén',
        content: `New York Times följde upp med ett andra dagligt spel som blev en egen succé.

Connections lanserades i juni 2023, skapat av NYT-pusselredaktören Wyna Liu. Formatet är listigt elakt: 16 ord, sortera dem i 4 dolda grupper om 4. Haken är att pusslet medvetet lägger ut villospår — ord som ser ut att höra ihop men inte gör det — så din första instinkt är oftast en fälla.

Det etablerade sig som det näst mest spelade spelet hos NYT Games, efter Wordle. Under 2024 [spelades det 3,3 miljarder gånger](https://en.wikipedia.org/wiki/The_New_York_Times_Games).

Varför slog det? För att det är bränsle för diskussioner. Wordle löser man ensam. Connections är pusslet man skriker om i gruppchatten — "hur kunde du missa den lila kategorin?" — och att bråka om det är halva nöjet.`,
        image: { src: IMG_MULTIPLAYER, alt: 'Vänner som lekfullt bråkar om ett ordpussel på sina telefoner' },
      },
      {
        title: 'Strands & Spelling Bee — resten av pusselimperiet',
        content: `NYT stannade inte vid två.

**Spelling Bee** är veteranen — ett veckopussel i tryck sedan 2015 och ett dagligt digitalt spel sedan 2018. Sju bokstäver, en obligatorisk mittbokstav, bilda så många ord du kan. Det är anti-Wordle: istället för ett svar jagar du dussintals, och det finns alltid "ett ord till" som drar dig tillbaka.

**Strands** kom i mars 2024 — en ordsökning på tema i ett 6×8-rutnät, med ett "spangram" som slingrar sig över hela brädet och knyter ihop temat. Det är det mysiga. Ingen timer och inget sätt att förlora, bara ett tema att knäcka.

Folk betalar nu för *spel* från en tidning, och inte bara för korsordet.`,
      },
      {
        title: 'Kapprustningen med flera rutnät — Quordle, Octordle, Squaredle',
        content: `Varje succé föder en "fast svårare"-version, och Wordle födde en hel genre av dem.

**Quordle** (2022): fyra Wordle samtidigt, nio gissningar totalt. **Octordle** (också 2022): *åtta* rutnät, tretton gissningar. De finns för spelarna som tyckte att ett Wordle var för lätt och ville att morgonkaffet skulle komma med en liten panikattack.

**Squaredle** gick åt ett annat håll — ett rutnät i Boggle-stil på 4×4 där du drar genom intilliggande bokstäver för att hitta varje ord som är gömt på brädet. Inget enskilt svar, inga begränsade gissningar; bara du mot rutnätet.

Alla vill inte ha ett pussel som är över på två minuter. Vissa spelare vill ha ett rutnät de verkligen kan tugga på.`,
        image: { src: IMG_BRAIN, alt: 'Illustration av ett tätt bokstavsrutnätspussel' },
      },
      {
        title: 'Ordspel med flera spelare — det sociala spåret som aldrig dog',
        content: `Medan de dagliga pusslen fick all uppmärksamhet fortsatte en äldre succé bara att... rulla på.

Words With Friends, nu under Take-Two Interactive, [passerade 200 miljoner nedladdningar kring sin åttaårsdag 2017](https://www.pocketgamer.biz/words-with-friends-200-million-downloads). I november 2024 [fick det fyra nya enspelarlägen](https://www.take2games.com/ir/news/words-friends-launches-new-suite-game-modes), bland annat ett minikorsord och en ordsökning.

Det är ett helt annat spel än Wordle, i alla avseenden. Det är asynkront, brickbaserat, och hela poängen är *vem* du spelar mot — din mamma, din gamla studiekompis, den där vännen som tar fyra dagar per drag.

Den skillnaden spelar roll, för de två sorternas spel gör olika saker: det dagliga pusslet ger dig vanan, och flerspelarspelet ger dig människorna.`,
      },
      {
        title: 'Netflix hakar på — Scattergories',
        content: `Även Netflix har gett sig in bland de dagliga pusslen.

I april 2026 lade de till [en ny version av Scattergories, som går att spela på sajten Tudum och i appen Netflix Puzzled](https://best-of-netflix.com/what-to-know-about-scattegories-on-netflix-puzzled/). Den har egna teman och blinkningar till Netflix egna serier.

Varför skulle en streamingtjänst göra det? Min gissning: en serie ger dig en anledning att öppna appen i några veckor, och ett dagligt pussel ger dig en anledning att komma tillbaka i morgon.

För oss som bygger ordspel är det ett roligt tecken på att genren inte längre räknas som nischad.`,
      },
      {
        title: 'Så varför exploderade ALLA? Fyra krafter.',
        content: `Ta ett steg tillbaka så dyker samma fyra saker upp gång på gång. Det här är min egen tolkning, som någon som bygger sådana spel.

**1. Den dagliga vaneslingan.** Ett pussel om dagen, en svit man avskyr att bryta. Brist slår överflöd — man kan inte doom-scrolla en sak som bara finns en gång var 24:e timme.

**2. Skärmtid som känns bättre.** Ordspel har gott rykte, och det finns lite forskning bakom. I [en studie av över 19 000 personer mellan 50 och 93 år](https://doi.org/10.1002/gps.5033) fick de som löste ordpussel oftare bättre resultat på tanketest på nätet. Det var en enda mätning, så den kan inte visa om pusslen är orsaken till skillnaden. Hur som helst är det en app som få skäms för att öppna.

**3. Delningsknappen.** Wordles lilla spoilerfria emoji-rutnät förvandlade varje lösning till gratis marknadsföring. Folk filmar sig också när de löser pussel, och det visar sig kunna vara kul att titta på.

**4. Äntligen flerspråkigt.** De mest kända ordspelen började på engelska. I dag finns dagliga ordspel på hebreiska, japanska, spanska och många andra språk, och varje språk behöver sin egen ordlista och sina egna regler. Det är svårare än att översätta knapparna.`,
        image: { src: IMG_VOCAB, alt: 'Illustration av ordspel som sprids över flera språk' },
      },
      {
        title: 'Var LexiClash passar in i allt detta',
        content: `En ärlig brasklapp: jag gör LexiClash, så självklart tycker jag att det finns en lucka värd att fylla.

De dagliga pusselspelen är bra på *vanan*. Flerspelarspelen är bra på *människorna*. Jag vill ha båda på en gång: ett tävlingsinriktat ordspel i realtid som också är en daglig ritual, och som fungerar på sex språk inklusive hebreiska från höger till vänster.

Det är det vi bygger: tempot och snacket från flerspelarspelen och en daglig utmaning som får en att komma tillbaka i morgon, utan pay-to-win-power-ups och gratis i webbläsaren. Fick artikeln dig att vilja spela något behöver du inte ens lämna fliken.`,
      },
      {
        content: `Det som slår mig med 2026 är hur vanligt det här har blivit. Ett dagligt ordpussel är något man räknar med att hitta bredvid nyheterna, och till och med bredvid serierna.

Allt bygger på det enkla nöjet att hitta ett ord som inte var självklart för en sekund sedan.

Mormor hade rätt hela tiden. Pennan var bara valfri.`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    tryDaily: 'Prova den dagliga utmaningen',
    practice: 'Öva solo',
    playMultiplayer: 'Spela multiplayer',
  },

  ja: {
    title: '2026年に最も人気のオンラインワードゲーム — そして、なぜ爆発したのか',
    heading: '2026年に人気のオンラインワードゲームと、広まった理由',
    subtitle:
      '始まりは、ある開発者がパートナーのために作ったパズルでした。2026年によく知られているワードゲームと、それぞれが急成長した驚くほど人間的な理由。',
    category: 'トレンド',
    readTime: '10分で読めます',
    authorName: 'オハド・フィッシャー',
    authorBio:
      'ワードゲーム「LexiClash」を開発しています。つまりこの話題の当事者です。バイアスは認めます。',
    sections: [
      {
        content: `5年前、「ワードゲーム」といえば、おじいちゃんがペンで解くクロスワードのことでした。今では何百万もの人が毎日何かしらのワードゲームを開いています。

仕事でワードゲームを作っているので、気になるのは「なぜこれらのゲームが広まったのか」です。2026年に話題のワードゲームを、それぞれの誕生秘話とともに紹介します。プレイヤー数のランキングではありません。比較できる数字を公開している会社は少ないからです。`,
        image: { src: HERO, alt: 'ロケットのように上に爆発する文字タイルのネオブルータリズム風イラスト' },
      },
      {
        title: 'Wordle：90人から200万人になったパズル',
        content: `この話はここから始めずには語れません。

ウェールズ出身のソフトウェアエンジニア、ジョシュ・ワードルは2021年、ワードゲーム好きのパートナーへの贈り物としてWordleを作りました。名前は自分の名字のもじりです。Wardleだから、Wordle。広告もアカウントもランキングもなく、あるのは1日1つの5文字の単語だけでした。

[2021年11月1日のプレイヤーは90人。2022年1月2日には30万人を超え、その1週間後には200万人を超えました](https://en.wikipedia.org/wiki/Wordle)。広告キャンペーンがあったわけではありません。友達が色付きの四角を次々に投稿するのを見て、広まっていきました。

ニューヨーク・タイムズは2022年1月末に「7桁ドル台の前半」（数百万ドル）で買収しました。今も同紙のゲームの中で最大の存在で、[2024年には53億回プレイされています](https://en.wikipedia.org/wiki/The_New_York_Times_Games)。

見事だったのはパズルそのものよりも、1日1ゲームという制約です。まとめて遊びたくても遊べません。この物足りなさが、単純な単語当てを毎日の習慣に変えました。`,
      },
      {
        title: 'Connections：2つ目のデイリーヒット',
        content: `ニューヨーク・タイムズは2つ目のデイリーゲームも出し、これもヒットしました。

Connectionsは2023年6月に登場しました。作ったのはNYTのパズル編集者、ウィナ・リウです。16個の単語を、隠れた4つのグループに4個ずつ分けるという、見かけより意地の悪い形式です。仲間に見えて実は仲間ではない単語がわざと混ぜてあるので、最初の直感はたいてい罠です。

NYT Gamesの中では、Wordleに次いで2番目に遊ばれるゲームとして定着しました。[2024年には33億回プレイされています](https://en.wikipedia.org/wiki/The_New_York_Times_Games)。

なぜヒットしたのでしょうか。議論の種になるからです。Wordleは一人で向き合うパズル。Connectionsは、グループチャットで「なんで紫のカテゴリーに気づかないの」と叫びたくなるパズルです。言い合うのも楽しみの半分です。`,
        image: { src: IMG_MULTIPLAYER, alt: 'スマホのワードパズルで楽しく言い合う友人たち' },
      },
      {
        title: 'StrandsとSpelling Bee：NYTのほかのパズル',
        content: `NYTのパズルは、この2つだけではありません。

**Spelling Bee** は古株です。紙面では2015年から週刊で載り、デジタル版は2018年から毎日更新されています。7つの文字から、中央の文字を必ず使って、できるだけ多くの単語を作ります。Wordleとは正反対で、答えは1つではなく何十もあり、「あと1語だけ」がいつまでも続きます。

**Strands** は2024年3月に登場しました。6×8のグリッドで、テーマに沿った単語を探すワードサーチです。盤面の端から端まで続いてテーマを表す「スパングラム」も隠れています。タイマーも失敗もないので、のんびり楽しめます。

今では、クロスワードだけでなく新聞社の*ゲーム*にお金を払う人がいます。`,
      },
      {
        title: 'もっと難しいWordleを：Quordle、Octordle、Squaredle',
        content: `Wordleのヒットからは、「もっと難しい」版というジャンルがまるごと生まれました。

**Quordle**（2022年）は、Wordleを同時に4つ、合計9回の予想で解きます。**Octordle**（同じく2022年）は*8つ*のグリッドを13回で解きます。Wordle1つでは簡単すぎて、朝のコーヒーに軽いパニックを添えたい人のためのゲームです。

**Squaredle** は別の方向へ進みました。Boggle風の4×4グリッドで、隣り合う文字をたどって、盤面に隠れた単語をすべて見つけます。答えは1つではなく、予想の回数制限もありません。自分とグリッドだけの勝負です。

誰もが2分で終わるパズルを求めているわけではありません。じっくり取り組めるグリッドが欲しい人もいます。`,
        image: { src: IMG_BRAIN, alt: '密な文字グリッドパズルのイラスト' },
      },
      {
        title: 'Words With Friends：今も続く対戦型',
        content: `毎日のパズルが注目を集める一方で、先輩格のヒット作も変わらず続いていました。

Words With Friendsは今はTake-Two Interactive傘下で、[2017年、8周年のころに累計2億ダウンロードを超えました](https://www.pocketgamer.biz/words-with-friends-200-million-downloads)。2024年11月には、ミニクロスワードやワードサーチなど[4つの一人用モードが加わりました](https://www.take2games.com/ir/news/words-friends-launches-new-suite-game-modes)。

遊び方も戦略も、Wordleとはまったく違います。タイルを使い、それぞれが好きなときに一手を打ちます。肝心なのは*誰と*遊ぶか。お母さんかもしれないし、大学時代のルームメイトや、1手に4日かけるあの友人かもしれません。

この違いは大切です。毎日のパズルは習慣をくれて、マルチプレイヤーのゲームは一緒に遊ぶ人をくれるからです。`,
      },
      {
        title: 'Netflixも参入：Scattergories',
        content: `Netflixも毎日のパズルに加わりました。

2026年4月、Netflixは[新しくなったScattergoriesを、TudumのサイトとNetflix Puzzledアプリで遊べるようにしました](https://best-of-netflix.com/what-to-know-about-scattegories-on-netflix-puzzled/)。独自のテーマや、Netflix作品にちなんだネタが入っています。

動画配信サービスがなぜパズルを出すのか。私の推測はこうです。ドラマはアプリを開く理由を数週間くれますが、毎日のパズルは明日また開く理由をくれます。

ワードゲームを作る側としては、このジャンルがもうニッチではないと感じられる、うれしい出来事です。`,
      },
      {
        title: 'では、なぜこれほど広まったのか。4つの理由',
        content: `一歩下がって見ると、同じ4つのことが何度も出てきます。これは、こうしたゲームを作っている私なりの見方です。

**1. 毎日の習慣ループ。** 1日1パズル、途切れさせたくない連続記録。たくさんあるより、少ないほうが強いこともあります。24時間に1つしか出ないものを、だらだら見続けることはできません。

**2. 気分のいいスクリーンタイム。** ワードゲームには健全なイメージがあり、関連する研究もあります。[50〜93歳の1万9000人以上を対象にした研究](https://doi.org/10.1002/gps.5033)では、ワードパズルをよくする人ほど、オンラインの思考テストの成績が良い傾向がありました。ただし一度きりの調査なので、パズルが差の原因かどうかは分かりません。それでも、開いて後ろめたくなる人の少ないアプリです。

**3. シェアボタン。** ネタバレのないWordleの絵文字グリッドのおかげで、誰かが解くたびに無料の宣伝になりました。解いている様子を撮影して投稿する人もいて、見ているだけでも意外と楽しめます。

**4. ついに多言語化。** よく知られたワードゲームの多くは英語から始まりました。今ではヘブライ語、日本語、スペイン語など、いろいろな言語で毎日のワードゲームが見つかります。言語ごとに単語リストとルールが必要なので、ボタンを翻訳するよりずっと大変です。`,
        image: { src: IMG_VOCAB, alt: '複数の言語にまたがって広がるワードゲームのイラスト' },
      },
      {
        title: 'LexiClashの立ち位置',
        content: `先に断っておくと、私はLexiClashを作っている本人なので、ひいき目があります。そのうえで、まだ足りないものがあると思っています。

毎日のパズルは*習慣*が得意で、マルチプレイヤーのゲームは*人とのつながり*が得意です。私が欲しいのはその両方です。毎日の習慣にもなるリアルタイムの対戦ワードゲームで、右から左に書くヘブライ語を含む6言語で動くものです。

LexiClashで目指しているのはそれです。マルチプレイヤーのスピードと煽り合い、明日もまた来たくなる毎日のチャレンジ。課金で勝てるパワーアップはなく、ブラウザで無料で遊べます。この記事を読んで何か遊びたくなったら、そのままブラウザで始められます。`,
      },
      {
        content: `2026年について感じるのは、これがすっかり当たり前になったことです。毎日のワードパズルは、ニュースの隣にも、ドラマの隣にもあるものになりました。

そのすべてが、1秒前には気づかなかった単語を見つけるという、単純な喜びの上に成り立っています。

おじいちゃんは最初から正しかったのです。ペンは、なくてもよかっただけで。`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジを試す',
    practice: 'ソロで練習',
    playMultiplayer: 'マルチプレイヤーで遊ぶ',
  },

  es: {
    title: 'Los juegos de palabras online más populares de 2026 — y por qué explotaron',
    heading: 'Juegos de palabras online populares en 2026, y por qué triunfaron',
    subtitle:
      'Todo empezó con un puzzle que un desarrollador creó para su pareja. Estos son algunos de los juegos de palabras más conocidos de 2026, y las razones sorprendentemente humanas por las que cada uno despegó.',
    category: 'Tendencias',
    readTime: '10 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio:
      'Desarrollo LexiClash, un juego de palabras, así que tengo un interés propio en el tema. Sesgo reconocido.',
    sections: [
      {
        content: `Hace cinco años, "juego de palabras" significaba básicamente el crucigrama que tu abuela hace con bolígrafo. Hoy millones de personas abren uno cada día.

Me gano la vida haciendo juegos de palabras, así que la pregunta que me interesa es por qué despegaron justo estos. Esta es una guía de los juegos de palabras de los que se habla en 2026, con la historia de origen de cada uno. No es una clasificación por número de jugadores, porque la mayoría de las empresas no publica cifras comparables.`,
        image: { src: HERO, alt: 'Ilustración neobrutalista de fichas de letras explotando hacia arriba como un cohete' },
      },
      {
        title: 'Wordle — el puzzle que pasó de 90 jugadores a 2 millones',
        content: `No se puede contar esta historia sin empezar aquí.

Josh Wardle, un ingeniero de software de Gales, creó Wordle en 2021 como regalo para su pareja, a quien le encantaban los juegos de palabras. Le puso una variante de su propio apellido — Wardle, Wordle, ya ves por dónde va. Sin anuncios. Sin cuentas. Sin tabla de clasificación. Solo una palabra de cinco letras al día.

[El 1 de noviembre de 2021 tenía 90 jugadores. El 2 de enero de 2022 ya eran más de 300.000, y una semana después más de 2 millones](https://en.wikipedia.org/wiki/Wordle). No hubo ninguna campaña de publicidad detrás. La gente lo descubrió porque sus amigos no paraban de publicar cuadraditos de colores.

The New York Times lo compró a finales de enero de 2022 por "siete cifras bajas". Sigue siendo el mayor de los juegos del periódico: [en 2024 se jugó 5.300 millones de veces](https://en.wikipedia.org/wiki/The_New_York_Times_Games).

Lo genial no era el puzzle. Era la restricción: un juego al día. No hay manera de darse un atracón. La escasez convirtió una simple adivinanza de palabra en un ritual diario.`,
      },
      {
        title: 'Connections — el segundo éxito diario',
        content: `The New York Times continuó con un segundo juego diario que se convirtió en un éxito por sí mismo.

Connections se lanzó en junio de 2023, creado por la editora de puzzles del NYT, Wyna Liu. El formato es ingeniosamente cruel: 16 palabras, ordénalas en 4 grupos ocultos de 4. La pega es que el puzzle mete pistas falsas a propósito — palabras que parecen ir juntas pero no van — así que tu primer instinto suele ser una trampa.

Se asentó como el segundo juego más jugado de NYT Games, por detrás de Wordle. En 2024 [se jugó 3.300 millones de veces](https://en.wikipedia.org/wiki/The_New_York_Times_Games).

¿Por qué pegó? Porque es combustible para discusiones. A Wordle se juega a solas. Connections es el puzzle por el que gritas en el chat grupal — "¿cómo no viste la categoría morada?" — y discutirlo es la mitad de la diversión.`,
        image: { src: IMG_MULTIPLAYER, alt: 'Amigos discutiendo en broma sobre un puzzle de palabras en sus móviles' },
      },
      {
        title: 'Strands y Spelling Bee — el resto del imperio de puzzles',
        content: `El NYT no se detuvo en dos.

**Spelling Bee** es el veterano — un puzzle semanal impreso desde 2015 y un juego digital diario desde 2018. Siete letras, una letra central obligatoria, forma tantas palabras como puedas. Es el anti-Wordle: en vez de una respuesta, persigues docenas, y siempre hay "una palabra más" que te hace volver.

**Strands** llegó en marzo de 2024 — una sopa de letras temática en una cuadrícula de 6×8, con un "spangram" que serpentea por todo el tablero y une el tema. Es el más tranquilo. Sin temporizador y sin forma de perder, solo un tema que descifrar.

Hoy hay gente que paga por los *juegos* de un periódico, y no solo por el crucigrama.`,
      },
      {
        title: 'La carrera armamentística de múltiples cuadrículas — Quordle, Octordle, Squaredle',
        content: `Cada éxito engendra una versión "pero más difícil", y Wordle engendró todo un género de ellas.

**Quordle** (2022): cuatro Wordles a la vez, nueve intentos en total. **Octordle** (también de 2022): *ocho* cuadrículas, trece intentos. Existen para los jugadores a los que un solo Wordle les parecía demasiado fácil y querían que su café de la mañana viniera con un pequeño ataque de pánico.

**Squaredle** fue en otra dirección — una cuadrícula estilo Boggle de 4×4 donde trazas letras adyacentes para encontrar cada palabra escondida en el tablero. Sin una respuesta única, sin intentos limitados; solo tú contra la cuadrícula.

No todo el mundo quiere un puzzle que se acaba en dos minutos. Hay jugadores que quieren una cuadrícula que puedan masticar de verdad.`,
        image: { src: IMG_BRAIN, alt: 'Ilustración de un denso puzzle de cuadrícula de letras' },
      },
      {
        title: 'Juegos de palabras multijugador — la vía social que nunca murió',
        content: `Mientras los puzzles diarios se llevaban toda la atención, un éxito más veterano simplemente siguió... a lo suyo.

Words With Friends, ahora bajo Take-Two Interactive, [superó los 200 millones de descargas alrededor de su octavo cumpleaños, en 2017](https://www.pocketgamer.biz/words-with-friends-200-million-downloads). En noviembre de 2024 [sumó cuatro modos para un jugador](https://www.take2games.com/ir/news/words-friends-launches-new-suite-game-modes), entre ellos un minicrucigrama y una sopa de letras.

Es un juego completamente distinto de Wordle, en todos los sentidos. Es asíncrono, basado en fichas, y lo que importa es *con quién* juegas — tu madre, tu compañero de piso de la universidad, ese amigo que tarda cuatro días por turno.

Esa distinción importa, porque cada tipo de juego cumple una función: el puzzle diario te da el hábito y el juego multijugador te da a las personas.`,
      },
      {
        title: 'Netflix se une a la fiesta — Scattergories',
        content: `Netflix también se ha sumado a los puzzles diarios.

En abril de 2026 añadió [una versión renovada de Scattergories, que se puede jugar en su web Tudum y en la app Netflix Puzzled](https://best-of-netflix.com/what-to-know-about-scattegories-on-netflix-puzzled/). Tiene temas propios y guiños a las series de Netflix.

¿Por qué haría eso un servicio de streaming? Mi suposición: una serie te da una razón para abrir la app durante unas semanas, y un puzzle diario te da una razón para volver mañana.

Para quienes hacemos juegos de palabras, es una buena señal de que el género ya no se ve como un nicho.`,
      },
      {
        title: 'Entonces, ¿por qué explotaron TODOS? Cuatro fuerzas.',
        content: `Si das un paso atrás, las mismas cuatro cosas aparecen una y otra vez. Esta es mi lectura, como alguien que hace este tipo de juegos.

**1. El bucle de hábito diario.** Un puzzle al día, una racha que te daría rabia romper. La escasez le gana a la abundancia — no puedes hacer doom-scrolling de algo que solo existe una vez cada 24 horas.

**2. Tiempo de pantalla que sienta mejor.** Los juegos de palabras tienen buena fama, y hay algo de investigación detrás. En [un estudio con más de 19.000 personas de entre 50 y 93 años](https://doi.org/10.1002/gps.5033), quienes hacían puzzles de palabras con más frecuencia obtuvieron mejores resultados en pruebas de razonamiento en línea. Fue una sola medición, así que no permite saber si los puzzles son la causa de la diferencia. En cualquier caso, es una app que poca gente se arrepiente de abrir.

**3. El botón de compartir.** La pequeña cuadrícula de emojis sin spoilers de Wordle convirtió cada solución en marketing gratuito. También hay quien se graba resolviendo puzzles, y resulta que puede ser divertido de ver.

**4. Por fin multilingüe.** Los juegos de palabras más conocidos empezaron en inglés. Hoy hay juegos de palabras diarios en hebreo, japonés, español y muchos otros idiomas, y cada uno necesita su propia lista de palabras y sus propias reglas. Es más difícil que traducir los botones.`,
        image: { src: IMG_VOCAB, alt: 'Ilustración de juegos de palabras extendiéndose por varios idiomas' },
      },
      {
        title: 'Dónde encaja LexiClash en todo esto',
        content: `Aviso: no soy imparcial. Yo hago LexiClash, así que por supuesto creo que hay un hueco que vale la pena llenar.

Los puzzles diarios son buenos para el *hábito*. Los juegos multijugador son buenos para las *personas*. Yo quiero las dos cosas a la vez: un juego de palabras competitivo en tiempo real que también sea un ritual diario, y que funcione en seis idiomas, incluido el hebreo de derecha a izquierda.

Eso es lo que estamos construyendo: la velocidad y las pullas del multijugador, y un desafío diario que da ganas de volver mañana, sin potenciadores pay-to-win y gratis en el navegador. Si este artículo te dio ganas de jugar a algo, no tienes ni que salir de esta pestaña.`,
      },
      {
        content: `Lo que me llama la atención de 2026 es lo normal que se ha vuelto todo esto. Un puzzle de palabras diario es algo que esperas encontrar junto a las noticias, e incluso junto a las series.

Todo se apoya en el placer sencillo de encontrar una palabra que no era obvia un segundo antes.

La abuela tenía razón todo el tiempo. Lo opcional era el bolígrafo.`,
      },
    ],
    backToBlog: 'Volver al blog',
    tryDaily: 'Prueba el desafío diario',
    practice: 'Practica en solitario',
    playMultiplayer: 'Jugar multijugador',
  },
};
