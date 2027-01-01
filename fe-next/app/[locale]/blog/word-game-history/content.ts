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
    title: 'From Ancient Tiles to Digital Grids: The Wild History of Word Games',
    subtitle: 'Old riddles, crossword mania, a tray of lettered dice, and one five-letter word a day.',
    category: 'History',
    readTime: '6 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'I build LexiClash, a multiplayer word game, and I like knowing where games like it came from.',
    sections: [
      {
        content: `Word games are older than printing and older than paper. They also have a habit of turning into crazes. A puzzle that fills a corner of a Sunday paper becomes the thing everyone buys a book of. A game made for two people ends up on millions of phones.

This is a short tour of how that happened, from Sumerian riddles and a Latin word square to an unemployed architect in New York, a tray of dice and a Welsh software engineer.

A few famous versions of these stories are legends, so the sources are linked along the way and listed at the end.`,
      },
      {
        title: 'Ancient origins: riddles and word squares',
        content: `Riddles are the oldest wordplay we have on record. [The earliest known ones come from Sumer](https://en.wikipedia.org/wiki/Riddle), and the oldest tablet is said to date from around 2000 BCE. In Babylon they were copied into schoolbooks, which makes them homework as much as entertainment.

The Greeks gave us the word acrostic, for verse in which the first letters of the lines spell out something of their own. The Romans had word squares, grids that read the same across and down. The most famous one reads SATOR AREPO TENET OPERA ROTAS. [The oldest known copies were found at Pompeii](https://en.wikipedia.org/wiki/Sator_Square), and another was scratched into a plaster wall at Cirencester in England.

Nobody has settled what it means. Some scholars saw a hidden Christian prayer in it, others a Roman word puzzle that Christians adopted later. In the Middle Ages it was used as a charm, so for a while these words really were treated as magic.

Riddles kept going as well. The [Exeter Book](https://en.wikipedia.org/wiki/Exeter_Book), an English manuscript from the late tenth century, holds almost a hundred of them in verse.`,
      },
      {
        title: 'The Scrabble story: a slow start, then a craze',
        content: `In the early 1930s Alfred Mosher Butts was an architect without work in New York, and he decided to design a board game. He wanted something between luck and skill, with the letter play of anagrams and the crossing words of a crossword. To decide how many tiles each letter should get, [he counted letters on the front page of The New York Times](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts).

He called it Lexiko, and later Criss-Crosswords. The game companies he approached turned it down.

In 1948 James Brunot, who owned one of the original sets, [bought the right to manufacture it](https://en.wikipedia.org/wiki/Scrabble) and agreed to pay Butts a royalty on every copy. He moved some of the premium squares, simplified the rules and renamed it Scrabble. His family put sets together in a converted schoolhouse in Connecticut.

Demand eventually outgrew the schoolhouse, and in 1952 Brunot licensed the game to Selchow and Righter, one of the companies that had rejected it earlier. In 1954 nearly four million sets were sold.

So there was no theft in it. Butts had the idea, Brunot got it made, and the two of them had a contract.`,
      },
      {
        title: 'The crossword craze (1920s viral)',
        content: `On December 21, 1913, the New York World printed a diamond-shaped puzzle by Arthur Wynne, a journalist born in Liverpool. He called it a "Word-Cross". The name was soon flipped around, and [it is often cited as the first crossword](https://en.wikipedia.org/wiki/Crossword).

For ten years crosswords were a Sunday newspaper feature. Then, in 1924, Richard Simon's aunt asked whether there was a book of them. There wasn't, so Simon and his partner Max Schuster published one, with a pencil attached. It was the start of their publishing house.

[The book set off a craze](https://www.americanheritage.com/1924-seventy-five-years-ago-0). According to American Heritage, almost half a million puzzle books were sold within a year. The Pennsylvania Railroad printed puzzles on the back of its menus and kept a dictionary and a thesaurus for passengers who got stuck. Librarians and professors were pestered for the names of Roman emperors and Albanian rivers.

Not everyone was charmed. A New York Times editorial in 1924 called the hobby "a primitive form of mental exercise". The same paper started its own Sunday crossword in 1942.

If you remember the winter of Wordle, the pattern is familiar: one small puzzle, and suddenly everybody is comparing notes.`,
      },
      {
        title: 'Boggle and the speed revolution',
        content: `Allan Turoff was an industrial designer who had moved into toys. In 1969 he built a prototype of a letter-grid game that he called Find-A-Word. Parker Brothers turned it down, came back to it in 1972, and [released it as Boggle for the 1973 holiday season](https://en.wikipedia.org/wiki/Boggle).

The setup is simple. Sixteen lettered dice sit in a covered 4x4 tray. Someone shakes it, the dice settle, a three-minute sand timer starts, and everybody writes down words at the same time. When the sand runs out, you read your lists aloud. A word that more than one player found is crossed off, so only your own finds score.

That changed the rhythm. In Scrabble you wait for your turn and plan the next one. In Boggle nobody waits, and the pressure comes from the clock and from the sound of other people writing.

It also rewards a slightly different skill. A big vocabulary helps, but so does a quick eye for letter patterns, and a twelve-year-old who spots words fast can give a well-read adult a hard time.

This is the DNA that LexiClash inherits: everyone plays simultaneously on the same grid, racing against the clock.`,
      },
      {
        title: 'Wordle: from 90 players to millions',
        content: `Josh Wardle, a Welsh software engineer, made an early version of a five-letter guessing game in 2013 and put it aside. During the pandemic he and his partner got into the New York Times word puzzles, and he went back to it. His partner had already sorted the word list and kept the words people would recognize.

The game went public in October 2021 as Wordle. One puzzle a day, six guesses, no account and no ads. [On November 1 it had 90 players, and on January 2 more than 300,000](https://en.wikipedia.org/wiki/Wordle). A week after that it was over two million. At the end of January 2022 The New York Times bought it for a price "in the low-seven figures".

Guess-the-word games had existed for decades, so the mechanics don't explain it. The design around them does. Everyone got the same word on the same day, which gave people something to talk about. The colored squares let you show how it went without giving the answer away. And after one puzzle you were finished until tomorrow.

Butts waited years for somebody to manufacture his game. Wardle went from 90 players to a sale in three months. The appeal is similar, though: a handful of letters, a few rules, and the small click when a word falls into place. The people who copied riddles onto clay would probably recognize it.`,
      },
      {
        content: `Sources:
- [Riddle](https://en.wikipedia.org/wiki/Riddle), Wikipedia
- [Sator Square](https://en.wikipedia.org/wiki/Sator_Square), Wikipedia
- [Exeter Book](https://en.wikipedia.org/wiki/Exeter_Book), Wikipedia
- [Alfred Mosher Butts](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts), Wikipedia
- [Scrabble](https://en.wikipedia.org/wiki/Scrabble), Wikipedia
- [Crossword](https://en.wikipedia.org/wiki/Crossword), Wikipedia
- [1924: Seventy-five Years Ago](https://www.americanheritage.com/1924-seventy-five-years-ago-0), American Heritage
- [Boggle](https://en.wikipedia.org/wiki/Boggle), Wikipedia
- [Wordle](https://en.wikipedia.org/wiki/Wordle), Wikipedia`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Daily Challenge',
    practice: 'Practice',
  },
  he: {
    title: 'מהאריחים העתיקים ועד רשתות דיגיטליות: ההיסטוריה האמיתית של משחקי מילים',
    subtitle: 'חידות על לוחות חימר, טירוף תשבצים, מגש של קוביות אותיות, ומילה אחת בת חמש אותיות ביום.',
    category: 'היסטוריה',
    readTime: 'זמן קריאה: 7 דקות',
    authorName: 'אוהד פישר',
    authorBio: 'אני בונה את LexiClash, משחק מילים מרובה משתתפים, ואוהב לדעת מאיפה הגיעו משחקים כאלה.',
    sections: [
      {
        content: `משחקי מילים עתיקים יותר מהדפוס ואפילו מהנייר, ויש להם נטייה להפוך לשיגעון. חידה שממלאת פינה בעיתון של יום ראשון הופכת לספר שכולם קונים, ומשחק שנבנה בשביל שני אנשים מגיע למיליוני טלפונים.

זה סיור קצר בדרך לשם: מחידות שומריות ומריבוע מילים בלטינית, דרך אדריכל מובטל בניו יורק ומגש של קוביות, ועד מהנדס תוכנה ולשי.

חלק מהגרסאות המפורסמות של הסיפורים האלה הן אגדות, ולכן המקורות מקושרים לאורך הדרך ומרוכזים בסוף.`,
      },
      {
        title: 'מקורות עתיקים: חידות וריבועי מילים',
        content: `החידות הן משחקי המילים העתיקים ביותר שתועדו. [המוקדמות שבהן מגיעות משומר](https://en.wikipedia.org/wiki/Riddle), והלוח העתיק ביותר מתוארך לסביבות שנת 2000 לפני הספירה. בבבל העתיקו אותן לספרי לימוד, כך שהן היו שיעורי בית לא פחות מבידור.

מהיוונים קיבלנו את האקרוסטיכון, שיר שהאותיות הראשונות של שורותיו יוצרות מילה או מסר. לרומאים היו ריבועי מילים, שנקראים אותו דבר לרוחב ולאורך. המפורסם שבהם הוא SATOR AREPO TENET OPERA ROTAS. [העותקים העתיקים ביותר שלו נמצאו בפומפיי](https://en.wikipedia.org/wiki/Sator_Square), ועותק אחר נחרט על קיר מטויח בסיירנססטר שבאנגליה.

עד היום אין הסכמה על המשמעות. יש חוקרים שראו בו תפילה נוצרית מוסתרת, ואחרים סבורים שזו חידת מילים רומית שהנוצרים אימצו מאוחר יותר. בימי הביניים השתמשו בו כקמע, כך שלמילים האלה באמת ייחסו כוח.`,
      },
      {
        title: 'חידות בימי הביניים',
        content: `גם אחרי נפילת רומא המשיכו לשחק במילים, והרבה ממה שנשאר לנו מהתקופה נשמר בכתבי יד של כנסיות ומנזרים.

הדוגמה היפה ביותר היא [ספר אקסטר](https://en.wikipedia.org/wiki/Exeter_Book), כתב יד באנגלית עתיקה מסוף המאה העשירית. יש בו כמעט מאה חידות, וכולן כתובות כשירה: חפץ או תופעת טבע מתארים את עצמם, והקורא צריך לנחש במי מדובר.

עד לתשבץ המודרני עברו עוד יותר מתשע מאות שנה.`,
      },
      {
        title: 'סקרבל: התחלה איטית ואז שיגעון',
        content: `בתחילת שנות השלושים אלפרד מושר באטס היה אדריכל מובטל בניו יורק, והחליט להמציא משחק לוח. הוא חיפש שילוב של מזל ומיומנות, עם האותיות של משחקי אנגרמות והמילים המצטלבות של תשבץ. כדי להחליט כמה אריחים תקבל כל אות, [הוא ספר אותיות בעמוד הראשון של הניו יורק טיימס](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts).

הוא קרא למשחק Lexiko, ואחר כך Criss-Crosswords. חברות המשחקים שפנה אליהן דחו אותו.

ב-1948 ג'יימס ברונוט, שהיה לו אחד העותקים המקוריים, [קנה את זכויות הייצור](https://en.wikipedia.org/wiki/Scrabble) והתחייב לשלם לבאטס תמלוגים על כל עותק. הוא הזיז כמה ממשבצות הבונוס, פישט את הכללים ונתן למשחק את השם Scrabble. המשפחה שלו הרכיבה ערכות בבית ספר ישן בקונטיקט.

הביקוש גדל, וב-1952 ברונוט העניק רישיון לחברת Selchow and Righter, אחת מאלה שדחו את המשחק קודם. ב-1954 נמכרו כמעט ארבעה מיליון ערכות.`,
      },
      {
        title: 'שיגעון התשבצים של שנות ה-20',
        content: `התשבץ נולד לפני הסקרבל. ב-21 בדצמבר 1913 פרסם העיתון ניו יורק וורלד חידה בצורת מעוין של ארתור וין, עיתונאי יליד ליברפול. הוא קרא לה Word-Cross. השם התהפך במהרה, ו[נהוג לראות בה את התשבץ הראשון](https://en.wikipedia.org/wiki/Crossword).

במשך עשור התשבצים היו מדור בעיתון של יום ראשון. ב-1924 שאלה הדודה של ריצ'רד סיימון אם יש ספר תשבצים. לא היה, אז סיימון ושותפו מקס שוסטר הוציאו אחד לאור, עם עיפרון מצורף. כך התחילה הוצאת הספרים שלהם.

[הספר הצית שיגעון](https://www.americanheritage.com/1924-seventy-five-years-ago-0). לפי American Heritage נמכרו כמעט חצי מיליון ספרי תשבצים בתוך שנה. חברת הרכבות של פנסילבניה הדפיסה תשבצים על גב התפריטים והחזיקה מילון ומילון מילים נרדפות לנוסעים שנתקעו. ספרנים ופרופסורים הוצפו בשאלות על קיסרים רומיים ונהרות באלבניה.

לא כולם התלהבו. מאמר בניו יורק טיימס מ-1924 כינה את התחביב "צורה פרימיטיבית של תרגול מחשבתי". ב-1942 התחיל אותו עיתון לפרסם תשבץ משלו ביום ראשון.`,
      },
      {
        title: 'בוגל: המהפכה של המהירות',
        content: `אלן טורוף היה מעצב תעשייתי שעבר לעולם הצעצועים. ב-1969 הוא בנה אב טיפוס של משחק לוח אותיות בשם Find-A-Word. פארקר ברדרס דחתה אותו, חזרה אליו ב-1972, ו[הוציאה אותו בשם Boggle לקראת עונת החגים של 1973](https://en.wikipedia.org/wiki/Boggle).

הכללים פשוטים. שש עשרה קוביות אותיות במגש מכוסה של 4x4. מנערים, הקוביות נוחתות, הופכים שעון חול של שלוש דקות, וכולם רושמים מילים באותו זמן. בסוף מקריאים את הרשימות. מילה שיותר משחקן אחד מצא נמחקת, ורק מה שמצאת לבד שווה נקודות.

בסקרבל מחכים לתור ומתכננים את המהלך הבא. בבוגל אף אחד לא מחכה, והלחץ מגיע מהשעון ומקול העטים של האחרים. אוצר מילים גדול עוזר, אבל גם עין מהירה לצירופי אותיות.

זה ה-DNA ש-LexiClash יורש: כולם משחקים בו-זמנית, על אותו לוח, במרוץ נגד השעון.`,
      },
      {
        title: 'וורדל: מ-90 שחקנים למיליונים',
        content: `ג'וש וורדל, מהנדס תוכנה ולשי, בנה ב-2013 גרסה ראשונה של משחק לניחוש מילה בת חמש אותיות והניח אותה בצד. בתקופת הקורונה הוא ובת הזוג שלו נשאבו לחידות המילים של הניו יורק טיימס, והוא חזר לפרויקט. בת הזוג כבר הספיקה לסנן את רשימת המילים ולהשאיר רק מילים מוכרות.

המשחק נפתח לציבור באוקטובר 2021 בשם Wordle. חידה אחת ביום, שישה ניחושים, בלי הרשמה ובלי פרסומות. [ב-1 בנובמבר היו לו 90 שחקנים, וב-2 בינואר יותר מ-300,000](https://en.wikipedia.org/wiki/Wordle). שבוע אחר כך המספר עבר את שני המיליון. בסוף ינואר 2022 קנה אותו הניו יורק טיימס בסכום "נמוך בן שבע ספרות".

משחקי ניחוש מילים היו קיימים עשרות שנים, אז ההסבר הוא לא בכללים. הוא בעיצוב שסביבם. כולם קיבלו את אותה מילה באותו יום, והיה על מה לדבר. הריבועים הצבעוניים סיפרו איך הלך בלי לגלות את התשובה. ואחרי חידה אחת סיימת עד מחר.

באטס חיכה שנים עד שמישהו ייצר את המשחק שלו. אצל וורדל עברו שלושה חודשים מ-90 שחקנים ועד המכירה. הקסם די דומה: כמה אותיות, מעט כללים, והרגע הקטן שבו מילה נופלת למקום.`,
      },
      {
        content: `מקורות:
- [Riddle](https://en.wikipedia.org/wiki/Riddle), Wikipedia
- [Sator Square](https://en.wikipedia.org/wiki/Sator_Square), Wikipedia
- [Exeter Book](https://en.wikipedia.org/wiki/Exeter_Book), Wikipedia
- [Alfred Mosher Butts](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts), Wikipedia
- [Scrabble](https://en.wikipedia.org/wiki/Scrabble), Wikipedia
- [Crossword](https://en.wikipedia.org/wiki/Crossword), Wikipedia
- [1924: Seventy-five Years Ago](https://www.americanheritage.com/1924-seventy-five-years-ago-0), American Heritage
- [Boggle](https://en.wikipedia.org/wiki/Boggle), Wikipedia
- [Wordle](https://en.wikipedia.org/wiki/Wordle), Wikipedia`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'אתגר יומי',
    practice: 'תרגול',
  },
  sv: {
    title: 'Från Antika Brickor till Digitala Rutnät: Ordspelens Vilda Historia',
    subtitle: 'Gåtor på lertavlor, korsordsfeber, en låda med bokstavstärningar och ett ord med fem bokstäver om dagen.',
    category: 'Historia',
    readTime: '11 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Jag bygger LexiClash, ett ordspel för flera spelare, och tycker om att veta var sådana spel kommer ifrån.',
    sections: [
      {
        content: `Ordspel är äldre än tryckkonsten och äldre än papperet. De har också en tendens att bli till feber. Ett pussel som fyller ett hörn i söndagstidningen blir boken som alla köper, och ett spel som gjordes för två personer hamnar i miljontals telefoner.

Det här är en kort rundtur i hur det gick till, från sumeriska gåtor och en latinsk ordkvadrat till en arbetslös arkitekt i New York, en låda med tärningar och en walesisk mjukvaruingenjör.

Några av de mest kända versionerna av historierna är skrönor. Därför är källorna länkade i texten och samlade i slutet.`,
      },
      {
        title: 'Antikt ursprung: gåtor och ordkvadrater',
        content: `Gåtor är den äldsta ordleken vi har dokumenterad. [De tidigaste kända kommer från Sumer](https://en.wikipedia.org/wiki/Riddle), och den äldsta lertavlan sägs vara från omkring 2000 f.Kr. I Babylon skrevs de av i skolböcker, så de var läxor lika mycket som underhållning.

Grekerna gav oss ordet akrostikon, för vers där radernas första bokstäver bildar ett eget ord eller budskap. Romarna hade ordkvadrater som läses likadant vågrätt och lodrätt. Den mest kända lyder SATOR AREPO TENET OPERA ROTAS. [De äldsta kända exemplaren hittades i Pompeji](https://en.wikipedia.org/wiki/Sator_Square), och ett annat är inristat i en putsad vägg i Cirencester i England.

Ingen har slagit fast vad den betyder. En del forskare har sett en dold kristen bön, andra en romersk ordgåta som de kristna tog över senare. Under medeltiden användes den som amulett, så de här orden sågs faktiskt som magi ett tag.`,
      },
      {
        title: 'Medeltidens gåtor',
        content: `Även efter Romarrikets fall lekte folk med ord, och mycket av det som finns kvar har bevarats i handskrifter från kyrkor och kloster.

Det finaste exemplet är [Exeterboken](https://en.wikipedia.org/wiki/Exeter_Book), en handskrift på fornengelska från slutet av 900-talet. Den innehåller nästan hundra gåtor, alla skrivna på vers. Ett föremål eller ett naturfenomen beskriver sig självt och läsaren ska gissa vad det är.

Under medeltiden och renässansen var också rebusen omtyckt. I heraldiken kunde en bild stå för ett efternamn: tre laxar för någon som hette Salmon, till exempel.`,
      },
      {
        title: 'Scrabble: en trög start och sedan en fluga',
        content: `I början av 1930-talet var Alfred Mosher Butts en arbetslös arkitekt i New York, och han bestämde sig för att göra ett brädspel. Han ville blanda tur och skicklighet, med anagrammens bokstäver och korsordets korsande ord. För att avgöra hur många brickor varje bokstav skulle få [räknade han bokstäver på New York Times förstasida](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts).

Han kallade spelet Lexiko och senare Criss-Crosswords. Spelföretagen han kontaktade tackade nej.

1948 [köpte James Brunot tillverkningsrätten](https://en.wikipedia.org/wiki/Scrabble). Han ägde själv ett av originalspelen och lovade Butts royalty på varje sålt exemplar. Brunot flyttade några av bonusrutorna, förenklade reglerna och döpte om spelet till Scrabble. Familjen satte ihop spelen i ett gammalt skolhus i Connecticut.

När efterfrågan växte honom över huvudet 1952 gav Brunot licensen till Selchow and Righter, ett av företagen som tidigare hade sagt nej. 1954 såldes nästan fyra miljoner spel.

Någon stöld var det alltså inte. Butts hade idén, Brunot fick den tillverkad och de två hade ett avtal.`,
      },
      {
        title: 'Korsordsfebern: när ordspel blev virala på 1920-talet',
        content: `Den 21 december 1913 tryckte New York World ett rombformat pussel av Arthur Wynne, en journalist född i Liverpool. Han kallade det "Word-Cross". Namnet vändes snart om, och [det brukar räknas som det första korsordet](https://en.wikipedia.org/wiki/Crossword).

I tio år var korsordet en söndagssida i tidningen. 1924 frågade Richard Simons moster om det fanns någon korsordsbok. Det gjorde det inte, så Simon och hans kompanjon Max Schuster gav ut en, med en penna på köpet. Det blev starten för deras förlag.

[Boken satte i gång en feber](https://www.americanheritage.com/1924-seventy-five-years-ago-0). Enligt American Heritage såldes nästan en halv miljon korsordsböcker inom ett år. Järnvägsbolaget Pennsylvania Railroad tryckte korsord på menyernas baksida och hade en ordbok och en synonymordbok till passagerare som körde fast.

Alla var inte förtjusta. En ledare i New York Times 1924 kallade nöjet "en primitiv form av mental motion". 1942 började samma tidning med ett eget söndagskorsord.`,
      },
      {
        title: 'Boggle: när ordspelen fick en klocka',
        content: `Allan Turoff var industridesigner och hade gått över till leksaker. 1969 byggde han en prototyp till ett spel med ett bokstavsrutnät som han kallade Find-A-Word. Parker Brothers tackade nej, tog upp det igen 1972 och [släppte det som Boggle till julhandeln 1973](https://en.wikipedia.org/wiki/Boggle).

Sexton bokstavstärningar ligger i en täckt låda med 4x4 fack. Någon skakar, tärningarna faller på plats, ett timglas på tre minuter vänds och alla skriver ner ord samtidigt. Ett ord som flera har hittat stryks, så bara dina egna fynd ger poäng.

I Scrabble väntar du på din tur och planerar nästa drag. I Boggle väntar ingen, och pressen kommer från klockan och från ljudet av andras pennor.

Det här är arvet som LexiClash för vidare: alla spelar samtidigt på samma rutnät, i kapp med klockan.`,
      },
      {
        title: 'Den digitala revolutionen: från Words With Friends till Wordle',
        content: `2009 släppte [bröderna Paul och David Bettner och deras kusin Michael Chow](https://en.wikipedia.org/wiki/Newtoy) Words With Friends, ett mobilspel som liknar Scrabble men inte hör till det varumärket. Man lade ett ord när man hade tid och väntade sedan på svar, så ett parti kunde pågå i dagar.

Josh Wardle, en walesisk mjukvaruingenjör, gjorde 2013 en första version av ett gissningsspel med fem bokstäver och lade det åt sidan. Under pandemin fastnade han och hans partner för New York Times ordpussel, och han tog fram det igen.

Spelet öppnades för alla i oktober 2021 under namnet Wordle. Ett pussel om dagen, sex gissningar, inget konto och inga annonser. [Den 1 november hade det 90 spelare och den 2 januari över 300 000](https://en.wikipedia.org/wiki/Wordle). En vecka senare var de mer än två miljoner. I slutet av januari 2022 köpte New York Times spelet för en "låg sjusiffrig" summa.

Gissa ordet-spel hade funnits i årtionden. Det nya var att alla fick samma ord samma dag och kunde visa hur det gått med färgade rutor, utan att avslöja svaret. En handfull bokstäver, några regler och något att prata om räckte långt den här gången också.`,
      },
      {
        content: `Källor:
- [Riddle](https://en.wikipedia.org/wiki/Riddle), Wikipedia
- [Sator Square](https://en.wikipedia.org/wiki/Sator_Square), Wikipedia
- [Exeter Book](https://en.wikipedia.org/wiki/Exeter_Book), Wikipedia
- [Alfred Mosher Butts](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts), Wikipedia
- [Scrabble](https://en.wikipedia.org/wiki/Scrabble), Wikipedia
- [Crossword](https://en.wikipedia.org/wiki/Crossword), Wikipedia
- [1924: Seventy-five Years Ago](https://www.americanheritage.com/1924-seventy-five-years-ago-0), American Heritage
- [Boggle](https://en.wikipedia.org/wiki/Boggle), Wikipedia
- [Zynga with Friends](https://en.wikipedia.org/wiki/Newtoy), Wikipedia
- [Wordle](https://en.wikipedia.org/wiki/Wordle), Wikipedia`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    tryDaily: 'Daglig utmaning',
    practice: 'Öva',
  },
  ja: {
    title: '古代のタイルからデジタルグリッドへ：ワードゲームの驚くべき歴史',
    subtitle: '粘土板のなぞなぞ、クロスワードの大流行、文字ダイスのトレイ、そして1日1つの5文字の単語。',
    category: '歴史',
    readTime: '読了時間：11分',
    authorName: 'Ohad Fisher',
    authorBio: 'マルチプレイのワードゲーム「LexiClash」を作っています。こうしたゲームがどこから来たのかを知るのが好きです。',
    sections: [
      {
        content: `ワードゲームは印刷よりも、紙よりも古くからあります。そして、ときどき大流行を起こします。日曜版の片隅にあったパズルが、みんなが買う本になる。2人のために作られたゲームが、何百万台ものスマホに届く。

この記事では、その道のりを短くたどります。シュメールのなぞなぞとラテン語の単語の正方形から、ニューヨークの失業中の建築家、ダイスのトレイ、そしてウェールズ出身のソフトウェアエンジニアまで。

有名な逸話の中には、裏づけのない伝説もあります。そこで、出典を本文中にリンクし、最後にもまとめました。`,
      },
      {
        title: '古代の起源：なぞなぞと言葉の方陣',
        content: `記録に残る最古の言葉遊びは、なぞなぞです。[知られている中で最も古いものはシュメールのもの](https://en.wikipedia.org/wiki/Riddle)で、いちばん古い粘土板は紀元前2000年ごろとされています。バビロンでは学校の教材に書き写されていたので、娯楽であると同時に宿題でもあったわけです。

各行の最初の文字をつなぐと言葉になる詩「アクロスティック」の名は、ギリシャ語から来ています。ローマには、縦に読んでも横に読んでも同じになる単語の正方形がありました。最も有名なのが SATOR AREPO TENET OPERA ROTAS です。[最古の例はポンペイで見つかり](https://en.wikipedia.org/wiki/Sator_Square)、イングランドのサイレンセスターでも、漆喰の壁に刻まれたものが見つかっています。

意味については今も決着がついていません。キリスト教の祈りが隠されていると考えた研究者もいれば、もとはローマの言葉のパズルで、のちにキリスト教徒が取り入れたと考える研究者もいます。中世にはお守りとして使われたので、この言葉は実際に魔法のように扱われていた時期があります。`,
      },
      {
        title: '中世のなぞなぞ',
        content: `ローマ帝国が衰えたあとも、人々は言葉で遊び続けました。当時のものの多くは、教会や修道院に伝わった写本の中に残っています。

いちばん美しい例が、10世紀後半に古英語で書かれた[エクセター・ブック](https://en.wikipedia.org/wiki/Exeter_Book)です。100近いなぞなぞが、どれも詩の形で収められています。物や自然現象が自分のことを語り、それが何かを読み手が当てるという仕掛けです。

絵で言葉を表す判じ絵も、昔からある言葉遊びです。たとえば鮭の絵で「サーモン」という名字を表す、といった具合です。`,
      },
      {
        title: 'スクラブル物語：静かな始まりから大流行へ',
        content: `1930年代の初め、アルフレッド・モシャー・バッツはニューヨークの失業中の建築家で、ボードゲームを作ろうと決めました。目指したのは運と実力の両方が要るゲームで、アナグラムの文字遊びと、クロスワードの交差する単語を組み合わせています。文字ごとのタイルの枚数を決めるために、[ニューヨーク・タイムズの一面で文字の数を数えました](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts)。

ゲームの名前は「レキシコ」、のちに「クリスクロスワーズ」になりました。持ち込んだゲーム会社には断られています。

1948年、初期のセットを持っていたジェームズ・ブルノーが[製造の権利を買い取り](https://en.wikipedia.org/wiki/Scrabble)、1セット売れるごとにバッツへロイヤルティを払う約束をしました。ボーナスマスの配置を少し変え、ルールを簡単にし、「スクラブル」と名づけます。一家はコネチカット州の古い校舎でセットを作りました。

1952年には需要に追いつかなくなり、かつてこのゲームを断った会社の一つ、セルチョウ・アンド・ライターに製造を任せます。1954年には400万セット近くが売れました。

つまり、盗作ではありません。バッツが考え、ブルノーが形にし、2人の間には契約がありました。`,
      },
      {
        title: 'クロスワードの熱狂：1920年代の大流行',
        content: `1913年12月21日、ニューヨーク・ワールド紙にひし形のパズルが載りました。作者はリバプール生まれのジャーナリスト、アーサー・ウィン。「ワードクロス」という名前でしたが、まもなく前後が入れ替わります。[これが最初のクロスワードとされることが多い作品です](https://en.wikipedia.org/wiki/Crossword)。

それから10年ほど、クロスワードは日曜版の読み物でした。1924年、リチャード・サイモンのおばが、クロスワードの本はないのかと尋ねます。なかったので、サイモンとマックス・シュスターは鉛筆つきの本を出しました。これが2人の出版社の始まりです。

[この本が大流行に火をつけました](https://www.americanheritage.com/1924-seventy-five-years-ago-0)。アメリカン・ヘリテージ誌によると、1年以内に50万部近くのパズル本が売れています。ペンシルベニア鉄道はメニューの裏にパズルを印刷し、行き詰まった乗客のために辞書と類語辞典を用意しました。

歓迎した人ばかりではありません。1924年のニューヨーク・タイムズの社説は「原始的な頭の体操」と評しました。同じ新聞が日曜版にクロスワードを載せ始めたのは1942年です。`,
      },
      {
        title: 'ボグル：時間制限が生んだ新しい遊び',
        content: `アラン・トゥロフは、工業デザインからおもちゃの世界に移った人です。1969年、文字のグリッドを使うゲームの試作品を作り、「ファインド・ア・ワード」と呼びました。パーカー・ブラザーズは一度断りましたが、1972年に見直し、[1973年のホリデーシーズンに「ボグル」として発売しました](https://en.wikipedia.org/wiki/Boggle)。

ふたのついた4x4のトレイに、文字のダイスが16個。振って落ち着いたら3分の砂時計を返し、全員が同時に単語を書き出します。2人以上が見つけた単語は消されるので、得点になるのは自分だけが見つけた単語です。

スクラブルでは順番を待ち、次の一手を考えます。ボグルでは誰も待ちません。急かしてくるのは砂時計と、まわりの鉛筆の音です。

LexiClashが受け継いでいるのも、この仕組みです。全員が同じグリッドで同時にプレイし、時計と競います。`,
      },
      {
        title: 'デジタル革命：Words With FriendsからWordleまで',
        content: `2009年、[ポールとデイビッドのベットナー兄弟と、いとこのマイケル・チョウ](https://en.wikipedia.org/wiki/Newtoy)が Words With Friends を出しました。スクラブルによく似たスマホゲームですが、スクラブルのブランドとは関係ありません。時間のあるときに単語を置き、相手の返事を待つので、1試合が何日も続くことがあります。

ウェールズ出身のソフトウェアエンジニア、ジョシュ・ワードルは、5文字の単語を当てるゲームの原型を2013年に作り、そのままにしていました。パンデミック中にパートナーとニューヨーク・タイムズの言葉のパズルにはまり、もう一度取り組みます。

2021年10月、Wordle として公開されました。1日1問、予想は6回まで。アカウントも広告もありません。[11月1日に90人だったプレイヤーは、1月2日には30万人を超えました](https://en.wikipedia.org/wiki/Wordle)。その1週間後には200万人以上です。2022年1月末、ニューヨーク・タイムズが「7桁ドル台の前半」（数百万ドル）で買い取りました。

単語当てゲーム自体は何十年も前からありました。新しかったのは、全員が同じ日に同じ単語を解き、答えを明かさずに色つきのマスで結果を見せ合えたことです。文字がいくつかと、少しのルールと、誰かに話したくなる結果。クロスワードの時代から、そこはあまり変わっていません。`,
      },
      {
        content: `出典：
- [Riddle](https://en.wikipedia.org/wiki/Riddle), Wikipedia
- [Sator Square](https://en.wikipedia.org/wiki/Sator_Square), Wikipedia
- [Exeter Book](https://en.wikipedia.org/wiki/Exeter_Book), Wikipedia
- [Alfred Mosher Butts](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts), Wikipedia
- [Scrabble](https://en.wikipedia.org/wiki/Scrabble), Wikipedia
- [Crossword](https://en.wikipedia.org/wiki/Crossword), Wikipedia
- [1924: Seventy-five Years Ago](https://www.americanheritage.com/1924-seventy-five-years-ago-0), American Heritage
- [Boggle](https://en.wikipedia.org/wiki/Boggle), Wikipedia
- [Zynga with Friends](https://en.wikipedia.org/wiki/Newtoy), Wikipedia
- [Wordle](https://en.wikipedia.org/wiki/Wordle), Wikipedia`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジ',
    practice: '練習',
  },
  es: {
    title: 'De Azulejos Antiguos a Cuadrículas Digitales: La Alocada Historia de los Juegos de Palabras',
    subtitle: 'Acertijos en tablillas de arcilla, fiebre de crucigramas, una bandeja de dados con letras y una palabra de cinco letras al día.',
    category: 'Historia',
    readTime: '6 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Desarrollo LexiClash, un juego de palabras multijugador, y me gusta saber de dónde vienen los juegos como este.',
    sections: [
      {
        content: `Los juegos de palabras son más antiguos que la imprenta y más antiguos que el papel. También tienen tendencia a convertirse en fiebre. Un pasatiempo que ocupa una esquina del periódico del domingo acaba siendo el libro que todos compran, y un juego hecho para dos personas termina en millones de teléfonos.

Este es un recorrido breve por esa historia: acertijos sumerios, un cuadrado de palabras en latín, un arquitecto sin trabajo en Nueva York, una bandeja de dados y un ingeniero de software galés.

Algunas versiones famosas de estas historias son leyenda, así que las fuentes están enlazadas en el texto y reunidas al final.`,
      },
      {
        title: 'Orígenes antiguos: acertijos y cuadrados de palabras',
        content: `Los acertijos son el juego de palabras más antiguo del que hay registro. [Los primeros que se conocen vienen de Sumeria](https://en.wikipedia.org/wiki/Riddle), y la tablilla más antigua se sitúa hacia el 2000 a. C. En Babilonia se copiaban en los libros escolares, así que eran deberes tanto como entretenimiento.

De los griegos nos llega la palabra acróstico, el poema en el que las primeras letras de los versos forman otra palabra. Los romanos tenían cuadrados que se leen igual en horizontal y en vertical. El más famoso dice SATOR AREPO TENET OPERA ROTAS. [Las copias más antiguas aparecieron en Pompeya](https://en.wikipedia.org/wiki/Sator_Square), y otra está grabada en una pared enlucida de Cirencester, en Inglaterra.

Nadie ha cerrado el debate sobre su significado. Hubo quien vio una oración cristiana oculta y quien lo considera un pasatiempo romano que los cristianos adoptaron después. En la Edad Media se usó como amuleto, así que durante un tiempo estas palabras sí se trataron como magia.

Los acertijos tampoco desaparecieron. El [Libro de Exeter](https://en.wikipedia.org/wiki/Exeter_Book), un manuscrito inglés de finales del siglo X, reúne casi cien en verso.`,
      },
      {
        title: 'Scrabble: un comienzo lento y luego la fiebre',
        content: `A principios de los años treinta, Alfred Mosher Butts era un arquitecto sin trabajo en Nueva York y decidió crear un juego de mesa. Quería mezclar suerte y habilidad, con las letras de los anagramas y las palabras cruzadas de un crucigrama. Para decidir cuántas fichas tendría cada letra, [contó las letras de la portada del New York Times](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts).

Lo llamó Lexiko y más tarde Criss-Crosswords. Las empresas de juegos a las que acudió lo rechazaron.

En 1948, James Brunot, que tenía uno de los juegos originales, [compró los derechos de fabricación](https://en.wikipedia.org/wiki/Scrabble) a cambio de pagarle a Butts una regalía por cada unidad vendida. Cambió de sitio algunas casillas de premio, simplificó las reglas y lo rebautizó como Scrabble. Su familia montaba los juegos en una antigua escuela de Connecticut.

En 1952 ya no daba abasto y cedió la licencia a Selchow and Righter, una de las empresas que lo habían rechazado. En 1954 se vendieron casi cuatro millones de juegos.

Robo, por tanto, no hubo. Butts tuvo la idea, Brunot consiguió fabricarla y entre los dos había un contrato.`,
      },
      {
        title: 'La fiebre de los crucigramas en los años 20',
        content: `El 21 de diciembre de 1913, el New York World publicó un pasatiempo en forma de rombo de Arthur Wynne, periodista nacido en Liverpool. Lo llamó "Word-Cross". El nombre se invirtió poco después, y [suele citarse como el primer crucigrama](https://en.wikipedia.org/wiki/Crossword).

Durante diez años los crucigramas fueron una sección del domingo. En 1924, la tía de Richard Simon preguntó si existía algún libro de crucigramas. No lo había, así que Simon y su socio Max Schuster publicaron uno, con un lápiz incluido. Así empezó su editorial.

[El libro desató una fiebre](https://www.americanheritage.com/1924-seventy-five-years-ago-0). Según American Heritage, en un año se vendieron casi medio millón de libros de crucigramas. El ferrocarril de Pensilvania los imprimía en el reverso de los menús y tenía un diccionario normal y otro de sinónimos para los pasajeros atascados. A bibliotecarios y profesores les llovían preguntas sobre emperadores romanos y ríos de Albania.

No todos estaban encantados. Un editorial del New York Times de 1924 llamó a la afición "una forma primitiva de ejercicio mental". El mismo periódico empezó a publicar su crucigrama dominical en 1942.

Quien recuerde el invierno de Wordle reconocerá el patrón: un pasatiempo pequeño y, de pronto, todo el mundo comparando resultados.`,
      },
      {
        title: 'Boggle y la revolución de la velocidad',
        content: `Allan Turoff era un diseñador industrial que se había pasado a los juguetes. En 1969 construyó un prototipo con una cuadrícula de letras y lo llamó Find-A-Word. Parker Brothers lo rechazó, volvió a él en 1972 y [lo lanzó como Boggle para la Navidad de 1973](https://en.wikipedia.org/wiki/Boggle).

El montaje es sencillo. Dieciséis dados con letras en una bandeja cubierta de 4x4. Alguien la agita, los dados se asientan, se da la vuelta a un reloj de arena de tres minutos y todos apuntan palabras a la vez. Al final se leen las listas. La palabra que ha encontrado más de una persona se tacha, y solo puntúa lo que nadie más ha visto.

Eso cambió el ritmo. En Scrabble esperas tu turno y planeas el siguiente. En Boggle nadie espera, y la presión viene del reloj y del ruido de los bolígrafos ajenos.

También premia una habilidad algo distinta. Un vocabulario amplio ayuda, pero cuenta mucho tener buen ojo para los patrones, y un niño de doce años que ve palabras deprisa puede poner en apuros a un adulto muy leído.

Este es el ADN que LexiClash hereda: todos juegan al mismo tiempo en la misma cuadrícula, a contrarreloj.`,
      },
      {
        title: 'El fenómeno Wordle',
        content: `Josh Wardle, ingeniero de software galés, hizo en 2013 una primera versión de un juego para adivinar palabras de cinco letras y la dejó aparcada. Durante la pandemia, él y su pareja se engancharon a los pasatiempos de palabras del New York Times, y retomó la idea. Su pareja ya había revisado la lista para dejar solo palabras reconocibles.

El juego se abrió al público en octubre de 2021 con el nombre de Wordle. Un reto al día, seis intentos, sin cuenta y sin anuncios. [El 1 de noviembre tenía 90 jugadores y el 2 de enero, más de 300.000](https://en.wikipedia.org/wiki/Wordle). Una semana después pasaba de los dos millones. A finales de enero de 2022 lo compró The New York Times por una cifra "baja de siete dígitos".

Los juegos de adivinar palabras existían desde hacía décadas, así que la mecánica no lo explica. Lo explica el diseño que la rodea. Todos recibían la misma palabra el mismo día, y eso daba tema de conversación. Los cuadraditos de colores contaban cómo te había ido sin revelar la respuesta. Y después de un reto habías terminado hasta mañana.

Butts esperó años a que alguien fabricara su juego. Wardle pasó de 90 jugadores a la venta en tres meses. El atractivo se parece bastante: unas pocas letras, unas pocas reglas y el pequeño clic cuando la palabra encaja.`,
      },
      {
        content: `Fuentes:
- [Riddle](https://en.wikipedia.org/wiki/Riddle), Wikipedia
- [Sator Square](https://en.wikipedia.org/wiki/Sator_Square), Wikipedia
- [Exeter Book](https://en.wikipedia.org/wiki/Exeter_Book), Wikipedia
- [Alfred Mosher Butts](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts), Wikipedia
- [Scrabble](https://en.wikipedia.org/wiki/Scrabble), Wikipedia
- [Crossword](https://en.wikipedia.org/wiki/Crossword), Wikipedia
- [1924: Seventy-five Years Ago](https://www.americanheritage.com/1924-seventy-five-years-ago-0), American Heritage
- [Boggle](https://en.wikipedia.org/wiki/Boggle), Wikipedia
- [Wordle](https://en.wikipedia.org/wiki/Wordle), Wikipedia`,
      },
    ],
    backToBlog: 'Volver al blog',
    tryDaily: 'Desafío diario',
    practice: 'Practicar',
  },
  ru: {
    title: 'От древних плиток к цифровым сеткам: дикая история словесных игр',
    subtitle: 'Загадки на глиняных табличках, кроссвордная лихорадка, поднос с буквенными кубиками и одно слово из пяти букв в день.',
    category: 'История',
    readTime: '6 мин чтения',
    authorName: 'Ohad Fisher',
    authorBio: 'Я делаю LexiClash, многопользовательскую игру в слова, и мне интересно, откуда взялись такие игры.',
    sections: [
      {
        content: `Игры в слова старше книгопечатания и старше бумаги. А ещё они время от времени превращаются в повальное увлечение. Головоломка из угла воскресной газеты становится книгой, которую покупают все, а игра, сделанная для двоих, попадает в миллионы телефонов.

Это короткая прогулка по их истории: шумерские загадки, латинский словесный квадрат, безработный архитектор в Нью-Йорке, поднос с кубиками и программист из Уэльса.

Некоторые известные версии этих историй оказались легендами, поэтому источники указаны ссылками в тексте и собраны в конце.`,
      },
      {
        title: 'Древние корни: загадки и словесные квадраты',
        content: `Загадки — самая древняя игра со словами, которая дошла до нас в записи. [Самые ранние известны из Шумера](https://en.wikipedia.org/wiki/Riddle), а старейшую табличку относят примерно к 2000 году до н. э. В Вавилоне их переписывали в учебные тексты, так что это было ещё и домашнее задание.

От греков нам досталось слово «акростих»: так называют стихи, в которых первые буквы строк складываются в слово. У римлян были квадраты, которые одинаково читаются по горизонтали и по вертикали. Самый известный — SATOR AREPO TENET OPERA ROTAS. [Древнейшие его копии нашли в Помпеях](https://en.wikipedia.org/wiki/Sator_Square), ещё одну — на оштукатуренной стене в английском Сайренсестере.

О смысле надписи спорят до сих пор. Одни учёные видели в ней скрытую христианскую молитву, другие считают её римской головоломкой, которую христиане переняли позже. В Средние века квадрат служил оберегом, так что этим словам какое-то время и правда приписывали магию.

Загадки тоже никуда не делись. В [Эксетерской книге](https://en.wikipedia.org/wiki/Exeter_Book), английской рукописи конца X века, их почти сотня, и все в стихах.`,
      },
      {
        title: 'Скрабл: медленный старт, а потом бум',
        content: `В начале 1930-х Альфред Мошер Баттс, безработный архитектор из Нью-Йорка, решил придумать настольную игру. Ему хотелось соединить удачу и мастерство, перестановку букв из анаграмм и пересекающиеся слова из кроссворда. Чтобы понять, сколько фишек нужно каждой букве, [он считал буквы на первой полосе New York Times](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts).

Игру он назвал Lexiko, позже Criss-Crosswords. Компании, к которым он обращался, ему отказали.

В 1948 году Джеймс Бруно, владелец одного из первых комплектов, [купил право на производство](https://en.wikipedia.org/wiki/Scrabble) и обязался платить Баттсу отчисления с каждой проданной игры. Он переставил часть призовых клеток, упростил правила и дал игре имя Scrabble. Комплекты его семья собирала в бывшей школе в Коннектикуте.

К 1952 году Бруно не справлялся со спросом и передал лицензию фирме Selchow and Righter, одной из тех, что раньше отказали. В 1954 году продали почти четыре миллиона комплектов. Кражи в этой истории нет: у Баттса была идея, Бруно наладил выпуск, и между ними был договор.

По-русски игру знают и как «Эрудит». А рядом живёт классика на бумаге — «Балда», где игроки по одной добавляют буквы в квадратное поле и ищут новые слова.`,
      },
      {
        title: 'Кроссвордная лихорадка двадцатых',
        content: `21 декабря 1913 года газета New York World напечатала головоломку в форме ромба. Её автор Артур Уинн, журналист родом из Ливерпуля, назвал её Word-Cross. Вскоре слова в названии поменялись местами, и [эту головоломку часто называют первым кроссвордом](https://en.wikipedia.org/wiki/Crossword).

Десять лет кроссворды оставались рубрикой воскресного номера. В 1924 году тётя Ричарда Саймона спросила, нет ли книги с кроссвордами. Такой не было, и Саймон с партнёром Максом Шустером её издали, приложив карандаш. С этого началось их издательство.

[Книга вызвала настоящую лихорадку](https://www.americanheritage.com/1924-seventy-five-years-ago-0). По данным American Heritage, за год разошлось почти полмиллиона сборников. Пенсильванская железная дорога печатала кроссворды на обороте меню и держала словарь и тезаурус для застрявших пассажиров. Библиотекарей и профессоров засыпали вопросами о римских императорах и албанских реках.

Нравилось это не всем. В редакционной статье New York Times 1924 года увлечение назвали «примитивной формой умственного упражнения». В 1942 году та же газета завела собственный воскресный кроссворд.

Кто помнит зиму Wordle, узнает картину: маленькая головоломка, и вдруг все сравнивают результаты.`,
      },
      {
        title: 'Боггл и революция скорости',
        content: `Аллан Туроф был промышленным дизайнером и со временем перешёл к игрушкам. В 1969 году он собрал прототип игры с сеткой букв под названием Find-A-Word. Компания Parker Brothers отказалась от неё, вернулась к идее в 1972-м и [выпустила игру под именем Boggle к праздникам 1973 года](https://en.wikipedia.org/wiki/Boggle).

Устроено всё просто. Шестнадцать кубиков с буквами лежат в закрытом подносе 4×4. Его встряхивают, кубики встают на места, переворачиваются песочные часы на три минуты, и все одновременно записывают слова. Потом списки читают вслух. Слово, которое нашли хотя бы двое, вычёркивают, и очки дают только ваши собственные находки.

Ритм стал другим. В «Скрабле» ждёшь своей очереди и обдумываешь следующий ход. В «Боггле» никто не ждёт: подгоняют часы и скрип чужих карандашей.

Навык тоже немного другой. Большой словарный запас помогает, но важен и быстрый глаз, и двенадцатилетний ребёнок, который легко замечает сочетания букв, может доставить хлопот начитанному взрослому.

Эту ДНК унаследовал и LexiClash: все играют одновременно на одной сетке, наперегонки со временем.`,
      },
      {
        title: 'Wordle: от 90 игроков до миллионов',
        content: `Джош Уордл, программист из Уэльса, в 2013 году сделал первую версию игры, где надо угадать слово из пяти букв, и отложил её. Во время пандемии они с партнёром увлеклись словесными головоломками New York Times, и он вернулся к проекту. Список слов к тому времени уже был отобран так, чтобы в нём остались знакомые.

В октябре 2021 года игра открылась для всех под названием Wordle. Одна загадка в день, шесть попыток, без регистрации и без рекламы. [1 ноября в неё играли 90 человек, а 2 января — больше 300 тысяч](https://en.wikipedia.org/wiki/Wordle). Ещё через неделю счёт перевалил за два миллиона. В конце января 2022 года New York Times купила игру за семизначную сумму в долларах, ближе к нижней границе.

Игры, где угадывают слово, существовали десятилетиями, так что дело не в правилах, а в том, что вокруг них. Всем в один день доставалось одно и то же слово, и было о чём поговорить. Цветные квадратики показывали, как прошла партия, и не выдавали ответ. После одной загадки игра заканчивалась до завтра.

Баттс годами ждал, пока кто-то возьмётся выпускать его игру. Уордл прошёл путь от 90 игроков до продажи за три месяца. Удовольствие при этом похожее: несколько букв, немного правил и тихий щелчок, когда слово встаёт на место.`,
      },
      {
        content: `Источники:
- [Riddle](https://en.wikipedia.org/wiki/Riddle), Wikipedia
- [Sator Square](https://en.wikipedia.org/wiki/Sator_Square), Wikipedia
- [Exeter Book](https://en.wikipedia.org/wiki/Exeter_Book), Wikipedia
- [Alfred Mosher Butts](https://en.wikipedia.org/wiki/Alfred_Mosher_Butts), Wikipedia
- [Scrabble](https://en.wikipedia.org/wiki/Scrabble), Wikipedia
- [Crossword](https://en.wikipedia.org/wiki/Crossword), Wikipedia
- [1924: Seventy-five Years Ago](https://www.americanheritage.com/1924-seventy-five-years-ago-0), American Heritage
- [Boggle](https://en.wikipedia.org/wiki/Boggle), Wikipedia
- [Wordle](https://en.wikipedia.org/wiki/Wordle), Wikipedia`,
      },
    ],
    backToBlog: 'Вернуться в блог',
    tryDaily: 'Ежедневный вызов',
    practice: 'Практика',
  },

};
