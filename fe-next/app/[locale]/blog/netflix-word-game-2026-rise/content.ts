// Article content — culturally adapted per locale, NOT machine-translated.
// Hebrew written with native idiom (per project rule); other locales hand-styled.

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

const HERO = '/images/blog/netflix-word-games.jpg';
const IMG_MULTIPLAYER = '/images/blog/multiplayer-social.jpg';
const IMG_BRAIN = '/images/blog/brain-training-words.jpg';
const IMG_VOCAB = '/images/blog/vocabulary-building.jpg';

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: "Netflix Just Dropped a Word Game — And It's Not an Accident. 2026 Is the Year Word Games Took Over.",
    heading: 'Netflix Added a Word Game. Here\'s Why I Think It Did.',
    subtitle:
      "Streaming giants, daily-puzzle obsession, brain-training boom, and a TikTok-shaped social loop. Why every screen you own suddenly wants you spelling things.",
    category: 'Trends',
    readTime: '6 min read',
    authorName: 'Ohad Fisher',
    authorBio:
      "I build LexiClash, a word game, so I have a stake in this subject. Bias acknowledged.",
    sections: [
      {
        content: `Netflix added a word game. At first glance, that sounds boring: streaming service adds puzzle, cool, fine.

But I make word games, so I care. In April 2026 a [new version of Scattergories joined Netflix Puzzled](https://best-of-netflix.com/what-to-know-about-scattegories-on-netflix-puzzled/), the company's collection of daily puzzles. That came after [Boggle Party, a word game for up to eight players on the TV](https://about.netflix.com/en/news/level-up-your-holidays-with-party-games-coming-to-netflix-on-tv), with phones as controllers.

So the company you open for films and series now also wants to be where you do your daily puzzle. Here's how I think we got here. A lot of what follows is my own reading, and I'll say where it's more than that.`,
        image: { src: '/images/blog/netflix-word-games.jpg', alt: 'Neo-brutalist illustration of word games taking over a TV screen' },
      },
      {
        title: 'The Wordle bomb — and the four-year aftershock',
        content: `To understand why Netflix is launching word games in 2026, rewind to early 2022.

Josh Wardle, a software engineer in Brooklyn, built a tiny word puzzle for his partner and named it after himself: Wordle. No ads. No accounts. No leaderboard. Just guess a five-letter word once a day.

It had [90 players on November 1, 2021, and 300,000 two months later](https://techcrunch.com/2022/01/31/popular-puzzle-game-wordle-is-being-purchased-by-the-new-york-times). By the end of January it had millions a day, and The New York Times bought it for a price [in the low seven figures](https://www.theverge.com/2022/1/31/22911274/wordle-new-york-times-free-games). The Times already had Spelling Bee. Connections and Strands came after.

If you run an app that needs people to come back, it's easy to see the appeal. There's a reason to return every day, a result people share without being asked, and a streak you'd hate to lose. My guess is that plenty of product teams took notes.`,
      },
      {
        title: 'Why Netflix specifically — and why now',
        content: `Netflix is best known for films and series, and it [expects to spend about $20 billion on content in 2026](https://au.variety.com/2026/tv/news/netflix-q4-2025-financial-earnings-subscribers-32133). So why bother with a daily word puzzle?

Netflix hasn't given me its reasons, so this is a guess. A series gives you something to open the app for until you finish it. A daily puzzle gives you a small reason to come back tomorrow, whatever you happen to be watching.

A word puzzle is also small next to a drama series. It needs no cast and no sets, and there can be a new one every day.

Netflix has offered games since 2021, so this didn't come from nowhere. And a puzzle fits a different part of the day. You may not have 90 minutes for a movie, but you probably have four minutes while the kettle boils.

Newspapers worked this out long ago with the crossword. A streaming service doing the same is the new part.`,
        image: { src: '/images/blog/multiplayer-social.jpg', alt: 'Friends playing a word game together on phones' },
      },
      {
        title: 'Are word games good for your brain? What one big study found',
        content: `Word games used to live in the same drawer as brain-training ads: vaguely "good for your brain," with big promises and not much behind them.

There is real research, and it's more modest than the headlines. In [a 2019 study of more than 19,000 people aged 50 to 93](https://doi.org/10.1002/gps.5033), those who did word puzzles more often scored better on online tests of thinking and memory. It was a single snapshot. People with sharper skills may simply enjoy puzzles more, so it doesn't show that puzzles cause the difference.

What word games do have is a good reputation. Few people feel guilty about finishing a crossword, and a daily puzzle has a clear end.

I think that helps explain the appeal for a company like Netflix. You can enjoy a puzzle because it's fun, and that's reason enough.`,
        image: { src: '/images/blog/brain-training-words.jpg', alt: 'Word games and brain training illustration' },
      },
      {
        title: 'Watching other people solve puzzles',
        content: `Solving a puzzle used to be private. The subway. The bathroom. Not broadcast.

Then short video came along, and it turned out that watching someone solve a puzzle with commentary can be fun. People film their Connections guesses, post their Wordle streaks, and argue about the answer in the comments.

Wordle's "I got it in 3" share button was a quietly brilliant product decision. It let people show off without spoiling the answer, and it told their friends the game existed.

Multiplayer word games slot perfectly here. You can clip the moment you steal a 9-letter word from your friend at the buzzer. You can complain about your letters, or about the word you missed by half a second. There's a story in every round.

Wordle showed how well that works with a few colored squares.`,
      },
      {
        title: 'Why every language needs its own word game',
        content: `Word games are slowly becoming multilingual.

The famous ones started in English. Wordle began that way, and so did Spelling Bee. Translating the buttons isn't enough for a word game, because every language needs its own word list and its own rules.

Hebrew runs right to left and has five letters that change shape at the end of a word. Japanese puzzles usually work with kana, where each character is a sound. Spanish has to decide what to do with accents and the ñ.

That work is worth doing. Somebody who thinks in Hebrew or Japanese deserves a puzzle that was made for the language, and there's still plenty of room for good ones.`,
        image: { src: '/images/blog/vocabulary-building.jpg', alt: 'Vocabulary growing across languages illustration' },
      },
      {
        title: 'What this means for you',
        content: `If you're a player: there are plenty of good word games to choose from, and many cost nothing to try.

If you're a developer: a clever puzzle still matters, but it's only the start. Think about community, languages other than English, and what makes somebody come back tomorrow.

If you're a parent or teacher: word games are an easy way to play with vocabulary and spelling together. Pick one with a clear end, and play it with the kids if you can.

And if you're me: I get to make word games at a time when even Netflix has one. Pretty good.

Time to go play.`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: "Try Today's Puzzle",
    practice: "Practice Solo",
    playMultiplayer: "Play Multiplayer",
  },
  he: {
    title: 'נטפליקס שחררה משחק מילים — וזה לא צירוף מקרים. 2026 היא השנה שמשחקי מילים השתלטו על הכל.',
    heading: 'נטפליקס הוסיפה משחק מילים. הנה למה, לדעתי.',
    subtitle:
      'ענקיות סטרימינג, התמכרות לחידה היומית, גל אימוני המוח וטיקטוק שהפך פתרון חידות לספורט צפייה. למה כל מסך בבית רוצה פתאום שתאייתו.',
    category: 'טרנדים',
    readTime: '9 דקות קריאה',
    authorName: 'אוהד פישר',
    authorBio:
      'אני בונה את LexiClash, משחק מילים, אז יש לי עניין אישי בנושא. ההטיה מוצהרת.',
    sections: [
      {
        content: `אז נטפליקס הוסיפה משחק מילים.

נשמע משעמם? הגיוני. שירות סטרימינג מוסיף עוד חידה קטנה. אז מה.

אבל אני מפתח משחקי מילים, אז אותי זה מעניין. באפריל 2026 [גרסה חדשה של Scattergories הצטרפה ל-Netflix Puzzled](https://best-of-netflix.com/what-to-know-about-scattegories-on-netflix-puzzled/), אוסף החידות היומיות של החברה. לפני כן הגיע [Boggle Party, משחק מילים על מסך הטלוויזיה לעד שמונה שחקנים](https://about.netflix.com/en/news/level-up-your-holidays-with-party-games-coming-to-netflix-on-tv), שבו הטלפון משמש כשלט.

כלומר, החברה שפותחים בשביל סרטים וסדרות רוצה להיות גם המקום של החידה היומית. הנה איך לדעתי הגענו לכאן. הרבה ממה שכתוב כאן הוא פרשנות שלי, וכשיש מקור אני מקשר אליו.`,
        image: { src: HERO, alt: 'איור ניאו־ברוטליסטי של משחקי מילים שמשתלטים על מסך טלוויזיה' },
      },
      {
        title: 'פצצת הוורדל — ושנים של רעידות משנה',
        content: `כדי להבין למה נטפליקס משיקה משחק מילים ב־2026, צריך לחזור לתחילת 2022.

ג׳וש וורדל, מהנדס תוכנה מברוקלין, בנה חידת מילים קטנה בשביל בת הזוג שלו וקרא לה על שמו: Wordle. בלי פרסומות. בלי משתמשים. בלי לוח מובילים. רק לנחש מילה בת חמש אותיות פעם ביום.

[ב־1 בנובמבר 2021 היו לו 90 שחקנים, וחודשיים אחר כך 300,000](https://techcrunch.com/2022/01/31/popular-puzzle-game-wordle-is-being-purchased-by-the-new-york-times). עד סוף ינואר כבר שיחקו בו מיליונים ביום, והניו יורק טיימס קנה אותו בסכום של [שבע ספרות נמוכות](https://www.theverge.com/2022/1/31/22911274/wordle-new-york-times-free-games). ספלינג בי כבר היה אז אצל הטיימס. קונקשנס וסטרנדס הגיעו אחר כך.

אם יש לכם אפליקציה שצריכה שאנשים יחזרו אליה, קל להבין את הקסם: סיבה לחזור כל יום, תוצאה שאנשים משתפים בלי שביקשו מהם, ורצף שלא רוצים לאבד. אני מנחש שלא מעט צוותי מוצר רשמו לעצמם הערות.`,
      },
      {
        title: 'למה דווקא נטפליקס, ולמה עכשיו',
        content: `נטפליקס מוכרת בעיקר בזכות סרטים וסדרות, והיא [צופה להוציא כ־20 מיליארד דולר על תוכן ב־2026](https://au.variety.com/2026/tv/news/netflix-q4-2025-financial-earnings-subscribers-32133). אז למה להתעסק עם חידת מילים יומית?

נטפליקס לא סיפרה לי את הסיבות שלה, אז זה ניחוש. סדרה נותנת סיבה לפתוח את האפליקציה עד שמסיימים אותה. חידה יומית נותנת סיבה קטנה לחזור מחר, בלי קשר למה שרואים עכשיו.

חידת מילים היא גם הפקה קטנה לעומת סדרת דרמה. אין שחקנים ואין תפאורה, ואפשר להוציא אחת חדשה כל יום.

נטפליקס מציעה משחקים מאז 2021, אז זה לא הגיע משום מקום. וחידה מתאימה לחלק אחר של היום. לא תמיד יש 90 דקות לסרט, אבל כנראה יש ארבע דקות עד שהקומקום רותח.

עיתונים הבינו את זה מזמן עם התשבץ. החידוש הוא ששירות סטרימינג עושה אותו דבר.`,
        image: { src: IMG_MULTIPLAYER, alt: 'חברים משחקים יחד במשחק מילים בטלפונים' },
      },
      {
        title: 'משחקי מילים טובים למוח? מה מצא מחקר גדול אחד',
        content: `פעם משחקי מילים גרו באותה מגירה עם פרסומות לאימון מוח: "טוב למוח" באופן כללי, הבטחות גדולות ומעט מאוד מאחוריהן.

יש מחקר אמיתי, והוא צנוע יותר מהכותרות. [במחקר מ־2019 על יותר מ־19,000 אנשים בני 50 עד 93](https://doi.org/10.1002/gps.5033), מי שפתרו חידות מילים לעיתים קרובות יותר קיבלו ציונים טובים יותר במבחני חשיבה וזיכרון מקוונים. זו הייתה מדידה חד־פעמית. ייתכן שאנשים חדים יותר פשוט נהנים יותר מחידות, כך שהמחקר לא מראה שהחידות הן הסיבה להבדל.

מה שכן יש למשחקי מילים הוא שם טוב. מעטים מרגישים אשמה אחרי שסיימו תשבץ, ולחידה יומית יש סוף ברור.

לדעתי זה חלק מהעניין של חברה כמו נטפליקס. אפשר ליהנות מחידה פשוט כי היא כיפית, וזו סיבה מספיק טובה.`,
        image: { src: IMG_BRAIN, alt: 'איור של אימון מוח ומשחקי מילים' },
      },
      {
        title: 'לצפות באחרים פותרים חידות',
        content: `גם הצפייה בחידות השתנתה.

פעם היו פותרים חידת מילים בשקט. ברכבת. בשירותים. לא משדרים את החוויה.

ואז הגיעו הסרטונים הקצרים, והתברר שכיף לראות מישהו פותר חידה ומסביר תוך כדי. אנשים מצלמים את הניחושים שלהם בקונקשנס, מפרסמים רצפים של וורדל ומתווכחים על התשובה בתגובות.

כפתור ה"קיבלתי בשלוש" של וורדל היה החלטת מוצר מבריקה. הוא נתן לאנשים להשוויץ בלי לגלות את התשובה, וסיפר לחברים שלהם שהמשחק קיים.

במשחקי מילים מרובי משתתפים, כמו המשחק בזמן אמת שלנו ב־LexiClash או Words With Friends בתורות, יש עוד יותר על מה לדבר: המילה בת תשע האותיות שגנבתם לחבר ברגע האחרון, או המילה שפספסתם בחצי שנייה.

וורדל הראה כמה טוב זה עובד עם כמה ריבועים צבעוניים.`,
      },
      {
        title: 'המציאות הרב־לשונית',
        content: `משחקי מילים הופכים לאט לאט לרב־לשוניים.

המפורסמים שבהם התחילו באנגלית. כך היה עם וורדל, וגם עם ספלינג בי. במשחק מילים לא מספיק לתרגם את הכפתורים, כי כל שפה צריכה רשימת מילים וכללים משלה.

עברית נכתבת מימין לשמאל ויש בה חמש אותיות שמשנות צורה בסוף מילה. חידות ביפנית עובדות בדרך כלל עם קאנה, שבה כל סימן הוא צליל. בספרדית צריך להחליט מה עושים עם סימני ההטעמה ועם ה־ñ.

העבודה הזו שווה את המאמץ. למי שחושב בעברית או ביפנית מגיעה חידה שנבנתה בשביל השפה, ועדיין יש הרבה מקום לחידות טובות.

(גילוי נאות: LexiClash עובד בשש שפות, כולל עברית מימין לשמאל.)`,
        image: { src: IMG_VOCAB, alt: 'איור של אוצר מילים שגדל בשפות שונות' },
      },
      {
        title: 'אז מה זה אומר לכם בפועל',
        content: `אם אתם שחקנים: יש הרבה משחקי מילים טובים לבחור מהם, ורבים מהם אפשר לנסות בחינם.

אם אתם מפתחים או מעצבים: חידה חכמה עדיין חשובה, אבל היא רק ההתחלה. חשבו על קהילה, על שפות נוספות חוץ מאנגלית ועל מה שיגרום למישהו לחזור מחר.

אם אתם הורים או מורים: משחקי מילים הם דרך קלה לשחק באוצר מילים ובאיות גם יחד. בחרו משחק עם סוף ברור, ואם אפשר, שחקו בו עם הילדים.

ואם אתם אני: אני מפתח משחקי מילים בתקופה שבה אפילו לנטפליקס יש אחד. נחמד.

עכשיו לכו לשחק.`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'נסו את החידה היומית',
    practice: 'תרגול לבד',
    playMultiplayer: 'שחקו עם אחרים',
  },

  sv: {
    title: 'Netflix släppte ett ordspel — och det är ingen tillfällighet. 2026 är året ordspelen tog över.',
    heading: 'Netflix har lagt till ett ordspel. Så här tror jag att de tänkte.',
    subtitle:
      'Streamingjättar, daglig pusselbesatthet, hjärnträningsboom och en TikTok-driven social loop. Varför varenda skärm du äger plötsligt vill att du stavar.',
    category: 'Trender',
    readTime: '9 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Bygger ordspelet LexiClash och har därför ett eget intresse i ämnet. Partiskhet erkänd.',
    sections: [
      {
        content: `Så Netflix lade till ett ordspel.

Låter trist, jag fattar. Streamingtjänst lägger till litet pussel. Vem bryr sig.

Men jag gör ordspel, så jag bryr mig. I april 2026 fick [Netflix Puzzled en ny version av Scattergories](https://best-of-netflix.com/what-to-know-about-scattegories-on-netflix-puzzled/). Puzzled är företagets samling av dagliga pussel. Innan dess kom [Boggle Party, ett ordspel på tv:n för upp till åtta spelare](https://about.netflix.com/en/news/level-up-your-holidays-with-party-games-coming-to-netflix-on-tv) där mobilen är handkontroll.

Företaget du öppnar för filmer och serier vill alltså också vara platsen för ditt dagliga pussel. Så här tror jag att vi hamnade här. Mycket av det som följer är min egen tolkning, och där det finns en källa länkar jag till den.`,
        image: { src: HERO, alt: 'Neo-brutalistisk illustration av ordspel som tar över en TV-skärm' },
      },
      {
        title: 'Wordle-bomben — och fyra års efterskalv',
        content: `För att förstå varför Netflix lanserar ordspel 2026 måste vi tillbaka till början av 2022.

Josh Wardle, en mjukvaruingenjör i Brooklyn, byggde ett litet ordpussel åt sin partner. Han döpte det efter sig själv: Wordle. Inga annonser. Inga konton. Ingen topplista. Bara: gissa ett ord på fem bokstäver om dagen.

Det hade [90 spelare den 1 november 2021 och 300 000 två månader senare](https://techcrunch.com/2022/01/31/popular-puzzle-game-wordle-is-being-purchased-by-the-new-york-times). I slutet av januari spelade miljoner varje dag, och New York Times köpte det för ett [lågt sjusiffrigt belopp](https://www.theverge.com/2022/1/31/22911274/wordle-new-york-times-free-games). Spelling Bee fanns redan hos tidningen. Connections och Strands kom senare.

Har du en app som behöver att folk kommer tillbaka är det lätt att förstå lockelsen: en anledning att återvända varje dag, ett resultat som folk delar utan att bli ombedda och en svit man inte vill förlora. Jag gissar att en hel del produktteam antecknade.`,
      },
      {
        title: 'Varför just Netflix, och varför nu',
        content: `Netflix är mest känt för filmer och serier, och företaget [räknar med att lägga omkring 20 miljarder dollar på innehåll under 2026](https://au.variety.com/2026/tv/news/netflix-q4-2025-financial-earnings-subscribers-32133). Så varför bry sig om ett dagligt ordpussel?

Netflix har inte berättat sina skäl för mig, så det här är en gissning. En serie ger dig en anledning att öppna appen tills du har sett klart den. Ett dagligt pussel ger dig en liten anledning att komma tillbaka i morgon, oavsett vad du tittar på.

Ett ordpussel är också en liten produktion jämfört med en dramaserie. Det behövs inga skådespelare och ingen scenografi, och det kan komma ett nytt varje dag.

Netflix har erbjudit spel sedan 2021, så det här kom inte från ingenstans. Och ett pussel passar en annan del av dagen. Du har kanske inte 90 minuter över för en film, men förmodligen fyra minuter medan tevattnet kokar upp.

Tidningarna förstod det här för länge sedan med korsordet. Det nya är att en streamingtjänst gör samma sak.`,
        image: { src: IMG_MULTIPLAYER, alt: 'Vänner spelar ordspel tillsammans på telefoner' },
      },
      {
        title: 'Är ordspel bra för hjärnan? Vad en stor studie fann',
        content: `Förr låg ordspel i samma låda som reklam för hjärnträning: lite vagt "bra för hjärnan", med stora löften och inte så mycket bakom.

Det finns riktig forskning, och den är mer blygsam än rubrikerna. I [en studie från 2019 med över 19 000 personer mellan 50 och 93 år](https://doi.org/10.1002/gps.5033) fick de som löste ordpussel oftare bättre resultat på tanke- och minnestest på nätet. Det var en enda mätning. Personer med skarpare förmågor kanske helt enkelt tycker mer om pussel, så studien visar inte att pusslen är orsaken till skillnaden.

Det ordspel däremot har är gott rykte. Få får dåligt samvete av att lösa klart ett korsord, och ett dagligt pussel har ett tydligt slut.

Jag tror att det är en del av lockelsen för ett företag som Netflix. Man kan tycka om ett pussel för att det är roligt, och det räcker som skäl.`,
        image: { src: IMG_BRAIN, alt: 'Ordspel och hjärnträningsillustration' },
      },
      {
        title: 'Att titta på när andra löser pussel',
        content: `Även tittandet på pussel har förändrats.

Förr var det privat att lösa ordpussel. Pendeltåget. Toaletten. Inget man sände ut.

Sedan kom de korta videorna, och det visade sig vara kul att se någon lösa ett pussel och kommentera under tiden. Folk filmar sina gissningar i Connections, lägger upp sina Wordle-sviter och bråkar om svaret i kommentarerna.

"Jag klarade det på 3"-knappen i Wordle var ett briljant produktbeslut. Den lät folk skryta utan att avslöja svaret, och berättade för deras vänner att spelet fanns.

I ordspel med flera spelare, som vårt eget realtidsläge i LexiClash eller turbaserade Words With Friends, finns det ännu mer att prata om: ordet på nio bokstäver du knep i sista sekunden, eller ordet du missade med en halv sekund.

Wordle visade hur bra det fungerar med några färgade rutor.`,
      },
      {
        title: 'Den flerspråkiga verkligheten',
        content: `Ordspel håller sakta på att bli flerspråkiga.

De mest kända började på engelska. Så var det med Wordle, och med Spelling Bee. För ett ordspel räcker det inte att översätta knapparna, eftersom varje språk behöver sin egen ordlista och sina egna regler.

Svenskan har å, ä och ö, som är egna bokstäver. Hebreiska skrivs från höger till vänster och har fem bokstäver som ändrar form i slutet av ord. Japanska pussel bygger oftast på kana, där varje tecken är ett ljud.

Det arbetet är värt att göra. Den som tänker på svenska eller hebreiska förtjänar ett pussel som är gjort för språket, och det finns fortfarande gott om plats för bra sådana.

(Jag är partisk: LexiClash finns på sex språk, även hebreiska från höger till vänster.)`,
        image: { src: IMG_VOCAB, alt: 'Ordförråd som växer över språk' },
      },
      {
        title: 'Vad innebär det här för dig?',
        content: `Är du spelare: det finns gott om bra ordspel att välja bland, och många kan du prova gratis.

Är du utvecklare eller designer: ett smart pussel är fortfarande viktigt, men det är bara början. Tänk på community, på andra språk än engelska och på vad som får någon att komma tillbaka i morgon.

Är du förälder eller lärare: ordspel är ett enkelt sätt att leka med ordförråd och stavning tillsammans. Välj ett med ett tydligt slut, och spela det gärna med barnen.

Är du jag: jag får bygga ordspel i en tid när till och med Netflix har ett. Helt okej.

Dags att spela.`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    tryDaily: 'Prova dagens pussel',
    practice: 'Träna solo',
    playMultiplayer: 'Spela multiplayer',
  },

  ja: {
    title: 'Netflixがワードゲームを投入。偶然じゃない。2026年はワードゲームが世界を支配した年だ。',
    heading: 'Netflixがワードゲームを追加。その理由を考えてみた。',
    subtitle:
      'ストリーミング大手、デイリーパズル中毒、脳トレブーム、TikTok型ソーシャルループ。なぜ身の回りの画面が急に「言葉を綴って」と言い始めたのか。',
    category: 'トレンド',
    readTime: '9分で読める',
    authorName: 'オハド・フィッシャー',
    authorBio: 'ワードゲーム「LexiClash」を開発中。つまりこの話題の当事者です。バイアスは認めます。',
    sections: [
      {
        content: `Netflixがワードゲームを追加した。

一見、退屈なニュースだ。配信サービスがパズルを足した。ふーん、で終わる話。

でも僕はワードゲームを作る側なので、気になる。2026年4月、同社のデイリーパズル集[「Netflix Puzzled」に新しいScattergoriesが加わった](https://best-of-netflix.com/what-to-know-about-scattegories-on-netflix-puzzled/)。その前には、スマホをコントローラーにして[最大8人でテレビで遊ぶワードゲーム「Boggle Party」](https://about.netflix.com/en/news/level-up-your-holidays-with-party-games-coming-to-netflix-on-tv)も出ている。

映画やドラマを見るために開くサービスが、毎日のパズルの場所にもなろうとしているわけだ。なぜそうなったのか、僕の考えを書いてみる。以下の多くは個人的な見方で、出典があるところにはリンクを付けた。`,
        image: { src: HERO, alt: 'TV画面を支配するワードゲームのネオブルータリストイラスト' },
      },
      {
        title: 'Wordleの衝撃と、4年続く余震',
        content: `2026年にNetflixがワードゲームを出す理由を理解するには、2022年初頭に戻る必要がある。

ブルックリン在住のソフトウェアエンジニア、ジョシュ・ワードルが、パートナーのために小さな単語パズルを作った。名前は自分の名字をもじってWordle。広告もアカウントもランキングもなく、1日1回、5文字の単語を当てるだけだ。

[2021年11月1日のプレイヤーは90人、その2か月後には30万人](https://techcrunch.com/2022/01/31/popular-puzzle-game-wordle-is-being-purchased-by-the-new-york-times)。1月末には毎日数百万人が遊ぶようになり、ニューヨーク・タイムズが[7桁ドル台の前半（数百万ドル）](https://www.theverge.com/2022/1/31/22911274/wordle-new-york-times-free-games)で買収した。Spelling Beeはその前から同紙にあり、ConnectionsとStrandsはその後に登場した。

人に戻ってきてほしいアプリを作っているなら、魅力は分かりやすい。毎日戻る理由があり、頼まれなくても結果をシェアしたくなり、途切れさせたくない連続記録がある。メモを取ったプロダクトチームは少なくなかったはずだ。`,
      },
      {
        title: 'なぜNetflixで、なぜ今',
        content: `Netflixといえば映画とドラマで、[2026年には約200億ドルをコンテンツに使う見込みだ](https://au.variety.com/2026/tv/news/netflix-q4-2025-financial-earnings-subscribers-32133)。それなのに、なぜ毎日のワードパズルなのか。

Netflixから理由を聞いたわけではないので、ここは推測になる。ドラマは、見終わるまでアプリを開く理由をくれる。デイリーパズルは、今何を見ているかに関係なく、明日また来る小さな理由をくれる。

それに、ワードパズルはドラマに比べれば小さな制作物だ。俳優もセットもいらず、毎日新しいものを出せる。

Netflixは2021年からゲームを提供しているので、突然の話ではない。パズルは1日の中の別の時間にも合う。映画を見る90分はなくても、お湯が沸くまでの4分ならたぶんある。

新聞は昔からクロスワードで同じことをしてきた。新しいのは、それを配信サービスがやっていることだ。`,
        image: { src: IMG_MULTIPLAYER, alt: 'スマホで一緒にワードゲームを遊ぶ友達' },
      },
      {
        title: 'ワードゲームは脳に良い？ある大規模研究の結果',
        content: `かつてワードゲームは、脳トレの広告と同じ引き出しに入っていた。漠然と「脳に良い」とされ、約束は大きいのに裏付けは少なかった。

きちんとした研究はあるが、見出しよりは控えめな内容だ。[50〜93歳の1万9000人以上を対象にした2019年の研究](https://doi.org/10.1002/gps.5033)では、ワードパズルをよくする人ほど、オンラインの思考と記憶のテストで成績が良い傾向があった。ただし一度きりの調査だ。もともと得意な人がパズルを好んでいるだけかもしれず、パズルが差の原因だとは言えない。

それでも、ワードゲームの印象は良い。クロスワードを解き終えて後ろめたくなる人は少ないし、デイリーパズルにははっきりした終わりがある。

Netflixのような会社にとっても、そこが魅力の一つなのだと思う。パズルは楽しいから遊ぶ。理由はそれで十分だ。`,
        image: { src: IMG_BRAIN, alt: 'ワードゲームと脳トレのイラスト' },
      },
      {
        title: 'ほかの人がパズルを解くのを見る楽しみ',
        content: `パズルは「見るもの」にもなった。

昔は、ワードパズルは一人でこっそり解くものだった。電車の中や、トイレの中で。人に見せるものではなかった。

そこに短い動画が広まって、誰かが実況しながらパズルを解く様子は、見ていても楽しいと分かった。Connectionsの予想を撮影したり、Wordleの連続記録を投稿したり、コメント欄で答えについて言い合ったりする。

Wordleの「3回で当てた」シェアボタンは、見事なプロダクト判断だった。答えをばらさずに自慢できて、友達にゲームの存在も伝わる。

LexiClashのリアルタイム対戦やターン制のWords With Friendsのようなマルチプレイヤーなら、話の種はもっと増える。終了直前に奪った9文字の単語や、あと0.5秒で逃した単語だ。

色付きの四角がいくつかあるだけでそれがうまくいくことを、Wordleは見せてくれた。`,
      },
      {
        title: '言語ごとにワードゲームが必要な理由',
        content: `ワードゲームは少しずつ多言語になってきている。

有名なものは英語から始まった。Wordleもそうだし、Spelling Beeもそうだ。ワードゲームは、ボタンを翻訳するだけでは足りない。言語ごとに単語リストとルールが必要になる。

日本語のパズルはたいてい、一文字が一つの音を表すかなを使う。濁点や小さい「っ」をどう扱うかも決めなければならない。ヘブライ語は右から左に書き、単語の最後で形が変わる文字が5つある。

手間はかかるが、やる価値はある。日本語やヘブライ語で考える人には、その言語のために作られたパズルがあっていいし、良いものが入る余地はまだたくさんある。

（少し宣伝になるが、僕の作っているLexiClashも、右から左に書くヘブライ語を含む6言語で遊べる。）`,
        image: { src: IMG_VOCAB, alt: '多言語にわたって伸びる語彙のイラスト' },
      },
      {
        title: 'で、あなたにとっては？',
        content: `プレイヤーなら：良いワードゲームの選択肢はたくさんあり、無料で試せるものも多い。

開発者・デザイナーなら：巧妙なパズルは今も大事だが、それは出発点にすぎない。コミュニティ、英語以外の言語、そして明日また戻ってきてもらう理由を考えよう。

親や先生なら：ワードゲームは、語彙やつづりで一緒に遊べる手軽な方法だ。終わりがはっきりしたものを選んで、できれば子どもと一緒に遊んでほしい。

僕の場合：Netflixまでワードゲームを出す時代に、ワードゲームを作っている。なかなかいい。

さあ、遊ぼう。`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: '今日のパズルを解く',
    practice: 'ソロ練習',
    playMultiplayer: 'マルチプレイヤーで遊ぶ',
  },

  es: {
    title: 'Netflix acaba de lanzar un juego de palabras — y no es casualidad. 2026 es el año en que los juegos de palabras lo conquistaron todo.',
    heading: 'Netflix añadió un juego de palabras. Por qué creo que lo hizo.',
    subtitle:
      'Gigantes del streaming, obsesión por el puzzle diario, boom del entrenamiento cerebral y un bucle social al estilo TikTok. Por qué cada pantalla que tienes de repente quiere que deletrees.',
    category: 'Tendencias',
    readTime: '9 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio:
      'Desarrollo LexiClash, un juego de palabras, así que tengo un interés propio en el tema. Sesgo confirmado.',
    sections: [
      {
        content: `Así que Netflix añadió un juego de palabras.

Suena aburrido al principio, lo sé. Un servicio de streaming añade un pequeño puzzle. Pues vale. ¿A quién le importa?

A mí, porque hago juegos de palabras. En abril de 2026, [una nueva versión de Scattergories se sumó a Netflix Puzzled](https://best-of-netflix.com/what-to-know-about-scattegories-on-netflix-puzzled/), la colección de puzzles diarios de la compañía. Antes había llegado [Boggle Party, un juego de palabras en la tele para hasta ocho jugadores](https://about.netflix.com/en/news/level-up-your-holidays-with-party-games-coming-to-netflix-on-tv), con el móvil como mando.

O sea que la empresa que abres para ver películas y series también quiere ser el lugar de tu puzzle diario. Así es como creo que llegamos hasta aquí. Buena parte de lo que sigue es mi propia lectura, y donde hay una fuente, la enlazo.`,
        image: { src: HERO, alt: 'Ilustración neo-brutalista de juegos de palabras tomando una pantalla de TV' },
      },
      {
        title: 'La bomba Wordle — y cuatro años de réplicas',
        content: `Para entender por qué Netflix lanza juegos de palabras en 2026, hay que volver a principios de 2022.

Josh Wardle, un ingeniero de software de Brooklyn, le hizo un puzzle pequeño a su pareja. Lo bautizó jugando con su apellido: Wordle. Sin anuncios. Sin cuentas. Sin tabla de clasificación. Solo: adivina una palabra de cinco letras al día.

Tenía [90 jugadores el 1 de noviembre de 2021 y 300.000 dos meses después](https://techcrunch.com/2022/01/31/popular-puzzle-game-wordle-is-being-purchased-by-the-new-york-times). A finales de enero ya lo jugaban millones de personas cada día, y The New York Times lo compró por [siete cifras bajas](https://www.theverge.com/2022/1/31/22911274/wordle-new-york-times-free-games). El Times ya tenía Spelling Bee. Connections y Strands llegaron después.

Si tienes una app que necesita que la gente vuelva, es fácil ver el atractivo: un motivo para regresar cada día, un resultado que se comparte sin que nadie lo pida y una racha que no quieres perder. Supongo que más de un equipo de producto tomó nota.`,
      },
      {
        title: 'Por qué Netflix específicamente, y por qué ahora',
        content: `Netflix es conocida sobre todo por sus películas y series, y [prevé gastar unos 20.000 millones de dólares en contenido en 2026](https://au.variety.com/2026/tv/news/netflix-q4-2025-financial-earnings-subscribers-32133). Entonces, ¿para qué molestarse con un puzzle de palabras diario?

Netflix no me contó sus razones, así que esto es una suposición. Una serie te da un motivo para abrir la app hasta que la terminas. Un puzzle diario te da un pequeño motivo para volver mañana, estés viendo lo que estés viendo.

Un puzzle de palabras también es una producción pequeña al lado de una serie dramática. No necesita actores ni decorados, y puede haber uno nuevo cada día.

Netflix ofrece juegos desde 2021, así que esto no salió de la nada. Y un puzzle encaja en otro momento del día. Quizá no tengas 90 minutos para una película, pero seguramente tienes cuatro mientras hierve el agua.

Los periódicos lo entendieron hace mucho con el crucigrama. Lo nuevo es que lo haga un servicio de streaming.`,
        image: { src: IMG_MULTIPLAYER, alt: 'Amigos jugando un juego de palabras juntos en sus móviles' },
      },
      {
        title: '¿Los juegos de palabras son buenos para el cerebro? Lo que encontró un estudio grande',
        content: `Antes los juegos de palabras vivían en el mismo cajón que los anuncios de entrenamiento cerebral: vagamente "buenos para el cerebro", con grandes promesas y poco detrás.

Hay investigación de verdad, y es más modesta que los titulares. En [un estudio de 2019 con más de 19.000 personas de entre 50 y 93 años](https://doi.org/10.1002/gps.5033), quienes hacían puzzles de palabras con más frecuencia obtuvieron mejores resultados en pruebas en línea de razonamiento y memoria. Fue una sola medición. Puede que a la gente con más facilidad simplemente le gusten más los puzzles, así que no demuestra que sean la causa de la diferencia.

Lo que sí tienen los juegos de palabras es buena fama. Poca gente se siente culpable por terminar un crucigrama, y un puzzle diario tiene un final claro.

Creo que eso es parte del atractivo para una empresa como Netflix. Un puzzle se puede disfrutar porque es divertido, y con eso basta.`,
        image: { src: IMG_BRAIN, alt: 'Ilustración de juegos de palabras y entrenamiento cerebral' },
      },
      {
        title: 'Mirar a otros resolver puzzles',
        content: `También ha cambiado esto: ahora los puzzles se miran.

Antes, resolver un puzzle era privado. En el metro. En el baño. No era algo que se retransmitiera.

Después llegaron los videos cortos, y resultó que ver a alguien resolver un puzzle mientras lo comenta puede ser divertido. La gente graba sus intentos de Connections, publica sus rachas de Wordle y discute la respuesta en los comentarios.

El botón "lo saqué en 3" de Wordle fue una decisión de producto brillante. Permitía presumir sin revelar la respuesta, y de paso les contaba a los amigos que el juego existía.

En los multijugador, como nuestras partidas en tiempo real en LexiClash o los turnos de Words With Friends, hay todavía más que contar: la palabra de nueve letras que le robaste a un amigo en el último segundo, o la que se te escapó por medio segundo.

Wordle mostró lo bien que funciona eso con unos pocos cuadraditos de colores.`,
      },
      {
        title: 'La realidad multilingüe',
        content: `Los juegos de palabras se están volviendo multilingües, poco a poco.

Los más famosos empezaron en inglés. Así fue con Wordle y también con Spelling Bee. En un juego de palabras no basta con traducir los botones, porque cada idioma necesita su propia lista de palabras y sus propias reglas.

En español hay que decidir qué hacer con las tildes y la ñ. El hebreo se escribe de derecha a izquierda y tiene cinco letras que cambian de forma al final de la palabra. Los puzzles en japonés suelen usar kana, donde cada signo es un sonido.

Ese trabajo vale la pena. Quien piensa en español o en hebreo merece un puzzle hecho para su idioma, y todavía hay mucho sitio para los buenos.

(No soy imparcial: LexiClash está en seis idiomas, incluido el hebreo de derecha a izquierda.)`,
        image: { src: IMG_VOCAB, alt: 'Ilustración de vocabulario creciendo a través de idiomas' },
      },
      {
        title: '¿Qué significa todo esto para ti?',
        content: `Si eres jugador: hay muchos juegos de palabras buenos para elegir, y varios se pueden probar gratis.

Si eres desarrollador o diseñador: un puzzle ingenioso sigue importando, pero es solo el comienzo. Piensa en la comunidad, en otros idiomas además del inglés y en qué hace que alguien vuelva mañana.

Si eres padre, madre o docente: los juegos de palabras son una forma fácil de jugar juntos con el vocabulario y la ortografía. Elige uno con un final claro y, si puedes, juégalo con los niños.

Y si eres yo: me toca hacer juegos de palabras en una época en la que hasta Netflix tiene uno. No está nada mal.

Hora de jugar.`,
      },
    ],
    backToBlog: 'Volver al blog',
    tryDaily: 'Probar el puzzle de hoy',
    practice: 'Practicar en solitario',
    playMultiplayer: 'Jugar Scrabble Online en Español',
  },
};
