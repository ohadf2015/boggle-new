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
  scrabbleAlternativeCta: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'Why Playing Word Games With Friends Hits Different (The Science of Social Gaming)',
    heading: 'Why Playing Word Games With Friends Feels Different',
    subtitle: 'What changes when other people join the game, what the research does and doesn\'t show, and how to start a game night of your own.',
    category: 'Social Science',
    readTime: '6 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games and the people you play them with.',
    sections: [
      {
        content: `Solving a word puzzle alone is a pleasant way to spend ten minutes. Put three friends around the same letters and it turns into something louder. People argue about spelling, groan at the timer and remember a good word long after the score is forgotten.

Why does company change the game so much? Some of the answer is obvious from any kitchen table, and some of it has been studied. Here is what the research covers, where it stops and how to use the good parts at your own game night.`,
      },
      {
        title: 'Playing alone and playing with others',
        content: `On your own, a word game is a search. You look at the letters, run through the words you know and write down what fits.

Add another person and there is more to keep track of. What have they seen? Why did they just smile? Should you go for one long word or four quick ones? You are still searching, but you are also reading the other player.

Brain imaging gives a small glimpse of this. [In a 2010 study by Redcay and colleagues](https://doi.org/10.1016/j.neuroimage.2010.01.052), people played simple cooperative games with a live partner over video, and the scans were compared with watching a recording. The live version showed more activity in regions tied to social cognition and reward. Those weren't word games and nobody was competing, so it doesn't explain your Friday night on its own. It does fit the feeling that a real person on the other side makes a difference.`,
      },
      {
        title: 'Why rivalry makes you try harder',
        content: `Most of us try a little harder when somebody is keeping score. Leon Festinger wrote about the reason in 1954: [people judge their own abilities by comparing themselves with others](https://doi.org/10.1177/001872675400700202). In a word game that comparison happens every round. Your friend finds a word you missed, and now you want the next one.

Playing with people and against people also seems to be two different jobs. [In a 2004 brain-imaging study](https://doi.org/10.1016/j.neuroimage.2004.05.025), Decety and colleagues had people play a computer game alone, with a partner or against one. Both social versions used a shared network linked to planning and control, and cooperation and competition each had regions of their own.

There are limits, of course. Some people freeze when they are being watched, and a game that feels like an exam isn't much fun for anyone. Low stakes work best: bragging rights, and maybe who buys the snacks next time.`,
      },
      {
        title: 'Game nights over video',
        content: `In the spring of 2020, a lot of people could only see their friends on a screen. A plain video call can get awkward after twenty minutes, once everybody has said that nothing much is new. A game gives the call something to do.

Word games suit that well. The rules are short, nobody needs special equipment and there are natural pauses for talking. Say four old friends meet online every Thursday. The first half hour goes on arguing about whether a strange word counts. The second goes on jobs, parents and a cat walking over somebody's keyboard, while everyone pretends the game is still on.

That still works for friends who live far apart. Pick a fixed evening, keep the microphones open and choose a game where everybody plays at the same time. A game that runs in silence, with a move here and there, is a different thing. It can be a nice thread between two people, but it won't feel like an evening together.`,
      },
      {
        title: 'What changes in the same room',
        content: `Playing in the same room adds things a screen leaves out. You notice the knee that starts bouncing when somebody is stuck. You hear the small sigh at a bad board, and you see the raised eyebrow when a friend writes something down with too much confidence.

Groups also seem to work together more easily in person. [A 2002 meta-analysis by Baltes and colleagues](https://doi.org/10.1006/obhd.2001.2961) compared group decisions made face to face with decisions made through computers. The online groups were slower, less effective and less satisfied. That was about making decisions, not playing games, and the technology has changed since.

More people doesn't always mean more ideas, though. [A 1991 meta-analysis of brainstorming](https://doi.org/10.1207/s15324834basp1201_1) found that groups produced fewer and weaker ideas than the same number of people working separately. A word game gets around this neatly: everybody searches alone for two or three minutes, then the whole table compares lists.

The setup can stay simple. Snacks, a timer, letters and whoever turns up.`,
      },
      {
        title: 'Playful insults between friends',
        content: `The trash talk is half the point. Somebody plays AT for next to nothing and gets called a lexical fraud. Somebody else finds a seven-letter word and the rest of the table gasps like an opera audience.

Teasing is a mixed thing, as [a 2001 review by Keltner and colleagues](https://doi.org/10.1037/0033-2909.127.2.229) describes. It can come across as friendly or hostile, depending on the situation and on who is doing it. Between friends who know it's a joke, it can be a sign of trust. With someone new at the table, go easy until you know how they take it.

Doing something lively together may be good for a relationship too. [In experiments by Aron and colleagues (2000)](https://doi.org/10.1037/0022-3514.78.2.273), couples who spent seven minutes on a new and exciting task rated their relationship higher afterward than couples who did a dull one. The task wasn't a board game, but a fresh set of letters and a ticking clock at least point in the same direction.

And a good argument about the rules can outlive the score by years.`,
      },
      {
        title: 'Family game nights for every age',
        content: `Plenty of children find the family Scrabble evening boring and miss it once they have moved out. It is an hour when everyone sits at the same table and nobody is looking at a phone.

Word games have a practical advantage here, because the players don't need to be at the same level. A seven-year-old can look for CAT and DOG while the adults hunt for longer words, and both are really playing. Give the youngest player extra time, or let two children share a list. New words come up by themselves, and "what does that mean?" is an easy question to ask in the middle of a game.

Grandparents fit in well too. The World Health Organization lists social isolation among the risk factors for dementia, and [names staying socially and cognitively active](https://www.who.int/news-room/fact-sheets/detail/dementia) among the things that help with prevention. That is advice about a whole way of living, and no reason to treat Boggle as medicine. Playing with your grandchildren is worth it anyway.`,
      },
      {
        title: 'Start a game night',
        content: `You don't need a community to begin with. You need two or three people and an evening.

Sociologist Ray Oldenburg wrote about "third places," the cafes, barbershops and community centers that are neither home nor work. You turn up regularly, nobody expects much from you and after a while you belong there. A regular word game night can become something like that.

Keep the bar low. Choose a fixed day, such as the first Thursday of the month. Put the letters where everyone can see them. Play short rounds so that latecomers can join. Agree on a dictionary before you start, or don't, if you enjoy the argument. Stop while people still want one more round.

A shared chat for daily scores keeps things going between evenings, and friends who travel can join online.

So invite some friends, open the snacks and set a timer. A seven-letter word is more fun when the whole room hears it.`,
      },
      {
        content: `Sources:

[Festinger, L. (1954). "A Theory of Social Comparison Processes." Human Relations.](https://doi.org/10.1177/001872675400700202)

[Mullen, B., Johnson, C. and Salas, E. (1991). "Productivity Loss in Brainstorming Groups: A Meta-Analytic Integration." Basic and Applied Social Psychology.](https://doi.org/10.1207/s15324834basp1201_1)

[Aron, A., et al. (2000). "Couples' shared participation in novel and arousing activities and experienced relationship quality." Journal of Personality and Social Psychology.](https://doi.org/10.1037/0022-3514.78.2.273)

[Keltner, D., et al. (2001). "Just teasing: A conceptual analysis and empirical review." Psychological Bulletin.](https://doi.org/10.1037/0033-2909.127.2.229)

[Baltes, B. B., et al. (2002). "Computer-Mediated Communication and Group Decision Making: A Meta-Analysis." Organizational Behavior and Human Decision Processes.](https://doi.org/10.1006/obhd.2001.2961)

[Decety, J., et al. (2004). "The neural bases of cooperation and competition: an fMRI investigation." NeuroImage.](https://doi.org/10.1016/j.neuroimage.2004.05.025)

[Redcay, E., et al. (2010). "Live face-to-face interaction during fMRI: A new tool for social cognitive neuroscience." NeuroImage.](https://doi.org/10.1016/j.neuroimage.2010.01.052)

[World Health Organization. "Dementia." Fact sheet.](https://www.who.int/news-room/fact-sheets/detail/dementia)`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Try Daily Challenge',
    practice: 'Play Multiplayer',
    scrabbleAlternativeCta: 'Free Multiplayer Word Game',
  },
  he: {
    title: 'משחקי מילים עם חברים זה סיפור אחר לגמרי (המדע מסביר)',
    heading: 'למה משחקי מילים עם חברים מרגישים אחרת',
    subtitle: 'מה משתנה כשעוד אנשים מצטרפים למשחק, מה המחקר אומר על זה ומה לא, ואיך מתחילים ערב משחקים משלכם.',
    category: 'מדע חברתי',
    readTime: 'קריאה של 11 דקות',
    authorName: 'אוהד פישר',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים ועל האנשים שמשחקים איתם.',
    sections: [
      {
        content: `לפתור חידת מילים לבד זו דרך נעימה להעביר עשר דקות. שימו שלושה חברים מול אותן אותיות, וזה נהיה הרבה יותר רועש. מתווכחים על איות, נאנחים כשהטיימר נגמר, וזוכרים מילה טובה הרבה אחרי ששכחו את הניקוד.

נניח שמישהי מוצאת מילה של שבע אותיות והחבר שלידה אומר לה "את בלתי נסבלת". קשה לקבל תגובה כזאת מטלפון.

למה חברה משנה כל כך את המשחק? חלק מהתשובה ברור מכל שולחן מטבח, וחלק נחקר. הנה מה שהמחקר מכסה, איפה הוא נגמר, ואיך לקחת את החלקים הטובים לערב המשחקים שלכם.`,
      },
      {
        title: 'לשחק לבד ולשחק ביחד',
        content: `לבד, משחק מילים הוא חיפוש. מסתכלים על האותיות, עוברים על המילים שמכירים וכותבים מה שמתאים.

כשמצטרף עוד אדם יש יותר דברים לעקוב אחריהם. מה הוא כבר ראה? למה הוא מחייך? ללכת על מילה אחת ארוכה או על ארבע קצרות? עדיין מחפשים, אבל גם קוראים את השחקן השני, ומשתדלים שלא יראה שנתקענו.

סריקות מוח נותנות הצצה קטנה לזה. [במחקר של רדקיי ועמיתיה מ-2010](https://doi.org/10.1016/j.neuroimage.2010.01.052) אנשים שיחקו משחקים שיתופיים פשוטים עם אדם אמיתי בווידאו, והתוצאות הושוו לצפייה בהקלטה. מול אדם חי נרשמה יותר פעילות באזורים שקשורים לחשיבה חברתית ולתגמול.

אלה לא היו משחקי מילים, ואף אחד לא התחרה, כך שהמחקר לבדו לא מסביר את ערב שישי שלכם. הוא כן מתאים לתחושה שאדם אמיתי בצד השני עושה הבדל.`,
      },
      {
        title: 'למה יריבות גורמת לנו להתאמץ',
        content: `רובנו מתאמצים קצת יותר כשמישהו סופר נקודות. לאון פסטינגר כתב על הסיבה כבר ב-1954: [אנשים שופטים את היכולות שלהם בהשוואה לאחרים](https://doi.org/10.1177/001872675400700202). במשחק מילים ההשוואה הזאת קורית בכל סיבוב. חבר מצא מילה שפספסתם, ועכשיו אתם רוצים את הבאה.

לשחק עם מישהו ולשחק נגד מישהו הם כנראה שני דברים שונים. [במחקר סריקות מוח מ-2004](https://doi.org/10.1016/j.neuroimage.2004.05.025) של דסטי ועמיתיו, אנשים שיחקו משחק מחשב לבד, יחד עם שותף או נגד יריב. בשני המצבים החברתיים פעלה רשת משותפת שקשורה לתכנון ולשליטה, ולשיתוף פעולה ולתחרות היו גם אזורים משלהם.

לתחרות יש גם גבול. יש אנשים שקופאים כשמסתכלים עליהם, ומשחק שמרגיש כמו בחינה לא כיף לאף אחד. עדיף סיכון נמוך: זכות להשוויץ, ואולי מי קונה חטיפים בפעם הבאה.`,
      },
      {
        title: 'כשכולם משחקים בו זמנית',
        content: `יש משחקי מילים שקטים, ויש כאלה שכולם ממציאים בהם משהו באותו זמן. Quiplash, למשל, נותן לכולם לכתוב תשובות מצחיקות ואז הקבוצה מצביעה. הצחוק מגיע מהקהל לא פחות מאשר מהמשחק.

יותר אנשים לא אומר תמיד יותר רעיונות. [מטא-אנליזה מ-1991 על סיעור מוחות](https://doi.org/10.1207/s15324834basp1201_1) מצאה שקבוצות הפיקו פחות רעיונות, וטובים פחות, מאותו מספר אנשים שעבדו בנפרד.

משחקי לוח אותיות עוקפים את הבעיה בצורה יפה: כולם מחפשים לבד שתיים או שלוש דקות, ואז משווים רשימות יחד. אף אחד לא מחכה לתורו ואף אחד לא משתיק אף אחד.

ואז מגיע החלק הכי טוב. מישהי מקריאה מילה שאף אחד לא מכיר, חצי מהשולחן טוען שאין כזאת, ומישהו שולף מילון. הוויכוח יכול להימשך יותר זמן מהסיבוב עצמו.`,
      },
      {
        title: 'בתקופת הסגר',
        content: `באביב 2020 הרבה אנשים יכלו לראות את החברים שלהם רק על מסך. שיחת וידאו רגילה נהיית מביכה אחרי עשרים דקות, כשכולם כבר אמרו שאין חדש. משחק נותן לשיחה משהו לעשות.

משחקי מילים מתאימים לזה. הכללים קצרים, לא צריך ציוד מיוחד ויש הפסקות טבעיות לדיבורים. נניח שארבעה חברים ותיקים נפגשים אונליין כל יום חמישי. חצי השעה הראשונה הולכת על ויכוח אם מילה מוזרה נחשבת. השנייה הולכת על עבודה, הורים וחתול שעובר על המקלדת, וכולם מעמידים פנים שהם עדיין משחקים.

זה עובד גם היום עם חברים שגרים רחוק. קבעו ערב קבוע, השאירו את המיקרופונים פתוחים ובחרו משחק שכולם משחקים בו יחד. מהלך פה ומהלך שם, בלי לדבר, יכול להיות קשר נחמד בין שני אנשים, אבל זה לא ערב משותף.`,
      },
      {
        title: 'אותו חדר, משחק חדש',
        content: `משחק באותו חדר מוסיף דברים שהמסך משאיר בחוץ. ברך שמתחילה לקפוץ כשמישהו תקוע. אנחה קטנה מול לוח גרוע. גבה שעולה כשחבר כותב משהו בביטחון מוגזם.

נראה שקבוצות גם עובדות יחד בקלות רבה יותר פנים אל פנים. [מטא-אנליזה של בולטס ועמיתיו מ-2002](https://doi.org/10.1006/obhd.2001.2961) השוותה החלטות שקבוצות קיבלו פנים אל פנים להחלטות שהתקבלו דרך מחשב. הקבוצות המקוונות היו איטיות יותר, יעילות פחות ומרוצות פחות. מדובר בקבלת החלטות ולא במשחקים, ומאז גם הטכנולוגיה השתנתה.

הארגון יכול להישאר פשוט: חטיפים, טיימר, אותיות ומי שמגיע. בלי הזמנות רשמיות ובלי חוברת כללים. אם מישהו לא מכיר את המשחק, סיבוב ניסיון אחד יסביר לו יותר מכל הדרכה.`,
      },
      {
        title: 'האמנות של לקרוא לחברה "רמאית"',
        content: `הטראש טוק הוא חצי מהעניין. מישהי משחקת מילה של שתי אותיות וזוכה לתואר "רמאית לקסיקלית". מישהו אחר מוצא שבע אותיות, וכל השולחן נאנח כמו קהל באופרה.

הקנטה יכולה ללכת לשני כיוונים, כפי שמתארת [סקירה של קלטנר ועמיתיו מ-2001](https://doi.org/10.1037/0033-2909.127.2.229). היא עשויה להתקבל כידידותית או כעוינת, תלוי במצב ובמי שמקניט. בין חברים שיודעים שזו בדיחה היא יכולה להיות סימן לאמון. עם מישהו חדש ליד השולחן, עדיף להתחיל בעדינות.

ייתכן שגם עצם הפעילות המשותפת עושה טוב. [בניסויים של ארון ועמיתיו (2000)](https://doi.org/10.1037/0022-3514.78.2.273), זוגות שעשו יחד במשך שבע דקות משימה חדשה ומרגשת דירגו אחר כך את הקשר שלהם גבוה יותר מזוגות שעשו משימה משעממת. זה לא היה משחק קופסה, אבל לוח חדש וטיימר מתקתק הם לפחות צעד באותו כיוון.

וויכוח טוב על הכללים יכול להחזיק שנים אחרי שכולם שכחו מי ניצח.`,
      },
      {
        title: 'סקראבל עם אבא ואמא',
        content: `הרבה ילדים משתעממים בערב הסקראבל המשפחתי, ומתגעגעים אליו אחרי שעזבו את הבית. זו שעה שבה כולם יושבים סביב אותו שולחן ואף אחד לא מסתכל בטלפון.

למשחקי מילים יש כאן יתרון מעשי: לא כולם צריכים להיות באותה רמה. ילדה בת שבע יכולה לחפש "חתול" ו"כלב" בזמן שהמבוגרים מחפשים מילים ארוכות, ושניהם באמת משחקים. אפשר לתת לצעירים יותר זמן, או לתת לשני ילדים רשימה משותפת. מילים חדשות עולות מעצמן, וקל לשאול "מה זה אומר?" באמצע משחק.

גם סבא וסבתא משתלבים יפה. ארגון הבריאות העולמי מונה בידוד חברתי בין גורמי הסיכון לדמנציה, ו[מציין שחשוב להישאר פעילים מבחינה חברתית וקוגניטיבית](https://www.who.int/news-room/fact-sheets/detail/dementia) כחלק מהמניעה. זו עצה על אורח חיים שלם, ולא סיבה להתייחס לבוגל כמו לתרופה. לשחק עם הנכדים שווה את זה בכל מקרה.`,
      },
      {
        title: 'תתחילו ערב משחקים',
        content: `לא צריך קהילה כדי להתחיל. צריך שניים או שלושה אנשים וערב פנוי.

הסוציולוג ריי אולדנבורג כתב על "המקום השלישי": בתי קפה, מספרות ומרכזים קהילתיים, שאינם בית ואינם עבודה. מגיעים בקביעות, אף אחד לא מצפה מכם להרבה, ואחרי זמן מה אתם שייכים. ערב משחקי מילים קבוע יכול להפוך למשהו כזה.

שמרו על רף נמוך. בחרו יום קבוע, למשל יום חמישי הראשון בחודש. שימו את האותיות במקום שכולם רואים. שחקו סיבובים קצרים, כדי שגם מאחרים יוכלו להצטרף. הסכימו מראש על מילון, או אל תסכימו, אם אתם נהנים מהוויכוח. ועצרו כשעדיין רוצים עוד סיבוב.

קבוצת וואטסאפ עם הניקוד היומי שומרת על הקצב בין הערבים, וחברים שנמצאים בחו"ל יכולים להצטרף אונליין.

אז הזמינו חברים, פתחו חטיפים וכוונו טיימר. מילה של שבע אותיות כיפית יותר כשכל החדר שומע אותה.`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'נסו אתגר יומי',
    practice: 'שחקו מולטיפלייר',
    scrabbleAlternativeCta: 'משחק מילים בעברית רב-משתתפים',
  },
  sv: {
    title: 'Ordspel är bättre med folk. Forskningen förklarar varför det känns så.',
    heading: 'Varför ordspel känns annorlunda tillsammans med andra',
    subtitle: 'Om tävlingsinstinkt, vänligt skitsnack och vad som händer när fler sätter sig vid bordet. Och om vad forskningen faktiskt säger.',
    category: 'Samhällsvetenskap',
    readTime: '11 min läsning',
    authorName: 'Ordnörden',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel och om människorna man spelar med.',
    sections: [
      {
        content: `Att lösa ett ordpussel ensam är ett trevligt sätt att fylla tio minuter. Sätt tre kompisar framför samma bokstäver och det blir genast högljuddare. Någon bråkar om stavningen, någon stönar när tiden går ut, och ett bra ord lever kvar långt efter att poängen är glömd.

Säg att någon hittar ett sjubokstavsord och genast får höra att hon är outhärdlig. Den reaktionen är svår att få av en telefon.

Varför förändrar sällskap spelet så mycket? En del av svaret ser man vid vilket köksbord som helst, och en del har undersökts. Här är vad forskningen täcker, var den tar slut och hur du tar med dig det bästa till din egen spelkväll.`,
      },
      {
        title: 'Att spela ensam och att spela med andra',
        content: `På egen hand är ett ordspel ett sökande. Du tittar på bokstäverna, går igenom orden du kan och skriver ner det som passar.

Med en person till finns det mer att hålla reda på. Vad har hon sett? Varför log hon just? Är det bäst att satsa på ett långt ord eller fyra snabba? Du letar fortfarande, men du läser också av den andra och försöker dölja att du har kört fast.

Hjärnavbildning ger en liten glimt av detta. [I en studie av Redcay och kollegor från 2010](https://doi.org/10.1016/j.neuroimage.2010.01.052) spelade personer enkla samarbetsspel med en levande partner via video, och resultatet jämfördes med att titta på en inspelning. Med en levande partner syntes mer aktivitet i områden som förknippas med socialt tänkande och belöning.

Det var inte ordspel och ingen tävlade, så studien förklarar inte din fredagskväll på egen hand. Men den passar ihop med känslan av att en riktig människa på andra sidan gör skillnad.`,
      },
      {
        title: 'Rivalitet får dig att ta i (till en viss gräns)',
        content: `De flesta av oss tar i lite extra när någon räknar poäng. Leon Festinger skrev om orsaken redan 1954: [människor bedömer sin egen förmåga genom att jämföra sig med andra](https://doi.org/10.1177/001872675400700202). I ett ordspel sker den jämförelsen varje omgång. Kompisen hittar ett ord du missade, och nu vill du ha nästa.

Att spela med någon och att spela mot någon verkar dessutom vara två olika saker. [I en hjärnavbildningsstudie från 2004](https://doi.org/10.1016/j.neuroimage.2004.05.025) lät Decety och kollegor personer spela ett datorspel ensamma, tillsammans med en partner eller mot en motståndare. Båda de sociala varianterna använde ett gemensamt nätverk för planering och styrning, och samarbete och tävling hade också egna områden.

Det finns en gräns. Vissa låser sig när någon tittar på, och ett spel som känns som ett prov är inte roligt för någon. Låga insatser fungerar bäst: rätten att skryta, och kanske vem som köper snacks nästa gång.`,
      },
      {
        title: 'När alla hittar på saker samtidigt',
        content: `Vissa ordspel är stillsamma, och i andra hittar alla på något samtidigt. I Quiplash skriver alla roliga svar och sedan röstar gruppen. Skratten kommer lika mycket från publiken som från spelet.

Fler personer ger däremot inte alltid fler idéer. [En metaanalys av brainstorming från 1991](https://doi.org/10.1207/s15324834basp1201_1) fann att grupper kom på färre och sämre idéer än lika många personer som arbetade var för sig.

Ett spel med bokstavsrutnät löser det på ett snyggt sätt. Alla letar själva i två eller tre minuter, och sedan jämför man listorna tillsammans. Ingen behöver vänta på sin tur och ingen blir avbruten.

Sedan kommer det bästa. Någon läser upp ett ord som ingen har hört, halva bordet säger att det inte finns och någon tar fram ordlistan. Diskussionen kan bli längre än själva omgången, och det är den man minns.`,
      },
      {
        title: 'Så vad hände under pandemin?',
        content: `Våren 2020 kunde många bara träffa sina vänner på en skärm. Ett vanligt videosamtal blir lätt stelt efter tjugo minuter, när alla har sagt att inget särskilt har hänt. Ett spel ger samtalet något att göra.

Ordspel passar bra till det. Reglerna är korta, ingen behöver särskild utrustning och det finns naturliga pauser för prat. Säg att fyra gamla kursare ses online varje torsdag. Första halvtimmen går åt till att bråka om ifall ett märkligt ord räknas. Den andra handlar om jobb, föräldrar och en katt som går över någons tangentbord, medan alla låtsas att spelet fortfarande pågår.

Det fungerar fortfarande för vänner som bor långt ifrån varandra. Bestäm en fast kväll, låt mikrofonerna vara på och välj ett spel där alla spelar samtidigt. Ett drag här och ett där under tystnad kan vara en fin tråd mellan två personer, men det blir ingen gemensam kväll.`,
      },
      {
        title: 'Samma rum, helt annan grej',
        content: `I samma rum finns sådant som skärmen utelämnar. Knät som börjar studsa när någon har kört fast. Den lilla sucken åt ett dåligt rutnät. Ögonbrynet som åker upp när en kompis skriver ner något lite för självsäkert.

Grupper verkar också ha lättare att arbeta ihop på plats. [En metaanalys av Baltes och kollegor från 2002](https://doi.org/10.1006/obhd.2001.2961) jämförde gruppbeslut som fattades ansikte mot ansikte med beslut som fattades via dator. Grupperna online var långsammare, mindre effektiva och mindre nöjda. Det gällde beslutsfattande och inte spel, och tekniken har hunnit förändras sedan dess.

Upplägget kan vara enkelt. Snacks, en timer, bokstäver och de som dyker upp. Inga formella inbjudningar och inget regelhäfte. Om någon är ny räcker det oftast med en provomgång för att förklara allt.

Säg att ni har en timme. Börja med en provomgång som inte räknas, så att alla hinner förstå reglerna. Spela sedan tre eller fyra omgångar på tre minuter och låt pratet däremellan ta den tid det tar. Avsluta med en sista omgång där alla spelar i par. Den som har legat sist hela kvällen får välja lagkamrat.

Par är förresten ett bra knep även annars. Två personer viskar, pekar och kommer på olika ord, och den som är ovan har någon att luta sig mot. Det blir också mindre pinsamt att missa något när man är två om det.`,
      },
      {
        title: 'Att kalla sin kompis för ordbedragare är halva poängen',
        content: `Skitsnacket är halva nöjet. Någon lägger PÅ för nästan inga poäng alls och blir kallad lexikal bedragare. Någon annan hittar ett sjubokstavsord och resten av bordet flämtar som en operapublik.

Att retas är tveeggat, vilket [en översikt av Keltner och kollegor från 2001](https://doi.org/10.1037/0033-2909.127.2.229) beskriver. Det kan uppfattas som vänligt eller fientligt, beroende på situationen och på vem som retas. Mellan vänner som vet att det är på skoj kan det vara ett tecken på tillit. Med någon ny vid bordet är det klokt att börja försiktigt.

Att göra något livligt tillsammans kan också vara bra för relationen. [I experiment av Aron och kollegor (2000)](https://doi.org/10.1037/0022-3514.78.2.273) fick par ägna sju minuter åt en ny och spännande uppgift. Efteråt gav de sin relation högre betyg än par som hade gjort något tråkigt. Uppgiften var inget sällskapsspel, men ett nytt rutnät och en tickande klocka pekar åtminstone åt samma håll.

Och ett bra regelbråk kan överleva resultatet med flera år.`,
      },
      {
        title: 'Ordspel med hela familjen',
        content: `Många barn tycker att familjens Scrabble-kväll är tråkig och saknar den när de har flyttat hemifrån. Det är en timme då alla sitter vid samma bord och ingen tittar på mobilen.

Ordspel har en praktisk fördel här, för alla behöver inte ligga på samma nivå. En sjuåring kan leta efter KATT och SOL medan de vuxna jagar längre ord, och båda spelar på riktigt. Ge den yngsta extra tid, eller låt två barn dela på en lista. Nya ord dyker upp av sig själva, och det är lätt att fråga "vad betyder det?" mitt i ett spel.

Om någon alltid vinner blir det lätt tråkigt för resten. Ge då den starkaste spelaren en egen regel, till exempel att bara ord på fem bokstäver eller fler räknas. Eller räkna hela bordets ord tillsammans och försök slå förra veckans summa. Då är det plötsligt bra att mormor ser ord som ingen annan ser.

Låt barnen läsa upp sina egna listor. De är ofta stoltare över ett konstigt ord än över poängen, och de vuxna får en chans att förklara vad ordet betyder.

Mor- och farföräldrar passar också bra in. Världshälsoorganisationen räknar social isolering till riskfaktorerna för demens och [lyfter fram att det är viktigt att hålla sig socialt och kognitivt aktiv](https://www.who.int/news-room/fact-sheets/detail/dementia) i det förebyggande arbetet. Det rådet gäller ett helt sätt att leva och gör inte Boggle till medicin. Att spela med barnbarnen är värt det ändå.`,
      },
      {
        title: 'Starta en spelkväll. På riktigt.',
        content: `Du behöver inget färdigt gäng för att börja. Det räcker med två eller tre personer och en ledig kväll.

Sociologen Ray Oldenburg skrev om "tredje platser": kaféer, frisörsalonger och samlingslokaler som varken är hem eller jobb. Man kommer regelbundet, ingen kräver särskilt mycket och efter ett tag hör man dit. En återkommande ordspelskväll kan bli något liknande.

Håll ribban låg. Välj en fast dag, till exempel första torsdagen i månaden. Lägg bokstäverna så att alla ser dem. Spela korta omgångar så att den som kommer sent kan hoppa in. Enas om en ordlista i förväg, eller låt bli om ni gillar att bråka. Sluta medan alla fortfarande vill ta en omgång till.

En gruppchatt med dagens resultat håller i gång det hela mellan kvällarna, och den som är bortrest kan vara med online.

Bestäm också hur ni löser tvister. Den enklaste regeln är att den som lägger ordet måste kunna förklara det, och att ordlistan avgör om ingen ger sig. Låt samma person slå upp orden hela kvällen, så slipper ni leta i tre olika appar samtidigt.

Skriv gärna upp kvällens bästa ord på en lapp och sätt den på kylen. Efter några månader har ni en lista som säger mer om gruppen än någon poängtabell, och den är rolig att läsa för den som inte var med.

Så bjud in några kompisar, öppna chipsen och ställ en timer. Ett sjubokstavsord är roligare när hela rummet hör det.`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    tryDaily: 'Prova daglig utmaning',
    practice: 'Spela multiplayer',
    scrabbleAlternativeCta: 'Spela Scrabble Online på Svenska',
  },
  ja: {
    title: '一人で解いてる場合じゃない：誰かと遊ぶとワードゲームの脳が変わる話',
    heading: '誰かと遊ぶワードゲームは、なぜ一人のときと違うのか',
    subtitle: 'ほかの人が加わるとゲームはどう変わるのか。研究で分かっていることと分かっていないこと、そしてゲーム会の始め方。',
    category: '社会科学',
    readTime: '11分',
    authorName: 'ワードオタク',
    authorBio: 'LexiClashの創設者。ワードゲームと、それを一緒に遊ぶ人たちについて書いています。',
    sections: [
      {
        content: `一人で単語パズルを解くのは、10分ほど過ごすのにちょうどいい。ところが同じ文字を友達3人と囲むと、急ににぎやかになる。綴りで揉め、時間切れにうめき、点数を忘れたあとも良い単語だけは覚えている。

たとえば誰かが7文字の単語を見つけて、隣の友達に「調子に乗るな」と即座に言われる。こういう反応は、スマホからはなかなか返ってこない。

人がいるだけで、なぜこんなに変わるのか。答えの一部は食卓を見れば分かるし、一部は研究もされている。ここでは、研究で分かっていること、その限界、そして自分たちのゲーム会に活かせそうなことを紹介する。`,
      },
      {
        title: '一人で遊ぶとき、誰かと遊ぶとき',
        content: `一人で遊ぶワードゲームは、要するに探し物だ。文字を眺め、知っている単語を思い浮かべ、合うものを書いていく。

相手が一人加わると、気にすることが増える。相手は何を見つけたのか。今なぜ笑ったのか。長い単語を一つ狙うか、短いのを四つ取るか。探しながら相手の様子も読み、自分が詰まっていることは隠そうとする。

脳画像の研究から、その一端がうかがえる。[Redcayらの2010年の研究](https://doi.org/10.1016/j.neuroimage.2010.01.052)では、参加者がビデオ越しに生身の相手と簡単な協力ゲームをし、録画を見ているときと比べた。生身の相手がいるときのほうが、社会的な認知や報酬に関わる領域の活動が高かった。

ワードゲームではないし、競争もしていないので、これだけで金曜の夜の盛り上がりを説明することはできない。それでも、向こう側に本物の人がいると違う、という感覚とは合っている。`,
      },
      {
        title: '競争するとつい頑張る（限度はあるけど）',
        content: `誰かが点数をつけていると、たいていの人は少し頑張る。その理由について、レオン・フェスティンガーは1954年に[「人は他者と比べることで自分の能力を判断する」](https://doi.org/10.1177/001872675400700202)と書いた。ワードゲームでは、この比較が毎ラウンド起こる。見逃した単語を友達が見つけると、次は自分が見つけたくなる。

一緒に遊ぶことと競い合うことは、別の作業でもあるらしい。[Decetyらの2004年の脳画像研究](https://doi.org/10.1016/j.neuroimage.2004.05.025)では、参加者がコンピュータゲームを一人で、相手と協力して、または相手と競って遊んだ。協力でも競争でも、計画や制御に関わる共通のネットワークが働き、それぞれに固有の領域もあった。

とはいえ、限度はある。見られていると固まる人もいるし、試験のように感じるゲームは誰にとっても楽しくない。賭けるのは自慢する権利と、せいぜい次のお菓子代くらいがちょうどいい。`,
      },
      {
        title: '全員が同時に考えるゲーム',
        content: `静かなワードゲームもあれば、全員が同時に何かをひねり出すものもある。Quiplashでは、みんなが面白い答えを書き、そのあと投票する。笑いはゲームからも、見ている人たちからも生まれる。

ただし、人数が増えればアイデアも増えるとは限らない。[ブレインストーミングに関する1991年のメタ分析](https://doi.org/10.1207/s15324834basp1201_1)では、グループで出したアイデアは、同じ人数が別々に考えた場合より数が少なく、質も低かった。

文字盤のゲームは、この問題をうまく避けている。全員がそれぞれ2、3分探し、そのあと一緒に答え合わせをする。順番を待つ人も、話をさえぎられる人もいない。

面白いのはそこからだ。誰かが聞いたこともない単語を読み上げ、テーブルの半分が「そんな単語はない」と言い張り、誰かが辞書を引く。議論がラウンドより長引くこともあるし、あとで思い出すのもたいていそちらだ。`,
      },
      {
        title: '2020年に起きたこと',
        content: `2020年の春、友達と会う手段が画面しかなかった人は多い。普通のビデオ通話は、全員が「特に変わりない」と言い終えた20分後あたりから気まずくなる。ゲームがあれば、通話にやることができる。

ワードゲームはこれに向いている。ルールは短く、特別な道具もいらず、おしゃべりできる合間もある。たとえば昔からの友達4人が、毎週木曜にオンラインで集まるとしよう。最初の30分は、変な単語が有効かどうかで揉める。残りの30分は仕事や親の話、誰かのキーボードの上を歩く猫の話になり、全員がまだゲーム中のふりをしている。

離れて暮らす友達となら、今でも使える方法だ。曜日を決め、マイクは開けたままにし、全員が同時に遊べるゲームを選ぶ。黙ってたまに一手ずつ打つ遊び方も、二人をつなぐ糸としては悪くない。ただ、一緒に過ごした夜にはならない。`,
      },
      {
        title: '同じ部屋で遊ぶということ',
        content: `同じ部屋で遊ぶと、画面では抜け落ちるものが見えてくる。詰まった人の膝が揺れ始める。ひどい盤面に小さなため息が出る。友達が自信満々に何かを書くと、誰かの眉が上がる。

グループの作業も、対面のほうが進めやすいようだ。[Baltesらの2002年のメタ分析](https://doi.org/10.1006/obhd.2001.2961)は、対面でのグループの意思決定と、コンピュータを介した意思決定を比べた。コンピュータを介したグループのほうが時間がかかり、効果も満足度も低かった。これはゲームではなく意思決定の話だし、当時と今では技術も違う。

準備は簡単でいい。お菓子、タイマー、文字、そして来られる人。正式な招待状も、分厚いルールブックもいらない。初めての人がいたら、練習を1ラウンドやれば説明はほとんど済む。

1時間あるとしたら、こんな流れはどうだろう。まず点数をつけない練習ラウンドで、全員にルールをつかんでもらう。そのあと3分のラウンドを3、4回。合間のおしゃべりは好きなだけ長くていい。最後は二人一組のラウンドで締めくくり、その夜ずっと最下位だった人が相方を選ぶ。

二人一組は、ほかの場面でも使いやすい。小声で相談し、指をさし合い、それぞれ違う単語に気づく。慣れていない人にも頼れる相手ができるし、見落としても恥ずかしさは半分で済む。`,
      },
      {
        title: '煽り合いの楽しさと加減',
        content: `煽り合いは楽しみの半分だ。2文字の単語でわずかな点を取った人が「語彙の詐欺師」と呼ばれる。別の誰かが7文字の単語を見つけると、テーブル全体がオペラの観客のように息をのむ。

からかいには二つの顔がある。[Keltnerらの2001年のレビュー](https://doi.org/10.1037/0033-2909.127.2.229)によると、状況や相手によって、親しみにも敵意にもなる。冗談だと分かり合っている友達どうしなら、信頼のしるしにもなるだろう。初めて来た人がいるときは、様子を見ながら控えめに始めたい。

一緒に何か刺激的なことをするのも、関係に良いのかもしれない。[Aronらの実験（2000年）](https://doi.org/10.1037/0022-3514.78.2.273)では、新しくてわくわくする課題を7分間一緒にしたカップルは、退屈な課題をしたカップルより、そのあと自分たちの関係を高く評価した。課題はボードゲームではなかったが、毎回変わる盤面と迫る制限時間は、少なくとも同じ方向を向いている。

それに、ルールをめぐる良い口論は、勝敗が忘れられたあとも何年も語り継がれる。`,
      },
      {
        title: '家族で遊ぶワードゲーム',
        content: `家族でやるスクラブルは、子どもの頃は退屈でも、家を出てから懐かしくなることが多い。全員が同じテーブルに座り、誰もスマホを見ていない1時間だからだ。

ワードゲームには、全員が同じレベルでなくても遊べるという実用的な良さがある。7歳の子が「ねこ」「いぬ」を探す横で大人が長い単語を狙っていても、どちらも本当に遊んでいる。小さい子には時間を長めにあげたり、子ども二人で一枚のリストを使わせたりしてもいい。新しい単語は自然に出てくるし、ゲームの途中なら「それ、どういう意味？」とも聞きやすい。

いつも同じ人が勝つと、ほかの人は飽きてしまう。そんなときは、一番強い人だけに「5文字以上の単語しか数えない」といった特別ルールをつけてみよう。テーブル全員の単語数を合計し、先週の記録を超えることを目標にする手もある。そうなると、誰も気づかない単語を見つけるおばあちゃんが頼もしい。

子どもには、自分のリストを声に出して読んでもらうといい。点数より変わった単語のほうを自慢したがることも多く、大人が意味を説明するきっかけにもなる。

祖父母も参加しやすい。世界保健機関（WHO）は、社会的孤立を認知症のリスク要因の一つに挙げ、[社会的にも認知的にも活動的でいること](https://www.who.int/news-room/fact-sheets/detail/dementia)を予防のうえで大切だとしている。これは暮らし方全体についての助言で、ボグルが薬になるという話ではない。それでも、孫と遊ぶ時間にはそれだけの価値がある。`,
      },
      {
        title: 'ゲーム会、やろう',
        content: `始めるのにコミュニティは必要ない。二、三人と、空いている夜が一つあればいい。

社会学者のレイ・オルデンバーグは「第三の場所」について書いた。カフェや床屋、公民館のような、家でも職場でもない場所のことだ。定期的に顔を出し、多くを求められず、そのうち自分の居場所になる。定例のワードゲーム会も、そういう場所になれる。

ハードルは低くしておこう。「毎月第一木曜」のように日を決める。文字は全員に見える場所に置く。遅れて来た人も入れるように、ラウンドは短くする。使う辞書は先に決めておく。揉めるのが好きなら、決めなくてもいい。そして、まだ「もう一回」と言っているうちに終わる。

毎日のスコアを送り合うグループチャットがあると、会と会の間も続いていく。出張中の友達はオンラインで参加できる。

揉めたときの決め方も、先に話しておくと楽だ。一番簡単なのは「出した人が意味を説明できること」。それでも決着がつかなければ辞書に従う。調べる係を一人に決めておけば、三つのアプリを同時に開いて探すこともない。

その夜の一番良かった単語を紙に書いて、冷蔵庫に貼っておくのもおすすめだ。数か月もすると、点数表よりずっとその仲間らしい一覧ができあがる。来られなかった人が読んでも楽しい。

だから友達を誘って、お菓子を開けて、タイマーをセットしよう。7文字の単語は、部屋中に聞こえたほうが楽しい。`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジを試す',
    practice: 'マルチプレイヤーで遊ぶ',
    scrabbleAlternativeCta: '日本語ワードゲームをプレイ',
  },
  es: {
    title: 'Juegos de palabras con amigos: por qué tu cerebro los necesita más de lo que crees',
    heading: 'Por qué los juegos de palabras se sienten distintos con amigos',
    subtitle: 'Qué cambia cuando se suma gente a la partida, qué dice y qué no dice la investigación, y cómo montar tu propia noche de juegos.',
    category: 'Ciencia Social',
    readTime: '11 min de lectura',
    authorName: 'El Nerd de las Palabras',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras y sobre la gente con la que se juegan.',
    sections: [
      {
        content: `Resolver un pasatiempo de palabras a solas es una forma agradable de pasar diez minutos. Pon a tres amigos delante de las mismas letras y la cosa se vuelve mucho más ruidosa. Se discute la ortografía, se protesta cuando se acaba el tiempo, y una buena palabra se recuerda mucho después de olvidar los puntos.

Digamos que alguien encuentra una palabra de siete letras y el amigo de al lado le suelta un "eres insoportable". Esa reacción no te la da el móvil.

¿Por qué cambia tanto el juego con compañía? Parte de la respuesta se ve en cualquier mesa de cocina, y parte se ha estudiado. Aquí tienes lo que abarca la investigación, dónde se queda corta y cómo llevarte lo mejor a tu noche de juegos.`,
      },
      {
        title: 'Jugar a solas y jugar con alguien',
        content: `A solas, un juego de palabras es una búsqueda. Miras las letras, repasas las palabras que conoces y apuntas lo que encaja.

Con una persona más hay más cosas que vigilar. ¿Qué habrá visto? ¿Por qué acaba de sonreír? ¿Conviene ir a por una palabra larga o a por cuatro cortas? Sigues buscando, pero también lees al otro jugador e intentas que no note que estás atascado.

Las imágenes cerebrales permiten asomarse un poco a esto. [En un estudio de Redcay y colegas de 2010](https://doi.org/10.1016/j.neuroimage.2010.01.052), los participantes jugaron a juegos cooperativos sencillos con una persona en directo por vídeo, y se comparó con ver una grabación. Con la persona en directo hubo más actividad en regiones relacionadas con la cognición social y la recompensa.

No eran juegos de palabras ni había competencia, así que el estudio no explica por sí solo tu noche del viernes. Pero encaja con la sensación de que tener a una persona real al otro lado se nota.`,
      },
      {
        title: 'Competir hace que te esfuerces más (hasta cierto punto)',
        content: `Casi todos nos esforzamos un poco más cuando alguien lleva la cuenta. Leon Festinger escribió sobre el motivo en 1954: [las personas juzgan sus propias capacidades comparándose con los demás](https://doi.org/10.1177/001872675400700202). En un juego de palabras, esa comparación llega en cada ronda. Tu amigo encuentra una palabra que se te escapó y ahora quieres la siguiente.

Además, jugar con alguien y jugar contra alguien parecen ser tareas distintas. [En un estudio de neuroimagen de 2004](https://doi.org/10.1016/j.neuroimage.2004.05.025), Decety y colegas pidieron a los participantes que jugaran a un videojuego solos, con un compañero o contra un rival. Las dos versiones sociales compartían una red relacionada con la planificación y el control, y la cooperación y la competencia tenían también regiones propias.

Tiene su límite. Hay quien se bloquea cuando lo miran, y un juego que parece un examen no divierte a nadie. Lo mejor es apostar poco: el derecho a presumir y, como mucho, quién compra los snacks la próxima vez.`,
      },
      {
        title: 'Cuando todo el mundo se pone creativo a la vez',
        content: `Hay juegos de palabras tranquilos y otros en los que todos inventan algo a la vez. En Quiplash, cada uno escribe una respuesta graciosa y luego el grupo vota. Las risas salen tanto del público como del juego.

Eso sí, más gente no siempre significa más ideas. [Un metaanálisis de 1991 sobre la lluvia de ideas](https://doi.org/10.1207/s15324834basp1201_1) encontró que los grupos producían menos ideas, y de menor calidad, que el mismo número de personas trabajando por separado.

Los juegos de cuadrícula esquivan el problema con elegancia. Todos buscan por su cuenta durante dos o tres minutos y después comparan las listas juntos. Nadie espera su turno y nadie se queda con la palabra en la boca.

Y entonces llega lo mejor. Alguien lee una palabra que nadie conoce, media mesa asegura que no existe y otro saca el diccionario. La discusión puede durar más que la ronda, y suele ser lo que se recuerda.`,
      },
      {
        title: 'Lo que pasó en 2020',
        content: `En la primavera de 2020, mucha gente solo podía ver a sus amigos en una pantalla. Una videollamada normal se vuelve incómoda a los veinte minutos, cuando todos han dicho ya que no hay novedades. Un juego le da a la llamada algo que hacer.

Los de palabras van muy bien para eso. Las reglas son cortas, no hace falta nada especial y hay pausas naturales para hablar. Digamos que cuatro viejos amigos quedan en línea todos los jueves. La primera media hora se va en discutir si una palabra rara vale. La segunda, en el trabajo, los padres y un gato que camina por el teclado de alguien, mientras todos fingen que la partida sigue.

Todavía funciona con los amigos que viven lejos. Elige una noche fija, deja los micrófonos abiertos y busca un juego en el que todos jueguen a la vez. Una jugada suelta de vez en cuando, en silencio, puede ser un hilo bonito entre dos personas, pero no es una noche compartida.`,
      },
      {
        title: 'En la misma habitación es otro juego',
        content: `Jugar en la misma habitación añade cosas que la pantalla deja fuera. La rodilla que empieza a moverse cuando alguien está atascado. El suspiro ante una cuadrícula mala. La ceja que se levanta cuando un amigo apunta algo con demasiada seguridad.

Los grupos también parecen trabajar mejor en persona. [Un metaanálisis de Baltes y colegas de 2002](https://doi.org/10.1006/obhd.2001.2961) comparó decisiones de grupo tomadas cara a cara con decisiones tomadas por ordenador. Los grupos conectados por ordenador fueron más lentos, menos eficaces y quedaron menos satisfechos. Se trataba de tomar decisiones, no de jugar, y la tecnología ha cambiado desde entonces.

El montaje puede ser muy sencillo: algo de picar, un cronómetro, letras y quien se apunte. Sin invitaciones formales ni manual de reglas. Si alguien no conoce el juego, una ronda de prueba se lo explica casi todo.

Digamos que tienen una hora. Empiecen con una ronda de prueba que no cuente, para que todos entiendan las reglas. Después, tres o cuatro rondas de tres minutos, y que la charla entre una y otra dure lo que tenga que durar. Para terminar, una última ronda por parejas, en la que elige compañero quien haya ido último toda la noche.

Jugar por parejas funciona bien en cualquier momento. Dos personas cuchichean, señalan y ven palabras distintas, y quien tiene menos práctica cuenta con alguien en quien apoyarse. Además, da menos vergüenza que se te escape algo cuando son dos.`,
      },
      {
        title: 'El poder de llamar a tu amigo farsante léxico',
        content: `El vacile es la mitad de la gracia. Alguien juega EN por casi nada y se gana el título de "farsante léxico". Otro encuentra una palabra de siete letras y toda la mesa ahoga un grito como el público de una ópera.

Las bromas entre amigos tienen dos caras, como describe [una revisión de Keltner y colegas de 2001](https://doi.org/10.1037/0033-2909.127.2.229). Pueden resultar amistosas u hostiles, según la situación y según quién las haga. Entre amigos que saben que va en broma, pueden ser una señal de confianza. Con alguien nuevo en la mesa, mejor empezar con suavidad.

Hacer algo animado juntos también puede sentarle bien a una relación. [En unos experimentos de Aron y colegas (2000)](https://doi.org/10.1037/0022-3514.78.2.273), las parejas que dedicaron siete minutos a una tarea nueva y emocionante valoraron después mejor su relación que las que hicieron una aburrida. No era un juego de mesa, pero una cuadrícula nueva y un reloj en marcha van, como poco, en la misma dirección.

Y una buena discusión sobre las reglas puede durar años más que el marcador.`,
      },
      {
        title: 'Juegos de palabras en familia',
        content: `A muchos niños les aburre la noche familiar de Scrabble y la echan de menos cuando se van de casa. Es una hora en la que todos se sientan a la misma mesa y nadie mira el móvil.

Los juegos de palabras tienen aquí una ventaja práctica: no hace falta que todos tengan el mismo nivel. Una niña de siete años puede buscar SOL y PAN mientras los adultos persiguen palabras más largas, y las dos cosas son jugar de verdad. Dale más tiempo al más pequeño, o deja que dos niños compartan lista. Las palabras nuevas salen solas, y en mitad de una partida es fácil preguntar "¿qué significa eso?".

Si siempre gana la misma persona, los demás se cansan. Una solución es ponerle una regla propia, por ejemplo que solo le valgan las palabras de cinco letras o más. Otra es sumar las palabras de toda la mesa e intentar superar el total de la semana anterior. Entonces viene muy bien que la abuela vea palabras que nadie más ve.

Deja que los niños lean sus propias listas en voz alta. Muchas veces están más orgullosos de una palabra rara que de los puntos, y los adultos tienen ocasión de explicar qué significa.

Los abuelos también encajan bien. La Organización Mundial de la Salud incluye el aislamiento social entre los factores de riesgo de la demencia y [destaca la importancia de mantenerse activo social y cognitivamente](https://www.who.int/news-room/fact-sheets/detail/dementia) para prevenirla. Es un consejo sobre una forma de vida entera y no convierte el Boggle en una medicina. Jugar con los nietos merece la pena de todos modos.`,
      },
      {
        title: 'Monta una noche de juegos. En serio.',
        content: `No necesitas una comunidad para empezar. Bastan dos o tres personas y una noche libre.

El sociólogo Ray Oldenburg escribió sobre los "terceros lugares": cafés, peluquerías y centros comunitarios que no son ni la casa ni el trabajo. Vas con regularidad, nadie te exige mucho y con el tiempo sientes que formas parte. Una noche fija de juegos de palabras puede llegar a ser algo así.

Pon el listón bajo. Elige un día fijo, como el primer jueves del mes. Coloca las letras donde todos las vean. Juega rondas cortas para que puedan sumarse los que llegan tarde. Conviene acordar un diccionario antes de empezar, salvo que discutir sea parte de la gracia. Y para cuando todavía haya ganas de otra ronda.

Un grupo de WhatsApp con las puntuaciones del día mantiene el ritmo entre una noche y otra, y quien esté de viaje puede unirse en línea.

Decidan también cómo se resuelven las disputas. La regla más sencilla es que quien juega la palabra tiene que saber explicarla, y que el diccionario decide si nadie cede. Si una sola persona se encarga de buscar durante toda la noche, se ahorran tener tres aplicaciones abiertas a la vez.

Y apunta la mejor palabra de cada noche en un papel pegado a la nevera. Al cabo de unos meses tendrán una lista que dice más del grupo que cualquier marcador, y que divierte incluso a quien no estuvo.

Así que invita a unos amigos, abre algo de picar y pon el cronómetro. Una palabra de siete letras se disfruta más cuando la oye toda la sala.`,
      },
    ],
    backToBlog: 'Volver al blog',
    tryDaily: 'Prueba el desafío diario',
    practice: 'Jugar multijugador',
    scrabbleAlternativeCta: 'Jugar Scrabble Online en Español',
  },
  ru: {
    title: 'Словесные игры с друзьями — совсем другое дело (вот почему)',
    heading: 'Почему играть в слова с друзьями совсем не то же самое, что одному',
    subtitle: 'Что меняется, когда к игре присоединяются другие люди, что об этом говорят исследования и как устроить свой вечер игр.',
    category: 'Социальная наука',
    readTime: '11 минут',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх и о людях, с которыми в них играют.',
    sections: [
      {
        content: `Решать словесную головоломку в одиночку — приятный способ провести десять минут. Посадите перед теми же буквами трёх друзей, и станет намного громче. Кто-то спорит о написании, кто-то стонет, когда кончается время, а удачное слово помнят ещё долго после того, как забыли счёт.

Допустим, кто-то нашёл слово из семи букв, и сосед тут же сообщает: «Ты невыносим». От телефона такой реакции не дождёшься.

Почему компания так меняет игру? Часть ответа видна за любым кухонным столом, а часть изучали учёные. Вот что охватывают исследования, где они заканчиваются и что из этого пригодится на вашем собственном вечере игр.`,
      },
      {
        title: 'Играть одному и играть в компании',
        content: `В одиночку словесная игра — это поиск. Вы смотрите на буквы, перебираете знакомые слова и записываете то, что подходит.

Когда появляется ещё один человек, следить приходится за большим. Что он уже увидел? Почему только что улыбнулся? Искать одно длинное слово или четыре коротких? Вы по-прежнему ищете, но ещё и наблюдаете за соперником и стараетесь не показать, что застряли.

Исследования мозга позволяют немного заглянуть внутрь. [В работе Редкей и коллег 2010 года](https://doi.org/10.1016/j.neuroimage.2010.01.052) люди играли в простые совместные игры с живым партнёром по видеосвязи, и это сравнивали с просмотром записи. С живым партнёром активность была выше в областях, связанных с социальным мышлением и вознаграждением.

Это были не словесные игры, и никто не соревновался, так что само по себе исследование не объясняет ваш вечер пятницы. Но оно согласуется с ощущением, что живой человек по ту сторону многое меняет.`,
      },
      {
        title: 'Почему соперничество заставляет стараться',
        content: `Большинство из нас старается чуть сильнее, когда кто-то ведёт счёт. Леон Фестингер писал о причине ещё в 1954 году: [люди судят о своих способностях, сравнивая себя с другими](https://doi.org/10.1177/001872675400700202). В словесной игре такое сравнение происходит каждый раунд. Друг нашёл слово, которое вы пропустили, и теперь вам хочется найти следующее.

К тому же играть вместе и играть друг против друга, похоже, разные задачи. [В исследовании 2004 года](https://doi.org/10.1016/j.neuroimage.2004.05.025) Десети и коллеги просили участников играть в компьютерную игру в одиночку, вместе с партнёром или против соперника. В обоих случаях с другим человеком работала общая сеть, связанная с планированием и контролем, но у сотрудничества и соревнования были и свои отдельные области.

Но есть и предел. Кто-то теряется, когда на него смотрят, а игра, похожая на экзамен, никому не в радость. Лучше всего работают низкие ставки: право похвастаться и, может быть, кто в следующий раз покупает закуски.`,
      },
      {
        title: 'Когда все начинают придумывать одновременно',
        content: `Одни словесные игры тихие, а в других все придумывают что-то одновременно. В Quiplash каждый пишет смешной ответ, а потом компания голосует. Смешно становится и от самой игры, и от реакции остальных.

При этом больше людей не всегда значит больше идей. [Метаанализ исследований мозгового штурма 1991 года](https://doi.org/10.1207/s15324834basp1201_1) показал, что в группах идей было меньше и они были слабее, чем у того же числа людей, работавших по отдельности.

Игры с полем букв изящно обходят эту проблему. Две-три минуты каждый ищет сам, а потом все вместе сравнивают списки. Никто не ждёт своей очереди, и никого не перебивают.

А дальше начинается самое интересное. Кто-то читает слово, которого никто не знает, половина стола уверяет, что такого нет, и кто-нибудь достаёт словарь. Спор может затянуться дольше самого раунда, и обычно запоминается именно он.`,
      },
      {
        title: 'Что было в 2020 году',
        content: `Весной 2020 года многие могли видеть друзей только на экране. Обычный видеозвонок минут через двадцать становится неловким: все уже сказали, что ничего нового. Игра даёт такому звонку занятие.

Словесные игры для этого удобны. Правила короткие, особого оборудования не нужно, и остаются естественные паузы для разговоров. Допустим, четверо старых друзей встречаются онлайн каждый четверг. Первые полчаса уходят на спор, считается ли странное слово. Вторые — на работу, родителей и кота, который ходит по чьей-то клавиатуре, а все делают вид, что игра ещё идёт.

С друзьями, которые живут далеко, это работает и сейчас. Выберите постоянный вечер, не выключайте микрофоны и найдите игру, где все играют одновременно. Игра, где время от времени молча делают по ходу, — совсем другое. Двоих она может приятно связывать, но общего вечера из неё не выйдет.`,
      },
      {
        title: 'В одной комнате всё иначе',
        content: `В одной комнате есть то, чего не передаёт экран. Колено, которое начинает подпрыгивать, когда кто-то застрял. Тихий вздох при виде плохого поля. Приподнятая бровь, когда друг слишком уверенно что-то записывает.

Похоже, и работать вместе группам проще вживую. [Метаанализ Балтеса и коллег 2002 года](https://doi.org/10.1006/obhd.2001.2961) сравнил решения, которые группы принимали лицом к лицу и через компьютер. Группы, общавшиеся через компьютер, справлялись медленнее и хуже и были менее довольны. Речь шла о принятии решений, а не об играх, и технологии с тех пор изменились.

Подготовка может быть простой: закуски, таймер, буквы и те, кто пришёл. Без официальных приглашений и толстой книги правил. Если кто-то играет впервые, одного пробного раунда обычно хватает, чтобы всё объяснить.

Допустим, у вас есть час. Начните с пробного раунда без очков, чтобы все разобрались в правилах. Потом сыграйте три-четыре раунда по три минуты, а разговоры между ними пусть длятся сколько угодно. В конце устройте раунд в парах, и пусть напарника выбирает тот, кто весь вечер был последним.

Играть парами удобно и в других случаях. Двое шепчутся, показывают друг другу буквы и замечают разные слова, а новичку есть на кого опереться. И пропустить что-нибудь вдвоём не так обидно.`,
      },
      {
        title: 'Искусство называть друга «лексическим аферистом»',
        content: `Дружеские подколки — половина удовольствия. Кто-то выкладывает УЖ почти за ноль очков и получает звание «лексического афериста». Кто-то другой находит слово из семи букв, и весь стол ахает, как публика в опере.

У поддразнивания две стороны, и об этом пишут [Келтнер и коллеги в обзоре 2001 года](https://doi.org/10.1037/0033-2909.127.2.229). Оно может выглядеть дружелюбно или враждебно, в зависимости от ситуации и от того, кто дразнит. Между друзьями, которые понимают шутку, оно может быть знаком доверия. Если за столом новый человек, лучше начать осторожно.

Отношениям может пойти на пользу и само совместное занятие. [В экспериментах Арона и коллег (2000)](https://doi.org/10.1037/0022-3514.78.2.273) пары, которые семь минут вместе выполняли новое и увлекательное задание, потом оценивали свои отношения выше, чем пары со скучным заданием. Это была не настольная игра, но новое поле и тикающий таймер хотя бы ведут в ту же сторону.

А хороший спор о правилах может пережить счёт на годы.`,
      },
      {
        title: 'Словесные игры всей семьёй',
        content: `Многим детям семейный вечер за Scrabble кажется скучным, а потом, уехав из дома, они по нему скучают. Это час, когда все сидят за одним столом и никто не смотрит в телефон.

У словесных игр есть практическое преимущество: всем не обязательно быть на одном уровне. Семилетка может искать КОТ и ДОМ, пока взрослые охотятся за длинными словами, и по-настоящему играют все. Дайте младшему больше времени или пусть двое детей ведут один список. Новые слова появляются сами, а спросить «что это значит?» посреди игры легко.

Если всё время выигрывает один и тот же человек, остальным становится скучно. Дайте сильному игроку отдельное правило: например, ему засчитываются только слова от пяти букв. Или складывайте слова всего стола и пытайтесь побить результат прошлой недели. Тогда очень кстати, что бабушка видит слова, которых не замечает никто другой.

Пусть дети сами читают свои списки вслух. Часто они гордятся странным словом больше, чем очками, а у взрослых появляется повод объяснить, что оно значит.

Бабушки и дедушки тоже хорошо вписываются. Всемирная организация здравоохранения относит социальную изоляцию к факторам риска деменции, а [социальную и умственную активность](https://www.who.int/news-room/fact-sheets/detail/dementia) — к тому, что помогает профилактике. Это совет об образе жизни в целом, и Boggle от него лекарством не становится. Играть с внуками стоит в любом случае.`,
      },
      {
        title: 'Устройте свой вечер игр',
        content: `Чтобы начать, сообщество не нужно. Достаточно двух-трёх человек и свободного вечера.

Социолог Рэй Ольденбург писал о «третьих местах»: кафе, парикмахерских, клубах, которые не дом и не работа. Вы приходите регулярно, никто не ждёт от вас многого, и со временем вы там свой. Постоянный вечер словесных игр может стать чем-то похожим.

Не усложняйте. Выберите постоянный день, например первый четверг месяца. Положите буквы так, чтобы их видели все. Играйте короткими раундами, чтобы опоздавшие могли присоединиться. Договоритесь о словаре заранее или не договаривайтесь, если любите поспорить. И заканчивайте, пока всем ещё хочется сыграть.

Общий чат с ежедневными результатами поддерживает интерес между встречами, а те, кто в отъезде, могут подключиться онлайн.

Заранее решите и то, как улаживать споры. Самое простое правило: кто назвал слово, тот должен уметь его объяснить, а если никто не уступает, решает словарь. Пусть весь вечер слова проверяет один человек, тогда не придётся открывать три приложения сразу.

А лучшее слово вечера запишите на листок и повесьте на холодильник. Через несколько месяцев получится список, который расскажет о компании больше любой таблицы с очками, и его интересно читать даже тем, кого не было.

Так что зовите друзей, открывайте закуски и ставьте таймер. Слово из семи букв приятнее, когда его слышит вся комната.`,
      },
      {
        content: `Источники:

[Festinger, L. (1954). "A Theory of Social Comparison Processes." Human Relations.](https://doi.org/10.1177/001872675400700202)

[Mullen, B., Johnson, C. and Salas, E. (1991). "Productivity Loss in Brainstorming Groups: A Meta-Analytic Integration." Basic and Applied Social Psychology.](https://doi.org/10.1207/s15324834basp1201_1)

[Aron, A., et al. (2000). "Couples' shared participation in novel and arousing activities and experienced relationship quality." Journal of Personality and Social Psychology.](https://doi.org/10.1037/0022-3514.78.2.273)

[Keltner, D., et al. (2001). "Just teasing: A conceptual analysis and empirical review." Psychological Bulletin.](https://doi.org/10.1037/0033-2909.127.2.229)

[Baltes, B. B., et al. (2002). "Computer-Mediated Communication and Group Decision Making: A Meta-Analysis." Organizational Behavior and Human Decision Processes.](https://doi.org/10.1006/obhd.2001.2961)

[Decety, J., et al. (2004). "The neural bases of cooperation and competition: an fMRI investigation." NeuroImage.](https://doi.org/10.1016/j.neuroimage.2004.05.025)

[Redcay, E., et al. (2010). "Live face-to-face interaction during fMRI: A new tool for social cognitive neuroscience." NeuroImage.](https://doi.org/10.1016/j.neuroimage.2010.01.052)

[World Health Organization. "Dementia." Fact sheet.](https://www.who.int/news-room/fact-sheets/detail/dementia)`,
      },
    ],
    backToBlog: 'Вернуться в блог',
    tryDaily: 'Попробуйте ежедневный вызов',
    practice: 'Играть с другими',
    scrabbleAlternativeCta: 'Бесплатная мультиплеерная словесная игра',
  },
};
