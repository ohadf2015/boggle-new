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
  playDaily: string;
  startPracticing: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'Boggle vs Scrabble: The Honest Showdown Nobody Asked For',
    subtitle: 'Two titans of the word game world. One chaotic, one strategic. Which one deserves your Friday night?',
    category: 'Versus',
    readTime: '10 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Builds LexiClash, a word game played on a letter grid, and has strong opinions about both of these classics.',
    sections: [
      {
        content: `Every family that plays word games has this argument sooner or later.

One side says Scrabble is the "real" word game and Boggle is "just a party trick." The other side says Scrabble only rewards people who memorize two-letter words from a list. Someone suggests Monopoly, and nobody wins that night.

Boggle vs Scrabble is the Coke vs Pepsi of word games, except both drinks are good and the argument is more interesting. Underneath, they are fundamentally different games. One gives you all the time you need and asks you to plan. The other gives you three minutes and asks you to look. That gap is the whole story.

Full disclosure: I build LexiClash, which is a grid game like Boggle, so weigh my opinions accordingly.`,
      },
      {
        title: 'The history: when both were invented',
        content: `Scrabble came first. Alfred Mosher Butts, an architect, worked it out during the Great Depression, starting from an earlier game of his called "Lexiko" (thank god they changed it). James Brunot took it to market in 1948, and it slowly became one of the most famous board games on the planet, with [roughly 150 million sets sold and editions in more than 30 languages](https://en.wikipedia.org/wiki/Scrabble). There are international tournaments with prize money and players who study word lists for years. I respect that level of commitment.

Boggle showed up in the early 1970s, invented by Allan Turoff and published by Parker Brothers. It was the rebellious younger sibling. No board, no tiles to place carefully, just a tray of dice you shake like you're angry at the alphabet and a three-minute timer. While Scrabble players calculate triple-word scores, Boggle players scribble words as fast as they can and argue about whether "QI" counts.

Both games survived the digital revolution. Both spawned countless imitators. But they have totally different ideas about what a word game should be.`,
      },
      {
        title: 'The setup: strategy vs chaos',
        content: `Here's the core difference and it matters more than anything else.

Scrabble is turn-based strategy. You get seven tiles. You stare at them. You rearrange them on your rack like you're solving a puzzle (you literally are). You consider the board state, the remaining tiles, your opponent's likely moves. You place one word. Then you wait. A single game takes 45 minutes to an hour, sometimes longer if someone is "thinking" (stalling).

Boggle is real-time chaos. Everyone stares at the same 16-letter grid simultaneously. You have three minutes. Find every word you can. Go. There is no turn order. There is no waiting. There is only the sound of pencils scratching and the quiet panic of watching the sand run out.

Scrabble rewards vocabulary depth and strategic positioning. Knowing obscure two-letter words (ZA, QI, XI, JO) is basically a superpower. Boggle rewards pattern recognition speed and spatial awareness. You need to see connections between adjacent letters faster than everyone else.

That makes them feel like different activities even though both are about words. If Scrabble is chess, Boggle is speed chess played during an earthquake.`,
      },
      {
        title: 'Why the social experience splits them apart',
        content: `This is where the games really diverge.

Scrabble is best as a duel. You and one other person, locked in a slow-burning intellectual battle. There's trash talk, but it's sophisticated trash talk. "Oh, you're playing QUIZ without a U? Bold." It's intimate. It's personal. If you lose, you know exactly who beat you and how.

Boggle is a party game wearing a word game's clothes. Six people around a table, everyone playing at once, nobody waiting. The timer runs out and someone screams "I HAD THAT ONE" when you read your list. The scoring system, where common words cancel out, means the real game is finding words nobody else spotted. It rewards creative weirdness. No downtime. Everyone is always engaged. Always panicking. Always having a good time, or at least an intense time.

Scrabble turns can get awkward. That silence while someone stares at their tiles for four minutes is hard to fill. In Boggle the silence lasts three minutes, and everybody is busy.

For game night with friends who don't play word games regularly? Boggle, every time. For a date night where you both think vocabulary is attractive? Scrabble. I will not elaborate.`,
      },
      {
        title: 'What research says about Scrabble players',
        content: `There is real research on competitive Scrabble players. It says something interesting about how they read words, and much less about what a casual game does for anyone else.

[A study of competitive players](https://doi.org/10.3758/s13421-011-0137-5) found that experts lean less on a word's meaning and more on its form when they decide whether something is a word. Where they beat other people was in Scrabble skills such as anagramming.

[A brain-imaging study](https://doi.org/10.1016/j.cortex.2015.03.015) compared 12 Scrabble experts with 12 non-experts. While recognizing words, the experts relied on regions linked to working memory and visual perception, and not on the ones usually associated with retrieving meaning.

The skill also seems to stay where it was trained. In [a test that used symbols instead of letters](https://doi.org/10.3389/fnhum.2016.00564), Scrabble experts were no faster and no more accurate than the comparison group, despite years of practice.

Those studies were about Scrabble, so they can't tell you anything about Boggle, and none of them shows that a word game protects your memory. What you can notice at the table is simpler. Scrabble asks you to plan, weigh a position and balance your rack. Boggle asks you to scan, connect and decide before the sand runs out. Pick the one that sounds like more fun tonight.`,
      },
      {
        title: 'The skill ceiling and why it matters',
        content: `Scrabble has a very high skill ceiling. Top players memorize enormous tournament word lists, often without bothering to learn what the words mean. They study tile probabilities, opening moves, rack balancing and endgame technique. The gap between someone who plays on weekends and someone who has memorized the word list is basically a different sport, because the expert sees the board in terms of probability and positioning.

Boggle's skill ceiling is real but different. You can get better at it by working through the grid methodically instead of randomly, learning common letter clusters, and checking every direction from a promising letter. But every shake is random, which means a weaker player can occasionally beat a stronger one if the grid falls right.

This is why I think Boggle is better for casual play. Scrabble against someone who's way better than you can be brutal, because you fall far behind and there's nothing left to do about it. Boggle against someone better still leaves you the chance of finding a word they missed, and that keeps the underdog interested.

For competitive play, Scrabble's depth is hard to match, and it has the clubs and world championships to show for it. For people who just want to enjoy a word game with friends, accessibility matters more than the ceiling.`,
      },
      {
        title: 'Digital versions: where it gets messy',
        content: `Scrabble's mobile license passed from Electronic Arts to Scopely, which launched Scrabble GO in 2020. Scopely's own page advertises [boosts called Hint, Upgrade, Word Spy and Vortex](https://www.scopely.com/en/games/scrabble-go). To my taste, that is selling shortcuts to a game that's only fun because it's hard.

Words With Friends is close to Scrabble with a different board layout, and it sells help too: [power-ups such as Word Radar, Word Clue and Swap+ can be bought during a game](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). I don't want a hint about where my next word goes. Finding it is the game.

Boggle's digital history is messier. Ruzzle took the swipe-a-grid idea to phones and had a moment around 2013. Zynga's Scramble With Friends was later renamed Word Streak, and in 2017 Zynga released a licensed Boggle With Friends. There are plenty of other grid games that borrow the idea without the name.

My biased view is that both games lose something when an app sells you a way around the hard part. Before you commit to one, check what it charges for.`,
      },
      {
        title: 'Cost and accessibility',
        content: `What does it take to play Scrabble? The box costs a bit more than Boggle and lasts for decades. You need at least one other person who's willing to sit still for an hour. The barrier to entry is medium: you need to know enough words to form them on a board, and you need patience.

What does it take to play Boggle? It's usually the cheaper box, and it works with as many people as can see the tray. Past six or so it gets chaotic, in a good way. The barrier to entry is low: if you can spell three-letter words, you can play.

Is digital Scrabble free? Scrabble GO is free to download, with ads and in-app purchases.

Digital Boggle comes in many versions, official and not. Look at two things before you settle on one: how many ads it shows, and whether it sells extra time.

Winner on pure accessibility: Boggle. Lower cost, lower skill barrier, more players, less time. You can explain the rules in under a minute.`,
      },
      {
        title: 'Which one should you actually play?',
        content: `I'm not going to cop out and say "both." I mean, you should play both. But if you held my feet to the fire:

Play Scrabble if you want depth. If you want a game you can study and improve at for years. If you enjoy the chess-like satisfaction of a perfectly placed seven-letter word across a triple-word score. If you have one reliable opponent who won't rage-quit when you pull it off.

Play Boggle if you want intensity. If you want a game that feels like a race. If you're playing with a group. If you have 10 minutes, not an hour. If you want everyone at the table busy at the same time instead of watching one person think.

The real answer is that Boggle and Scrabble aren't competitors. They're complementary. One is a sprint, the other is a marathon. Both will have you thinking about words, and both can start arguments at family gatherings. Both are worth your time.`,
      },
    ],
    backToBlog: 'Back to Blog',
    playDaily: 'Try the Daily Challenge',
    startPracticing: 'Play Now',
  },
  he: {
    title: 'בוגל מול סקראבל: ההשוואה הכנה שאף אחד לא ביקש',
    subtitle: 'שני ענקי משחקי המילים. אחד כאוטי, אחד אסטרטגי. מי מנצח בערב משחקים?',
    category: 'השוואות',
    readTime: '12 דקות קריאה',
    authorName: 'נרד המילים',
    authorBio: 'בונה את LexiClash, משחק מילים על לוח אותיות, ויש לו דעות נחרצות על שתי הקלאסיקות האלה.',
    sections: [
      {
        content: `כל משפחה שמשחקת משחקי מילים מגיעה לוויכוח הזה במוקדם או במאוחר.

צד אחד אומר שסקראבל הוא משחק המילים "האמיתי" ובוגל הוא "סתם טריק למסיבות". הצד השני אומר שסקראבל מתגמל רק את מי ששינן רשימה של מילים בנות שתי אותיות. מישהו מציע שש-בש, ואף אחד לא מנצח באותו ערב.

בוגל מול סקראבל זה הקוקה-קולה מול פפסי של משחקי המילים, רק ששני המשקאות טובים והוויכוח מעניין יותר. מתחת לפני השטח אלה שני משחקים שונים לגמרי: אחד נותן לכם את כל הזמן שבעולם ומבקש לתכנן, והשני נותן שלוש דקות ומבקש להסתכל.

גילוי נאות: אני בונה את LexiClash, משחק על לוח אותיות בסגנון בוגל, אז קחו את הדעות שלי בהתאם.`,
      },
      {
        title: 'היסטוריה קצרה ודרמטית במקצת',
        content: `סקראבל הגיע ראשון. האדריכל אלפרד מושר באטס פיתח אותו בתקופת השפל הגדול, מתוך משחק מוקדם יותר שלו בשם "לקסיקו" (תודה לאל שהשם השתנה). ב-1948 ג'יימס ברונוט הוציא אותו לשוק, ומאז [נמכרו בערך 150 מיליון ערכות, ויש לו מהדורות ביותר מ-30 שפות](https://en.wikipedia.org/wiki/Scrabble). יש טורנירים בינלאומיים עם פרסי כסף ושחקנים שלומדים רשימות מילים במשך שנים. אני מכבד את רמת המחויבות הזו.

בוגל הופיע בתחילת שנות השבעים, המצאה של אלן טורוף בהוצאת פרקר ברדרס. הוא היה האח הצעיר המורד: בלי לוח ובלי אריחים לסדר בזהירות, רק מגש קוביות שמנערים כאילו כועסים על האלף-בית וטיימר של שלוש דקות. בזמן ששחקני סקראבל מחשבים ניקוד על משבצות של מילה משולשת, שחקני בוגל משרבטים מילים הכי מהר שהם יכולים.

שני המשחקים שרדו את המהפכה הדיגיטלית. שניהם הולידו אינספור חיקויים. אבל יש להם גישות שונות לחלוטין לשאלה מה בכלל משחק מילים צריך להיות.`,
      },
      {
        title: 'המשחקיות: שחמט מול שחמט בזק',
        content: `הנה ההבדל המרכזי, והוא חשוב יותר מכל דבר אחר.

סקראבל הוא אסטרטגיה מבוססת תורות. מקבלים שבע אותיות. בוהים בהן. מסדרים אותן מחדש על המעמד כמו שפותרים פאזל. שוקלים את מצב הלוח, את האותיות שנותרו, את המהלכים הצפויים של היריב. שמים מילה אחת. ואז מחכים. משחק סקראבל אחד לוקח 45 דקות עד שעה.

בוגל הוא כאוס בזמן אמת. כולם בוהים באותו לוח של 16 אותיות בו-זמנית. יש לכם שלוש דקות. מצאו כל מילה שאתם יכולים. עכשיו. אין סדר תורות. אין המתנה. יש רק רחש של עטים על נייר ופאניקה שקטה.

סקראבל מתגמל עומק של אוצר מילים ומיקום אסטרטגי. בוגל מתגמל מהירות, זיהוי דפוסים והתמצאות בלוח. שניהם משחקי מילים, והם מרגישים כמו שתי פעילויות שונות.`,
      },
      {
        title: 'החוויה החברתית',
        content: `כאן המשחקים באמת מתפצלים.

סקראבל הוא משחק לשניים עד ארבעה, אבל בכנות, הוא במיטבו כדו-קרב. אתם ועוד בן אדם אחד, שקועים בקרב אינטלקטואלי איטי. יש עקיצות, אבל מתוחכמות. "אה, בזבזת ג'וקר על מילה של שתי אותיות? אמיץ." אם מפסידים, יודעים בדיוק מי ניצח ואיך.

בוגל הוא משחק מסיבות שלובש תחפושת של משחק מילים. שישה אנשים סביב השולחן, כולם משחקים בו-זמנית, אף אחד לא מחכה, הטיימר נגמר ומישהו צורח "היה לי את זה!" כשקוראים את הרשימה. שיטת הניקוד, שבה מילים משותפות מתבטלות, אומרת שהמשחק האמיתי הוא למצוא מילים שאף אחד אחר לא מצא.

לערב משחקים עם חברים שלא משחקים משחקי מילים בקביעות? בוגל, בלי שאלה. לדייט שבו שניכם חושבים שאוצר מילים זה סקסי? סקראבל.`,
      },
      {
        title: 'הגרסאות הדיגיטליות',
        content: `שני המשחקים עברו לדיגיטל, ופה הדברים מסתבכים.

הרישיון לסקראבל בנייד עבר מ-Electronic Arts ל-Scopely, שהשיקה את Scrabble GO ב-2020. בעמוד הרשמי היא מפרסמת [בוסטים בשם Hint, Upgrade, Word Spy ו-Vortex](https://www.scopely.com/en/games/scrabble-go). לטעמי זו מכירה של קיצורי דרך במשחק שכיף בו רק כי הוא קשה.

Words With Friends דומה מאוד לסקראבל עם לוח אחר, וגם הוא מוכר עזרה: [אפשר לקנות באמצע משחק פאוור-אפים כמו Word Radar, Word Clue ו-Swap+](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). אני לא רוצה רמז איפה המילה הבאה שלי. למצוא אותה זה המשחק.

ההיסטוריה הדיגיטלית של בוגל מבולגנת יותר. Ruzzle היה פופולרי סביב 2013. המשחק Scramble With Friends של Zynga קיבל אחר כך את השם Word Streak, וב-2017 היא הוציאה את Boggle With Friends ברישיון רשמי.

יש גם את LexiClash, שאותו אני בונה: מולטיפלייר בזמן אמת, אתגרים יומיים, כמה מצבי משחק, ובלי pay-to-win.`,
      },
      {
        title: 'מה המחקר אומר על שחקני סקראבל',
        content: `יש מחקר אמיתי על שחקני סקראבל תחרותיים. הוא מספר משהו מעניין על הדרך שבה הם קוראים מילים, והרבה פחות על מה שמשחק מזדמן עושה לכל השאר.

[מחקר על שחקנים תחרותיים](https://doi.org/10.3758/s13421-011-0137-5) מצא שכשהם מחליטים אם משהו הוא מילה, מומחים נשענים פחות על המשמעות ויותר על הצורה שלה. היתרון שלהם היה במיומנויות של סקראבל, כמו פתרון אנגרמות. [מחקר דימות מוחי](https://doi.org/10.1016/j.cortex.2015.03.015) השווה 12 מומחי סקראבל ל-12 אנשים שאינם מומחים: בזמן זיהוי מילים המומחים נעזרו באזורים שקשורים לזיכרון עבודה ולתפיסה חזותית, ולא באלה שקשורים בדרך כלל לשליפת משמעות.

נראה גם שהמיומנות נשארת במקום שבו התאמנו. [במבחן עם סמלים במקום אותיות](https://doi.org/10.3389/fnhum.2016.00564) המומחים לא היו מהירים יותר או מדויקים יותר מקבוצת ההשוואה, למרות שנים של אימון.

המחקרים האלה עסקו בסקראבל, אז אין בהם תשובה לגבי בוגל, ואף אחד מהם לא מראה שמשחק מילים שומר על הזיכרון. מה שמרגישים ליד השולחן פשוט יותר: סקראבל מבקש לתכנן, ובוגל מבקש לסרוק ולהחליט לפני שהחול נגמר. תבחרו את מה שנשמע לכם כיף יותר הערב.`,
      },
      {
        title: 'תקרת המיומנות',
        content: `לסקראבל יש תקרת מיומנות גבוהה מאוד. שחקנים מובילים משננים רשימות ענק של מילים לטורנירים, והרבה פעמים בלי ללמוד מה המילים אומרות. הם לומדים גם הסתברויות של חלוקת אותיות. הפער בין שחקן מזדמן לשחקן תחרותי עצום.

תקרת המיומנות של בוגל אמיתית אבל שונה. אפשר בהחלט להשתפר בזיהוי דפוסים. אבל האקראיות בכל ניעור אומרת ששחקן חלש יכול לפעמים לנצח מומחה אם הלוח נופל נכון.

זו בעיניי הסיבה שבוגל טוב יותר למשחק קז'ואלי. סקראבל נגד מישהו טוב בהרבה יכול להיות אכזרי. בבוגל, גם נגד שחקן חזק, עדיין אפשר למצוא מילה שהוא פספס.`,
      },
      {
        title: 'עלות ונגישות',
        content: `סקראבל פיזי עולה בדרך כלל קצת יותר מבוגל ומחזיק עשרות שנים. צריך לפחות עוד בן אדם אחד שמוכן לשבת שעה. סף הכניסה בינוני.

בוגל פיזי הוא בדרך כלל הקופסה הזולה מבין השתיים, ומתאים לכל מי שרואה את המגש. סף הכניסה נמוך: אם אתם יודעים לאיית מילים בנות שלוש אותיות, אתם יכולים לשחק.

בגרסאות הדיגיטליות כדאי לבדוק שני דברים לפני שמתחייבים: כמה פרסומות יש, והאם מוכרים שם יתרון במשחק. LexiClash, שאני בונה, לא מוכר יתרון במשחקים חיים.

מנצח בנגישות טהורה: בוגל. עלות נמוכה יותר, סף מיומנות נמוך יותר, יותר שחקנים, פחות זמן.`,
      },
      {
        title: 'אז במה לשחק?',
        content: `אני לא מתכוון להגיד "בשניהם." כלומר, כן תשחקו בשניהם. אבל אם מכריחים אותי:

תשחקו סקראבל אם אתם רוצים עומק. משחק שאפשר ללמוד ולהשתפר בו שנים. אם נהנים מהסיפוק השחמטי של מילה בת שבע אותיות על משבצת ניקוד משולש.

תשחקו בוגל אם אתם רוצים עוצמה. משחק שמרגיש כמו מרוץ. אם משחקים בקבוצה. אם יש לכם 10 דקות, לא שעה.

תשחקו ב-LexiClash אם אתם רוצים את שתי החוויות באריזה מודרנית. אתגרים יומיים, מולטיפלייר בזמן אמת, מצבי משחק מגוונים. בלי pay-to-win.

התשובה האמיתית: בוגל וסקראבל לא מתחרים. הם משלימים. אחד ספרינט, השני מרתון. שניהם שווים את הזמן שלכם.`,
      },
      {
        title: 'שאלות נפוצות',
        content: `האם בוגל קשה יותר מסקראבל?
קשה אחרת. בסקראבל קשה יותר להגיע לשליטה מלאה, ובבוגל קשה יותר לתפקד תחת לחץ. קל יותר להתחיל עם בוגל, ולסקראבל יש יותר מה ללמוד לאורך שנים.

האם בוגל או סקראבל באמת עושים אתכם חכמים יותר?
אין לי הוכחה לזה. המחקרים על מומחי סקראבל מצאו יתרון במיומנויות של המשחק עצמו, כמו פתרון אנגרמות, ולא במבחן דומה עם סמלים. תשחקו כי זה כיף.

איפה אפשר לשחק אונליין בחינם?
אני בונה את LexiClash, אז אני משוחד: זה משחק חינמי על לוח אותיות בסגנון בוגל, עם מולטיפלייר בזמן אמת, וגם בעברית.

האם סקראבל טוב ללימוד שפה?
הוא יכול להיות תרגול נחמד למילים שכבר פגשתם, כי צריך לחשוב על איות ועל מבנה של מילים. אם אתם לומדים שפה, חפשו במילון כל מילה חדשה, כי המשחק לא יסביר לכם מה היא אומרת.`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    playDaily: 'נסו את האתגר היומי',
    startPracticing: 'שחקו עכשיו',
  },

  sv: {
    title: 'Boggle vs Scrabble: Den ärliga uppgörelsen ingen bad om',
    subtitle: 'Två ordspelsgiganter. En kaotisk, en strategisk. Vilken förtjänar din fredagskväll?',
    category: 'Jämförelser',
    readTime: '12 min läsning',
    authorName: 'Ordnörden',
    authorBio: 'Bygger LexiClash, ett ordspel på ett bokstavsrutnät, och har starka åsikter om båda klassikerna.',
    sections: [
      {
        content: `Varje familj som spelar ordspel hamnar förr eller senare i det här bråket.

Ena sidan säger att Scrabble är det "riktiga" ordspelet och att Boggle "bara är ett partytrick". Andra sidan säger att Scrabble bara belönar den som pluggat in en lista med tvåbokstavsord. Någon föreslår Yatzy, och ingen vinner den kvällen.

Boggle mot Scrabble är ordspelens Coca-Cola mot Pepsi, förutom att båda dryckerna är goda och debatten är roligare. I grunden är det två helt olika spel: det ena ger dig all tid du behöver och ber dig planera, det andra ger dig tre minuter och ber dig titta noga.

För öppenhetens skull: jag bygger LexiClash, ett rutnätsspel i samma stil som Boggle, så väg in det när du läser mina åsikter.`,
      },
      {
        title: 'En kort, lagom dramatisk historia',
        content: `Scrabble kom först. Arkitekten Alfred Mosher Butts tog fram det under den stora depressionen, med utgångspunkt i ett tidigare spel som han kallade "Lexiko" (tack gode gud att de bytte namn). James Brunot gav ut det 1948, och sedan dess har det [sålts i ungefär 150 miljoner exemplar och getts ut på över 30 språk](https://en.wikipedia.org/wiki/Scrabble). Det finns internationella turneringar med prispengar och spelare som studerar ordlistor i åratal. Jag respekterar den nivån av engagemang.

Boggle dök upp i början av 1970-talet, uppfunnet av Allan Turoff och utgivet av Parker Brothers. Det var det rebelliska yngre syskonet. Inget bräde och inga brickor att placera försiktigt, bara en låda med tärningar som man skakar som om man är arg på alfabetet och en timer på tre minuter.

Båda spelen överlevde den digitala revolutionen, och båda har fått många efterapare. Men de har helt olika syn på vad ett ordspel ska vara. I Sverige är många dessutom uppvuxna med Alfapet, som bygger på samma idé som Scrabble.`,
      },
      {
        title: 'Spelmekanik: schack mot blixtschack',
        content: `Här är kärnskillnaden, och den betyder mer än allt annat.

Scrabble är turbaserad strategi. Du får sju brickor. Du stirrar på dem. Du flyttar runt dem på stället som om du löser ett pussel. Du väger in läget på brädet, brickorna som är kvar och motståndarens troliga drag. Du lägger ett ord. Sedan väntar du. En Scrabble-match tar 45 minuter till en timme.

Boggle är kaos i realtid. Alla stirrar på samma 16-bokstavs-rutnät samtidigt. Du har tre minuter. Hitta varje ord du kan. Kör. Det finns ingen turordning. Det finns ingen väntan. Det finns bara ljudet av pennor som raspar och den tysta paniken när sanden rinner ut.

Scrabble belönar ett djupt ordförråd och strategisk placering. Boggle belönar snabbhet, mönsterigenkänning och överblick. Båda är ordspel, men de känns som två olika aktiviteter.`,
      },
      {
        title: 'Den sociala upplevelsen',
        content: `Här skiljer sig spelen verkligen åt.

Scrabble är ett spel för två till fyra, men jag tycker att det är bäst som duell. Du och en annan person, låsta i en långsam intellektuell kamp, gärna med kaffe och kanelbullar bredvid brädet. Förlorar du så vet du exakt vem som slog dig och hur.

Boggle är ett partyspel förklätt som ordspel. Sex personer runt bordet, alla spelar samtidigt, ingen väntar, timern tar slut och någon skriker "DEN HADE JAG OCKSÅ!" när du läser din lista. Poängsystemet där gemensamma ord tar ut varandra betyder att det riktiga spelet är att hitta ord ingen annan såg.

För spelkväll med vänner som inte spelar ordspel regelbundet? Boggle, varje gång. För en mysig kväll där ni båda tycker att ordförråd är attraktivt? Scrabble.`,
      },
      {
        title: 'Digitala versioner',
        content: `Båda spelen har blivit digitala, och här blir det komplicerat.

Mobillicensen för Scrabble gick från Electronic Arts till Scopely, som lanserade Scrabble GO 2020. På sin egen sida gör Scopely reklam för [boostar som heter Hint, Upgrade, Word Spy och Vortex](https://www.scopely.com/en/games/scrabble-go). För mig är det att sälja genvägar i ett spel som bara är roligt för att det är svårt.

Words With Friends ligger nära Scrabble med en annan brädlayout, och även där säljs hjälp: [power-ups som Word Radar, Word Clue och Swap+ går att köpa mitt under ett parti](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). Jag vill inte ha en ledtråd om var mitt nästa ord ska ligga. Att hitta det är själva spelet.

Boggles digitala historia är rörigare. Ruzzle var stort runt 2013. Zyngas Scramble With Friends bytte senare namn till Word Streak, och 2017 släppte Zynga Boggle With Friends på licens.

Sedan finns LexiClash, som jag själv bygger: multiplayer i realtid, dagliga utmaningar och flera spellägen, på svenska och utan pay-to-win.`,
      },
      {
        title: 'Vad forskningen säger om Scrabble-spelare',
        content: `Det finns riktig forskning om tävlingsspelare i Scrabble. Den säger något intressant om hur de läser ord, och betydligt mindre om vad ett vanligt parti gör för oss andra.

[En studie av tävlingsspelare](https://doi.org/10.3758/s13421-011-0137-5) fann att experter lutar sig mindre mot ordets betydelse och mer mot dess form när de avgör om något är ett ord. Försprånget gällde Scrabble-färdigheter, till exempel att lösa anagram. [En hjärnavbildningsstudie](https://doi.org/10.1016/j.cortex.2015.03.015) jämförde 12 Scrabble-experter med 12 personer som inte var experter: när de kände igen ord använde experterna områden som hör ihop med arbetsminne och visuell perception, inte dem som brukar kopplas till ordens betydelse.

Färdigheten verkar också stanna där den tränats. I [ett test med symboler i stället för bokstäver](https://doi.org/10.3389/fnhum.2016.00564) var experterna varken snabbare eller säkrare än jämförelsegruppen, trots åratal av övning.

Studierna handlade om Scrabble, så de säger ingenting om Boggle, och ingen av dem visar att ett ordspel skyddar minnet. Det du märker vid bordet är enklare: Scrabble ber dig planera, Boggle ber dig leta och bestämma dig innan sanden rinner ut. Välj det som låter roligast i kväll.`,
      },
      {
        title: 'Skicklighetstaket',
        content: `Scrabble har ett väldigt högt skicklighetstak. Toppspelare lär sig enorma ordlistor för tävling utantill, ofta utan att bry sig om vad orden betyder. Gapet mellan en hobbyspelare och en tävlingsspelare är enormt.

Boggles skicklighetstak är verkligt men annorlunda. Man kan definitivt bli bättre på mönsterigenkänning. Men slumpmomentet i varje skakning betyder att även en svagare spelare ibland kan slå en expert.

Det är därför jag tycker att Boggle passar bättre för avslappnat spel. Scrabble mot någon som är mycket bättre kan bli brutalt. I Boggle kan du fortfarande hitta ett ord som den bättre spelaren missade.`,
      },
      {
        title: 'Kostnad och tillgänglighet',
        content: `Fysiskt Scrabble (eller Alfapet) kostar oftast lite mer än Boggle och håller i årtionden. Du behöver minst en person till som är villig att sitta still i en timme.

Fysiskt Boggle brukar vara den billigare lådan av de två, och alla som ser tärningarna kan vara med.

För de digitala versionerna är det två saker att kolla innan du bestämmer dig: hur mycket reklam du får, och om det går att köpa fördelar. LexiClash, som jag bygger, säljer inga fördelar i livematcher.

Vinnare på ren tillgänglighet: Boggle. Lägre kostnad, lägre tröskel, fler spelare, mindre tidsåtgång.`,
      },
      {
        title: 'Så vilket ska du spela?',
        content: `Jag tänker inte ducka och säga "båda". Alltså, du bör spela båda. Men om du tvingar mig:

Spela Scrabble om du vill ha djup. Om du vill ha ett spel du kan studera och bli bättre på i åratal. Om du njuter av den schackliknande tillfredsställelsen av ett perfekt placerat sjubokstavsord.

Spela Boggle om du vill ha intensitet. Om du vill ha ett spel som känns som ett lopp. Om ni är ett gäng. Om du har 10 minuter, inte en timme.

Spela LexiClash om du vill ha båda upplevelserna i ett modernt paket. Dagliga utmaningar, realtidsmultiplayer, flera spellägen. Inget pay-to-win. Och på svenska.

Det riktiga svaret: Boggle och Scrabble är inte konkurrenter. De kompletterar varandra. Det ena är en sprint, det andra ett maraton. Båda är värda din tid.`,
      },
      {
        title: 'Vanliga frågor',
        content: `Är Boggle svårare än Scrabble?
Svårt på olika sätt. Scrabble är svårare att bemästra, och Boggle är svårare att prestera i under press. Boggle är lättare att börja med, medan Scrabble ger mer att lära sig under många år.

Kan Boggle eller Scrabble göra dig smartare?
Det har jag inget belägg för. Studierna av Scrabble-experter fann ett försprång i spelets egna färdigheter, som anagram, men inte i ett liknande test med symboler. Spela för att det är kul.

Var kan man spela gratis online?
Jag bygger LexiClash, så jag är partisk: det är ett gratis rutnätsspel i Boggle-stil med multiplayer i realtid, även på svenska.

Är Scrabble bra för språkinlärning?
Det kan vara trevlig övning på ord du redan har mött, eftersom du måste tänka på stavning och hur ord är uppbyggda. Slå upp nya ord i en ordbok, för spelet förklarar inte vad de betyder.`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    playDaily: 'Prova dagens utmaning',
    startPracticing: 'Spela nu',
  },

  ja: {
    title: 'ボグル vs スクラブル：誰も頼んでいない正直対決',
    subtitle: '言葉ゲーム界の二大巨頭。一方はカオス、もう一方は戦略。金曜の夜にふさわしいのは？',
    category: '比較',
    readTime: '12分で読める',
    authorName: 'ワードオタク',
    authorBio: '文字グリッドのワードゲーム「LexiClash」を開発中。この二つの名作にはどちらも強い意見あり。',
    sections: [
      {
        content: `言葉ゲームを遊ぶ家族なら、いつかは必ずこの論争になります。

一方は「スクラブルこそ"本物"の言葉ゲームで、ボグルは"ただのパーティー芸"」と言います。もう一方は「スクラブルは2文字の単語リストを暗記した人が勝つだけ」と言い返します。誰かがUNOを出してきて、その夜は誰も勝ちません。

ボグル対スクラブルは、言葉ゲーム界のコーラ対ペプシです。ただし、どちらの飲み物もおいしくて、議論のほうがずっと面白い。中身はまったく違うゲームで、片方は好きなだけ時間をかけて計画するゲーム、もう片方は3分間でとにかく見つけるゲームです。

先にお断りしておくと、私はボグルに近いグリッド型ゲーム「LexiClash」を作っています。その前提で読んでください。`,
      },
      {
        title: 'ちょっとドラマチックな歴史',
        content: `スクラブルが先でした。建築家のアルフレッド・モシャー・バッツが大恐慌の時代に、「レキシコ」という自作のゲームをもとに考案しました（名前を変えてくれてよかった）。1948年にジェームズ・ブルノーが商品化し、これまでに[約1億5千万セットが売れ、30以上の言語版があります](https://en.wikipedia.org/wiki/Scrabble)。賞金付きの国際大会もあり、何年も単語リストを勉強する選手もいます。その熱意は尊敬します。

ボグルは1970年代の初めに登場しました。アラン・トゥロフが考案し、パーカー・ブラザーズが発売した、反抗的な弟分です。ボードも、丁寧に並べるタイルもありません。あるのは、アルファベットに怒っているかのように振るダイスのトレイと、3分間のタイマーだけです。

しりとりに慣れている人なら、「限られた時間で言葉を見つける」というボグルの感覚は意外と馴染みやすいかもしれません。どちらのゲームも、英語の単語に触れるきっかけとしても楽しめます。

両ゲームともデジタル革命を生き延びました。しかし、「言葉ゲームとは何か」という問いへの答えが、まるで違います。`,
      },
      {
        title: 'ゲームプレイ：将棋 vs 早指し将棋',
        content: `核心的な違いはここで、これが何より重要です。

スクラブルはターン制の戦略ゲームです。7枚のタイルを受け取り、じっと見つめ、パズルを解くように並べ替えます。盤面の状態、残りのタイル、相手の次の手を考えて、単語を一つ置く。そして待ちます。1ゲームは45分から1時間ほどです。

ボグルは、全員が同時に動くにぎやかなゲームです。同じ16文字のグリッドを一斉に見つめ、3分間で見つけられるだけの単語を探します。順番も待ち時間もありません。聞こえるのは鉛筆の走る音だけで、砂時計の砂が減るにつれて静かに焦りが広がります。

スクラブルで報われるのは、語彙の深さと戦略的な配置です。ボグルで報われるのは、速さと、盤面からパターンを見つける力です。同じ言葉のゲームなのに、遊んでいる感覚はまるで違います。スクラブルが将棋なら、ボグルは地震の最中にやる早指し将棋です。`,
      },
      {
        title: 'ソーシャル体験',
        content: `ここで両ゲームは本当に分かれます。

スクラブルは2〜4人用ですが、1対1の勝負がいちばん面白いと思います。相手と二人で、じっくり知恵比べ。負けたときは、誰にどう負けたかがはっきり分かります。

ボグルは言葉ゲームの皮をかぶったパーティーゲームです。たとえば6人でテーブルを囲めば、全員が同時に遊び、誰も待ちません。タイマーが切れると誰かが「それ私も書いた！」と叫びます。同じ単語は打ち消し合うルールなので、ほかの誰も見つけていない単語を探すのが本当の勝負です。忘年会や新年会にも向いています。

言葉ゲームを普段やらない友達との集まり？ボグル一択。語彙力が魅力的だと思う二人でのデート？スクラブル。`,
      },
      {
        title: 'デジタル版：良い点、悪い点、課金圧力',
        content: `どちらのゲームもデジタル化されましたが、ここから話がややこしくなります。

スクラブルのモバイル版ライセンスはElectronic ArtsからScopelyに移り、2020年に「Scrabble GO」が始まりました。Scopelyの公式ページには[Hint、Upgrade、Word Spy、Vortexというブースト](https://www.scopely.com/en/games/scrabble-go)が載っています。難しいからこそ楽しいゲームで近道を売るのは、個人的には好みではありません。

Words With Friendsは、スクラブルに近いゲームで、盤面の配置が違います。こちらも[Word Radar、Word Clue、Swap+などのパワーアップを対局中に購入できます](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/)。次の単語を置く場所のヒントは欲しくありません。それを見つけるのがゲームなので。

ボグルのデジタル史はもっと入り組んでいます。Ruzzleは2013年ごろに流行しました。Zyngaの「Scramble With Friends」はのちに「Word Streak」と改名され、2017年には正式ライセンスの「Boggle With Friends」が出ました。

そして、私が作っているLexiClashがあります。リアルタイムのマルチプレイ、デイリーチャレンジ、複数のゲームモードがあり、課金で有利になる仕組みはなく、日本語でも遊べます。`,
      },
      {
        title: 'スクラブル選手の研究で分かっていること',
        content: `競技スクラブルの選手については、きちんとした研究があります。選手が単語をどう読んでいるかについては興味深い結果ですが、普通に遊ぶ人への効果についてはあまり分かりません。

[競技プレイヤーを調べた研究](https://doi.org/10.3758/s13421-011-0137-5)では、熟練者はある文字列が単語かどうかを判断するとき、意味よりも形に頼っていました。差が出たのは、アナグラムを解くといったスクラブル特有の技能です。[脳画像の研究](https://doi.org/10.1016/j.cortex.2015.03.015)では、熟練者12人とそうでない12人を比べました。単語を見分けるとき、熟練者は意味の検索に関わる領域ではなく、ワーキングメモリや視覚に関わる領域を使っていました。

その技能は、ほかにはあまり広がらないようです。[文字の代わりに記号を使ったテスト](https://doi.org/10.3389/fnhum.2016.00564)では、何年も練習を積んだ熟練者でも、比較グループより速くも正確でもありませんでした。

どれもスクラブルの研究なので、ボグルについては何も言えません。言葉ゲームが記憶力を守ると示した研究でもありません。テーブルで感じる違いはもっと単純です。スクラブルは計画するゲーム、ボグルは砂が落ちきる前に見つけて決めるゲーム。今夜楽しそうなほうを選んでください。`,
      },
      {
        title: 'どこまで上達できるか',
        content: `スクラブルの上達の余地はとても大きいです。トッププレイヤーは大会用の膨大な単語リストを、意味は気にせず覚えることも珍しくありません。タイルの確率も研究します。気軽に遊ぶ人と競技プレイヤーの差は巨大です。

ボグルにも上達の余地はありますが、性質が違います。グリッドを順序立てて調べたり、よくある文字の並びを覚えたりすれば、確実にうまくなります。ただ、盤面は振るたびに変わるので、並びによっては弱い人が強い人に勝つこともあります。

だから、気軽に遊ぶならボグルのほうが向いていると思います。はるかに上手い人とのスクラブルは、なかなか残酷です。ボグルなら、上手い人が見逃した単語を見つけられるかもしれません。`,
      },
      {
        title: '値段と始めやすさ',
        content: `ボードゲーム版のスクラブルは、たいていボグルより少し高めですが、何十年も遊べます。1時間つき合ってくれる人が少なくとも一人必要です。始めやすさは中くらい。

ボグルの箱は、たいてい二つのうち安いほうです。トレイが見える人なら何人でも参加できます。3文字の単語がつづれれば遊べるので、ハードルは低めです。

デジタル版は、決める前に二つ確認しましょう。広告がどれくらい出るか、そして時間の延長のような有利になるものを売っているかどうか。私が作っているLexiClashは、ライブ対戦で有利になるアイテムを売っていません。

始めやすさだけで選ぶならボグルの勝ちです。値段が安く、必要な語彙も少なく、大人数で遊べて、時間もかかりません。`,
      },
      {
        title: 'どちらを遊ぶべき？',
        content: `「両方」と答えて逃げるつもりはありません。もちろん両方遊ぶのがいちばんですが、どうしても選べと言われたら、こう答えます。

深さが欲しいならスクラブル。何年も研究して上達していけるゲームです。トリプルワードスコアに7文字の単語をぴたりと置く、将棋の妙手のような満足感を味わいたい人に向いています。

勢いが欲しいならボグル。競走のように感じるゲームです。グループで遊ぶとき。空いている時間が1時間ではなく10分のとき。

グリッド型のゲームをブラウザで遊びたいなら、私が作っているLexiClashもあります。デイリーチャレンジやリアルタイムのマルチプレイなど複数のモードがあり、課金で勝てる仕組みはなく、日本語でも遊べます。

本当のところ、ボグルとスクラブルは競い合う相手ではなく、補い合う関係です。一方は短距離走、もう一方はマラソン。どちらも時間をかけて遊ぶ価値があります。`,
      },
      {
        title: 'よくある質問',
        content: `ボグルはスクラブルより難しい？
難しさの種類が違います。極めるのが難しいのはスクラブル、プレッシャーの中で力を出すのが難しいのはボグルです。始めやすいのはボグルで、スクラブルは長く学び続けられます。

ボグルやスクラブルで本当に頭が良くなる？
そう言える根拠は持っていません。スクラブル熟練者の研究で差が出たのはアナグラムのようなゲーム自体の技能で、記号を使った似たテストでは差がありませんでした。楽しいから遊ぶ、で十分です。

無料でオンラインで遊べるのは？
LexiClashを作っているのは私なので、ひいき目があります。リアルタイムのマルチプレイができる無料のボグル系ゲームで、日本語にも対応しています。

スクラブルは英語学習に良い？
つづりや単語の成り立ちを考えるので、一度出会った単語のよい練習になります。ただ、ゲームは意味を教えてくれません。新しい単語は辞書で調べましょう。`,
      },
    ],
    backToBlog: 'ブログに戻る',
    playDaily: 'デイリーチャレンジを試す',
    startPracticing: '今すぐプレイ',
  },

  es: {
    title: 'Boggle vs Scrabble: La Comparación Honesta Que Nadie Pidió',
    subtitle: 'Dos titanes de los juegos de palabras. Uno caótico, otro estratégico. ¿Cuál merece tu viernes por la noche?',
    category: 'Comparativas',
    readTime: '12 min de lectura',
    authorName: 'El Nerd de las Palabras',
    authorBio: 'Desarrolla LexiClash, un juego de palabras sobre una cuadrícula de letras, y tiene opiniones firmes sobre estos dos clásicos.',
    sections: [
      {
        content: `Toda familia que juega a juegos de palabras acaba teniendo esta discusión.

Un bando dice que Scrabble es el juego de palabras "de verdad" y que Boggle es "solo un truco de fiesta". El otro dice que Scrabble solo premia a quien memoriza una lista de palabras de dos letras. Alguien propone jugar al dominó y esa noche no gana nadie.

Boggle vs Scrabble es el Coca-Cola vs Pepsi de los juegos de palabras, salvo que aquí las dos bebidas son buenas y el debate es más interesante. En el fondo son dos juegos muy distintos: uno te da todo el tiempo que necesites y te pide planificar; el otro te da tres minutos y te pide mirar bien.

Aviso de transparencia: yo desarrollo LexiClash, un juego de cuadrícula al estilo de Boggle, así que lee mis opiniones con eso en mente.`,
      },
      {
        title: 'Una historia breve y ligeramente dramática',
        content: `Scrabble llegó primero. El arquitecto Alfred Mosher Butts lo creó durante la Gran Depresión a partir de un juego suyo anterior llamado "Lexiko" (gracias a Dios cambiaron el nombre). James Brunot lo sacó al mercado en 1948, y desde entonces [se han vendido unos 150 millones de juegos, con ediciones en más de 30 idiomas](https://en.wikipedia.org/wiki/Scrabble). Hay torneos internacionales con premios en efectivo y jugadores que estudian listas de palabras durante años. Respeto ese nivel de compromiso.

Boggle apareció a principios de los años setenta, inventado por Allan Turoff y publicado por Parker Brothers. Era el hermano menor rebelde. Sin tablero y sin fichas que colocar con cuidado: solo una bandeja de dados que agitas como si estuvieras enojado con el alfabeto y un temporizador de tres minutos.

Los dos juegos sobrevivieron a la revolución digital y han tenido muchos imitadores, pero representan ideas muy diferentes de lo que debe ser un juego de palabras.`,
      },
      {
        title: 'Mecánica de juego: ajedrez vs ajedrez relámpago',
        content: `Aquí está la diferencia central, y pesa más que todo lo demás.

Scrabble es estrategia por turnos. Recibes siete fichas. Las miras fijamente. Las reorganizas en tu atril como si resolvieras un rompecabezas. Consideras el estado del tablero, las fichas restantes, los movimientos probables del oponente. Colocas una palabra. Luego esperas. Una partida de Scrabble dura entre 45 minutos y una hora.

Boggle es caos en tiempo real. Todos miran la misma cuadrícula de 16 letras a la vez. Tienes tres minutos. Encuentra todas las palabras que puedas. ¡Ya! No hay turnos. No hay espera. Solo el sonido de lápices garabateando y el pánico silencioso de ver la arena caer.

Scrabble premia un vocabulario profundo y la buena colocación. Boggle premia la velocidad, el reconocimiento de patrones y la visión del tablero. Los dos son juegos de palabras y, aun así, se sienten como dos actividades distintas.`,
      },
      {
        title: 'La experiencia social',
        content: `Aquí es donde los juegos se separan de verdad.

Scrabble es un juego para dos a cuatro, pero creo que es mejor como duelo. Tú y otra persona, encerrados en una batalla intelectual lenta. Hay pullas, pero sofisticadas. "Ah, ¿pones QUESO sin U? Qué valiente." Es íntimo. Si pierdes, sabes exactamente quién te venció y cómo.

Boggle es un juego de fiesta disfrazado de juego de palabras. Imagina a seis personas alrededor de la mesa: todas juegan a la vez, nadie espera, se acaba el tiempo y alguien grita "¡ESA LA TENÍA YO!" cuando lees tu lista. En una reunión familiar donde todos hablan al mismo tiempo, Boggle se siente como en casa.

¿Para una noche de juegos con amigos que no suelen jugar con palabras? Boggle, siempre. ¿Para una cita en la que a los dos les parece atractivo el vocabulario? Scrabble.`,
      },
      {
        title: 'Versiones digitales: lo bueno, lo malo y lo monetizado',
        content: `Ambos juegos se han digitalizado, y aquí las cosas se complican.

La licencia móvil de Scrabble pasó de Electronic Arts a Scopely, que lanzó Scrabble GO en 2020. En su propia página, Scopely anuncia [potenciadores llamados Hint, Upgrade, Word Spy y Vortex](https://www.scopely.com/en/games/scrabble-go). Para mi gusto, eso es vender atajos en un juego que solo es divertido porque es difícil.

Words With Friends se parece mucho a Scrabble con otro tablero, y también vende ayuda: [puedes comprar power-ups como Word Radar, Word Clue y Swap+ en plena partida](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). No quiero una pista de dónde va mi próxima palabra. Encontrarla es el juego.

La historia digital de Boggle es más desordenada. Ruzzle tuvo su momento hacia 2013. Scramble With Friends, de Zynga, pasó a llamarse Word Streak, y en 2017 la empresa lanzó Boggle With Friends con licencia oficial.

Y está LexiClash, que es el que yo desarrollo: multijugador en tiempo real, desafíos diarios y varios modos de juego, en español y sin pay-to-win.`,
      },
      {
        title: 'Qué dice la investigación sobre los jugadores de Scrabble',
        content: `Hay investigación seria sobre los jugadores competitivos de Scrabble. Cuenta algo interesante sobre cómo leen las palabras, y bastante menos sobre lo que una partida casual hace por los demás.

[Un estudio con jugadores competitivos](https://doi.org/10.3758/s13421-011-0137-5) encontró que, al decidir si algo es una palabra, los expertos se apoyan menos en el significado y más en la forma. Su ventaja estaba en habilidades propias de Scrabble, como resolver anagramas. [Un estudio de imagen cerebral](https://doi.org/10.1016/j.cortex.2015.03.015) comparó a 12 expertos en Scrabble con 12 personas que no lo eran: al reconocer palabras, los expertos recurrían a regiones ligadas a la memoria de trabajo y la percepción visual, y no a las que suelen asociarse con recuperar el significado.

Además, la habilidad parece quedarse donde se entrenó. En [una prueba con símbolos en lugar de letras](https://doi.org/10.3389/fnhum.2016.00564), los expertos no fueron ni más rápidos ni más precisos que el grupo de comparación, a pesar de años de práctica.

Esos estudios tratan de Scrabble, así que no dicen nada sobre Boggle, y ninguno demuestra que un juego de palabras proteja la memoria. Lo que notas en la mesa es más sencillo: Scrabble te pide planificar y Boggle te pide buscar y decidir antes de que caiga la arena. Elige el que te parezca más divertido esta noche.`,
      },
      {
        title: 'El techo de habilidad',
        content: `Scrabble tiene un techo de habilidad muy alto. Los mejores jugadores memorizan listas enormes de palabras para los torneos, a menudo sin preocuparse por lo que significan. La brecha entre un jugador casual y uno competitivo es enorme.

El techo de habilidad de Boggle es real pero diferente. Claro que puedes mejorar en reconocimiento de patrones. Pero el azar de cada sacudida hace que incluso un jugador más flojo pueda ganarle alguna vez a un experto si la cuadrícula le favorece.

Por eso creo que Boggle es mejor para jugar sin presión. Scrabble contra alguien mucho mejor puede ser brutal: te quedas muy atrás y ya no hay nada que hacer. En Boggle todavía puedes encontrar una palabra que se le escapó al rival.`,
      },
      {
        title: 'Costo y accesibilidad',
        content: `Scrabble físico suele costar un poco más que Boggle y dura décadas. Necesitas al menos otra persona dispuesta a sentarse una hora. La barrera de entrada es media.

Boggle físico suele ser la caja más barata de las dos y pueden jugar todos los que alcancen a ver la bandeja. La barrera de entrada es baja: si puedes deletrear palabras de tres letras, puedes jugar.

En las versiones digitales conviene mirar dos cosas antes de elegir: cuántos anuncios ponen y si venden ventajas. LexiClash, que es el que yo desarrollo, no vende ventajas en las partidas en vivo.

Ganador en accesibilidad pura: Boggle. Cuesta menos, exige menos nivel, admite más jugadores y ocupa menos tiempo.`,
      },
      {
        title: 'Entonces, ¿cuál deberías jugar?',
        content: `No voy a esquivar la pregunta diciendo "los dos". O sea, deberías jugar los dos. Pero si me obligan a elegir:

Juega Scrabble si quieres profundidad. Si quieres un juego que puedas estudiar y en el que puedas mejorar durante años. Si disfrutas la satisfacción ajedrecística de una palabra de siete letras perfectamente colocada en un triple.

Juega Boggle si quieres intensidad. Si quieres un juego que se sienta como una carrera. Si juegas en grupo. Si tienes 10 minutos, no una hora.

Juega LexiClash si quieres ambas experiencias en un paquete moderno. Desafíos diarios, multijugador en tiempo real, múltiples modos. Sin pay-to-win. Y en español.

La respuesta real: Boggle y Scrabble no son competidores. Se complementan. Uno es un sprint, el otro un maratón. Los dos pueden provocar discusiones en las reuniones familiares y los dos merecen tu tiempo.`,
      },
      {
        title: 'Preguntas frecuentes',
        content: `¿Es Boggle más difícil que Scrabble?
Es otro tipo de dificultad. Scrabble es más difícil de dominar y Boggle es más difícil de jugar bien bajo presión. Empezar con Boggle es más fácil; Scrabble da más que aprender a lo largo de los años.

¿Jugar Boggle o Scrabble realmente te hace más inteligente?
No tengo pruebas de eso. Los estudios con expertos en Scrabble encontraron ventaja en habilidades del propio juego, como los anagramas, pero no en una prueba parecida con símbolos. Juega porque es divertido.

¿Dónde se puede jugar gratis online?
Yo desarrollo LexiClash, así que no soy imparcial: es un juego gratuito de cuadrícula al estilo de Boggle, con multijugador en tiempo real y en español.

¿Es Scrabble bueno para aprender idiomas?
Puede ser una práctica agradable con palabras que ya has visto, porque te obliga a pensar en la ortografía y en cómo se construyen. Busca las palabras nuevas en un diccionario: el juego no te explica qué significan.`,
      },
    ],
    backToBlog: 'Volver al blog',
    playDaily: 'Prueba el desafío diario',
    startPracticing: 'Jugar ahora',
  },
};
