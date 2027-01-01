// Native per-locale copy for the vocabulary-games-for-middle-school landing page.
// Page is English-slug + canonical /en + index:isEnglish by design (no new SEO
// surface for non-en). Translations exist so a non-en visitor reaching this page
// via in-app cross-links reads native copy, not an English wall.

export type LocaleContent = {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  twitterTitle: string;
  twitterDescription: string;
  heroTitle: string;
  intro: string;
  ctaStart: string;
  ctaDuels: string;
  ctaMore: string;
  fitsTitle: string;
  fits: Array<{ title: string; desc: string }>;
  stepsTitle: string;
  steps: Array<{ t: string; d: string }>;
  faqTitle: string;
  faqs: Array<{ q: string; a: string }>;
  moreTitle: string;
  moreCards: Array<{ title: string; sub: string }>;
  finalTitle: string;
  finalBody: string;
  finalCta: string;
};

export const MIDDLE_SCHOOL_LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
export type MiddleSchoolLocale = typeof MIDDLE_SCHOOL_LOCALES[number];

const contentMap: Record<MiddleSchoolLocale, LocaleContent> = {
  en: {
    metaTitle: 'Vocabulary Games for Middle School — Free for Students, No-Login Multiplayer (2026) | LexiClash',
    metaDescription:
      'Vocabulary games for middle school, free for students. Live whole-class multiplayer and 1v1 duels students join with a 6-character code — no logins, no signup. Use your own word lists, levelled per student for ESL, ready in under a minute.',
    ogTitle: 'Vocabulary Games for Middle School — Free for Students & No-Login',
    ogDescription:
      'Live multiplayer vocabulary games for grades 6–8. Join with a code, no signup. Your word lists. 7 days free.',
    twitterTitle: 'Vocabulary Games for Middle School — Free for Students',
    twitterDescription: 'Live multiplayer vocabulary games, grades 6–8. No login. 7 days free.',
    heroTitle: 'Vocabulary games middle schoolers actually want to play.',
    intro:
      'Middle school vocabulary review dies when it\'s a worksheet and stalls when it needs 30 logins. LexiClash is the fix: live word games your students join with a 6-character code — no accounts, no signup. Drop in this week\'s word list, project the code, and the whole class plays at once. Word-formation gameplay drills spelling and recall (not lucky guessing), difficulty is set per student across support, core and challenge for ESL and advanced readers, and you get a teacher dashboard for instant formative data. Ready in under a minute. Students always play free. Teachers: 7 days free with a card, then $9 a month.',
    ctaStart: 'Try a Class Game',
    ctaDuels: 'Run a 1v1 Duel',
    ctaMore: 'All Classroom Games',
    fitsTitle: 'Why it works for grades 6–8',
    fits: [
      {
        title: 'No logins to slow you down',
        desc: 'A 6-character join code beats provisioning 30 accounts. Perfect for 1:1 Chromebook carts and BYOD where students don\'t all have school emails.'
      },
      {
        title: 'Your word list, not ours',
        desc: 'Drop in this unit\'s Tier 2 vocabulary and play it the same day. Built-in lists are there too when you want zero prep.'
      },
      {
        title: 'Spelling + recall, not guessing',
        desc: 'Students form and spell real words on Boggle-style grids, anagrams, and wheels — active retrieval, the skill that sticks.'
      },
      {
        title: 'Differentiate in one class',
        desc: 'Support, core and challenge tiers let newcomers and advanced readers play the same activity at the right level.'
      },
      {
        title: 'Whole-class + 1v1',
        desc: 'Run a live class game on the projector, or pair students head-to-head for a fast competitive review.'
      },
      {
        title: 'Teacher dashboard',
        desc: 'See per-student accuracy and the words that tripped the whole class — instant formative data, no grading.'
      },
    ],
    stepsTitle: 'From word list to live game in 3 steps',
    steps: [
      {
        t: 'Pick a list',
        d: 'Upload your unit vocabulary or use a built-in list. Choose a mode and time limit.'
      },
      {
        t: 'Project the code',
        d: 'Students open the link and type the 6-character join code. No accounts, any device.'
      },
      {
        t: 'Play + review',
        d: 'Live leaderboard during play; per-student accuracy and class-wide gaps after.'
      },
    ],
    faqTitle: 'Frequently asked questions',
    faqs: [
      {
        q: 'Are these vocabulary games really free for middle school?',
        a: 'Yes, to play. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel.'
      },
      {
        q: 'Do my middle schoolers need accounts or logins?',
        a: 'No. Students join a classroom game with a 6-character code you project — no email, no signup, no rostering. That removes the biggest setup friction for 1:1 and BYOD classrooms.'
      },
      {
        q: 'Can I use my own vocabulary words?',
        a: 'Yes. Upload your unit or curriculum word list in under a minute and play it in whole-class games, 1v1 duels, or assigned practice. Type it, paste it, or import a CSV, TSV, or TXT file.'
      },
      {
        q: 'Is it a good fit for 6th, 7th, and 8th grade?',
        a: 'Middle school is the sweet spot. Difficulty is set per student — support, core or challenge — so you can pitch it at grade level or stretch advanced students, and the word-formation gameplay rewards spelling and recall rather than guessing.'
      },
      {
        q: 'Does it work for ESL and newcomers in middle school?',
        a: 'Yes — native dictionaries for English, Spanish, Hebrew (RTL), Swedish, Japanese, and Russian let you run the same activity for ESL and bilingual students. Scale the difficulty down for newcomers and up for on-level students in the same class.'
      },
      {
        q: 'How long does a game take?',
        a: 'A typical round is 5–10 minutes — short enough for a warm-up, bell ringer, or end-of-class review, long enough to cover a full word list.'
      },
    ],
    moreTitle: 'More for teachers',
    moreCards: [
      { title: 'Bell Ringer Word Games', sub: '5-minute start-of-class openers' },
      { title: 'ESL Word Games', sub: 'Three levels, 6 languages' },
      { title: 'Education Hub', sub: 'All classroom word games' },
    ],
    finalTitle: 'Try it before next class',
    finalBody:
      'Take this week\'s vocabulary list, project a join code, and watch the whole class compete. You can play a sample game before adding a card, and your first 7 days with the class are free. Then it is $9 a month until you cancel.',
    finalCta: 'Try a Class Game',
  },
  he: {
    metaTitle: 'משחקי אוצר מילים לחטיבת ביניים — חינם לתלמידים, ללא התחברות, מולטיפלייר (2026) | LexiClash',
    metaDescription:
      'משחקי אוצר מילים לחטיבת ביניים, חינם לתלמידים. מולטיפלייר כיתתי חי ודיואלים 1v1 שהתלמידים מצטרפים אליהם עם קוד בן 6 תווים — ללא התחברות, ללא הרשמה. השתמש ברשימות המילים שלך, מדורג לכל תלמיד לאנגלית כשפה זרה, מוכן בפחות מדקה.',
    ogTitle: 'משחקי אוצר מילים לחטיבת ביניים — חינם לתלמידים וללא התחברות',
    ogDescription:
      'משחקי אוצר מילים מולטיפלייר חיים לכיתות 6–8. הצטרף עם קוד, ללא הרשמה. רשימות המילים שלך. 7 ימים חינם.',
    twitterTitle: 'משחקי אוצר מילים לחטיבת ביניים — חינם לתלמידים',
    twitterDescription: 'משחקי אוצר מילים מולטיפלייר חיים, כיתות 6–8. ללא התחברות. 7 ימים חינם.',
    heroTitle: 'משחקי אוצר מילים שתלמידי חטיבת ביניים באמת רוצים לשחק.',
    intro:
      'חזרה על אוצר מילים בחטיבת ביניים מתה כשזה דף עבודה ונתקעת כשצריך 30 התחברויות. LexiClash היא הפתרון: משחקי מילים חיים שהתלמידים שלך מצטרפים אליהם עם קוד בן 6 תווים — ללא חשבונות, ללא הרשמה. הוסף את רשימת המילים של השבוע, הקרן את הקוד, וכל הכיתה משחקת בו-זמנית. משחקיית היווצרות מילים מתרגלת איות ושליפה (לא ניחוש מזל), רמות קושי לכל תלמיד — תמיכה, ליבה ואתגר — לתלמידי אנגלית כשפה זרה ולקוראים מתקדמים, ואתה מקבל לוח קבלות למורה עם נתונים פורמטיביים מיידיים. מוכן בפחות מדקה. תלמידים תמיד משחקים בחינם. מורים: 7 ימים חינם עם כרטיס, ואז $9 לחודש.',
    ctaStart: 'נסו משחק כיתתי',
    ctaDuels: 'השחק דואל 1v1',
    ctaMore: 'כל משחקי הכיתה',
    fitsTitle: 'למה זה עובד לכיתות 6–8',
    fits: [
      {
        title: 'ללא התחברויות שמאטות אותך',
        desc: 'קוד הצטרפות 6 תווים עדיף על התקנת 30 חשבונות. מושלם לעגלות Chromebook 1:1 וBYOD שבהם לא כל התלמידים יש דוא״ל בית ספר.'
      },
      {
        title: 'רשימת המילים שלך, לא שלנו',
        desc: 'הוסף את אוצר המילים של יחידה זו והשחק אותו באותו היום. רשימות מובנות גם זמינות כשאתה רוצה אפס הכנה.'
      },
      {
        title: 'איות + שליפה, לא ניחוש',
        desc: 'התלמידים יוצרים ומאיתים מילים ממשיות על רשתות סגנון Boggle, אנגרמות וגלגלים — שליפה פעילה, המיומנות שנשארת.'
      },
      {
        title: 'הבחנה בכיתה אחת',
        desc: 'שלוש הרמות — תמיכה, ליבה ואתגר — מאפשרות למתחילים ולקוראים מתקדמים לשחק באותה פעילות ברמה הנכונה.'
      },
      {
        title: 'כיתה מלאה + 1v1',
        desc: 'הרץ משחק כיתתי חי על הפרוג׳קטור, או זווג תלמידים פנים אל פנים לסקירה תחרותית מהירה.'
      },
      {
        title: 'לוח קבלות למורה',
        desc: 'ראה דיוק לתלמיד ומילים שבלבלו את כל הכיתה — נתונים פורמטיביים מיידיים, ללא ציונים.'
      },
    ],
    stepsTitle: 'מרשימת מילים למשחק חי ב-3 שלבים',
    steps: [
      {
        t: 'בחר רשימה',
        d: 'העלה את אוצר המילים של היחידה שלך או השתמש ברשימה מובנית. בחר מצב ומגבלת זמן.'
      },
      {
        t: 'הקרן את הקוד',
        d: 'התלמידים פותחים את הקישור וקלטים את קוד ההצטרפות 6 תווים. ללא חשבונות, כל מכשיר.'
      },
      {
        t: 'שחק + סקור',
        d: 'טבלת הדירוג חי במהלך המשחק; דיוק לתלמיד ופערים בכיתה לאחר.'
      },
    ],
    faqTitle: 'שאלות נפוצות',
    faqs: [
      {
        q: 'משחקי אוצר מילים אלה באמת חינם לחטיבת ביניים?',
        a: 'לשחק, כן. תלמידים תמיד משחקים בחינם, וחדר מרובה משתתפים רגיל לעד 50 שחקנים פתוח בחינם, בלי חשבון ובלי כרטיס. כלי הכיתה (משחקי כיתה עם רשימות משלכם, שיעורי בית ודוחות) חינם ל-7 ימים עם כרטיס, ואחר כך Teacher Pro עולה $9 לחודש עד שמבטלים.'
      },
      {
        q: 'האם תלמידי חטיבת ביניים שלי צריכים חשבונות או התחברויות?',
        a: 'לא. התלמידים מצטרפים למשחק כיתתי עם קוד בן 6 תווים שאתה משדר — ללא דוא״ל, ללא הרשמה, ללא רשימת כיתה. זה מסיר את החיכוך ההתקנה הגדול ביותר לכיתות 1:1 וBYOD.'
      },
      {
        q: 'האם אני יכול להשתמש במילים אוצר המילים שלי?',
        a: 'כן. אפשר להעלות את רשימת המילים של היחידה או של התוכנית בפחות מדקה, ולשחק בה כל הכיתה יחד, בדו-קרבות אחד על אחד או כתרגול שהמורה מקצה. אפשר להקליד, להדביק או לייבא קובץ CSV, TSV או TXT.'
      },
      {
        q: 'האם זה התאמה טובה לכיתה 6, 7 ו-8?',
        a: 'חטיבת ביניים היא הנקודה המתוקה. הקושי נקבע לכל תלמיד — תמיכה, ליבה או אתגר — כך שאפשר לכוון לרמת הכיתה או למתוח תלמידים מתקדמים, ומשחקיית היווצרות המילים תגמול איות ושליפה במקום ניחוש.'
      },
      {
        q: 'האם זה עובד לאנגלית כשפה זרה ולמתחילים בחטיבת ביניים?',
        a: 'כן — מילונים תאימים לאנגלית, ספרדית, עברית (RTL), שוודית, יפנית ורוסית מאפשרים לך להפעיל את אותה פעילות לתלמידי אנגלית כשפה זרה ולתלמידים דו-לשוניים. הנמך את הקושי למתחילים והעלה לתלמידים ברמה בו-זמנית בכיתה אחת.'
      },
      {
        q: 'כמה זמן משחק לוקח?',
        a: 'סיבוב טיפוסי הוא 5–10 דקות — קצר מספיק להתחממות, פעמון התחלה או סקירת סיום כיתה, ארוך מספיק לכיסוי רשימת מילים מלאה.'
      },
    ],
    moreTitle: 'עוד למורים',
    moreCards: [
      { title: 'משחקי מילים פעמון התחלה', sub: 'פתיחות התחלת כיתה של 5 דקות' },
      { title: 'משחקי מילים אנגלית כשפה זרה', sub: 'שלוש רמות, 6 שפות' },
      { title: 'Hub החינוך', sub: 'כל משחקי מילים בכיתה' },
    ],
    finalTitle: 'נסה את זה לפני הכיתה הבאה',
    finalBody:
      'קח את רשימת אוצר המילים של השבוע, הקרן קוד הצטרפות וצפה בכל הכיתה מתחרה. אפשר לשחק משחק לדוגמה עוד לפני שמוסיפים כרטיס, ו-7 הימים הראשונים עם הכיתה חינם. אחר כך $9 לחודש עד שמבטלים.',
    finalCta: 'נסו משחק כיתתי',
  },
  sv: {
    metaTitle: 'Ordförrådslekar för mellanstadiet — gratis för elever, ingen inloggning, multiplayer (2026) | LexiClash',
    metaDescription:
      'Ordförrådslekar för mellanstadiet, gratis för eleverna. Live hel-klass-multiplayer och 1v1-dueller som elever ansluter till med en kod på sex tecken — ingen inloggning, ingen registrering. Använd dina egna ordlistor, nivåanpassad per elev för ESL, klara på under en minut.',
    ogTitle: 'Ordförrådslekar för mellanstadiet — gratis för elever & ingen inloggning',
    ogDescription:
      'Live multiplayer-ordförrådslekar för årskurs 6–8. Gå med med en kod, ingen registrering. Dina ordlistor. 7 dagar gratis.',
    twitterTitle: 'Ordförrådslekar för mellanstadiet — gratis för elever',
    twitterDescription: 'Live multiplayer ordförrådslekar, årskurs 6–8. Ingen inloggning. 7 dagar gratis.',
    heroTitle: 'Ordförrådslekar som mellanstadieelever faktiskt vill spela.',
    intro:
      'Ordförrådsrepetition i mellanstadiet dör när det är ett arbetsblad och stannar när det behövs 30 inloggningar. LexiClash är lösningen: live ordlekar som dina elever ansluter till med en kod på sex tecken — inga konton, ingen registrering. Släpp in denna veckas ordlista, projicera koden, och hela klassen spelar tillsammans. Ordbildningsspelmekaniken tränar stavning och återkallelse (inte slumpmässig gissning), svårighetsnivån sätts per elev — stöd, kärna och utmaning — för ESL och avancerade läsare, och du får en lärardashboard för omedelbar formativ data. Klara på under en minut. Eleverna spelar alltid gratis. Lärare: 7 dagar gratis med kort, sedan $9 i månaden.',
    ctaStart: 'Prova ett klasspel',
    ctaDuels: 'Kör en 1v1-duell',
    ctaMore: 'Alla klassrumsspel',
    fitsTitle: 'Varför det fungerar för årskurs 6–8',
    fits: [
      {
        title: 'Ingen inloggning som bromsar dig',
        desc: 'En anslutningskod på sex tecken slår att etablera 30 konton. Perfekt för 1:1 Chromebook-vagnar och BYOD där elever inte alla har skolmejl.'
      },
      {
        title: 'Din ordlista, inte vår',
        desc: 'Släpp in denna enhets nivå-2-ordförråd och spela det samma dag. Inbyggda listor finns också när du vill ha noll förberedelse.'
      },
      {
        title: 'Stavning + återkallelse, inte gissning',
        desc: 'Elever bildar och staverar verkliga ord på Boggle-liknande rutnät, anagram och hjul — aktiv återkallelse, färdigheten som sitter fast.'
      },
      {
        title: 'Differentiera i en klass',
        desc: 'De tre nivåerna — stöd, kärna och utmaning — låter nybörjare och avancerade läsare spela samma aktivitet på rätt nivå.'
      },
      {
        title: 'Hel klass + 1v1',
        desc: 'Kör ett live klassrumsspel på projektorn, eller para ihop elever ansikte mot ansikte för en snabb konkurrenskraftig genomgång.'
      },
      {
        title: 'Lärardashboard',
        desc: 'Se per-elev-noggrannhet och orden som vilseförde hela klassen — omedelbar formativ data, ingen betygssättning.'
      },
    ],
    stepsTitle: 'Från ordlista till live-spel i 3 steg',
    steps: [
      {
        t: 'Välj en lista',
        d: 'Ladda upp din enhets ordförråd eller använd en inbyggd lista. Välj ett läge och tidsgräns.'
      },
      {
        t: 'Projicera koden',
        d: 'Elever öppnar länken och skriver in anslutningskoden på sex tecken. Inga konton, vilken enhet som helst.'
      },
      {
        t: 'Spela + granska',
        d: 'Live poängtabell under spel; per-elev-noggrannhet och klassomfattande luckor efteråt.'
      },
    ],
    faqTitle: 'Vanliga frågor',
    faqs: [
      {
        q: 'Är dessa ordförrådslekar verkligen gratis för mellanstadiet?',
        a: 'Ja, att spela. Eleverna spelar alltid gratis, och ett vanligt flerspelarrum för upp till 50 spelare är gratis, utan konto och utan kort. Klassverktygen (klasspel med egna listor, läxor, rapporter) är gratis i 7 dagar med kort, sedan kostar Teacher Pro $9 i månaden tills du avslutar.'
      },
      {
        q: 'Behöver mina mellanstadieelever konton eller inloggningar?',
        a: 'Nej. Elever ansluter till ett klassrumsspel med en kod på sex tecken du projicerar — ingen mejl, ingen registrering, ingen klassbok. Det eliminerar den största installationsfriktionen för 1:1 och BYOD-klassrum.'
      },
      {
        q: 'Kan jag använda mina egna ordförrådsord?',
        a: 'Ja. Ladda upp din enhet eller läroplanets ordlista på under en minut och spela den i hel-klass-spel, 1v1-dueller eller tilldelad träning. Skriv in den, klistra in den eller importera en CSV-, TSV- eller TXT-fil.'
      },
      {
        q: 'Är det en bra passform för årskurs 6, 7 och 8?',
        a: 'Mellanstadiet är den perfekta punkten. Svårigheten sätts per elev — stöd, kärna eller utmaning — så du kan rikta den på årskursnivå eller sträcka avancerade elever, och ordbildningsspelmekaniken belönar stavning och återkallelse snarare än gissning.'
      },
      {
        q: 'Fungerar det för ESL och nybörjare i mellanstadiet?',
        a: 'Ja — ursprungliga ordböcker för engelska, spanska, hebreiska (RTL), svenska, japanska och ryska låter dig köra samma aktivitet för ESL- och tvåspråkiga elever. Skala ner svårigheten för nybörjare och upp för elever på nivå i samma klass.'
      },
      {
        q: 'Hur lång tid tar ett spel?',
        a: 'En typisk runda tar 5–10 minuter — kort nog för ett uppvärmning, klassrumsstartare eller klassslutgranskning, långt nog för att täcka en fullständig ordlista.'
      },
    ],
    moreTitle: 'Mer för lärare',
    moreCards: [
      { title: 'Klassrumsstarter-ordlekar', sub: '5-minuters klassrumsstarter' },
      { title: 'ESL-ordlekar', sub: 'Tre nivåer, 6 språk' },
      { title: 'Utbildningsnav', sub: 'Alla klassrumsordslekar' },
    ],
    finalTitle: 'Prova det före nästa lektion',
    finalBody:
      'Ta denna veckas ordlista, projicera en anslutningskod och se hur hela klassen tävlar. Du kan spela ett provspel innan du lägger till ett kort, och de första 7 dagarna med klassen är gratis. Sedan kostar det $9 i månaden tills du avslutar.',
    finalCta: 'Prova ett klasspel',
  },
  ja: {
    metaTitle: 'Vocabulary Games for Middle School — Free for Students, No-Login Multiplayer (2026) | LexiClash',
    metaDescription:
      'Vocabulary games for middle school, free for students. Live whole-class multiplayer and 1v1 duels students join with a 6-character code — no logins, no signup. Use your own word lists, levelled per student for ESL, ready in under a minute.',
    ogTitle: 'Vocabulary Games for Middle School — Free for Students & No-Login',
    ogDescription:
      'Live multiplayer vocabulary games for grades 6–8. Join with a code, no signup. Your word lists. 7 days free.',
    twitterTitle: 'Vocabulary Games for Middle School — Free for Students',
    twitterDescription: 'Live multiplayer vocabulary games, grades 6–8. No login. 7 days free.',
    heroTitle: '中学生が本当にやりたい語彙ゲーム。',
    intro:
      'Middle school vocabulary review dies when it\'s a worksheet and stalls when it needs 30 logins. LexiClash is the fix: live word games your students join with a 6-character code — no accounts, no signup. Drop in this week\'s word list, project the code, and the whole class plays at once. Word-formation gameplay drills spelling and recall (not lucky guessing), difficulty is set per student across support, core and challenge for ESL and advanced readers, and you get a teacher dashboard for instant formative data. Ready in under a minute. Students always play free. Teachers: 7 days free with a card, then $9 a month.',
    ctaStart: 'クラスゲームを試す',
    ctaDuels: '1v1デュエルを実行',
    ctaMore: 'すべてのクラスルームゲーム',
    fitsTitle: '6～8年生に最適な理由',
    fits: [
      {
        title: 'ログインの手間がない',
        desc: 'A 6-character join code beats provisioning 30 accounts. Perfect for 1:1 Chromebook carts and BYOD where students don\'t all have school emails.'
      },
      {
        title: 'あなたの単語リスト、私たちのではなく',
        desc: 'Drop in this unit\'s Tier 2 vocabulary and play it the same day. Built-in lists are there too when you want zero prep.'
      },
      {
        title: 'スペル＋リコール、推測ではなく',
        desc: 'Students form and spell real words on Boggle-style grids, anagrams, and wheels — active retrieval, the skill that sticks.'
      },
      {
        title: '1つのクラスで差別化',
        desc: 'Support, core and challenge tiers let newcomers and advanced readers play the same activity at the right level.'
      },
      {
        title: 'クラス全体+ 1v1',
        desc: 'Run a live class game on the projector, or pair students head-to-head for a fast competitive review.'
      },
      {
        title: '教師ダッシュボード',
        desc: 'See per-student accuracy and the words that tripped the whole class — instant formative data, no grading.'
      },
    ],
    stepsTitle: '単語リストからライブゲームまで3ステップ',
    steps: [
      {
        t: 'リストを選ぶ',
        d: 'Upload your unit vocabulary or use a built-in list. Choose a mode and time limit.'
      },
      {
        t: 'コードを表示',
        d: 'Students open the link and type the 6-character join code. No accounts, any device.'
      },
      {
        t: 'プレイ+レビュー',
        d: 'Live leaderboard during play; per-student accuracy and class-wide gaps after.'
      },
    ],
    faqTitle: 'よくある質問',
    faqs: [
      {
        q: 'これらの語彙ゲームは本当に中学生向けに無料ですか？',
        a: 'Yes, to play. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel.'
      },
      {
        q: '中学生はアカウントまたはログインが必要ですか？',
        a: 'No. Students join a classroom game with a 6-character code you project — no email, no signup, no rostering. That removes the biggest setup friction for 1:1 and BYOD classrooms.'
      },
      {
        q: '自分の語彙を使用できますか？',
        a: 'Yes. Upload your unit or curriculum word list in under a minute and play it in whole-class games, 1v1 duels, or assigned practice. Type it, paste it, or import a CSV, TSV, or TXT file.'
      },
      {
        q: '6年生、7年生、8年生に適していますか？',
        a: 'Middle school is the sweet spot. Difficulty is set per student — support, core or challenge — so you can pitch it at grade level or stretch advanced students, and the word-formation gameplay rewards spelling and recall rather than guessing.'
      },
      {
        q: '中学校のESLと初心者に対応していますか？',
        a: 'Yes — native dictionaries for English, Spanish, Hebrew (RTL), Swedish, Japanese, and Russian let you run the same activity for ESL and bilingual students. Scale the difficulty down for newcomers and up for on-level students in the same class.'
      },
      {
        q: 'ゲームにはどのくらい時間がかかりますか？',
        a: 'A typical round is 5–10 minutes — short enough for a warm-up, bell ringer, or end-of-class review, long enough to cover a full word list.'
      },
    ],
    moreTitle: '教師向けその他',
    moreCards: [
      { title: 'ベルリンガーワードゲーム', sub: '5分間のクラス開始オープナー' },
      { title: 'ESLワードゲーム', sub: '3段階のレベル、6言語' },
      { title: 'EducationHub', sub: 'すべてのクラスルームワードゲーム' },
    ],
    finalTitle: '次のクラスの前に試してください',
    finalBody:
      'Take this week\'s vocabulary list, project a join code, and watch the whole class compete. You can play a sample game before adding a card, and your first 7 days with the class are free. Then it is $9 a month until you cancel.',
    finalCta: 'クラスゲームを試す',
  },
  es: {
    metaTitle: 'Juegos de Vocabulario para Secundaria — Gratis para alumnos, Sin Inicio de Sesión, Multijugador (2026) | LexiClash',
    metaDescription:
      'Juegos de vocabulario para la secundaria, gratis para los estudiantes. Multijugador en directo de toda la clase y duelos 1v1 a los que los estudiantes se unen con un código de 6 caracteres — sin inicio de sesión, sin registro. Usa tus propias listas de palabras, nivelada por estudiante para ESL, lista en menos de un minuto.',
    ogTitle: 'Juegos de Vocabulario para Secundaria — Gratis para alumnos y Sin Inicio de Sesión',
    ogDescription:
      'Juegos de vocabulario multijugador en directo para los grados 6–8. Únete con un código, sin registro. Tus listas de palabras. 7 días gratis.',
    twitterTitle: 'Juegos de Vocabulario para Secundaria — Gratis para alumnos',
    twitterDescription: 'Juegos de vocabulario multijugador en directo, grados 6–8. Sin inicio de sesión. 7 días gratis.',
    heroTitle: 'Juegos de vocabulario que los estudiantes de secundaria realmente quieren jugar.',
    intro:
      'La revisión de vocabulario de secundaria muere cuando es una hoja de trabajo y se detiene cuando necesita 30 inicios de sesión. LexiClash es la solución: juegos de palabras en directo a los que tus estudiantes se unen con un código de 6 caracteres — sin cuentas, sin registro. Agrega la lista de palabras de esta semana, proyecta el código, y toda la clase juega a la vez. La mecánica de juego de formación de palabras practica la ortografía y el recuerdo (no adivinanzas de suerte), la dificultad se fija por estudiante entre apoyo, base y desafío para ESL y lectores avanzados, y obtienes un panel de control de maestro para datos formativos instantáneos. Listo en menos de un minuto. El alumnado siempre juega gratis. Docentes: 7 días gratis con tarjeta y después $9 al mes.',
    ctaStart: 'Try a Class Game',
    ctaDuels: 'Ejecutar un Duelo 1v1',
    ctaMore: 'Todos los Juegos de Aula',
    fitsTitle: 'Por qué funciona para los grados 6–8',
    fits: [
      {
        title: 'Sin inicios de sesión que te ralenticen',
        desc: 'Un código de unión de 6 caracteres supera el aprovisionamiento de 30 cuentas. Perfecto para carritos Chromebook 1:1 y BYOD donde no todos los estudiantes tienen correos electrónicos escolares.'
      },
      {
        title: 'Tu lista de palabras, no la nuestra',
        desc: 'Agrega el vocabulario de nivel 2 de esta unidad y juégalo el mismo día. Las listas integradas también están allí cuando quieras cero preparación.'
      },
      {
        title: 'Ortografía + recuerdo, no adivinanzas',
        desc: 'Los estudiantes forman y deletrean palabras reales en cuadrículas estilo Boggle, anagramas y ruedas — recuperación activa, la habilidad que se mantiene.'
      },
      {
        title: 'Diferenciar en una clase',
        desc: 'Los tres niveles — apoyo, base y desafío — permiten que los principiantes y los lectores avanzados jueguen la misma actividad en el nivel correcto.'
      },
      {
        title: 'Clase completa + 1v1',
        desc: 'Ejecuta un juego de clase en directo en el proyector, o empareja a los estudiantes cara a cara para una rápida revisión competitiva.'
      },
      {
        title: 'Panel de control del maestro',
        desc: 'Visualiza la precisión por estudiante y las palabras que confundieron a toda la clase — datos formativos instantáneos, sin calificación.'
      },
    ],
    stepsTitle: 'De la lista de palabras al juego en directo en 3 pasos',
    steps: [
      {
        t: 'Elige una lista',
        d: 'Carga tu vocabulario de unidad o usa una lista integrada. Elige un modo y límite de tiempo.'
      },
      {
        t: 'Proyecta el código',
        d: 'Los estudiantes abren el enlace y escriben el código de unión de 6 caracteres. Sin cuentas, cualquier dispositivo.'
      },
      {
        t: 'Juega + revisa',
        d: 'Tabla de clasificación en directo durante el juego; precisión por estudiante e huecos en toda la clase después.'
      },
    ],
    faqTitle: 'Preguntas frecuentes',
    faqs: [
      {
        q: '¿Estos juegos de vocabulario son realmente gratuitos para la secundaria?',
        a: 'Jugar, sí. El alumnado siempre juega gratis, y una sala multijugador normal para hasta 50 jugadores es gratis, sin cuenta ni tarjeta. Las herramientas de clase (partidas con tus propias listas, tareas e informes) son gratis 7 días con tarjeta y después Teacher Pro cuesta $9 al mes hasta que canceles.'
      },
      {
        q: '¿Mis estudiantes de secundaria necesitan cuentas o inicios de sesión?',
        a: 'No. Los estudiantes se unen a un juego de clase con un código de 6 caracteres que proyectas — sin correo electrónico, sin registro, sin lista de clases. Esto elimina la mayor fricción de instalación para aulas 1:1 y BYOD.'
      },
      {
        q: '¿Puedo usar mis propias palabras de vocabulario?',
        a: 'Sí. Carga tu unidad o lista de palabras del plan de estudios en menos de un minuto y juégala en juegos de clase completa, duelos 1v1 o práctica asignada. Escríbela, pégala o importa un archivo CSV, TSV o TXT.'
      },
      {
        q: '¿Es un buen ajuste para 6º, 7º y 8º grado?',
        a: 'La secundaria es el punto dulce. La dificultad se fija por estudiante — apoyo, base o desafío — por lo que puedes dirigirla al nivel de grado o extender a estudiantes avanzados, y la mecánica de juego de formación de palabras recompensa la ortografía y el recuerdo en lugar de adivinar.'
      },
      {
        q: '¿Funciona para ESL y principiantes en la secundaria?',
        a: 'Sí — diccionarios nativos para inglés, español, hebreo (RTL), sueco, japonés y ruso te permiten ejecutar la misma actividad para estudiantes de ESL y bilingües. Escala la dificultad hacia abajo para principiantes y hacia arriba para estudiantes de nivel en la misma clase.'
      },
      {
        q: '¿Cuánto tiempo tarda un juego?',
        a: 'Una ronda típica dura de 5 a 10 minutos — lo suficientemente corta para un calentamiento, llamada de campana o revisión de fin de clase, lo suficientemente larga para cubrir una lista de palabras completa.'
      },
    ],
    moreTitle: 'Más para maestros',
    moreCards: [
      { title: 'Juegos de Palabras de Llamada de Campana', sub: 'Aperturas de inicio de clase de 5 minutos' },
      { title: 'Juegos de Palabras ESL', sub: 'Tres niveles, 6 idiomas' },
      { title: 'Centro de Educación', sub: 'Todos los juegos de palabras del aula' },
    ],
    finalTitle: 'Pruébalo antes de la próxima clase',
    finalBody:
      'Toma la lista de vocabulario de esta semana, proyecta un código de unión y mira cómo compite toda la clase. Puedes jugar una partida de muestra antes de añadir una tarjeta, y los primeros 7 días con tu clase son gratis. Después cuesta $9 al mes hasta que canceles.',
    finalCta: 'Try a Class Game',
  },
  ru: {
    metaTitle: 'Словарные игры для средней школы — бесплатно для учеников, без входа, мультиплеер (2026) | LexiClash',
    metaDescription:
      'Словарные игры для средней школы, бесплатно для учеников. Живой мультиплеер для целого класса и дуэли 1v1, к которым ученики присоединяются по коду из 6 символов — без входа, без регистрации. Используйте свои списки слов, с уровнем для каждого ученика для ESL, готово менее чем за минуту.',
    ogTitle: 'Словарные игры для средней школы — бесплатно для учеников и без входа',
    ogDescription:
      'Живые многопользовательские словарные игры для 6–8 классов. Присоединитесь по коду, без регистрации. Ваши списки слов. 7 дней бесплатно, затем $9/мес.',
    twitterTitle: 'Словарные игры для средней школы — бесплатно для учеников',
    twitterDescription: 'Живые многопользовательские словарные игры, 6–8 классы. Без входа. 7 дней бесплатно.',
    heroTitle: 'Словарные игры, которые учащиеся средней школы действительно хотят играть.',
    intro:
      'Повторение словарного запаса в средней школе умирает, когда это рабочий лист, и застревает, когда требуется 30 входов. LexiClash — решение: живые словесные игры, к которым ваши ученики присоединяются по коду из 6 символов — без учетных записей, без регистрации. Загрузите список слов этой недели, проецируйте код, и весь класс играет одновременно. Геймплей образования слов тренирует орфографию и извлечение из памяти (не удачное угадывание), уровень сложности задаётся для каждого ученика — поддержка, база и вызов — для ESL и продвинутых читателей, и вы получаете панель инструментов учителя для мгновенных формирующих данных. Готово менее чем за минуту. Ученики всегда играют бесплатно. Учителю: 7 дней бесплатно с картой, затем $9 в месяц.',
    ctaStart: 'Попробовать игру для класса',
    ctaDuels: 'Провести дуэль 1v1',
    ctaMore: 'Все игры класса',
    fitsTitle: 'Почему это работает для 6–8 классов',
    fits: [
      {
        title: 'Никаких входов, чтобы замедлить вас',
        desc: 'код из 6 символов присоединения лучше, чем подготовка 30 учетных записей. Идеально для тележек Chromebook 1:1 и BYOD, где не все студенты имеют школьные электронные письма.'
      },
      {
        title: 'Ваш список слов, не наш',
        desc: 'Добавьте словарь Уровня 2 этого модуля и играйте в тот же день. Встроенные списки также доступны, когда вам не требуется подготовка.'
      },
      {
        title: 'Орфография + извлечение из памяти, не угадывание',
        desc: 'Учащиеся образуют и пишут реальные слова на сетках в стиле Boggle, анаграммах и колесах — активное извлечение, навык, который остается.'
      },
      {
        title: 'Дифференциация в одном классе',
        desc: 'Три уровня — поддержка, база и вызов — позволяют новичкам и продвинутым читателям играть в одно и то же действие на нужном уровне.'
      },
      {
        title: 'Весь класс + 1v1',
        desc: 'Проведите живую классную игру на проекторе или сопоставьте учащихся лицом к лицу для быстрого конкурентного обзора.'
      },
      {
        title: 'Панель инструментов учителя',
        desc: 'Посмотрите точность на одного студента и слова, которые озадачили весь класс — мгновенные формирующие данные, без оценок.'
      },
    ],
    stepsTitle: 'От списка слов к живой игре в 3 шага',
    steps: [
      {
        t: 'Выберите список',
        d: 'Загрузите словарь вашего модуля или используйте встроенный список. Выберите режим и временное ограничение.'
      },
      {
        t: 'Проецируйте код',
        d: 'Студенты открывают ссылку и вводят код из 6 символов присоединения. Нет учетных записей, любое устройство.'
      },
      {
        t: 'Играйте + просматривайте',
        d: 'Живая таблица лидеров во время игры; точность по студентам и пробелы в классе после.'
      },
    ],
    faqTitle: 'Часто задаваемые вопросы',
    faqs: [
      {
        q: 'Эти словарные игры действительно бесплатны для средней школы?',
        a: 'Играть можно бесплатно. Ученики всегда играют бесплатно, и обычная многопользовательская комната до 50 игроков тоже бесплатна: без аккаунта и без карты. Инструменты для класса (игры со своими списками, домашние задания, отчёты) бесплатны 7 дней с картой, затем Teacher Pro стоит $9 в месяц, пока вы его не отмените.'
      },
      {
        q: 'Нужны ли учащимся средней школы учетные записи или входы?',
        a: 'Нет. Учащиеся присоединяются к классной игре с кодом из 6 символов, который вы проецируете — без электронной почты, без регистрации, без реестра класса. Это устраняет наибольшее трение при настройке для классов 1:1 и BYOD.'
      },
      {
        q: 'Могу ли я использовать свои собственные словарные слова?',
        a: 'Да. Загрузите список слов вашего модуля или учебного плана менее чем за минуту и играйте его в играх для целого класса, дуэлях 1v1 или назначенной практике. Введите его, вставьте или импортируйте файл CSV, TSV или TXT.'
      },
      {
        q: 'Это хорошее соответствие для 6-го, 7-го и 8-го класса?',
        a: 'Средняя школа — это сладкое место. Сложность задаётся для каждого ученика — поддержка, база или вызов — поэтому вы можете настроить её на уровень класса или бросить вызов продвинутым ученикам, и геймплей образования слов награждает орфографию и извлечение из памяти, а не угадывание.'
      },
      {
        q: 'Это работает для ESL и новичков в средней школе?',
        a: 'Да — встроенные словари для английского, испанского, иврита (RTL), шведского, японского и русского языков позволяют вам проводить одно и то же занятие для учащихся ESL и двуязычных учащихся. Снижайте уровень сложности для новичков и повышайте его для учащихся на уровне класса одновременно.'
      },
      {
        q: 'Сколько времени занимает игра?',
        a: 'Типичный раунд занимает 5–10 минут — достаточно короткий для разминки, сигнала или обзора в конце класса, достаточно длинный, чтобы охватить полный список слов.'
      },
    ],
    moreTitle: 'Больше для учителей',
    moreCards: [
      { title: 'Словарные игры сигнала начала', sub: 'Открытие начала класса в 5 минут' },
      { title: 'Словарные игры ESL', sub: 'Три уровня, 6 языков' },
      { title: 'Образовательный центр', sub: 'Все классные словарные игры' },
    ],
    finalTitle: 'Попробуйте перед следующим классом',
    finalBody:
      'Возьмите список словарного запаса этой недели, проецируйте код присоединения и смотрите, как весь класс конкурирует. Пробную игру можно сыграть до добавления карты, а первые 7 дней с классом бесплатны. Затем $9 в месяц, пока вы не отмените.',
    finalCta: 'Попробовать игру для класса',
  },
};

export function getMiddleSchoolContent(locale: string): LocaleContent {
  const validLocale = MIDDLE_SCHOOL_LOCALES.includes(locale as MiddleSchoolLocale) ? (locale as MiddleSchoolLocale) : 'en';
  return contentMap[validLocale];
}
