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
  tryAlternative: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'Boggle vs Words With Friends: One Is a Word Game, the Other Is a Waiting Game',
    subtitle: 'Real-time grid chaos vs async tile placement. Which one actually respects your time (and your wallet)?',
    category: 'Versus',
    readTime: '6 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Has strong opinions about word games and zero patience for pay-to-win mechanics.',
    sections: [
      {
        content: `They're completely different games that share exactly one thing: letters.

That's like comparing Mario Kart to a road trip. Both involve driving. One makes you scream at friends in real time. The other takes four days and someone falls asleep.

I build LexiClash, a game on the Boggle side of this argument, so you can guess which way I lean. The differences below are real either way.`,
      },
      {
        title: 'What is Boggle?',
        content: `Real-time word-finding under pressure. You get a grid of random letters (4x4 or 5x5), a timer counts down, and you find as many words as possible by connecting adjacent letters. No turns. No waiting. Just you, the grid, and your rapidly deteriorating composure.

The magic is time pressure. You've got 2-3 minutes to scan, recognize patterns, and scribble down every word you can find. It's pattern recognition on a deadline. There's no time to debate whether a word counts. You write it down, you move to the next corner of the grid, and you hope nobody else saw it.

The original Parker Brothers board game (early 1970s, invented by Allan Turoff) used 16 dice in a plastic dome. Shake it, letters scatter randomly, everyone stares at the same grid. Digital versions like LexiClash keep this core loop intact: same grid, same timer, same beautiful panic. The difference: you're playing live against real people instead of polite silence around a wooden board.`,
      },
      {
        title: 'What is Words With Friends?',
        content: `Turn-based Scrabble with a different board layout and forgiving dictionary. You place tiles, score points based on letter values and bonus squares, then wait for your opponent's turn. And wait. And wait some more.

Words With Friends launched in 2009. It was made by a studio called Newtoy, which Zynga later bought, and it became one of the best-known phone word games because it nailed the asynchronous social angle. You could play with your aunt in Florida while pretending to work. One game stretches over days or weeks. Players develop traditions: morning move, evening move, forgetting for three days, random Sunday revival.

Core mechanic: tile placement and point optimization. You're not finding words under pressure. You're crafting the highest-scoring word from seven tiles, ideally on a triple-word square. You can spend twenty minutes staring at seven letters, rearranging them, checking the dictionary, second-guessing yourself. It's strategic, methodical, and rewards vocabulary depth and board vision over raw speed. That's a different kind of satisfaction from spotting QUARTZ with two seconds left.`,
      },
      {
        title: 'Speed versus strategy',
        content: `Boggle is a sprint. Words With Friends is chess played in slow motion.

In Boggle, you have two or three minutes. It's almost athletic. No time to debate. No time to second-guess. You trace a word, write it down and look for the next one.

Words With Friends gives unlimited time per turn. You can stare at tiles for twenty minutes, rearrange them, try different combinations. Check the dictionary. Uncheck it. Try again. It's deliberate. Occasionally tedious.

If you want adrenaline, Boggle wins. If you want to feel sophisticated pondering your next move over coffee, WWF has that vibe.

Personally? I want the adrenaline. Life is short.`,
      },
      {
        title: 'Live multiplayer',
        content: `Boggle multiplayer is alive in ways WWF never is. Everyone plays the same grid simultaneously. When the timer hits zero, you compare word lists. The tension of knowing someone else is finding words you're missing RIGHT NOW is what makes it addictive. LexiClash shows opponents' scores ticking up in real time. You see "Alex found 7" and your heart sinks because you missed the same obvious words. That social pressure is the entire game.

Words With Friends multiplayer is email with tiles. You move. Three hours later you get a notification. You move again. You forget about the game for two days. Your opponent nudges you with a gentle "Your turn!" reminder that makes you feel guilty. You move. They don't play for a week. You move again out of spite. Repeat for three weeks until someone wins by 12 points and both of you have moved on mentally.

That pace is the real dividing line. A slow game is easy to keep going alongside the rest of your life, and just as easy to forget about. A three-minute round asks for your full attention, and then it's over and you can decide whether you want another.`,
      },
      {
        title: 'The monetization problem',
        content: `Boggle-style games have traditionally been simple. Grid, timer, words, done. LexiClash is free to play, with no pay-to-win mechanics. You win because you found more words, period.

Words With Friends 2 sells help. [Power-ups such as Word Radar, Word Clue and Swap+ can be bought from the game board, in the middle of a match](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). Word Radar helps you spot where words can be played. Swap+ lets you exchange tiles without giving up your turn, which is normally the price of a swap. Hindsight shows you a better word after you have already moved.

My problem with that is simple. If one player can pay for a hint in the middle of a match and the other one doesn't, they aren't playing quite the same game anymore.

You may not mind, especially if you play with family and nobody buys anything. Before you start a serious rivalry, agree on whether power-ups are allowed.

A plain Boggle grid has none of this. Either you see the words or you don't. LexiClash doesn't sell an advantage in live matches. Some solo modes do offer a few optional boosts that you unlock by watching an ad, and you can play without them.`,
      },
      {
        title: 'Which is actually more fun?',
        content: `I think Boggle is more fun. There. Said it.

The time pressure creates moments Words With Friends simply cannot replicate. The last-second discovery of a seven-letter word you almost missed. The agonizing near-miss when the timer hits zero and you were one swipe away from FANTASTIC. The argument afterwards about who saw it first.

Words With Friends has pleasant moments. Landing a 50+ point word on a triple square is intellectually satisfying. But it's slow, mild satisfaction. Like completing a difficult crossword puzzle instead of winning a race. You take a sip of coffee. You feel quietly clever. Then you close the app and forget it happened.

Both are legitimate. They satisfy different moods. If you're waiting in line at the DMV and want entertainment, Words With Friends works. If you want a game that feels like a race, you want Boggle.

LexiClash combines Boggle's real-time intensity with modern features. Adventure Mode (single-player story campaign). Daily challenges (new grid every day, leaderboards). Multiplayer rooms where you see live scores tick up. No pay-to-win.`,
      },
      {
        title: 'Brain training?',
        content: `Playing word games won't cure dementia or make you a genius. If someone claims a word game will prevent Alzheimer's, they're either mistaken or selling something.

I also don't know of any research that compares timed word-finding with untimed tile placement, so I won't tell you one of them is better for your brain.

What you can expect is to get better at the game you play. Boggle gives you practice at spotting words quickly. Words With Friends gives you practice at placing them well. If you look up the new words you meet along the way, you may remember a few of them too.

That's enough for me. Pick the one you enjoy.`,
      },
      {
        title: 'FAQ',
        content: `Is Boggle harder than Words With Friends?
Different kind of hard. Boggle tests speed and pattern recognition under pressure. WWF tests vocabulary depth and strategic placement.

Can you play Boggle online for free?
Yes. LexiClash is free, no downloads, no pay-to-win, real-time multiplayer, daily challenges.

Is Words With Friends pay-to-win?
Players can buy power-ups such as Word Radar and Swap+ during a match. I'd call that paying for an edge. Your opponents may never use them.

Which is better for your brain?
I don't know of any study that compares the two. You will get better at whichever one you play, so choose the one you enjoy.

Can I play both?
Obviously. One fits a free evening and the other fits the gaps in a busy week.`,
      },
    ],
    backToBlog: 'Back to Blog',
    playDaily: 'Try the Daily Challenge',
    startPracticing: 'Play Free Now',
    tryAlternative: 'Words With Friends Alternative',
  },

  he: {
    title: 'בוגל מול מילים עם חברים: אחד מהם הוא משחק מילים, השני הוא משחק המתנה',
    subtitle: 'כאוס בזמן אמת מול הנחת אריחים אסינכרונית. מי מכבד את הזמן שלך (ואת הארנק)?',
    category: 'השוואה',
    readTime: '9 דקות קריאה',
    authorName: 'נרד המילים',
    authorBio: 'בעל דעות חזקות על משחקי מילים ואפס סבלנות למכניקות Pay-to-Win.',
    sections: [
      {
        content: `בואו נחסוך זמן. אם הגעתם לכאן כי חיפשתם "בוגל מול מילים עם חברים" ואתם רוצים תשובה מהירה, אלה משחקים שונים לחלוטין שחולקים בדיוק דבר אחד: אותיות.

זה כמו להשוות מריו קארט לנסיעה של ארבע שעות בכביש 6. בשניהם נוהגים. באחד צועקים על חברים בזמן אמת. בשני מישהו נרדם ליד חומוס בתחנת דלק.

אני בונה את LexiClash, משחק מהצד של בוגל בוויכוח הזה, אז אפשר לנחש לאן אני נוטה. ההבדלים שלמטה נכונים בכל מקרה.`,
      },
      {
        title: 'מה זה בוגל בעצם?',
        content: `בוגל הוא משחק מציאת מילים בזמן אמת. מקבלים לוח אותיות אקראי, טיימר מתחיל לספור אחורה, ומוצאים כמה שיותר מילים על ידי חיבור אותיות סמוכות. בלי תורות. בלי המתנה. רק אתם, הלוח, והשפיות שמידרדרת בקצב מדאיג.

הקסם של בוגל הוא לחץ הזמן. יש לכם 2-3 דקות לסרוק, לזהות דפוסים ולמצוא כל מילה שאפשר. זה זיהוי דפוסים תחת לחץ. אין זמן להתווכח אם מילה נחשבת: כותבים אותה ועוברים לפינה הבאה של הלוח.

הגרסה הדיגיטלית ב-LexiClash שומרת על אותו רעיון: לוח אחד, טיימר אחד, ואותה פאניקה מהנה. אפשר לשחק בה גם בעברית, ואז השורשים והמשקלים מוסיפים אתגר משלהם.`,
      },
      {
        title: 'מה זה מילים עם חברים בעצם?',
        content: `מילים עם חברים (Words With Friends) הוא בעצם סקראבל עם לוח שונה ומילון יותר מתירני. שמים אריחים על לוח, צוברים נקודות לפי ערך אותיות ומשבצות בונוס, ואז מחכים שהיריב ישחק. ומחכים. ומחכים עוד.

המשחק יצא ב-2009 מבית סטודיו בשם Newtoy, ש-Zynga קנתה אחר כך. הוא הפך לאחד ממשחקי המילים המוכרים בטלפון כי הוא פיצח את הזווית החברתית. אפשר לשחק עם הדודה בפלורידה בזמן שאתם אמורים לעבוד. הפורמט האסינכרוני אומר שמשחק בודד יכול להימשך ימים או שבועות.

המכניקה המרכזית היא הנחת אריחים ואופטימיזציה של ניקוד. לא מוצאים מילים תחת לחץ אלא מחפשים את המילה עם הכי הרבה נקודות מתוך שבעה אריחים, ורצוי על משבצת של מילה משולשת.`,
      },
      {
        title: 'מהירות מול אסטרטגיה: הפיצול המרכזי',
        content: `זה הפיצול הבסיסי. בוגל הוא ספרינט. מילים עם חברים הוא שחמט בהילוך איטי.

בבוגל יש לכם שתיים-שלוש דקות. זה כמעט אתלטי: מוצאים מילה, כותבים ומחפשים את הבאה.

מילים עם חברים נותן זמן בלתי מוגבל לכל תור. אפשר לבהות באריחים עשרים דקות, לסדר אותם מחדש, לנסות שילובים שונים. זה מחושב. מכוון. לפעמים משעמם.

הם פשוט מתאימים למצבי רוח שונים לגמרי. רוצים אדרנלין? בוגל. רוצים להרגיש כמו פרופסור ללשון? WWF.

באופן אישי? אני רוצה את האדרנלין. החיים קצרים.`,
      },
      {
        title: 'מולטיפלייר: זמן אמת מול "אחזור אליך"',
        content: `מולטיפלייר בבוגל חי ופועם. כולם משחקים על אותו לוח באותו זמן. כשהטיימר מגיע לאפס, משווים רשימות. הידיעה שמישהו אחר מוצא ממש עכשיו מילים שאתם מפספסים היא מה שממכר כאן. ב-LexiClash יש חדרים חיים עם לידרבורד בזמן אמת.

מולטיפלייר ב-WWF הוא... אימייל. עם אריחים. משחקים מהלך. מקבלים התראה אחרי שלוש שעות. שוכחים מהמשחק ליומיים. היריב שולח תזכורת. מרגישים אשמה. משחקים מילה. חוזרים על זה שלושה שבועות.

הקצב הוא ההבדל האמיתי. משחק איטי קל לנהל במקביל לשאר החיים, ובאותה קלות שוכחים ממנו. סיבוב של שלוש דקות דורש את כל תשומת הלב, ואז הוא נגמר ואפשר להחליט אם בא לכם עוד אחד.`,
      },
      {
        title: 'בעיית המונטיזציה (או: למה אני ממורמר)',
        content: `כאן שני המשחקים באמת נפרדים.

משחקי בוגל הם מסורתית פשוטים. לוח, טיימר, מילים, סוף. ב-LexiClash אפשר לשחק בחינם, בלי מכניקות Pay-to-Win. מנצחים כי מצאתם יותר מילים, נקודה.

ב-Words With Friends 2 מוכרים עזרה. [אפשר לקנות פאוור-אפים כמו Word Radar, Word Clue ו-Swap+ מתוך הלוח, באמצע משחק](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). Word Radar עוזר לזהות איפה אפשר לשים מילים. Swap+ מחליף אריחים בלי להפסיד תור.

הבעיה שלי עם זה פשוטה: אם שחקן אחד יכול לשלם על רמז באמצע משחק והשני לא עושה את זה, הם כבר לא משחקים בדיוק באותו משחק.

בלוח בוגל רגיל אין דבר כזה. או שרואים את המילים או שלא. LexiClash לא מוכר יתרון במשחקים חיים. בחלק ממצבי הסולו יש כמה בוסטים לבחירה שנפתחים בצפייה בפרסומת, ואפשר לשחק גם בלעדיהם.`,
      },
      {
        title: 'משחק סולו: השוואה',
        content: `בוגל סולו הוא חוויה מדיטטיבית. אתם מול הלוח. בלי יריב, בלי התראות. רק תרגול זיהוי דפוסים. אתגרים יומיים ב-LexiClash נותנים לוח חדש כל יום עם לידרבורדים.

ב-WWF אפשר לשחק לבד נגד המחשב, וב-2024 [נוספו למשחק מצבים לשחקן יחיד כמו תפזורת, מיני-תשבץ וגלגל מילים](https://www.take2games.com/ir/news/words-friends-launches-new-suite-game-modes).

מה עדיף? אני לא מכיר מחקר שמשווה בין חיפוש מילים עם טיימר להנחת אריחים בלי טיימר, אז לא אגיד לכם שאחד מהם טוב יותר למוח. בוגל סולו הוא מרוץ קצר. WWF סולו דומה יותר לתשבץ נעים.`,
      },
      {
        title: 'קהילה ופיצ\'רים חברתיים',
        content: `מילים עם חברים מנצח בגודל הקהילה. הוא קיים מ-2009, והוא אחד ממשחקי המילים המוכרים בטלפון, אז בדרך כלל קל למצוא יריבים.

בבוגל האווירה אחרת. ב-LexiClash יש חדרים חיים עם לידרבורד בזמן אמת. האנרגיה בחדר בוגל תחרותי קרובה יותר לשידור גיימינג חי מאשר למשחק טלפון קז'ואלי.

הדינמיקה החברתית שונה לגמרי. חברויות ב-WWF מתפתחות לאט לאורך שבועות. יריבויות בבוגל נוצרות מיד: אם הרגע הפסדתם למישהו במילה אחת, אתם חייבים ריוואנץ עכשיו.`,
      },
      {
        title: 'אז מה יותר כיף?',
        content: `כיף זה עניין סובייקטיבי, אז גם התשובה שלי סובייקטיבית.

לדעתי בוגל יותר כיף. הנה, אמרתי.

לחץ הזמן יוצר רגעים ש-WWF פשוט לא מסוגל לייצר. הגילוי של מילה ארוכה בשנייה האחרונה. הפספוס הכואב כשהטיימר נגמר והייתם במרחק החלקה אחת מ"מופלא". והוויכוח אחר כך מי ראה אותה קודם.

אם רוצים משחק שמרגיש כמו מרוץ, בוגל. אם רוצים משחק שממלא זמן מת, WWF. שניהם לגיטימיים. אחד יותר חי.

LexiClash משלב את העוצמה של בוגל בזמן אמת עם פיצ'רים מודרניים כמו מצב הרפתקה, אתגרים יומיים וחדרים חיים, והכול בלי Pay-to-Win.`,
      },
      {
        title: 'שאלות נפוצות',
        content: `בוגל קשה יותר ממילים עם חברים?
קשה אחרת. בוגל בודק מהירות וזיהוי דפוסים תחת לחץ. WWF בודק עומק אוצר מילים ומיקום אסטרטגי. בבוגל הקושי הוא השעון. ב-WWF הקושי הוא למצוא את המקום הנכון על הלוח.

אפשר לשחק בוגל אונליין בחינם?
כן. ב-LexiClash משחקים אונליין בחינם בסגנון בוגל, בלי הורדות, בלי Pay-to-Win, עם מולטיפלייר בזמן אמת, אתגרים יומיים ומצב הרפתקה.

מילים עם חברים הוא Pay-to-Win?
אפשר לקנות באמצע משחק פאוור-אפים כמו Word Radar ו-Swap+. בעיניי זה תשלום על יתרון, אבל יכול להיות שהיריבים שלכם לא ישתמשו בהם אף פעם.

איזה משחק טוב יותר למוח?
אני לא מכיר מחקר שמשווה בין השניים. משתפרים במשחק שמשחקים בו, אז תבחרו את זה שכיף לכם.

אפשר לשחק בשניהם?
ברור. אחד מתאים לערב פנוי, והשני לרווחים הקטנים בשבוע עמוס.`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    playDaily: 'נסו את האתגר היומי',
    startPracticing: 'שחקו בחינם',
    tryAlternative: 'חלופה ל-Words With Friends',
  },

  sv: {
    title: 'Boggle vs Words With Friends: Det ena är ett ordspel, det andra är en väntan',
    subtitle: 'Realtidskaos mot asynkron brickläggning. Vilket respekterar din tid (och din plånbok)?',
    category: 'Jämförelse',
    readTime: '9 min läsning',
    authorName: 'Ordnörden',
    authorBio: 'Har starka åsikter om ordspel och noll tålamod med pay-to-win-mekanik.',
    sections: [
      {
        content: `Jag ska spara lite tid åt dig. Om du googlade "boggle vs words with friends" och vill ha ett snabbt svar: de är helt olika spel som delar exakt en sak — bokstäver.

Det är som att jämföra Mario Kart med en roadtrip. I båda kör man bil. I det ena skriker du på dina vänner i realtid. Det andra tar fyra dagar och någon somnar oundvikligen.

Jag bygger LexiClash, ett spel på Boggle-sidan i den här debatten, så du kan nog gissa vart jag lutar. Skillnaderna nedan stämmer ändå.`,
      },
      {
        title: 'Vad är Boggle egentligen?',
        content: `Boggle är ett ordletarspel i realtid. Du får ett rutnät med slumpmässiga bokstäver, en timer börjar ticka ner, och du hittar så många ord som möjligt genom att koppla ihop angränsande bokstäver. Inga turer. Ingen väntan. Bara du, rutnätet och ett lugn som snabbt rinner av dig.

Magin med Boggle är tidspressen. Du har 2-3 minuter att skanna, känna igen mönster och hitta varje ord du kan. Det är mönsterigenkänning på tid. Du hinner inte fundera på om ett ord räknas, utan skriver ner det och går vidare till nästa hörn av rutnätet.

Har du spelat Alfapet känner du igen glädjen i att hitta ord, men i Boggle slipper du vänta på din tur. LexiClash har samma upplägg, på svenska.`,
      },
      {
        title: 'Vad är Words With Friends egentligen?',
        content: `Words With Friends är turbaserat Scrabble med en annan brädlayout och en mer generös ordlista. Du lägger brickor på ett bräde, får poäng efter bokstävernas värde och bonusrutorna, och sedan väntar du på att din motståndare ska spela. Och väntar. Och väntar lite till.

Det lanserades 2009 av studion Newtoy, som Zynga senare köpte, och blev ett av de mest kända ordspelen på mobilen eftersom det fick till den sociala biten. Du kunde spela med din kusin i Göteborg medan du egentligen borde jobba. Det asynkrona formatet innebär att ett enda parti kan sträcka sig över dagar eller veckor.

Det går ut på att placera brickor och få ut så många poäng som möjligt. Du letar inte ord under press — du bygger det ord som ger mest poäng av dina sju brickor.`,
      },
      {
        title: 'Snabbhet mot strategi: den stora skillnaden',
        content: `Här går den stora skiljelinjen. Boggle är en sprint. Words With Friends är ett schackparti i slowmotion.

I Boggle har du två eller tre minuter. Det är nästan atletiskt: du hittar ett ord, skriver ner det och letar efter nästa.

Words With Friends ger dig obegränsad tid per tur. Du kan stirra på dina brickor i tjugo minuter, ordna om dem, prova olika kombinationer. Det är eftertänksamt. Ibland segt.

Inget av dem är objektivt bättre. Men de lockar på helt olika sätt. Vill du ha adrenalin? Boggle vinner med hästlängder. Vill du känna dig som en sofistikerad ordkonstnär? Då är det WWF.

Personligen? Jag vill ha adrenalinet. Livet är kort.`,
      },
      {
        title: 'Multiplayer: realtid vs "jag återkommer"',
        content: `Att spela Boggle mot andra är elektriskt. Alla spelar samma rutnät samtidigt. När timern slår noll jämför ni ordlistor. Spänningen i att veta att någon annan hittar ord du missar just nu är det som gör det beroendeframkallande. LexiClash har liverum där du ser motståndares poäng ticka upp i realtid.

Words With Friends mot andra är... e-post. Med brickor. Du gör ett drag. Du får en notis tre timmar senare. Du glömmer spelet i två dagar. Din motståndare skickar en påminnelse. Du får dåligt samvete. Upprepa i tre veckor.

Tempot är den verkliga skillnaden. Ett långsamt spel är lätt att ha igång vid sidan av resten av livet, och lika lätt att glömma bort. En runda på tre minuter kräver full uppmärksamhet, och sedan är den slut och du kan välja om du vill ta en till.`,
      },
      {
        title: 'Monetiseringsproblemet (eller: Varför jag är bitter)',
        content: `Här går spelen verkligen åt olika håll.

Boggle-liknande spel har traditionellt varit enkla. Rutnät, timer, ord, klart. LexiClash är gratis att spela, utan pay-to-win-mekanik. Du vinner för att du hittade fler ord, punkt.

Words With Friends 2 säljer hjälp. [Power-ups som Word Radar, Word Clue och Swap+ går att köpa direkt från spelbrädet, mitt under en match](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). Word Radar hjälper dig att se var ord kan läggas. Med Swap+ byter du brickor utan att förlora din tur.

Mitt problem med det är enkelt: om den ena spelaren kan betala för en ledtråd mitt i matchen och den andra låter bli, spelar de inte riktigt samma spel längre.

Ett vanligt Boggle-rutnät har inget av det här. Antingen ser du orden eller så gör du det inte. LexiClash säljer inga fördelar i livematcher. I vissa sololägen finns några valfria boostar som låses upp genom att titta på en annons, och det går bra att spela utan dem.`,
      },
      {
        title: 'Solospel: en jämförelse',
        content: `Boggle på egen hand är rena zenstunden. Du mot rutnätet. Ingen motståndare, inga notiser. LexiClash ger dig en ny daglig utmaning med topplistor.

I WWF kan du spela ensam mot datorn, och 2024 [fick spelet fler lägen för en spelare, bland annat ordsökning, minikorsord och ordhjul](https://www.take2games.com/ir/news/words-friends-launches-new-suite-game-modes).

Vilket är bäst? Jag känner inte till någon studie som jämför ordletning på tid med brickläggning utan tidsgräns, så jag tänker inte påstå att det ena är bättre för hjärnan. Boggle på egen hand är ett kort lopp. WWF på egen hand påminner mer om ett trevligt korsord.`,
      },
      {
        title: 'Community och sociala funktioner',
        content: `Words With Friends vinner på ren communitystorlek. Det har funnits sedan 2009 och är ett av de mest kända ordspelen på mobilen, så det brukar vara lätt att hitta motståndare.

I Boggle är stämningen en annan. LexiClash har liverum med topplistor i realtid. Energin i ett rum där man tävlar i Boggle påminner mer om en gamingstream än om ett mobilspel man spelar i förbifarten.

Den sociala dynamiken är helt annorlunda. WWF-vänskap utvecklas långsamt över veckor. Boggle-rivaliteter bildas omedelbart — förlorar du med ett ord vill du ha revansch direkt.`,
      },
      {
        title: 'Vilket är egentligen roligare?',
        content: `Vad som är kul är subjektivt. Då tänker jag vara det också.

Jag tycker att Boggle är roligare. Så, nu är det sagt.

Tidspressen ger ögonblick som WWF helt enkelt inte kan ge. Det långa ordet du hittar i sista sekunden. Diskussionen efteråt om vem som såg det först.

Vill du ha ett spel som känns som ett lopp, välj Boggle. Vill du ha ett spel som fyller dötid, välj WWF. Båda duger. Det ena är bara mer levande.

LexiClash kombinerar det bästa av Boggles realtidsintensitet med moderna funktioner som Äventyrsläge, dagliga utmaningar och liverum — allt utan pay-to-win.`,
      },
      {
        title: 'Vanliga frågor',
        content: `Är Boggle svårare än Words With Friends?
De är svåra på olika sätt. Boggle testar snabbhet och mönsterigenkänning under press. WWF testar ordförråd och strategisk placering.

Kan man spela Boggle online gratis?
Ja. LexiClash är ett gratis onlinespel i Boggle-stil, utan nedladdning och utan pay-to-win, med multiplayer i realtid.

Är Words With Friends pay-to-win?
Det går att köpa power-ups som Word Radar och Swap+ mitt under en match. Jag skulle kalla det att betala för en fördel, men dina motståndare kanske aldrig använder dem.

Vilket spel är bättre för hjärnan?
Jag känner inte till någon studie som jämför dem. Man blir bättre på det spel man spelar, så välj det du tycker är roligt.`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    playDaily: 'Prova daglig utmaning',
    startPracticing: 'Spela gratis nu',
    tryAlternative: 'Alternativ till Words With Friends',
  },

  ja: {
    title: 'Boggle vs Words With Friends: 一方はワードゲーム、もう一方は待ちゲーム',
    subtitle: 'リアルタイムグリッド vs 非同期タイル配置。あなたの時間（と財布）を大切にするのはどっち？',
    category: '比較',
    readTime: '9分で読める',
    authorName: 'ワードオタク',
    authorBio: 'ワードゲームにはうるさく、お金を払えば勝てる仕組みは大の苦手。',
    sections: [
      {
        content: `先に答えを言うと、この二つはまったく別のゲームで、共通点は文字を使うことだけです。

マリオカートとドライブ旅行を比べるようなものです。どちらも運転はします。片方では友達とリアルタイムで叫び合い、もう片方は4日かかって、途中で誰かが寝てしまいます。

私はLexiClashという、この比較ではBoggle側に入るゲームを作っています。どちら寄りかは想像がつくと思いますが、以下の違いそのものは変わりません。`,
      },
      {
        title: 'Boggleってどんなゲーム？',
        content: `Boggleは、リアルタイムの単語探しゲームです。ランダムな文字のグリッドが現れ、タイマーが動き出したら、隣り合う文字をつないでできるだけ多くの単語を見つけます。順番も待ち時間もありません。あるのはグリッドと自分と、どんどん失われていく冷静さだけです。

Boggleの面白さは、時間に追われるところにあります。2〜3分の間に盤面を見渡し、パターンに気づき、できるだけ多くの単語を見つけます。その単語が有効かどうか悩む暇はありません。書き留めたら、グリッドの次の場所へ進みます。

日本の遊びでいえば、「しりとり」の瞬発力に近いかもしれません。ただしBoggleでは、グリッド全体を目で探す力も必要です。LexiClashなら、この遊び方を日本語でも楽しめます。`,
      },
      {
        title: 'Words With Friendsってどんなゲーム？',
        content: `Words With Friendsは、盤面の配置が違い、辞書が少し寛大な、ターン制のスクラブルのようなゲームです。タイルを置き、文字の点数とボーナスマスで得点し、相手の番を待ちます。まだ待ちます。さらに待ちます。

2009年にNewtoyというスタジオがリリースし、のちにZyngaが同社を買収しました。離れた相手と気軽に遊べるソーシャル要素で、スマホの定番ワードゲームの一つになりました。それぞれが好きなときに一手を打つので、1ゲームが数日から数週間続きます。

中心になるのは、タイルの置き方と得点の工夫です。時間に追われて単語を探すのではなく、7枚のタイルから最も高得点になる単語をじっくり組み立てます。`,
      },
      {
        title: 'スピード vs 戦略：根本的な違い',
        content: `二つを分けるのはここです。Boggleは短距離走、Words With Friendsはスローモーションのチェスです。

Boggleの持ち時間は2〜3分。ほとんどスポーツです。単語を見つけたら書いて、すぐ次を探します。

Words With Friendsの1ターンには時間制限がありません。タイルを20分眺めて、並べ替えて、いろいろな組み合わせを試せます。じっくり考えられますが、ときどき退屈です。

どちらが優れているという話ではなく、楽しさの種類が違います。アドレナリンが欲しいならBoggleの勝ち。コーヒー片手に次の一手をじっくり考える気分を味わいたいなら、WWFが合っています。

個人的には、アドレナリンのほうが好みです。人生は短いので。`,
      },
      {
        title: 'マルチプレイヤー：今すぐか、「後で返事します」か',
        content: `Boggleのマルチプレイヤーには勢いがあります。全員が同じグリッドで同時に遊び、タイマーがゼロになったら単語リストを比べます。自分が見逃している単語を、今まさに誰かが見つけているかもしれない。その緊張感がたまりません。LexiClashのルームでは、相手のスコアがリアルタイムで上がっていくのが見えます。

WWFのマルチプレイヤーは、タイル付きのメールのようなものです。一手打つと、3時間後に通知が来ます。2日ほどゲームのことを忘れていると、相手から催促が届いて、申し訳ない気持ちになります。これを3週間繰り返します。

いちばん大きな違いはこのテンポです。ゆっくりしたゲームは普段の生活と並行して続けやすい反面、忘れるのも簡単です。3分のラウンドは集中が必要ですが、すぐに終わるので、もう1回遊ぶかどうかをその場で決められます。`,
      },
      {
        title: '課金の問題',
        content: `ここで二つのゲームははっきり分かれます。

Boggle系のゲームは、もともとシンプルです。グリッドとタイマーと単語だけ。LexiClashは無料で遊べて、課金で勝てる仕組みはありません。勝つのは、より多くの単語を見つけた人です。

Words With Friends 2では、手助けになるアイテムが売られています。[Word Radar、Word Clue、Swap+などのパワーアップは、対局中にゲーム画面から購入できます](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/)。Word Radarは単語を置ける場所を見つける手助けをし、Swap+はターンを失わずにタイルを交換できます。

気になる点は単純です。対局の途中で片方がお金を払ってヒントをもらい、もう片方がそうしないなら、二人はもう同じ条件で遊んでいるとは言えません。

普通のBoggleのグリッドには、こうした仕組みはありません。単語が見えるか、見えないかだけです。LexiClashは、ライブ対戦での有利なアイテムを販売していません。一部のソロモードには、広告を見ると使える任意のブーストがありますが、使わなくても遊べます。`,
      },
      {
        title: 'ソロプレイ比較',
        content: `Boggleを一人で遊ぶと、頭の中が静かになります。自分とグリッドだけで、対戦相手も通知もありません。LexiClashには毎日新しいデイリーチャレンジとリーダーボードがあります。

WWFではコンピューターを相手に一人で遊べます。2024年には[ワードサーチ、ミニクロスワード、ワードホイールなどの一人用モードも追加されました](https://www.take2games.com/ir/news/words-friends-launches-new-suite-game-modes)。

どちらが良いのでしょうか。時間制限のある単語探しと、制限のないタイル配置を比べた研究を私は知らないので、脳に良いのはこちらだとは言いません。Boggleのソロは短い競走、WWFのソロは心地よいクロスワードに近い感覚です。`,
      },
      {
        title: '遊ぶ相手と人づきあい',
        content: `遊ぶ人の多さでは、Words With Friendsに分があります。2009年から続くスマホの定番ワードゲームなので、対戦相手はたいてい簡単に見つかります。

Boggleは雰囲気が違います。LexiClashには、順位がリアルタイムで変わるライブルームがあります。同じ盤面に全員が一斉に向かうので、のんびりしたスマホゲームというより、ゲーム大会に近い感覚です。

人との関わり方も違います。WWFでは、数週間かけてゆっくりやり取りが続きます。Boggleでは、その場でライバルができます。1語差で負けたら、すぐにもう一戦したくなるものです。`,
      },
      {
        title: '結局どっちが楽しい？',
        content: `何を楽しいと思うかは人それぞれです。なので、私の主観で答えます。

私はBoggleのほうが楽しいと思います。言ってしまいました。

時間に追われるからこそ、WWFにはない瞬間が生まれます。残り1秒で見つける長い単語。あと一歩のところで時間切れになる悔しさ。そして、誰が先に見つけたかをめぐる言い合い。

競走のような気分を味わいたいならBoggle。空き時間を埋めたいならWWF。どちらも良いゲームで、そのときの気分に合うほうを選べばいいと思います。

LexiClashは、Boggleのリアルタイムの緊張感に、アドベンチャーモード、デイリーチャレンジ、ライブルームなどを組み合わせたゲームです。課金で勝てる仕組みはありません。`,
      },
      {
        title: 'よくある質問',
        content: `BoggleはWords With Friendsより難しい？
難しさの種類が違います。Boggleで試されるのは、時間に追われる中での速さとパターンを見つける力。WWFで試されるのは、語彙の深さとタイルを置く戦略です。

Boggleのようなゲームを無料でオンラインで遊べる？
はい。LexiClashは、ダウンロード不要で遊べる無料のBoggle系オンラインゲームです。課金で勝てる仕組みはなく、リアルタイムのマルチプレイヤーもあります。

Words With Friendsは課金すれば勝てる？
Word RadarやSwap+などのパワーアップを対局中に購入できます。私はお金で有利さを買う仕組みだと思いますが、対戦相手が一度も使わないこともあるでしょう。

脳に良いのはどっち？
二つを比べた研究は知りません。遊んだほうのゲームがうまくなるので、楽しいと思うほうを選んでください。`,
      },
    ],
    backToBlog: 'ブログに戻る',
    playDaily: 'デイリーチャレンジを試す',
    startPracticing: '無料でプレイ',
    tryAlternative: 'Words With Friendsの代替',
  },

  es: {
    title: 'Boggle vs Words With Friends: Uno es un juego de palabras, el otro es un juego de espera',
    subtitle: 'Caos en tiempo real vs colocación de fichas asíncrona. ¿Cuál respeta tu tiempo (y tu billetera)?',
    category: 'Comparativa',
    readTime: '9 min de lectura',
    authorName: 'El Nerd de las Palabras',
    authorBio: 'Tiene opiniones firmes sobre juegos de palabras y cero paciencia con las mecánicas pay-to-win.',
    sections: [
      {
        content: `Voy a ahorrarte tiempo. Si llegaste aquí porque googleaste "boggle vs words with friends" y quieres una respuesta rápida: son juegos completamente diferentes que comparten exactamente una cosa — letras.

Es como comparar Mario Kart con un viaje en carro. En los dos se conduce. En uno gritas a tus amigos en tiempo real. El otro dura cuatro días y alguien inevitablemente se queda dormido.

Yo desarrollo LexiClash, un juego que está del lado de Boggle en esta discusión, así que ya puedes imaginar hacia dónde me inclino. Las diferencias que siguen son reales de todos modos.`,
      },
      {
        title: '¿Qué es Boggle realmente?',
        content: `Boggle es un juego de búsqueda de palabras en tiempo real. Recibes una cuadrícula de letras aleatorias, un cronómetro empieza a contar hacia atrás, y encuentras tantas palabras como puedas conectando letras adyacentes. Sin turnos. Sin esperar. Solo tú, la cuadrícula y una calma que se esfuma por momentos.

La magia de Boggle es la presión del tiempo. Tienes 2-3 minutos para recorrer la cuadrícula, reconocer patrones y encontrar todas las palabras que puedas. Es reconocimiento de patrones contra el reloj. No hay tiempo para discutir si una palabra vale: la anotas y pasas a la siguiente esquina de la cuadrícula.

Si creciste con Scrabble, piensa en Boggle como su versión en modo turbo. LexiClash trae esa experiencia en español.`,
      },
      {
        title: '¿Qué es Words With Friends realmente?',
        content: `Words With Friends es Scrabble por turnos con un tablero diferente y un diccionario más generoso. Colocas fichas en un tablero, ganas puntos según el valor de las letras y casillas de bonificación, y luego esperas a que tu oponente juegue. Y esperas. Y sigues esperando.

Lo lanzó en 2009 un estudio llamado Newtoy, que Zynga compró después, y se convirtió en uno de los juegos de palabras más conocidos del celular porque acertó con la parte social. Podías jugar con tu tía en Miami mientras se suponía que estabas trabajando. El formato asíncrono significa que una sola partida puede estirarse durante días o semanas.

Todo gira en torno a colocar fichas y exprimir los puntos. No buscas palabras bajo presión — construyes la palabra que más puntúe con tus siete fichas, a ser posible sobre una casilla de triple palabra.`,
      },
      {
        title: 'Velocidad vs estrategia: la gran diferencia',
        content: `Aquí está la diferencia de fondo. Boggle es un sprint. Words With Friends es una partida de ajedrez en cámara lenta.

En Boggle tienes dos o tres minutos. Es casi atlético: encuentras una palabra, la anotas y buscas la siguiente.

Words With Friends te da tiempo ilimitado por turno. Puedes mirar tus fichas veinte minutos, reorganizarlas, probar diferentes combinaciones. Es cerebral y pausado. A veces, tedioso.

Ninguno es objetivamente mejor. Pero enganchan por motivos completamente distintos. ¿Quieres adrenalina? Boggle gana por goleada. ¿Quieres sentirte como un sofisticado artista de las palabras? Para eso está WWF.

¿Personalmente? Quiero la adrenalina. La vida es corta.`,
      },
      {
        title: 'Multijugador: tiempo real vs "Ya te contesto"',
        content: `El multijugador de Boggle es eléctrico. Todos juegan la misma cuadrícula al mismo tiempo. Cuando el cronómetro llega a cero, comparan listas de palabras. La tensión de saber que alguien más está encontrando palabras que a ti se te escapan AHORA MISMO es lo que lo hace adictivo. LexiClash tiene salas en vivo donde ves los puntajes subir en tiempo real.

El multijugador de WWF es... correo electrónico. Con fichas. Haces una jugada. Recibes una notificación tres horas después. Olvidas el juego por dos días. Tu oponente te manda un recordatorio. Te sientes culpable. Y así durante tres semanas.

El ritmo es la verdadera diferencia. Un juego lento es fácil de llevar en paralelo con el resto de tu vida, e igual de fácil de olvidar. Una ronda de tres minutos te pide toda la atención, y luego se acaba y decides si quieres otra.`,
      },
      {
        title: 'El problema de la monetización (o sea: por qué estoy amargado)',
        content: `Aquí es donde los dos juegos se separan de verdad.

Los juegos estilo Boggle han sido tradicionalmente simples. Cuadrícula, cronómetro, palabras, listo. En LexiClash se juega gratis y sin mecánicas pay-to-win. Ganas porque encontraste más palabras, punto.

Words With Friends 2 vende ayuda. [Los power-ups como Word Radar, Word Clue y Swap+ se pueden comprar desde el tablero, en plena partida](https://zyngasupport.helpshift.com/hc/en/63-words-with-friends-2/faq/18322-purchasing-powerups/). Word Radar te ayuda a ver dónde se pueden colocar palabras. Swap+ te permite cambiar fichas sin perder tu turno.

Mi problema con eso es sencillo: si un jugador puede pagar por una pista en mitad de la partida y el otro no lo hace, ya no están jugando exactamente al mismo juego.

Una cuadrícula de Boggle normal no tiene nada de esto. O ves las palabras o no las ves. LexiClash no vende ventajas en las partidas en vivo. Algunos modos en solitario ofrecen unos pocos potenciadores opcionales que se desbloquean viendo un anuncio, y se puede jugar sin ellos.`,
      },
      {
        title: 'Juego en solitario: comparación',
        content: `Boggle en solitario es una experiencia zen. Tú contra la cuadrícula. Sin oponente, sin notificaciones. LexiClash te da un desafío diario nuevo con tablas de clasificación.

En WWF puedes jugar solo contra la computadora, y en 2024 [el juego sumó modos para un jugador, como sopa de letras, minicrucigramas y rueda de palabras](https://www.take2games.com/ir/news/words-friends-launches-new-suite-game-modes).

¿Cuál es mejor? No conozco ningún estudio que compare buscar palabras contra el reloj con colocar fichas sin límite de tiempo, así que no voy a decirte que uno sea mejor para el cerebro. Boggle en solitario es una carrera corta. WWF en solitario se parece más a un crucigrama agradable.`,
      },
      {
        title: 'Comunidad y funciones sociales',
        content: `Words With Friends gana en tamaño de comunidad. Existe desde 2009 y es uno de los juegos de palabras más conocidos del celular, así que suele ser fácil encontrar oponentes.

En Boggle el ambiente es otro. LexiClash tiene salas en vivo con tablas de clasificación en tiempo real. La energía en una sala competitiva de Boggle se parece más a la de un stream de videojuegos que a la de un juego de celular para pasar el rato.

La dinámica social es completamente diferente. Las amistades en WWF se desarrollan lentamente durante semanas. Las rivalidades en Boggle se forman al instante — si pierdes por una palabra, quieres la revancha ya.`,
      },
      {
        title: '¿Cuál es realmente más divertido?',
        content: `La diversión es subjetiva. Así que yo también voy a serlo.

Yo creo que Boggle es más divertido. Ya lo dije.

La presión del tiempo crea momentos que WWF simplemente no puede dar. La palabra larga que descubres en el último segundo. La que se te escapa por un pelo cuando se acaba el tiempo. La discusión posterior sobre quién la vio primero.

Si quieres un juego que se sienta como una carrera, Boggle. Si quieres un juego que llene tiempo muerto, WWF. Los dos valen. Pero uno está más vivo.

LexiClash combina lo mejor de la intensidad en tiempo real de Boggle con funciones modernas como Modo Aventura, desafíos diarios y salas multijugador — todo sin pay-to-win.`,
      },
      {
        title: 'Preguntas frecuentes',
        content: `¿Boggle es más difícil que Words With Friends?
Son difíciles de distinta manera. Boggle pone a prueba la velocidad y el reconocimiento de patrones bajo presión. WWF, la riqueza de vocabulario y la colocación estratégica.

¿Se puede jugar Boggle online gratis?
Sí. LexiClash es un juego online gratis al estilo de Boggle, sin descargas, sin pay-to-win y con multijugador en tiempo real.

¿Words With Friends es pay-to-win?
Se pueden comprar power-ups como Word Radar y Swap+ en plena partida. Para mí eso es pagar por una ventaja, aunque puede que tus oponentes nunca los usen.

¿Qué juego es mejor para el cerebro?
No conozco ningún estudio que compare los dos. Uno mejora en el juego que practica, así que elige el que más te divierta.

¿Se puede jugar a los dos?
Claro. Uno encaja en una noche libre y el otro en los huecos de una semana ocupada.`,
      },
    ],
    backToBlog: 'Volver al blog',
    playDaily: 'Prueba el desafío diario',
    startPracticing: 'Juega gratis ahora',
    tryAlternative: 'Alternativa a Words With Friends',
  },
};
