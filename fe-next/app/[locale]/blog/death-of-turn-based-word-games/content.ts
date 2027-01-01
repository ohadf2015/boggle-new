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
    title: `I Waited 11 Days for Someone to Play 'QI.' Then I Deleted the App.`,
    heading: 'Why Waiting for Your Turn Can Kill a Word Game',
    subtitle: 'Turn-based word games ask you to wait for your friends. Real-time word games put everyone in the same round. An opinion on why that matters, and when waiting is still fine.',
    category: 'Opinion',
    readTime: '9 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games and the people you play them with.',
    sections: [
      {
        content: `Picture the notification, on a Tuesday: "Your opponent played QI for 22 points."

You started this match eleven days ago with a friend you see almost every week. It took that long for a two-letter word to arrive. And when it does, you may not feel much excitement. It can feel more like a small chore, because now it is your turn and somebody is waiting for you.

You look at the board, try to remember what you were planning and can't. So you close the app and tell yourself you'll do it later. Later doesn't come.

If you have ever had a match like that, you know how it ends. Nobody wins and nobody quits. Both of you just stop, a bit like two people who were each pretending to enjoy a movie.`,
      },
      {
        title: 'Turn-based was a compromise, not a feature',
        content: `This is my reading, not an official history: waiting for turns made sense because of what phones were like, and less because waiting was fun.

Words With Friends came out in 2009. Mobile connections were patchy, and keeping two players connected at the same moment was asking a lot. "Your opponent will move eventually, and we'll let you know" got around that nicely. It also let people play on a bus, at lunch or in bed, without arranging anything.

That was a good answer for its time, and for some people it still is. But phones and connections have improved a lot, and many word games still work like a pile of unread messages.

Compare that with other games you play with friends. You don't play Mario Kart by mail. You don't take a free kick, turn off the PlayStation and wait for your friend to log in on Thursday. A big part of playing with another person is that the other person is there.`,
      },
      {
        title: 'The math of a dead match',
        content: `Take a match that lasts 30 moves. If one move is played every day, it takes a month. At one move every three days, it takes about three months. At eleven days a move, like our QI, it would take most of a year.

That's just arithmetic, and real matches are uneven. Some evenings you play six moves in a row. But one slow stretch is enough to lose the thread, and then it is easy to let the match go quiet, like a houseplant you keep forgetting to water.

The slow pace changes how the competition feels, too. A word game is fun when there is some tension. You're ahead, they're catching up, and somebody finds a ridiculous word that turns everything around. Spread that across weeks and it starts to feel like a correspondence course.

Every time you come back, you also have to work out where you were. Who am I playing? What's the score? What was my plan? If the honest answer is "I don't remember," the next move gets harder to care about.`,
      },
      {
        title: 'A group chat needs more than a two-player duel',
        content: `Turn-based word games are mostly built for two people. That's fine for a duel, and less helpful when the people you want to play with are a group.

A lot of everyday chatting happens in groups now: the friends' chat, the Discord server, the family WhatsApp with one chaotic aunt. Somebody writes "anyone up for a game?" and five people answer. A game that takes two players, one turn at a time, has nowhere to put the other four.

You could take turns around a bigger group, but the waiting adds up. With eight players, each of you makes one move and then sits through seven others. If each person needs a day, that is more than a week between your turns.

One live room with one shared grid solves this in a simple way. Everybody plays at the same time, so the eighth player doesn't make the round any longer. It also suits people who have twenty minutes before they need to be somewhere else.`,
      },
      {
        title: 'What real-time actually feels like',
        content: `Say eight people join one room. The setup is familiar: a grid of letters, find words. The difference is that all eight are looking at the same grid at the same moment, and the round lasts three minutes.

Thirty seconds in, somebody finds QUARTZ and the group chat fills up with protests. A minute later the quietest person in the room puts together a seven-letter word that everyone else has scrolled past. They will be mentioning it at dinner for quite a while.

Then the time runs out. There's a winner, a few complaints about the dictionary and somebody asking for another round. Nobody has to remember anything until next week.

What you get is a small story that happened to all of you at once. That's the part I think turn-based games have trouble with. Two people looking at the same board on different days don't really share the moment when the good word appears.`,
      },
      {
        title: 'When turn-based still wins (yes, really)',
        content: `Turn-based play is still the better choice for some people, and I don't think it is going away.

If your word-game partner lives twelve time zones away, finding a shared hour is hard, and a move a day is a nice way to stay in touch. There's something sweet about a match that ambles along for months between two old friends.

If you love the slow side of Scrabble, where a single move deserves twenty minutes of thought, a three-minute round will feel like being yelled at. And some people don't want one more thing that needs them right now. That's a perfectly good reason.

So it depends on what you're after. A slow, thoughtful exchange between two people is one thing. An evening with friends is another, and for that one, waiting eleven days for QI isn't much help.`,
      },
      {
        title: 'How to get your friends actually playing tonight',
        content: `A real-time word game night doesn't take much:

1. Pick a browser-based game. Every download or sign-up is one more chance for somebody to give up. (I build LexiClash for exactly this reason: you share a link, people tap it and they're in. The same idea holds whatever you play.)
2. Put the grid on the biggest screen you have. A TV works, and so does a laptop on a shelf. Everyone else plays from their phone.
3. Keep rounds short. Three minutes is long enough for a comeback and short enough that losing doesn't hurt for long.
4. Play best of five and stop while it's still fun. With luck, somebody else will suggest it next week.`,
      },
      {
        title: 'FAQ',
        content: `Are turn-based word games dying?
I don't think so. The title of this article is a bit dramatic. They still suit long-distance matches and people who like to think slowly about each move. My point is narrower: for a group that wants to play together tonight, a real-time game is usually a better fit.

What should I play instead of Words With Friends online?
If you want to play live with a group, look for a real-time word game that runs in the browser with no download and no account. LexiClash is built for this: create a room, share one link, and up to 50 friends play the same letter grid live. Rounds take 2-3 minutes instead of days.

Is real-time better for parties and groups?
Usually, yes. Everyone plays at the same time, so adding people doesn't add waiting, and a round fits into a party, a classroom or a family dinner. In a turn-based game, every extra player means a longer wait between your moves.

Can I play word games with friends online for free?
Yes. LexiClash is free, runs in any browser, and needs no signup: create a room, share the link or QR code, and friends join from phones or laptops. Solo play against AI bots is free too.`,
      },
    ],
    backToBlog: 'Back to Blog',
    playDaily: 'Try the Daily Challenge',
    startPracticing: 'Play Free Now',
  },
  he: {
    title: 'חיכיתי 11 יום שמישהי תשחק את המילה "את". ואז מחקתי את האפליקציה.',
    heading: 'למה ההמתנה לתור הורגת משחקי מילים',
    subtitle: 'במשחקי מילים מבוססי תורות מחכים לחברים. במשחקים בזמן אמת כולם באותו סיבוב. טור דעה על ההבדל, ועל המקרים שבהם דווקא נעים לחכות.',
    category: 'דעה',
    readTime: '5 דקות קריאה',
    authorName: 'אוהד פישר',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים ועל האנשים שמשחקים איתם.',
    sections: [
      {
        content: `דמיינו התראה ביום שלישי: "היריבה שלך שיחקה את המילה 'את'."

את הדו-קרב הזה התחלתם לפני אחד עשר יום, עם חברה שאתם פוגשים כמעט כל שבוע. כל הזמן הזה עבר עד שהגיעה מילה בת שתי אותיות. וכשהיא מגיעה, לא בטוח שתתרגשו. זה יכול להרגיש יותר כמו מטלה קטנה, כי עכשיו התור שלכם ומישהי מחכה.

אתם מסתכלים על הלוח, מנסים להיזכר מה תכננתם ולא מצליחים. אז סוגרים את האפליקציה ואומרים "אחר כך". האחר כך הזה לא מגיע.

אם היה לכם פעם משחק כזה, אתם יודעים איך הוא נגמר. אף אחד לא מנצח ואף אחד לא פורש. שניכם פשוט מפסיקים, קצת כמו זוג שיוצא מסרט גרוע וכל אחד מעמיד פנים שנהנה.`,
      },
      {
        title: 'מבוסס התורות היה פשרה, לא פיצ\'ר',
        content: `זו הפרשנות שלי ולא היסטוריה רשמית: ההמתנה לתור התאימה למה שהטלפונים ידעו לעשות, ופחות נבחרה כי כיף לחכות.

Words With Friends יצאה ב-2009. הקליטה הייתה לא יציבה, ולהחזיק שני שחקנים מחוברים באותו רגע לא היה פשוט. "היריב שלך ישחק מתישהו, ואנחנו נודיע לך" עקף את הבעיה יפה. זה גם אפשר לשחק באוטובוס, בהפסקת צהריים או במיטה, בלי לתאם עם אף אחד.

לתקופה ההיא זה היה פתרון טוב, ולחלק מהאנשים הוא טוב גם היום. אבל הטלפונים והרשתות השתפרו מאוד, והרבה משחקי מילים עדיין עובדים כמו ערימה של הודעות שלא נקראו.

תשוו למשחקים אחרים שמשחקים עם חברים. לא משחקים מריו קארט בדואר. אף אחד לא בועט בעיטה חופשית, מכבה את הפלייסטיישן ומחכה שהחבר יתחבר ביום חמישי. חלק גדול מהכיף במשחק עם בן אדם אחר הוא שהוא נמצא שם.`,
      },
      {
        title: 'המתמטיקה של דו-קרב מת',
        content: `קחו משחק של 30 מהלכים. אם משחקים מהלך אחד ביום, הוא נמשך חודש. מהלך אחד כל שלושה ימים? בערך שלושה חודשים. ובקצב של אחד עשר יום למהלך, כמו ה"את" שלנו, הוא יימשך כמעט שנה.

זה רק חשבון פשוט, ומשחקים אמיתיים לא כל כך סדירים. יש ערבים שבהם משחקים שישה מהלכים ברצף. אבל מספיקה תקופה איטית אחת כדי לאבד את החוט, ואז קל לתת למשחק לדעוך, כמו עציץ ששוכחים להשקות.

הקצב האיטי משנה גם את הרגשת התחרות. משחק מילים כיפי כשיש קצת מתח: אתם מובילים, מישהו מדביק אתכם, ופתאום צצה מילה מטורפת שהופכת הכול. כשפורסים את זה על פני שבועות, זה מתחיל להרגיש כמו קורס בהתכתבות.

ובכל פעם שחוזרים צריך להבין מחדש איפה עצרתם. נגד מי אני משחק? מה התוצאה? מה תכננתי? אם התשובה הכנה היא "אני לא זוכר", קשה יותר שיהיה אכפת לכם מהמהלך הבא.`,
      },
      {
        title: 'לקבוצת וואטסאפ לא מספיק דו-קרב',
        content: `משחקי מילים מבוססי תורות בנויים בעיקר לשניים. לדו-קרב זה מצוין, ופחות עוזר כשמי שאתם רוצים לשחק איתם הם קבוצה.

הרבה מהשיחות היומיומיות מתנהלות היום בקבוצות: החברים, שרת הדיסקורד, הוואטסאפ המשפחתי עם הדודה הכאוטית. מישהו כותב "מי בא לשחק?" וחמישה עונים. במשחק של שניים, תור אחרי תור, אין מקום לארבעת האחרים.

אפשר להעביר תורות גם בקבוצה גדולה יותר, אבל ההמתנה מצטברת. בשמונה שחקנים, כל אחד משחק מהלך אחד ואז מחכה לשבעה אחרים. אם כל אחד צריך יום, עובר יותר משבוע בין תור לתור.

חדר אחד חי עם לוח משותף פותר את זה בפשטות. כולם משחקים יחד, ולכן השחקן השמיני לא מאריך את הסיבוב. זה מתאים גם לאנשים שיש להם עשרים דקות לפני שהם צריכים להיות במקום אחר.`,
      },
      {
        title: 'איך זה באמת מרגיש בזמן אמת',
        content: `נניח ששמונה אנשים נכנסים לאותו חדר. הכול מוכר: לוח אותיות, למצוא מילים. ההבדל הוא שכל השמונה מסתכלים על אותו לוח באותו רגע, והסיבוב נמשך שלוש דקות.

אחרי שלושים שניות מישהו מוצא "קוורץ", וקבוצת הוואטסאפ מתמלאת במחאות. דקה אחר כך האדם הכי שקט בחדר מרכיב מילה בת שבע אותיות שכל האחרים עברו עליה בלי לראות. היא תעלה בארוחות שישי עוד הרבה זמן.

ואז נגמר הזמן. יש מנצח, יש כמה תלונות על המילון, ומישהו מבקש עוד סיבוב. אף אחד לא צריך לזכור כלום עד השבוע הבא.

מה שנשאר הוא סיפור קטן שקרה לכולכם יחד. בזה, לדעתי, משחקים מבוססי תורות מתקשים. כששני אנשים מסתכלים על אותו לוח בימים שונים, הם לא באמת חולקים את הרגע שבו צצה המילה הטובה.`,
      },
      {
        title: 'מתי מבוסס תורות עדיין מנצח (כן, באמת)',
        content: `יש אנשים שמשחק בתורות מתאים להם יותר, ואני לא חושב שהוא הולך להיעלם.

אם השותף שלכם למשחק גר במקום עם הפרש של שתים עשרה שעות, קשה למצוא שעה משותפת, ומהלך ביום הוא דרך נעימה לשמור על קשר. יש משהו מתוק בדו-קרב שמתקדם לאט לאורך חודשים בין שני חברים ותיקים.

אם אתם אוהבים את הצד האיטי של סקראבל, שבו מהלך אחד ראוי לעשרים דקות של מחשבה, סיבוב של שלוש דקות ירגיש לכם כמו צעקות. ויש מי שפשוט לא רוצים עוד משהו שדורש אותם עכשיו. זו סיבה טובה לגמרי.

אז זה תלוי במה שאתם מחפשים. התכתבות איטית ושקולה בין שני אנשים היא דבר אחד. ערב עם חברים הוא דבר אחר, ובשבילו לא עוזר לחכות אחד עשר יום ל"את".`,
      },
      {
        title: 'איך לגרום לחברים שלכם באמת לשחק הערב',
        content: `ערב משחקי מילים בזמן אמת לא דורש הרבה:

1. בחרו משחק שרץ בדפדפן. כל הורדה או הרשמה היא עוד הזדמנות שמישהו יוותר. (אני בונה את LexiClash בדיוק בגלל זה: משתפים לינק, אנשים לוחצים והם בפנים. אבל העיקרון נכון לכל משחק.)

2. שימו את הלוח על המסך הכי גדול שיש. טלוויזיה מתאימה, וגם לפטופ על מדף. כל השאר משחקים מהטלפון.

3. שמרו על סיבובים קצרים. שלוש דקות מספיקות לקמבק, והן קצרות מספיק כדי שהפסד לא יכאב הרבה זמן.

4. שחקו בשיטת הטוב מחמישה ועצרו כשעדיין כיף. עם קצת מזל, בשבוע הבא מישהו אחר יציע את זה.`,
      },
      {
        title: 'שאלות נפוצות',
        content: `האם משחקי מילים מבוססי תורות גוססים?
לדעתי לא, והכותרת של המאמר קצת דרמטית. הם עדיין מתאימים למשחק מרחוק ולמי שאוהב לחשוב לאט על כל מהלך. הטענה שלי צנועה יותר: לקבוצה שרוצה לשחק יחד הערב, משחק בזמן אמת מתאים בדרך כלל יותר.

מה כדאי לשחק במקום Words With Friends אונליין?
אם אתם רוצים לשחק יחד עם קבוצה, חפשו משחק מילים בזמן אמת שרץ בדפדפן, בלי הורדה ובלי הרשמה. LexiClash בנוי לזה: פותחים חדר, משתפים לינק אחד, ועד 50 חברים משחקים על אותו לוח אותיות יחד. סיבובים לוקחים 2-3 דקות במקום ימים.

האם זמן אמת יותר טוב למסיבות וקבוצות?
בדרך כלל כן. כולם משחקים בו-זמנית, ולכן עוד אנשים לא מוסיפים המתנה, וסיבוב נכנס במסיבה, בכיתה או בארוחה משפחתית. במשחק מבוסס תורות כל שחקן נוסף מאריך את ההמתנה בין המהלכים שלכם.

אפשר לשחק משחקי מילים עם חברים אונליין בחינם?
כן. LexiClash בחינם, רץ בכל דפדפן ולא דורש הרשמה: פותחים חדר, משתפים את הלינק או את קוד ה-QR, וחברים מצטרפים מהטלפון או מהמחשב. גם משחק סולו נגד בוטים של בינה מלאכותית הוא בחינם.`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    playDaily: 'נסו את האתגר היומי',
    startPracticing: 'שחקו עכשיו',
  },
  sv: {
    title: 'Jag väntade 11 dagar på att någon skulle lägga "ZOO". Sen raderade jag appen.',
    heading: 'När väntan på nästa drag dödar ordspelet',
    subtitle: 'I turbaserade ordspel väntar du på dina vänner. I realtid är alla med i samma runda. En krönika om varför det spelar roll, och när det är skönt att vänta.',
    category: 'Krönika',
    readTime: '9 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel och om människorna man spelar med.',
    sections: [
      {
        content: `Tänk dig notisen, en tisdag: "Din motståndare la ZOO för 22 poäng."

Ni började matchen för elva dagar sedan, du och en vän som du träffar nästan varje vecka. Så lång tid tog det innan ett ord på tre bokstäver dök upp. Och när det väl kommer är det inte säkert att du blir särskilt glad. Det kan kännas mer som en liten syssla, för nu är det din tur och någon väntar.

Du tittar på brädet och försöker minnas vad du hade tänkt, men det är borta. Så du stänger appen och tänker att du gör det sedan. Det blir aldrig av.

Har du haft en sådan match vet du hur den slutar. Ingen vinner och ingen ger upp. Ni slutar bara båda två, ungefär som två personer som låtsats gilla samma dåliga film.`,
      },
      {
        title: 'Turbaserat var en kompromiss, inte en funktion',
        content: `Det här är min tolkning och ingen officiell historieskrivning: att vänta på sin tur passade det mobilerna klarade av då, mer än att det var roligt att vänta.

Words With Friends kom 2009. Uppkopplingen var ojämn, och att hålla två spelare anslutna i samma ögonblick var mycket begärt. "Motståndaren gör sitt drag förr eller senare, så säger vi till" löste det på ett smidigt sätt. Det gick dessutom att spela på bussen, på lunchen eller i sängen utan att bestämma något.

Det var en bra lösning för sin tid, och för vissa är den det fortfarande. Men mobilerna och näten har blivit mycket bättre, och många ordspel fungerar ändå som en hög olästa meddelanden.

Jämför med andra spel du spelar med vänner. Du spelar inte Mario Kart per post. Du lägger inte en frispark, stänger av Playstationen och väntar på att kompisen loggar in på torsdag. En stor del av att spela med någon annan är att den andra personen är där.`,
      },
      {
        title: 'En död match i siffror',
        content: `Ta en match på 30 drag. Med ett drag om dagen tar den en månad. Med ett drag var tredje dag tar den ungefär tre månader. Med elva dagar per drag, som vårt ZOO, skulle den ta nästan ett år.

Det är bara huvudräkning, och riktiga matcher är ojämnare än så. Vissa kvällar blir det sex drag i rad. Men det räcker med en seg period för att tappa tråden, och då är det lätt att låta matchen somna in, som en krukväxt man glömmer att vattna.

Det långsamma tempot förändrar också känslan av tävling. Ett ordspel är roligt när det finns lite spänning: du leder, någon är på väg i kapp och så dyker det upp ett absurt ord som vänder allt. Sprid ut det över flera veckor och det börjar likna en brevkurs.

Varje gång du kommer tillbaka måste du dessutom lista ut var du var. Vem spelar jag mot? Vad står det? Vad hade jag för plan? Om det ärliga svaret är "jag minns inte" är det svårare att bry sig om nästa drag.`,
      },
      {
        title: 'En gruppchatt behöver mer än en duell',
        content: `Turbaserade ordspel är mest gjorda för två. Det passar bra för en duell, men hjälper mindre när de du vill spela med är ett helt gäng.

Mycket av det vardagliga pratet sker i grupper nu: kompischatten, Discord-servern, familjens WhatsApp-tråd med en kaotisk moster. Någon skriver "är det någon som vill spela?" och fem svarar. Ett spel för två, en tur i taget, har ingen plats för de andra fyra.

Man kan förstås skicka turen runt i en större grupp, men väntan växer. Med åtta spelare gör var och en ett drag och väntar sedan på sju andra. Om varje person behöver en dag går det mer än en vecka mellan dina drag.

Ett gemensamt rum med ett delat rutnät löser det på ett enkelt sätt. Alla spelar samtidigt, så den åttonde spelaren gör inte rundan längre. Det passar också den som har tjugo minuter innan det är dags att vara någon annanstans.`,
      },
      {
        title: 'Så här känns realtid på riktigt',
        content: `Säg att åtta personer går in i samma rum. Upplägget är bekant: ett rutnät med bokstäver, hitta ord. Skillnaden är att alla åtta tittar på samma rutnät i samma ögonblick och att rundan tar tre minuter.

Efter trettio sekunder hittar någon ZOMBIE och gruppchatten fylls av protester. En minut senare sätter den tystaste i rummet ihop ett sjubokstavsord som alla andra har tittat rakt på utan att se. Det kommer att nämnas vid middagar ett bra tag framöver.

Sedan är tiden ute. Någon har vunnit, någon klagar på ordlistan och någon vill ha en runda till. Ingen behöver komma ihåg något till nästa vecka.

Det du får är en liten historia som hände er alla på samma gång. Där tycker jag att turbaserade spel har det svårare. Två personer som tittar på samma bräde olika dagar delar inte riktigt ögonblicket när det bra ordet dyker upp.`,
      },
      {
        title: 'När turbaserat ändå vinner (ja, faktiskt)',
        content: `För vissa är turbaserat fortfarande det bättre valet, och jag tror inte att det är på väg att försvinna.

Bor din ordspelspartner tolv tidszoner bort är det svårt att hitta en gemensam timme, och ett drag om dagen är ett fint sätt att hålla kontakten. Det finns något rörande över en match som lunkar på i månader mellan två gamla vänner.

Älskar du den långsamma sidan av Alfapet, där ett enda drag förtjänar tjugo minuters eftertanke, kommer en runda på tre minuter att kännas som att någon skriker åt dig. Och vissa vill helt enkelt inte ha en sak till som kräver dem just nu. Det är ett fullgott skäl.

Så det beror på vad du är ute efter. Ett långsamt utbyte mellan två personer är en sak. En kväll med vänner är en annan, och då hjälper det inte mycket att vänta elva dagar på ZOO.`,
      },
      {
        title: 'Så får du igång kompisarna redan ikväll',
        content: `Det krävs inte mycket för en ordspelskväll i realtid:

1. Välj ett spel som körs i webbläsaren. Varje nedladdning eller registrering är en chans till för någon att ge upp. (Jag bygger LexiClash av exakt den anledningen: du delar en länk, folk trycker på den och är inne. Spelet finns dessutom på sex språk. Men principen gäller oavsett vad ni spelar.)

2. Visa rutnätet på den största skärmen du har. En tv fungerar, och en laptop på en hylla likaså. Alla andra spelar från mobilen.

3. Håll rundorna korta. Tre minuter räcker för en vändning och är så kort att en förlust inte svider länge.

4. Spela bäst av fem och sluta medan det fortfarande är kul. Med lite tur är det någon annan som föreslår det nästa vecka.`,
      },
      {
        title: 'Vanliga frågor',
        content: `Dör turbaserade ordspel ut?
Det tror jag inte, och rubriken på artikeln är lite dramatisk. De passar fortfarande för matcher på distans och för den som gillar att tänka länge på varje drag. Min poäng är snävare än så: för en grupp som vill spela tillsammans i kväll passar realtid oftast bättre.

Vad ska jag spela istället för Wordfeud online?
Vill du spela live med en grupp kan du leta efter ett ordspel i realtid som körs i webbläsaren, utan nedladdning och utan konto. LexiClash är byggt för det: skapa ett rum, dela en länk, och upp till 50 vänner spelar på samma bokstavsrutnät live. Rundorna tar 2–3 minuter istället för dagar.

Är realtid bättre för fester och grupper?
Oftast, ja. Alla spelar samtidigt, så fler personer ger inte mer väntan, och en runda får plats på en fest, i ett klassrum eller vid en familjemiddag. I ett turbaserat spel betyder varje extra spelare en längre väntan mellan dina drag.

Kan jag spela ordspel med vänner online gratis?
Ja. LexiClash är gratis, körs i vilken webbläsare som helst och kräver ingen registrering: skapa ett rum, dela länken eller QR-koden, så går vännerna med från mobil eller laptop. Solospel mot AI-motståndare är också gratis.`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    playDaily: 'Prova dagens utmaning',
    startPracticing: 'Spela nu',
  },
  ja: {
    title: '11日待って届いた一手は「QI」。私はアプリを消した',
    heading: '順番待ちで言葉ゲームが止まってしまう理由',
    subtitle: 'ターンベースの言葉ゲームでは友達を待つ。リアルタイムなら全員が同じラウンドにいる。その違いと、待つ遊び方が合う場合についてのコラム。',
    category: 'コラム',
    readTime: '9分で読める',
    authorName: 'Ohad Fisher',
    authorBio: 'LexiClashの創設者。ワードゲームと、それを一緒に遊ぶ人たちについて書いています。',
    sections: [
      {
        content: `火曜日に、こんな通知が届いたとしよう。「対戦相手が『QI』をプレイしました。22点」。

対局を始めたのは11日前。相手は、ほとんど毎週顔を合わせる友達だ。2文字の単語がひとつ届くまでに、それだけの時間がかかった。いざ届いても、あまりわくわくしないかもしれない。今度は自分の番で、相手が待っている。どちらかというと、小さな用事がひとつ増えた気分に近い。

盤面を眺めて、何をするつもりだったか思い出そうとするが、出てこない。「あとでやろう」とアプリを閉じる。その「あとで」は来ない。

こういう対局に覚えがあるなら、終わり方も知っているはずだ。誰も勝たず、誰も投了しない。ただ二人とも手を止める。つまらない映画を、お互い面白いふりをして観ていたときのように。`,
      },
      {
        title: 'ターンベースは機能じゃなくて妥協だった',
        content: `これは公式の歴史ではなく、私の解釈だ。順番を待つ形式は、待つのが楽しいからというより、当時のスマホでできることに合っていたのだと思う。

Words With Friendsが出たのは2009年。日本ではあまりなじみがないが、スクラブル風の対戦アプリだ。当時のモバイル回線は不安定で、二人を同じ瞬間につないでおくのは大変だった。「相手はそのうち指します。通知でお知らせします」という形なら、その問題を避けられる。バスの中でも昼休みでも布団の中でも、予定を合わせずに遊べた。

当時としては良い答えだったし、今でもそれが合う人はいる。ただ、スマホも回線もずいぶん良くなったのに、未読メッセージの山のような言葉ゲームはまだ多い。

友達と遊ぶほかのゲームと比べてみてほしい。マリオカートを郵便でやる人はいない。フリーキックを蹴ってゲーム機の電源を切り、友達が木曜日にログインするのを待つ人もいない。人と遊ぶ楽しさの大きな部分は、相手がそこにいることだ。`,
      },
      {
        title: '死んだ対局の算数',
        content: `30手で終わる対局を考えてみよう。1日1手なら1か月かかる。3日に1手なら約3か月。さっきの「QI」のように11日に1手なら、1年近くかかる計算だ。

もちろんただの算数で、実際の対局はもっとむらがある。一晩で6手進むこともあるだろう。それでも、一度ペースが落ちると流れを忘れやすい。そうなると、水やりを忘れた観葉植物のように、対局は静かに弱っていく。

ゆっくりしたペースは、勝負の感覚も変える。言葉ゲームは、少し緊張感があるほうが面白い。リードして、追い上げられ、誰かがとんでもない単語を出してひっくり返す。それを何週間にも引き延ばすと、だんだん通信講座のようになってくる。

戻ってくるたびに、どこまで進んだかを確認する手間もある。相手は誰だっけ。点数は。作戦は何だったっけ。正直な答えが「覚えていない」なら、次の一手に気持ちを込めるのは難しい。`,
      },
      {
        title: 'グループLINEに2人対戦では足りない',
        content: `ターンベースの言葉ゲームは、主に二人用に作られている。一対一ならそれでいい。遊びたい相手がグループだと、少し困る。

普段のおしゃべりの多くは、今やグループで行われている。友達のLINE、Discordのサーバー、にぎやかなおばさんが一人いる家族のスレッド。誰かが「ゲームやる人？」と書くと、5人が返事をする。一手ずつ進む二人用のゲームには、残りの4人の居場所がない。

人数を増やして順番に回すこともできるが、待ち時間が積み重なる。8人なら、自分が1手指したあと、ほかの7人を待つことになる。一人が1日かけるとすると、次の自分の番まで1週間以上だ。

ひとつのライブルームで同じグリッドを共有すれば、話は簡単になる。全員が同時に遊ぶので、8人目が入ってもラウンドは長くならない。次の予定まであと20分、という人にも向いている。`,
      },
      {
        title: 'リアルタイムは実際どんな感じか',
        content: `8人がひとつのルームに入ったとしよう。やることはいつもと同じで、文字のグリッドから単語を探す。違うのは、8人全員が同じ瞬間に同じグリッドを見ていて、1ラウンドが3分だということだ。

開始30秒で誰かが「QUARTZ」を見つけ、LINEグループは抗議でいっぱいになる。1分後、一番静かだった人が、ほかの全員が見逃していた7文字の単語をつなげる。この話は、しばらく食事のたびに出てくるだろう。

そして時間切れ。勝者が決まり、辞書への文句がいくつか出て、誰かが「もう一回」と言う。来週まで何かを覚えておく必要はない。

あとに残るのは、全員に同時に起きた小さな出来事だ。ここがターンベースの苦手なところだと私は思う。同じ盤面を別々の日に見ている二人は、良い単語が現れた瞬間を本当の意味では共有できない。`,
      },
      {
        title: 'ターンベースが勝る場面（本当にあります）',
        content: `ターンベースのほうが合っている人は今もいるし、なくなるとも思わない。

相手が時差12時間の場所に住んでいるなら、二人とも空いている時間を見つけるのは難しい。1日1手は、つながりを保つ良い方法だ。古い友人どうしで、何か月もかけてのんびり進む対局には味わいがある。

スクラブルのゆっくりした面、つまり1手に20分考えるような遊び方が好きなら、3分のラウンドは怒鳴られているように感じるだろう。今すぐ反応を求められるものをこれ以上増やしたくない、という人もいる。それも十分な理由だ。

結局は、何を求めているかによる。二人でじっくり続けるやり取りと、友達と過ごす夜は別のものだ。後者がほしいとき、「QI」を11日待つのはあまり助けにならない。`,
      },
      {
        title: '今夜、友達と実際に遊ぶ方法',
        content: `リアルタイム言葉ゲームの会に、たいした準備はいらない。

1. ブラウザで動くゲームを選ぶ。 ダウンロードや登録があるたびに、誰かがあきらめる可能性が増える。（私がLexiClashを作っているのはまさにこのため。リンクを共有し、みんながタップすれば入室できる。何で遊ぶ場合でも考え方は同じだ。）
2. グリッドを一番大きい画面に映す。 テレビでもいいし、棚に置いたノートPCでもいい。ほかの人はスマホで遊ぶ。
3. ラウンドは短く。 3分あれば逆転できるし、負けても悔しさは長引かない。
4. 5本勝負にして、楽しいうちにやめる。 うまくいけば、来週は別の誰かが言い出してくれる。`,
      },
      {
        title: 'よくある質問',
        content: `ターンベースの言葉ゲームは死んだの？
そうは思わない。この記事のタイトルは少し大げさだ。遠くにいる相手との対局や、一手ずつじっくり考えたい人には今も合っている。言いたいのはもっと小さなことで、今夜みんなで遊びたいグループには、たいていリアルタイムのほうが向いているということだ。

Words With Friendsの代わりにオンラインで何を遊べばいい？
グループで同時に遊びたいなら、ダウンロードもアカウントもいらない、ブラウザで動くリアルタイム言葉ゲームを探そう。LexiClashはそのために作られている。ルームを作ってリンクをひとつ共有すれば、最大50人の友達が同じ文字グリッドでライブ対戦できる。1ラウンドは数日ではなく2〜3分。日本語を含む6言語に対応。

リアルタイムはパーティーやグループに向いている？
たいていは向いている。全員が同時に遊ぶので、人が増えても待ち時間は増えず、1ラウンドがパーティーや教室、家族の食卓に収まる。ターンベースでは、一人増えるごとに自分の番までの待ち時間が長くなる。

友達と無料でオンライン言葉ゲームはできる？
できる。LexiClashは無料で、どんなブラウザでも動き、登録も不要。ルームを作ってリンクかQRコードを共有すれば、友達はスマホやパソコンから参加できる。AIボットとのソロプレイも無料だ。`,
      },
    ],
    backToBlog: 'ブログに戻る',
    playDaily: 'デイリーチャレンジを試す',
    startPracticing: '今すぐプレイ',
  },
  es: {
    title: 'Esperé 11 días a que alguien jugara "FE". Después desinstalé la aplicación.',
    heading: 'Cuando esperar tu turno apaga la partida',
    subtitle: 'En los juegos de palabras por turnos esperas a tus amigos. En tiempo real, todos están en la misma ronda. Una opinión sobre esa diferencia y sobre cuándo esperar tiene su encanto.',
    category: 'Opinión',
    readTime: '9 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras y sobre la gente con la que se juegan.',
    sections: [
      {
        content: `Imagina la notificación, un martes: "Tu rival jugó FE por 22 puntos."

Empezaron la partida hace once días, tú y alguien a quien ves casi todas las semanas. Ese tiempo tardó en llegar una palabra de dos letras. Y cuando llega, puede que no sientas mucha emoción. Se parece más a una pequeña tarea, porque ahora te toca a ti y hay alguien esperando.

Miras el tablero, intentas recordar qué tenías pensado y no lo consigues. Así que cierras la aplicación y te dices que lo harás luego. Ese luego no llega.

Si alguna vez tuviste una partida así, ya sabes cómo termina. Nadie gana y nadie se rinde. Los dos lo dejan, un poco como dos personas que fingían disfrutar la misma mala película.`,
      },
      {
        title: 'El juego por turnos fue un parche, no una característica',
        content: `Esta es mi lectura, no una historia oficial: esperar turnos tenía sentido por lo que los teléfonos podían hacer, no tanto porque esperar fuera divertido.

Words With Friends salió en 2009. La conexión móvil iba y venía, y mantener a dos jugadores conectados en el mismo momento era mucho pedir. "Tu rival jugará cuando pueda, ya te avisaremos" resolvía eso muy bien. Además permitía jugar en el autobús, en el almuerzo o en la cama sin ponerse de acuerdo.

Fue una buena respuesta para su época, y para algunas personas lo sigue siendo. Pero los teléfonos y las redes han mejorado mucho, y muchos juegos de palabras todavía funcionan como un montón de mensajes sin leer.

Compáralo con otros juegos que juegas con amigos. Nadie juega al Mario Kart por correo. Nadie cobra un penal, apaga la consola y espera a que su amigo se conecte el jueves. Buena parte de la gracia de jugar con otra persona es que esa persona está ahí.`,
      },
      {
        title: 'Las matemáticas de una partida muerta',
        content: `Toma una partida de 30 movimientos. Con una jugada al día, dura un mes. Con una cada tres días, unos tres meses. A once días por jugada, como nuestro FE, duraría casi un año.

Es pura aritmética, y las partidas reales son más irregulares. Hay noches en que se juegan seis movimientos seguidos. Pero basta una racha lenta para perder el hilo, y entonces es fácil dejar que la partida se apague, como esa planta que siempre olvidas regar.

El ritmo lento también cambia la sensación de competir. Un juego de palabras divierte cuando hay algo de tensión: vas ganando, el otro te alcanza y alguien saca una palabra ridícula que le da la vuelta a todo. Estira eso durante semanas y empieza a parecer un curso por correspondencia.

Además, cada vez que vuelves tienes que averiguar dónde estabas. ¿Contra quién juego? ¿Cómo va el marcador? ¿Cuál era mi plan? Si la respuesta sincera es "no me acuerdo", cuesta más que te importe la siguiente jugada.`,
      },
      {
        title: 'A un grupo de chat no le basta un duelo de dos',
        content: `Los juegos de palabras por turnos están pensados sobre todo para dos. Para un duelo va bien, y ayuda menos cuando quieres jugar con un grupo.

Buena parte de la charla diaria ocurre ahora en grupos: el chat de amigos, el servidor de Discord, el WhatsApp familiar con la tía caótica. Alguien escribe "¿quién juega?" y contestan cinco. Un juego para dos, turno a turno, no tiene sitio para los otros cuatro.

Se pueden pasar los turnos en un grupo más grande, pero la espera se acumula. Con ocho jugadores, cada uno hace una jugada y luego espera otras siete. Si cada persona necesita un día, pasa más de una semana entre tus turnos.

Una sala en vivo con una cuadrícula compartida lo resuelve de forma sencilla. Todos juegan a la vez, así que el octavo jugador no alarga la ronda. También les viene bien a quienes tienen veinte minutos antes de irse a otro lado.`,
      },
      {
        title: 'Cómo se siente el tiempo real de verdad',
        content: `Digamos que ocho personas entran en una misma sala. El formato es el de siempre: una cuadrícula de letras, encuentra palabras. La diferencia es que los ocho miran la misma cuadrícula en el mismo momento y la ronda dura tres minutos.

A los treinta segundos alguien encuentra CUARZO y el grupo de chat se llena de protestas. Un minuto después, la persona más callada de la sala arma una palabra de siete letras que todos los demás habían pasado por alto. Va a salir en las cenas durante bastante tiempo.

Luego se acaba el tiempo. Hay un ganador, alguna queja sobre el diccionario y alguien que pide otra ronda. Nadie tiene que recordar nada hasta la semana que viene.

Lo que queda es una pequeña historia que les pasó a todos a la vez. Ahí es donde creo que a los juegos por turnos les cuesta más. Dos personas que miran el mismo tablero en días distintos no comparten del todo el momento en que aparece la buena palabra.`,
      },
      {
        title: 'Cuándo el juego por turnos sigue ganando (sí, en serio)',
        content: `Para algunas personas el juego por turnos sigue siendo la mejor opción, y no creo que vaya a desaparecer.

Si tu compañero de juego vive a doce husos horarios, es difícil encontrar una hora en común, y una jugada al día es una bonita manera de seguir en contacto. Tiene su encanto un duelo que avanza despacio durante meses entre dos viejos amigos.

Si te encanta el lado lento del Scrabble, donde una sola jugada merece veinte minutos de reflexión, una ronda de tres minutos te va a sonar a gritos. Y hay gente que no quiere otra cosa más que la reclame ahora mismo. Es una razón perfectamente válida.

Así que depende de lo que busques. Un intercambio lento y meditado entre dos personas es una cosa. Una noche con amigos es otra, y para esa no ayuda mucho esperar once días por un FE.`,
      },
      {
        title: 'Cómo lograr que tus amigos jueguen esta misma noche',
        content: `Una noche de juegos de palabras en tiempo real no pide mucho:

1. Elige un juego que funcione en el navegador. Cada descarga o registro es una ocasión más para que alguien se rinda. (Yo hago LexiClash justo por eso: compartes un enlace, la gente lo toca y ya está dentro. La idea vale para cualquier juego.)

2. Pon la cuadrícula en la pantalla más grande que tengas. Sirve la tele, y también la laptop sobre un estante. Los demás juegan desde su teléfono.

3. Haz rondas cortas. Tres minutos dan para una remontada, y perder no duele mucho tiempo.

4. Juega al mejor de cinco y para mientras siga siendo divertido. Con suerte, la semana que viene lo propone otro.`,
      },
      {
        title: 'Preguntas frecuentes',
        content: `¿Se están muriendo los juegos de palabras por turnos?
No lo creo, y el título de este artículo es un poco dramático. Siguen yendo bien para partidas a distancia y para quien disfruta pensando cada jugada con calma. Lo que digo es más modesto: para un grupo que quiere jugar junto esta noche, el tiempo real suele encajar mejor.

¿Con qué puedo reemplazar a Words With Friends online?
Si quieres jugar en vivo con un grupo, busca un juego de palabras en tiempo real que funcione en el navegador, sin descarga y sin cuenta. LexiClash está hecho para eso: creas una sala, compartes un solo enlace y hasta 50 amigos juegan la misma cuadrícula de letras en vivo. Las rondas duran 2 o 3 minutos en vez de días.

¿El tiempo real es mejor para fiestas y grupos?
Por lo general, sí. Todos juegan a la vez, así que sumar gente no suma espera, y una ronda cabe en una fiesta, una clase o una cena familiar. En un juego por turnos, cada jugador de más alarga la espera entre tus jugadas.

¿Puedo jugar juegos de palabras con amigos online gratis?
Sí. LexiClash es gratis, funciona en cualquier navegador y no pide registro: creas una sala, compartes el enlace o el código QR, y tus amigos entran desde el teléfono o la computadora. Jugar en solitario contra bots también es gratis.`,
      },
    ],
    backToBlog: 'Volver al Blog',
    playDaily: 'Prueba la Palabra del Día',
    startPracticing: 'Jugar Ahora',
  },
};
