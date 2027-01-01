export interface GameModeContent {
    title: string;
    description: string;
    steps: Array<{ title: string; description: string }>;
}

export interface ScoringRow {
    length: string;
    points: string;
    example: string;
}

export interface FAQItem {
    question: string;
    answer: string;
}

export interface HowToPlayContent {
    pageTitle: string;
    pageDescription: string;
    introText: string;
    gameModes: {
        classic: GameModeContent;
        blast: GameModeContent;
        wordHunt: GameModeContent;
    };
    scoring: {
        title: string;
        headers: [string, string, string];
        rows: ScoringRow[];
        comboNote: string;
    };
    faq: {
        title: string;
        items: FAQItem[];
    };
    cta: {
        title: string;
        subtitle: string;
        classic: string;
        blast: string;
        daily: string;
        multiplayer: string;
    };
}

import { ruContent } from './content.ru';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';

const content: Record<string, HowToPlayContent> = {
    en: {
        pageTitle: 'How to Play LexiClash - Complete Guide to All Game Modes',
        pageDescription: 'Learn how to play LexiClash with step-by-step instructions for Classic, Blast, and Word Hunt modes. Scoring guide, tips, and FAQ included.',
        introText: 'LexiClash is a real-time multiplayer word game where players compete to find words on a shared letter grid. Whether you are playing solo against AI bots, competing with friends in multiplayer, or tackling the daily challenge, this guide covers everything you need to know to start winning.',
        gameModes: {
            classic: {
                title: 'Classic Mode',
                description: 'The original LexiClash experience. Race against other players to find as many words as possible on a shared letter grid.',
                steps: [
                    { title: 'Create or Join a Room', description: 'Start a new game room or join an existing one using a room code or QR code. You can also play solo against AI bots.' },
                    { title: 'Find Words on the Grid', description: 'Swipe or click adjacent letters (horizontal, vertical, or diagonal) to form words. The minimum word length is 3 letters.' },
                    { title: 'Build Combos for Bonus Points', description: 'Find words in quick succession to build combo multipliers. Each consecutive word found within a few seconds increases your combo level.' },
                    { title: 'Beat the Clock', description: 'You have 3 minutes to find as many words as possible. In multiplayer, words found by all players score zero - find unique words!' },
                    { title: 'Check the Leaderboard', description: 'When time runs out, see your final score, longest word, best combo, and how you rank against other players.' },
                ],
            },
            blast: {
                title: 'Blast Mode',
                description: 'An explosive twist on word finding. Clear tiles from the grid by forming words, triggering chain reactions and cascading combos.',
                steps: [
                    { title: 'Select Blast Mode', description: 'Choose Blast mode from the game mode selector. The grid features special blast tiles alongside regular letters.' },
                    { title: 'Form Words to Clear Tiles', description: 'When you submit a word, those letter tiles are destroyed and removed from the grid. New letters cascade down from above to fill the gaps.' },
                    { title: 'Trigger Chain Reactions', description: 'As new tiles fall into place, they may create new word opportunities. Chain multiple clears together for massive bonus points.' },
                    { title: 'Use Blast Tiles', description: 'Special blast tiles clear entire rows or columns when included in a word. Position your words strategically to maximize destruction.' },
                    { title: 'Maximize Your Score', description: 'The game ends when time runs out. Long chain reactions, blast tile combos, and quick word-finding all contribute to your final score.' },
                ],
            },
            wordHunt: {
                title: 'Word Hunt Survival',
                description: 'A daily puzzle challenge similar to Wordle. Everyone plays the same board each day. Find the hidden target word within 10 attempts.',
                steps: [
                    { title: 'Open the Daily Challenge', description: 'Navigate to the Daily Challenge section and select Word Hunt Survival. A new puzzle appears every day at midnight UTC.' },
                    { title: 'Study the Grid', description: 'Examine the letter grid carefully. The hidden target word is formed by connecting adjacent letters on this grid.' },
                    { title: 'Make Your Guesses', description: 'Swipe to form words you think might be the target. You have 10 attempts. Each guess reveals feedback about your answer.' },
                    { title: 'Read the Feedback', description: 'After each guess, colored highlights show which letters are correct and correctly placed. Use this information to narrow down the target.' },
                    { title: 'Share Your Results', description: 'Win or lose, share your result with friends. Compare how many attempts it took without spoiling the answer.' },
                ],
            },
        },
        scoring: {
            title: 'Scoring Guide',
            headers: ['Word Length', 'Base Points', 'Example'],
            rows: [
                { length: '3 letters', points: '10 points', example: 'CAT, DOG, RUN' },
                { length: '4 letters', points: '20 points', example: 'GAME, WORD, PLAY' },
                { length: '5 letters', points: '50 points', example: 'CLASH, BRAIN, QUEST' },
                { length: '6 letters', points: '100 points', example: 'BATTLE, PUZZLE, MASTER' },
                { length: '7 letters', points: '200 points', example: 'AMAZING, COMPETE, VICTORY' },
                { length: '8+ letters', points: '500 points', example: 'CHAMPION, ULTIMATE' },
            ],
            comboNote: 'Combos add bonus points on top of the base points. The bonus grows with your combo level and with word length; it is added, not multiplied. A 5-letter word at combo level 3 scores 53 instead of 50.',
        },
        faq: {
            title: 'Frequently Asked Questions',
            items: [
                { question: 'Is LexiClash free to play?', answer: `Yes. Every game mode on LexiClash is free to play, with no subscription and no in-app purchases. Teachers who want more for their classroom can choose the optional paid Teacher Pro plan ($${TEACHER_PRO_PRICE_USD}/month). Just visit lexiclash.live and start playing.` },
                { question: 'Do I need to download an app?', answer: 'No download required. LexiClash runs in your web browser on any device - desktop, tablet, or mobile phone.' },
                { question: 'How many players can join a game?', answer: `LexiClash supports 2 to ${MAX_PLAYERS_PER_ROOM} players in a single room. Perfect for small groups or large parties.` },
                { question: 'What languages does LexiClash support?', answer: 'LexiClash supports English, Hebrew, Swedish, Japanese, Spanish, and Russian. Each language has its own dictionary for word validation.' },
                { question: 'How do combos work?', answer: 'Find words in quick succession (within a few seconds of each other) to build a combo. Each quick find raises your combo level, and a higher level adds more bonus points on top of the base points. Longer words get a bigger combo bonus.' },
                { question: 'Can I play alone?', answer: 'Absolutely. Single-player mode lets you practice against AI bots at various difficulty levels, or try the daily challenges.' },
                { question: 'What is the difference between Classic and Blast mode?', answer: 'In Classic mode, the grid stays the same throughout the game. In Blast mode, tiles are destroyed when you form words, and new letters cascade down, creating chain reaction opportunities.' },
                { question: 'How does Word Hunt compare to Wordle?', answer: 'Like Wordle, Word Hunt gives everyone the same daily puzzle. But instead of guessing a 5-letter word, you search a letter grid to find a hidden target word using adjacency-based swiping.' },
                { question: 'Can I play on my phone?', answer: 'Yes! LexiClash is fully optimized for mobile. Swipe letters on the touch screen to form words. Works on both iOS and Android browsers.' },
                { question: 'How do I invite friends to play?', answer: 'Create a room and share the room code or QR code with friends. They can join instantly by entering the code or scanning the QR code at lexiclash.live.' },
            ],
        },
        cta: {
            title: 'Ready to Play?',
            subtitle: 'Jump into a game and start finding words!',
            classic: 'Play Classic',
            blast: 'Play Blast',
            daily: 'Daily Challenge',
            multiplayer: 'Multiplayer',
        },
    },
    he: {
        pageTitle: 'איך לשחק בלקסיקלאש - מדריך מלא לכל מצבי המשחק',
        pageDescription: 'למדו איך לשחק בלקסיקלאש עם הוראות שלב-אחר-שלב למצב קלאסי, בלאסט, וציד מילים. מדריך ניקוד, טיפים ושאלות נפוצות.',
        introText: 'לקסיקלאש הוא משחק מילים מרובה משתתפים בזמן אמת שבו שחקנים מתחרים למצוא מילים על לוח אותיות משותף. בין אם אתם משחקים לבד נגד בוטים, מתחרים עם חברים במולטיפלייר, או מתמודדים עם האתגר היומי - המדריך הזה מכסה את כל מה שצריך לדעת כדי להתחיל לנצח.',
        gameModes: {
            classic: {
                title: 'מצב קלאסי',
                description: 'חוויית הלקסיקלאש המקורית. התחרו נגד שחקנים אחרים למצוא כמה שיותר מילים על לוח אותיות משותף.',
                steps: [
                    { title: 'צרו או הצטרפו לחדר', description: 'התחילו חדר משחק חדש או הצטרפו לחדר קיים באמצעות קוד חדר או קוד QR. אפשר גם לשחק לבד נגד בוטים.' },
                    { title: 'מצאו מילים בלוח', description: 'החליקו או לחצו על אותיות סמוכות (אופקית, אנכית או באלכסון) כדי ליצור מילים. אורך מילה מינימלי הוא 3 אותיות.' },
                    { title: 'בנו קומבו לנקודות בונוס', description: 'מצאו מילים ברצף מהיר כדי לבנות מכפילי קומבו. כל מילה רצופה שנמצאת תוך שניות מעלה את רמת הקומבו.' },
                    { title: 'נצחו את השעון', description: 'יש לכם 3 דקות למצוא כמה שיותר מילים. במולטיפלייר, מילים שנמצאו על ידי כולם לא נותנות נקודות - מצאו מילים ייחודיות!' },
                    { title: 'בדקו את הלידרבורד', description: 'כשהזמן נגמר, ראו את הניקוד הסופי, המילה הארוכה ביותר, הקומבו הטוב ביותר, ואת הדירוג מול שחקנים אחרים.' },
                ],
            },
            blast: {
                title: 'מצב בלאסט',
                description: 'טוויסט מפוצץ על מציאת מילים. נקו אריחים מהלוח על ידי יצירת מילים, והפעילו תגובות שרשרת וקומבו מפלים.',
                steps: [
                    { title: 'בחרו מצב בלאסט', description: 'בחרו מצב בלאסט מבורר מצב המשחק. הלוח כולל אריחי פיצוץ מיוחדים לצד אותיות רגילות.' },
                    { title: 'צרו מילים כדי לנקות אריחים', description: 'כשמגישים מילה, אריחי האותיות נהרסים ומוסרים מהלוח. אותיות חדשות נופלות מלמעלה כדי למלא את הפערים.' },
                    { title: 'הפעילו תגובות שרשרת', description: 'כשאריחים חדשים נופלים למקומם, הם עשויים ליצור הזדמנויות חדשות למילים. שרשרו מספר ניקויים יחד לנקודות בונוס מסיביות.' },
                    { title: 'השתמשו באריחי פיצוץ', description: 'אריחי פיצוץ מיוחדים מנקים שורות או עמודות שלמות כשהם חלק ממילה. מקמו את המילים שלכם אסטרטגית.' },
                    { title: 'מקסמו את הניקוד', description: 'המשחק נגמר כשהזמן אוזל. תגובות שרשרת ארוכות, קומבו של אריחי פיצוץ, ומציאת מילים מהירה כולם תורמים לניקוד.' },
                ],
            },
            wordHunt: {
                title: 'ציד מילים',
                description: 'אתגר פאזל יומי דומה לוורדל. כולם משחקים על אותו לוח כל יום. מצאו את מילת המטרה המוסתרת תוך 10 ניסיונות.',
                steps: [
                    { title: 'פתחו את האתגר היומי', description: 'נווטו לאזור האתגר היומי ובחרו ציד מילים. פאזל חדש מופיע כל יום בחצות UTC.' },
                    { title: 'בחנו את הלוח', description: 'בדקו את לוח האותיות בקפידה. מילת המטרה המוסתרת נוצרת על ידי חיבור אותיות סמוכות בלוח.' },
                    { title: 'נחשו', description: 'החליקו כדי ליצור מילים שאתם חושבים שעשויות להיות המטרה. יש לכם 10 ניסיונות. כל ניחוש חושף רמזים.' },
                    { title: 'קראו את הרמזים', description: 'אחרי כל ניחוש, הדגשות צבעוניות מראות אילו אותיות נכונות ובמקום הנכון. השתמשו במידע הזה כדי לצמצם את האפשרויות.' },
                    { title: 'שתפו את התוצאות', description: 'ניצחתם או לא, שתפו את התוצאה עם חברים. השוו כמה ניסיונות לקח בלי לחשוף את התשובה.' },
                ],
            },
        },
        scoring: {
            title: 'מדריך ניקוד',
            headers: ['אורך מילה', 'נקודות בסיס', 'דוגמה'],
            rows: [
                { length: '3 אותיות', points: '10 נקודות', example: 'גל, שם, יד' },
                { length: '4 אותיות', points: '20 נקודות', example: 'משחק, מילה, ספר' },
                { length: '5 אותיות', points: '50 נקודות', example: 'קלאסי, חידה, ניצחון' },
                { length: '6 אותיות', points: '100 נקודות', example: 'תחרות, פיצוץ, אלופים' },
                { length: '7 אותיות', points: '200 נקודות', example: 'מדהימים, מתחרים' },
                { length: '8+ אותיות', points: '500 נקודות', example: 'אלופים, מנצחים' },
            ],
            comboNote: 'קומבו מוסיף נקודות בונוס לנקודות הבסיס. הבונוס גדל עם רמת הקומבו ועם אורך המילה, והוא מתווסף ולא מוכפל. מילה בת 5 אותיות ברמת קומבו 3 שווה 53 נקודות במקום 50.',
        },
        faq: {
            title: 'שאלות נפוצות',
            items: [
                { question: 'האם לקסיקלאש חינמי?', answer: `כן. כל מצבי המשחק בלקסיקלאש חינמיים, ללא מנוי וללא רכישות באפליקציה. מורים שרוצים יותר לכיתה יכולים לבחור בתוכנית Teacher Pro בתשלום ($${TEACHER_PRO_PRICE_USD} לחודש), והיא לא חובה. פשוט היכנסו ל-lexiclash.live והתחילו לשחק.` },
                { question: 'צריך להוריד אפליקציה?', answer: 'לא צריך להוריד כלום. לקסיקלאש רץ בדפדפן האינטרנט שלכם על כל מכשיר - מחשב, טאבלט או טלפון.' },
                { question: 'כמה שחקנים יכולים להצטרף למשחק?', answer: `לקסיקלאש תומך ב-2 עד ${MAX_PLAYERS_PER_ROOM} שחקנים בחדר אחד. מושלם לקבוצות קטנות או מסיבות גדולות.` },
                { question: 'באילו שפות לקסיקלאש תומך?', answer: 'לקסיקלאש תומך באנגלית, עברית, שוודית, יפנית, ספרדית ורוסית. לכל שפה יש מילון משלה לאימות מילים.' },
                { question: 'איך קומבו עובד?', answer: 'מצאו מילים ברצף מהיר (בהפרש של שניות ספורות) כדי לבנות קומבו. כל מציאה מהירה מעלה את רמת הקומבו, ורמה גבוהה יותר מוסיפה יותר נקודות בונוס לנקודות הבסיס. מילים ארוכות מקבלות בונוס קומבו גדול יותר.' },
                { question: 'אפשר לשחק לבד?', answer: 'בהחלט. מצב שחקן יחיד מאפשר לכם להתאמן נגד בוטים ברמות קושי שונות, או לנסות את האתגרים היומיים.' },
                { question: 'מה ההבדל בין מצב קלאסי לבלאסט?', answer: 'במצב קלאסי, הלוח נשאר אותו דבר לאורך כל המשחק. במצב בלאסט, אריחים נהרסים כשיוצרים מילים, ואותיות חדשות נופלות מלמעלה ויוצרות הזדמנויות לתגובות שרשרת.' },
                { question: 'איך ציד מילים דומה לוורדל?', answer: 'כמו וורדל, ציד מילים נותן לכולם את אותו פאזל יומי. אבל במקום לנחש מילה בת 5 אותיות, מחפשים מילת מטרה מוסתרת בלוח אותיות על ידי החלקה על אותיות סמוכות.' },
                { question: 'אפשר לשחק בטלפון?', answer: 'כן! לקסיקלאש מותאם לחלוטין למובייל. החליקו אותיות על מסך המגע כדי ליצור מילים. עובד על דפדפני iOS ואנדרואיד.' },
                { question: 'איך מזמינים חברים לשחק?', answer: 'צרו חדר ושתפו את קוד החדר או קוד QR עם חברים. הם יכולים להצטרף מיד על ידי הזנת הקוד או סריקת ה-QR ב-lexiclash.live.' },
            ],
        },
        cta: {
            title: 'מוכנים לשחק?',
            subtitle: 'קפצו למשחק והתחילו למצוא מילים!',
            classic: 'שחקו קלאסי',
            blast: 'שחקו בלאסט',
            daily: 'אתגר יומי',
            multiplayer: 'מולטיפלייר',
        },
    },
    sv: {
        pageTitle: 'Hur man spelar LexiClash - Komplett guide till alla spellägen',
        pageDescription: 'Lär dig spela LexiClash med steg-för-steg-instruktioner för Classic, Blast och Word Hunt. Poängguide, tips och vanliga frågor.',
        introText: 'LexiClash är ett multiplayer-ordspel i realtid där spelare tävlar om att hitta ord på ett delat bokstavsrutnät. Oavsett om du spelar solo mot AI-botar, tävlar med vänner i multiplayer eller tar dig an den dagliga utmaningen, täcks allt du behöver veta för att börja vinna.',
        gameModes: {
            classic: {
                title: 'Klassiskt läge',
                description: 'Den ursprungliga LexiClash-upplevelsen. Tävla mot andra spelare för att hitta så många ord som möjligt på ett delat bokstavsrutnät.',
                steps: [
                    { title: 'Skapa eller gå med i ett rum', description: 'Starta ett nytt spelrum eller gå med i ett befintligt med en rumskod eller QR-kod. Du kan också spela solo mot AI-botar.' },
                    { title: 'Hitta ord på rutnätet', description: 'Svep eller klicka på angränsande bokstäver (horisontellt, vertikalt eller diagonalt) för att bilda ord. Minsta ordlängd är 3 bokstäver.' },
                    { title: 'Bygg kombos för bonuspoäng', description: 'Hitta ord i snabb följd för att bygga kombomultiplikatorer. Varje konsekutivt ord som hittas inom några sekunder ökar din kombonivå.' },
                    { title: 'Slå klockan', description: 'Du har 3 minuter på dig att hitta så många ord som möjligt. I multiplayer ger ord som alla hittar noll poäng - hitta unika ord!' },
                    { title: 'Kolla resultattavlan', description: 'När tiden är ute, se din slutpoäng, längsta ord, bästa kombo och hur du rankas mot andra spelare.' },
                ],
            },
            blast: {
                title: 'Blast-läge',
                description: 'En explosiv twist på ordhittande. Rensa brickor från rutnätet genom att bilda ord, utlös kedjereaktioner och kaskadkombos.',
                steps: [
                    { title: 'Välj Blast-läge', description: 'Välj Blast-läge från spellägesväljaren. Rutnätet har speciella blast-brickor bredvid vanliga bokstäver.' },
                    { title: 'Bilda ord för att rensa brickor', description: 'När du skickar in ett ord förstörs bokstavsbrickorna och tas bort från rutnätet. Nya bokstäver faller ner ovifrån.' },
                    { title: 'Utlös kedjereaktioner', description: 'När nya brickor faller på plats kan de skapa nya ordmöjligheter. Kedja ihop flera rensningar för massiva bonuspoäng.' },
                    { title: 'Använd blast-brickor', description: 'Speciella blast-brickor rensar hela rader eller kolumner när de ingår i ett ord. Planera dina ord strategiskt.' },
                    { title: 'Maximera din poäng', description: 'Spelet slutar när tiden är ute. Långa kedjereaktioner, blast-brickkombos och snabb ordhittning bidrar alla till slutpoängen.' },
                ],
            },
            wordHunt: {
                title: 'Word Hunt Survival',
                description: 'En daglig pusselutmaning liknande Wordle. Alla spelar på samma bräde varje dag. Hitta det dolda målordet inom 10 försök.',
                steps: [
                    { title: 'Öppna den dagliga utmaningen', description: 'Navigera till avsnittet Daglig utmaning och välj Word Hunt Survival. Ett nytt pussel dyker upp varje dag vid midnatt UTC.' },
                    { title: 'Studera rutnätet', description: 'Granska bokstavsrutnätet noga. Det dolda målordet bildas genom att koppla ihop angränsande bokstäver på rutnätet.' },
                    { title: 'Gissa', description: 'Svep för att bilda ord du tror kan vara målet. Du har 10 försök. Varje gissning avslöjar ledtrådar.' },
                    { title: 'Läs ledtrådarna', description: 'Efter varje gissning visar färgade markeringar vilka bokstäver som är korrekta och rätt placerade. Använd informationen för att begränsa målet.' },
                    { title: 'Dela dina resultat', description: 'Vinn eller förlora, dela ditt resultat med vänner. Jämför hur många försök det tog utan att avslöja svaret.' },
                ],
            },
        },
        scoring: {
            title: 'Poängguide',
            headers: ['Ordlängd', 'Baspoäng', 'Exempel'],
            rows: [
                { length: '3 bokstäver', points: '10 poäng', example: 'HAV, HUS, SOL' },
                { length: '4 bokstäver', points: '20 poäng', example: 'SPEL, VIND, SKOG' },
                { length: '5 bokstäver', points: '50 poäng', example: 'STORM, DATOR, MUSIK' },
                { length: '6 bokstäver', points: '100 poäng', example: 'TÄVLING, PUSSEL' },
                { length: '7 bokstäver', points: '200 poäng', example: 'FANTASI, MONSTER' },
                { length: '8+ bokstäver', points: '500 poäng', example: 'CHAMPION, ÄVENTYR' },
            ],
            comboNote: 'Kombos lägger till bonuspoäng ovanpå baspoängen. Bonusen växer med din kombonivå och med ordets längd, och den läggs till, inte multipliceras. Ett ord på 5 bokstäver på kombonivå 3 ger 53 poäng istället för 50.',
        },
        faq: {
            title: 'Vanliga frågor',
            items: [
                { question: 'Är LexiClash gratis?', answer: `Ja. Alla spellägen i LexiClash är gratis, utan abonnemang och utan köp i appen. Lärare som vill ha mer för klassrummet kan välja den valfria betalplanen Teacher Pro ($${TEACHER_PRO_PRICE_USD}/månad). Besök lexiclash.live och börja spela.` },
                { question: 'Behöver jag ladda ner en app?', answer: 'Ingen nedladdning krävs. LexiClash körs i din webbläsare på vilken enhet som helst.' },
                { question: 'Hur många spelare kan gå med?', answer: `LexiClash stöder 2 till ${MAX_PLAYERS_PER_ROOM} spelare i ett rum. Perfekt för små grupper eller stora fester.` },
                { question: 'Vilka språk stöder LexiClash?', answer: 'LexiClash stöder engelska, hebreiska, svenska, japanska, spanska och ryska.' },
                { question: 'Hur fungerar kombos?', answer: 'Hitta ord i snabb följd för att bygga en kombo. Varje snabbt fynd höjer din kombonivå, och en högre nivå lägger till fler bonuspoäng ovanpå baspoängen. Längre ord får en större kombobonus.' },
                { question: 'Kan jag spela ensam?', answer: 'Absolut. Enspelarläge låter dig öva mot AI-botar eller prova dagliga utmaningar.' },
                { question: 'Vad är skillnaden mellan Classic och Blast?', answer: 'I Classic förblir rutnätet detsamma. I Blast förstörs brickor när du bildar ord och nya faller ner.' },
                { question: 'Kan jag spela på mobilen?', answer: 'Ja! LexiClash är optimerat för mobil. Svep bokstäver på pekskärmen. Fungerar på både iOS och Android.' },
                { question: 'Hur bjuder jag in vänner?', answer: 'Skapa ett rum och dela rumskoden eller QR-koden med vänner.' },
                { question: 'Hur liknar Word Hunt Wordle?', answer: 'Som Wordle ger Word Hunt alla samma dagliga pussel, men du söker på ett bokstavsrutnät istället för att gissa bokstäver.' },
            ],
        },
        cta: {
            title: 'Redo att spela?',
            subtitle: 'Hoppa in i ett spel och börja hitta ord!',
            classic: 'Spela Classic',
            blast: 'Spela Blast',
            daily: 'Daglig utmaning',
            multiplayer: 'Multiplayer',
        },
    },
    ja: {
        pageTitle: 'LexiClashの遊び方 - 全ゲームモード完全ガイド',
        pageDescription: 'クラシック、ブラスト、ワードハントモードのステップバイステップガイドでLexiClashの遊び方を学びましょう。スコアリングガイド、ヒント、FAQ付き。',
        introText: 'LexiClashは、共有された文字グリッド上で単語を見つけるリアルタイムマルチプレイヤーワードゲームです。AIボットとのソロプレイ、友達とのマルチプレイヤー対戦、デイリーチャレンジなど、勝ち始めるために知っておくべきことをすべてカバーしています。',
        gameModes: {
            classic: {
                title: 'クラシックモード',
                description: 'オリジナルのLexiClash体験。共有文字グリッド上でできるだけ多くの単語を見つけるために他のプレイヤーと競争します。',
                steps: [
                    { title: 'ルームを作成または参加', description: '新しいゲームルームを開始するか、ルームコードまたはQRコードで既存のルームに参加します。AIボットとソロプレイも可能です。' },
                    { title: 'グリッド上で単語を見つける', description: '隣接する文字（水平、垂直、または斜め）をスワイプまたはクリックして単語を形成します。最小単語長は3文字です。' },
                    { title: 'コンボを作ってボーナスポイント', description: '素早く連続して単語を見つけてコンボ倍率を上げましょう。数秒以内に見つけた連続する単語がコンボレベルを上げます。' },
                    { title: '時間に勝つ', description: '3分間でできるだけ多くの単語を見つけてください。マルチプレイヤーでは、全員が見つけた単語はゼロポイント - ユニークな単語を見つけましょう！' },
                    { title: 'リーダーボードを確認', description: '時間切れ後、最終スコア、最長単語、ベストコンボ、他のプレイヤーとのランキングを確認できます。' },
                ],
            },
            blast: {
                title: 'ブラストモード',
                description: '単語探しの爆発的なツイスト。単語を作ってグリッドからタイルをクリアし、連鎖反応とカスケードコンボを発動させます。',
                steps: [
                    { title: 'ブラストモードを選択', description: 'ゲームモードセレクターからブラストモードを選択します。通常の文字の横に特別なブラストタイルがあります。' },
                    { title: '単語を作ってタイルをクリア', description: '単語を送信すると、文字タイルが破壊されグリッドから除去されます。上から新しい文字が落ちてきます。' },
                    { title: '連鎖反応を発動', description: '新しいタイルが所定の位置に落ちると、新しい単語の機会が生まれます。複数のクリアを連鎖させて大量ボーナスポイントを獲得。' },
                    { title: 'ブラストタイルを使用', description: '特別なブラストタイルは単語に含まれると行または列全体をクリアします。戦略的に単語を配置しましょう。' },
                    { title: 'スコアを最大化', description: '時間切れでゲーム終了。長い連鎖反応、ブラストタイルコンボ、素早い単語発見がすべて最終スコアに貢献します。' },
                ],
            },
            wordHunt: {
                title: 'ワードハントサバイバル',
                description: 'Wordleに似たデイリーパズルチャレンジ。毎日同じボードで全員がプレイ。10回以内に隠されたターゲット単語を見つけてください。',
                steps: [
                    { title: 'デイリーチャレンジを開く', description: 'デイリーチャレンジセクションに移動してワードハントサバイバルを選択。毎日UTC午前0時に新しいパズルが登場します。' },
                    { title: 'グリッドを研究する', description: '文字グリッドを注意深く調べてください。隠されたターゲット単語はグリッド上の隣接する文字を接続して形成されます。' },
                    { title: '推測する', description: 'ターゲットだと思う単語をスワイプで形成します。10回の試行があります。各推測でフィードバックの手がかりが得られます。' },
                    { title: 'フィードバックを読む', description: '各推測後、色付きのハイライトが正しい文字と正しい位置を示します。この情報を使ってターゲットを絞り込みましょう。' },
                    { title: '結果を共有', description: '勝っても負けても、結果を友達と共有できます。答えを明かさずに何回の試行が必要だったか比較しましょう。' },
                ],
            },
        },
        scoring: {
            title: 'スコアリングガイド',
            headers: ['単語の長さ', '基本ポイント', '例'],
            rows: [
                { length: '3文字', points: '10ポイント', example: 'ねこ、いぬ、はな' },
                { length: '4文字', points: '20ポイント', example: 'ことば、あそび' },
                { length: '5文字', points: '50ポイント', example: 'しょうぶ、たたかい' },
                { length: '6文字', points: '100ポイント', example: 'ぼうけん、せんとう' },
                { length: '7文字', points: '200ポイント', example: 'ゆうしょう' },
                { length: '8文字以上', points: '500ポイント', example: 'チャンピオン' },
            ],
            comboNote: 'コンボは基本ポイントにボーナスポイントを加えます。ボーナスはコンボレベルと単語の長さに応じて増え、掛け算ではなく足し算です。5文字の単語はコンボレベル3で50ではなく53ポイントになります。',
        },
        faq: {
            title: 'よくある質問',
            items: [
                { question: 'LexiClashは無料ですか？', answer: `はい。LexiClashのすべてのゲームモードは無料で遊べます。サブスクリプションもアプリ内課金もありません。教室向けにもっと機能がほしい先生は、任意の有料プランTeacher Pro（月額${TEACHER_PRO_PRICE_USD}ドル）を選べます。lexiclash.liveにアクセスしてプレイを始めましょう。` },
                { question: 'アプリのダウンロードは必要？', answer: 'ダウンロード不要。LexiClashはどのデバイスでもウェブブラウザで動作します。' },
                { question: '何人までプレイできますか？', answer: `LexiClashは1つのルームで2〜${MAX_PLAYERS_PER_ROOM}人をサポート。小グループにもパーティーにも最適。` },
                { question: 'どの言語をサポートしていますか？', answer: 'LexiClashは英語、ヘブライ語、スウェーデン語、日本語、スペイン語、ロシア語をサポートしています。' },
                { question: 'コンボはどう機能しますか？', answer: '数秒以内に続けて単語を見つけるとコンボがたまります。素早く見つけるたびにコンボレベルが上がり、レベルが高いほど基本ポイントに多くのボーナスポイントが加わります。長い単語ほどコンボボーナスが大きくなります。' },
                { question: '一人でプレイできますか？', answer: 'もちろん！シングルプレイヤーモードでAIボットと練習したり、デイリーチャレンジに挑戦できます。' },
                { question: 'クラシックとブラストの違いは？', answer: 'クラシックではグリッドは変わりません。ブラストでは単語を作るとタイルが破壊され、新しい文字が落ちてきます。' },
                { question: 'スマホでプレイできますか？', answer: 'はい！LexiClashはモバイル完全対応。タッチスクリーンで文字をスワイプ。iOSとAndroidの両方のブラウザで動作します。' },
                { question: '友達を招待するには？', answer: 'ルームを作成してルームコードまたはQRコードを友達と共有します。' },
                { question: 'ワードハントはWordleとどう違いますか？', answer: 'Wordleのように全員が同じ日替わりパズルをプレイしますが、文字を推測する代わりに文字グリッド上で隠された単語を探します。' },
            ],
        },
        cta: {
            title: 'プレイする準備はできましたか？',
            subtitle: 'ゲームに飛び込んで単語を見つけ始めましょう！',
            classic: 'クラシックをプレイ',
            blast: 'ブラストをプレイ',
            daily: 'デイリーチャレンジ',
            multiplayer: 'マルチプレイヤー',
        },
    },
    es: {
        pageTitle: 'Cómo jugar LexiClash - Guía completa de todos los modos de juego',
        pageDescription: 'Aprende a jugar LexiClash con instrucciones paso a paso para los modos Clásico, Blast y Word Hunt. Guía de puntuación, consejos y preguntas frecuentes.',
        introText: 'LexiClash es un juego de palabras multijugador en tiempo real donde los jugadores compiten para encontrar palabras en una cuadrícula de letras compartida. Ya sea jugando solo contra bots de IA, compitiendo con amigos en multijugador, o enfrentando el desafío diario, esta guía cubre todo lo que necesitas saber para empezar a ganar.',
        gameModes: {
            classic: {
                title: 'Modo Clásico',
                description: 'La experiencia original de LexiClash. Compite contra otros jugadores para encontrar tantas palabras como sea posible en una cuadrícula de letras compartida.',
                steps: [
                    { title: 'Crea o únete a una sala', description: 'Inicia una nueva sala de juego o únete a una existente usando un código de sala o código QR. También puedes jugar solo contra bots de IA.' },
                    { title: 'Encuentra palabras en la cuadrícula', description: 'Desliza o haz clic en letras adyacentes (horizontal, vertical o diagonal) para formar palabras. La longitud mínima es de 3 letras.' },
                    { title: 'Construye combos para puntos extra', description: 'Encuentra palabras en rápida sucesión para construir multiplicadores de combo. Cada palabra consecutiva encontrada en segundos aumenta tu nivel de combo.' },
                    { title: 'Vence al reloj', description: 'Tienes 3 minutos para encontrar tantas palabras como sea posible. En multijugador, las palabras encontradas por todos no dan puntos - ¡encuentra palabras únicas!' },
                    { title: 'Revisa la tabla de posiciones', description: 'Cuando se acaba el tiempo, ve tu puntuación final, palabra más larga, mejor combo y cómo te clasificas contra otros jugadores.' },
                ],
            },
            blast: {
                title: 'Modo Blast',
                description: 'Un giro explosivo en la búsqueda de palabras. Elimina fichas de la cuadrícula formando palabras, desencadenando reacciones en cadena y combos en cascada.',
                steps: [
                    { title: 'Selecciona modo Blast', description: 'Elige el modo Blast del selector de modos. La cuadrícula tiene fichas de explosión especiales junto a letras regulares.' },
                    { title: 'Forma palabras para eliminar fichas', description: 'Al enviar una palabra, las fichas de letras se destruyen y se eliminan de la cuadrícula. Nuevas letras caen desde arriba.' },
                    { title: 'Desencadena reacciones en cadena', description: 'Cuando nuevas fichas caen en su lugar, pueden crear nuevas oportunidades de palabras. Encadena múltiples eliminaciones para puntos masivos.' },
                    { title: 'Usa fichas de explosión', description: 'Las fichas especiales de explosión eliminan filas o columnas enteras cuando se incluyen en una palabra. Planifica estratégicamente.' },
                    { title: 'Maximiza tu puntuación', description: 'El juego termina cuando se acaba el tiempo. Reacciones en cadena, combos de fichas y búsqueda rápida contribuyen a tu puntuación.' },
                ],
            },
            wordHunt: {
                title: 'Word Hunt Survival',
                description: 'Un desafío de rompecabezas diario similar a Wordle. Todos juegan en el mismo tablero cada día. Encuentra la palabra objetivo oculta en 10 intentos.',
                steps: [
                    { title: 'Abre el desafío diario', description: 'Navega a la sección de Desafío Diario y selecciona Word Hunt Survival. Un nuevo rompecabezas aparece cada día a medianoche UTC.' },
                    { title: 'Estudia la cuadrícula', description: 'Examina la cuadrícula de letras cuidadosamente. La palabra objetivo oculta se forma conectando letras adyacentes.' },
                    { title: 'Haz tus intentos', description: 'Desliza para formar palabras que crees que podrían ser el objetivo. Tienes 10 intentos. Cada intento revela pistas.' },
                    { title: 'Lee las pistas', description: 'Después de cada intento, los resaltados de colores muestran qué letras son correctas y están bien ubicadas. Usa esta información para reducir opciones.' },
                    { title: 'Comparte tus resultados', description: 'Ganes o pierdas, comparte tu resultado con amigos. Compara cuántos intentos fueron necesarios sin revelar la respuesta.' },
                ],
            },
        },
        scoring: {
            title: 'Guía de puntuación',
            headers: ['Longitud', 'Puntos base', 'Ejemplo'],
            rows: [
                { length: '3 letras', points: '10 puntos', example: 'SOL, MAR, LUZ' },
                { length: '4 letras', points: '20 puntos', example: 'JUEGO, VIDA, MESA' },
                { length: '5 letras', points: '50 puntos', example: 'MUNDO, PLAYA, FUEGO' },
                { length: '6 letras', points: '100 puntos', example: 'BATALLA, ENIGMA' },
                { length: '7 letras', points: '200 puntos', example: 'VICTORIA, COMBATE' },
                { length: '8+ letras', points: '500 puntos', example: 'CAMPEÓN, AVENTURA' },
            ],
            comboNote: 'Los combos suman puntos extra a los puntos base. El extra crece con tu nivel de combo y con la longitud de la palabra, y se suma, no se multiplica. Una palabra de 5 letras en el nivel de combo 3 da 53 puntos en vez de 50.',
        },
        faq: {
            title: 'Preguntas frecuentes',
            items: [
                { question: '¿Es LexiClash gratis?', answer: `Sí. Todos los modos de juego de LexiClash son gratis, sin suscripción y sin compras dentro de la app. Los profesores que quieran más para su clase pueden elegir el plan opcional de pago Teacher Pro ($${TEACHER_PRO_PRICE_USD}/mes). Solo visita lexiclash.live y empieza a jugar.` },
                { question: '¿Necesito descargar una app?', answer: 'No se necesita descarga. LexiClash funciona en tu navegador web en cualquier dispositivo.' },
                { question: '¿Cuántos jugadores pueden unirse?', answer: `LexiClash soporta de 2 a ${MAX_PLAYERS_PER_ROOM} jugadores en una sola sala. Perfecto para grupos pequeños o fiestas grandes.` },
                { question: '¿Qué idiomas soporta LexiClash?', answer: 'LexiClash soporta inglés, hebreo, sueco, japonés, español y ruso. Cada idioma tiene su propio diccionario.' },
                { question: '¿Cómo funcionan los combos?', answer: 'Encuentra palabras en rápida sucesión para construir un combo. Cada hallazgo rápido sube tu nivel de combo, y un nivel más alto suma más puntos extra a los puntos base. Las palabras más largas reciben un extra de combo mayor.' },
                { question: '¿Puedo jugar solo?', answer: 'Por supuesto. El modo un jugador te permite practicar contra bots de IA o probar los desafíos diarios.' },
                { question: '¿Cuál es la diferencia entre Clásico y Blast?', answer: 'En Clásico, la cuadrícula permanece igual. En Blast, las fichas se destruyen al formar palabras y nuevas letras caen.' },
                { question: '¿Puedo jugar en mi teléfono?', answer: '¡Sí! LexiClash está optimizado para móvil. Desliza letras en la pantalla táctil. Funciona en navegadores iOS y Android.' },
                { question: '¿Cómo invito amigos?', answer: 'Crea una sala y comparte el código o QR con amigos. Pueden unirse al instante en lexiclash.live.' },
                { question: '¿Cómo se compara Word Hunt con Wordle?', answer: 'Como Wordle, Word Hunt da a todos el mismo rompecabezas diario, pero buscas una palabra oculta en una cuadrícula de letras en vez de adivinar letras.' },
            ],
        },
        cta: {
            title: '¿Listo para jugar?',
            subtitle: '¡Salta a un juego y empieza a encontrar palabras!',
            classic: 'Jugar Clásico',
            blast: 'Jugar Blast',
            daily: 'Desafío diario',
            multiplayer: 'Multijugador',
        },
    },
    ru: ruContent,
};

// Fallback to English for unsupported locales
export function getHowToPlayContent(locale: string): HowToPlayContent {
    return content[locale] || content.en;
}
