// Native per-locale copy for the substitute-teacher landing page.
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
  ctaClassroom: string;
  ctaDuels: string;
  fitsTitle: string;
  fits: Array<{ title: string; desc: string }>;
  stepsTitle: string;
  steps: Array<{ t: string; d: string }>;
  regularTitle: string;
  regularBody: string;
  faqTitle: string;
  faqs: Array<{ q: string; a: string }>;
  moreTitle: string;
  moreCards: Array<{ title: string; sub: string }>;
  finalTitle: string;
  finalBody: string;
  finalCta: string;
};

export const SUBSTITUTE_LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
export type SubstituteLocale = typeof SUBSTITUTE_LOCALES[number];

const contentMap: Record<SubstituteLocale, LocaleContent> = {
  en: {
    metaTitle: 'Substitute Teacher Word Games — Free for Students, Zero-Prep, No Login (2026) | LexiClash',
    metaDescription:
      'Zero-prep word games for substitute teachers, free for students. Students join a live game with a 6-character code — no login, no accounts, no setup. Works on any device with built-in word lists. Perfect emergency sub plans and fillers.',
    ogTitle: 'Substitute Teacher Word Games — Free for Students, Zero-Prep',
    ogDescription:
      'No login, no accounts, no setup. Project a code, students play. A ready emergency sub plan. Free for students.',
    twitterTitle: 'Substitute Teacher Word Games — Free for Students',
    twitterDescription: 'Zero-prep, no-login word games for sub days. Project a code, students play. Free for students.',
    heroTitle: 'The sub-day plan that needs nothing from you.',
    intro:
      'Sub plans fail when they assume prep, logins, or knowing the class. LexiClash assumes none of it. A substitute projects a 6-character code, students join on any device with no account, and a live word game runs from a built-in list — zero prep, zero login, zero roster. It gives the class something to do together, keeps things academic (real spelling and vocabulary practice), and scales from a five-minute filler to most of a period when plans fall through. Browser-based and reliable in a room the sub has never seen. Students always play free. Teachers: 7 days free with a card, then $9 a month.',
    ctaStart: 'Try a Class Game',
    ctaClassroom: 'Classroom Word Games',
    ctaDuels: '1v1 Duels',
    fitsTitle: 'Why subs reach for it',
    fits: [
      { title: 'Nothing to prep', desc: 'Built-in word lists mean a sub starts a real game with zero preparation. The emergency plan that works when nothing was left.' },
      { title: 'No login, no roster', desc: 'A 6-character join code means the sub doesn’t need accounts, names, or a seating chart — students just join and play.' },
      { title: 'Works on any device', desc: 'Browser only — Chromebooks, tablets, phones, the room’s laptops. Nothing to install in an unfamiliar room.' },
      { title: 'Keeps the class engaged', desc: 'Live, competitive word rounds give the whole class one thing to focus on, which helps on a sub day.' },
      { title: 'Actually academic', desc: 'Students practice spelling and vocabulary, so the regular teacher comes back to learning, not lost time.' },
      { title: 'Scales to fill time', desc: 'Run one round as a filler or several back-to-back when plans fall through and you need most of a period covered.' },
    ],
    stepsTitle: 'Running it cold, in 3 steps',
    steps: [
      { t: 'Open a built-in list', d: 'No prep needed — pick a ready word list and a time limit.' },
      { t: 'Project the code', d: 'Students type the 6-character code on any device. No accounts, no names needed.' },
      { t: 'Play, repeat', d: 'Run one round as a filler or several to cover the period. Live leaderboard keeps focus.' },
    ],
    regularTitle: 'For the regular teacher',
    regularBody:
      'Leaving a sub plan? Drop the LexiClash join link and a word list in your sub notes. Your students get academic word practice instead of a movie or busywork, the sub gets a simple plan to follow, and you come back to a class that actually reviewed vocabulary while you were out — no make-up grading, no chaos to clean up.',
    faqTitle: 'Frequently asked questions',
    faqs: [
      { q: 'Why is this good for substitute teachers?', a: 'Because it needs so little. Students have no login or account to set up, there are no materials to prep, and no class roster to know. A sub projects a 6-character code, students join on any device, and a live word game runs — even with no prior knowledge of the class or subject.' },
      { q: 'Do students or the sub need accounts?', a: 'Students never do. A sub can open a regular multiplayer room with no account, and students join with its room code. A class game from a word list needs a teacher account, so set that one up before you leave.' },
      { q: 'Is any prep required?', a: 'None. Built-in word lists mean a sub can start a full game with no preparation — ideal for emergency sub plans dropped in that morning. If the regular teacher wants it tied to the unit, they can leave a custom word list ready to play.' },
      { q: 'Is it free?', a: 'Yes, to play. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel.' },
      { q: 'What grades does it suit?', a: 'Strongest for upper-elementary through high school and adult ESL. Board size and minimum word length let a sub pick a level that fits whatever class they walk into.' },
      { q: 'How long can it fill?', a: 'Rounds run about 5–10 minutes each and you can run several back-to-back, so it scales from a quick filler to most of a period when plans fall through.' },
    ],
    moreTitle: 'More for teachers',
    moreCards: [
      { title: 'Classroom Word Games', sub: 'No login, no download' },
      { title: 'Bell Ringer Word Games', sub: '5-minute openers' },
      { title: 'Education Hub', sub: 'All classroom word games' },
    ],
    finalTitle: 'Keep the link in your sub kit',
    finalBody:
      'Bookmark it now and it’s ready for any sub day — yours or someone else’s. You can play a sample game before adding a card, and your first 7 days with the class are free. Then it is $9 a month until you cancel. Project a code and the room is playing in under a minute.',
    finalCta: 'Try a Class Game',
  },
  he: {
    metaTitle: 'משחקי מילים למורים מחליפים — חינם לתלמידים, בלי הכנה, בלי התחברות | LexiClash',
    metaDescription:
      'משחקי מילים בלי שום הכנה למורים מחליפים, חינם לתלמידים. התלמידים מצטרפים למשחק חי עם קוד בן 6 תווים — בלי התחברות, בלי חשבונות, בלי הגדרות. עובד על כל מכשיר, עם רשימות מילים מובנות. מושלם לשיעורי חילופין ולמילוי זמן.',
    ogTitle: 'משחקי מילים למורים מחליפים — חינם לתלמידים, בלי הכנה',
    ogDescription:
      'בלי התחברות, בלי חשבונות, בלי הגדרות. מקרינים קוד, התלמידים משחקים. תוכנית חילופין מוכנה מראש. חינם לתלמידים.',
    twitterTitle: 'משחקי מילים למורים מחליפים — חינם לתלמידים',
    twitterDescription: 'משחקי מילים בלי הכנה ובלי התחברות לימי חילופין. מקרינים קוד, התלמידים משחקים. חינם.',
    heroTitle: 'תוכנית החילופין שלא דורשת ממך כלום.',
    intro:
      'תוכניות חילופין נופלות כשהן מניחות הכנה מראש, התחברות או היכרות עם הכיתה. LexiClash לא מניח כלום מזה. מקרינים קוד בן 6 תווים, התלמידים מצטרפים מכל מכשיר בלי חשבון, ומשחק מילים חי מתחיל מרשימה מובנית — בלי הכנה, בלי התחברות, בלי רשימת שמות. זה נותן לכיתה פעילות משותפת, נשאר לימודי (תרגול אמיתי של איות ואוצר מילים), ומתאים גם למילוי של חמש דקות וגם לכמעט שיעור שלם כשהתוכנית מתפרקת. רץ בדפדפן, ואמין גם בכיתה שהמורה המחליף לא הכיר עד היום. תלמידים תמיד משחקים בחינם. מורים: 7 ימים חינם עם כרטיס, ואז $9 לחודש.',
    ctaStart: 'נסו משחק כיתתי',
    ctaClassroom: 'משחקי מילים לכיתה',
    ctaDuels: 'דו-קרב 1 על 1',
    fitsTitle: 'למה מורים מחליפים בוחרים בזה',
    fits: [
      { title: 'שום דבר להכין', desc: 'רשימות מילים מובנות — מורה מחליף מתחיל משחק אמיתי בלי שום הכנה. התוכנית שעובדת גם כשלא השאירו כלום.' },
      { title: 'בלי התחברות, בלי רשימת שמות', desc: 'קוד הצטרפות בן 6 תווים אומר שאין צורך בחשבונות, בשמות או במפת הושבה — התלמידים פשוט מצטרפים ומשחקים.' },
      { title: 'עובד על כל מכשיר', desc: 'רק דפדפן — כרומבוקים, טאבלטים, טלפונים, המחשבים של הכיתה. אין מה להתקין בכיתה זרה.' },
      { title: 'שומר על הכיתה מרוכזת', desc: 'סבבי מילים תחרותיים וחיים נותנים לכל הכיתה דבר אחד להתרכז בו, וזה עוזר ביום חילופין.' },
      { title: 'באמת לימודי', desc: 'התלמידים מתרגלים איות ואוצר מילים, אז המורה הקבוע חוזר ללמידה, לא לזמן אבוד.' },
      { title: 'מתרחב למלא זמן', desc: 'סבב אחד למילוי או כמה ברצף כשהתוכנית מתפרקת ואתם צריכים לכסות כמעט שיעור שלם.' },
    ],
    stepsTitle: 'להפעיל בלי הכנה, ב-3 צעדים',
    steps: [
      { t: 'פותחים רשימה מובנית', d: 'בלי הכנה — בוחרים רשימת מילים מוכנה והגבלת זמן.' },
      { t: 'מקרינים את הקוד', d: 'התלמידים מקלידים קוד בן 6 תווים מכל מכשיר. בלי חשבונות, בלי שמות.' },
      { t: 'משחקים, חוזרים', d: 'סבב אחד למילוי או כמה כדי לכסות את השיעור. טבלת מובילים חיה שומרת על ריכוז.' },
    ],
    regularTitle: 'למורה הקבוע',
    regularBody:
      'משאירים תוכנית למחליף? צרפו לרשומות שלכם את קישור ההצטרפות של LexiClash ורשימת מילים. התלמידים מקבלים תרגול מילים לימודי במקום סרט או עבודה מיותרת, המחליף מקבל תוכנית פשוטה, ואתם חוזרים לכיתה שבאמת חזרה על אוצר מילים בזמן שלא הייתם — בלי בדיקות השלמה, בלי בלגן לנקות.',
    faqTitle: 'שאלות נפוצות',
    faqs: [
      { q: 'למה זה טוב למורים מחליפים?', a: 'כי זה דורש מעט מאוד. לתלמידים אין התחברות ואין חשבון להגדיר, אין חומרים להכין ואין צורך להכיר את רשימת הכיתה. המחליף מקרין קוד בן 6 תווים, התלמידים מצטרפים מכל מכשיר, ומשחק מילים חי רץ — גם בלי היכרות מוקדמת עם הכיתה או המקצוע.' },
      { q: 'התלמידים או המחליף צריכים חשבון?', a: 'התלמידים אף פעם לא. המחליף יכול לפתוח חדר משחק רגיל בלי חשבון, והתלמידים מצטרפים עם קוד החדר. למשחק כיתתי מרשימת מילים צריך חשבון מורה, אז כדאי להכין אותו מראש.' },
      { q: 'צריך הכנה כלשהי?', a: 'שום דבר. רשימות מילים מובנות מאפשרות למחליף להתחיל משחק מלא בלי הכנה — מושלם לתוכניות חילופין שנחתו באותו בוקר. אם המורה הקבוע רוצה לקשור את זה ליחידה, אפשר להשאיר רשימת מילים מותאמת מוכנה למשחק.' },
      { q: 'זה בחינם?', a: 'לשחק, כן. תלמידים תמיד משחקים בחינם, וחדר מרובה משתתפים רגיל לעד 50 שחקנים פתוח בחינם, בלי חשבון ובלי כרטיס. כלי הכיתה (משחקי כיתה עם רשימות משלכם, שיעורי בית ודוחות) חינם ל-7 ימים עם כרטיס, ואחר כך Teacher Pro עולה $9 לחודש עד שמבטלים.' },
      { q: 'לאילו כיתות זה מתאים?', a: 'הכי חזק מכיתות ד׳–ו׳ ועד תיכון, וגם לאנגלית כשפה שנייה למבוגרים. גודל הלוח ואורך המילה המינימלי מאפשרים למחליף לבחור רמה שמתאימה לכל כיתה שנכנסים אליה.' },
      { q: 'כמה זמן זה ממלא?', a: 'כל סבב בערך 5–10 דקות ואפשר להריץ כמה ברצף, אז זה מתאים גם למילוי קצר וגם לכמעט שיעור שלם כשהתוכנית מתפרקת.' },
    ],
    moreTitle: 'עוד למורים',
    moreCards: [
      { title: 'משחקי מילים לכיתה', sub: 'בלי התחברות, בלי הורדה' },
      { title: 'משחקי מילים לפתיחת שיעור', sub: 'פתיחים של 5 דקות' },
      { title: 'מרכז החינוך', sub: 'כל משחקי המילים לכיתה' },
    ],
    finalTitle: 'שמרו את הקישור בערכת החילופין',
    finalBody:
      'סמנו אותו עכשיו והוא מוכן לכל יום חילופין — שלכם או של מישהו אחר. אפשר לשחק משחק לדוגמה עוד לפני שמוסיפים כרטיס, ו-7 הימים הראשונים עם הכיתה חינם. אחר כך $9 לחודש עד שמבטלים. מקרינים קוד והכיתה משחקת תוך פחות מדקה.',
    finalCta: 'נסו משחק כיתתי',
  },
  sv: {
    metaTitle: 'Ordspel för vikarier — gratis för elever, noll förberedelse, ingen inloggning | LexiClash',
    metaDescription:
      'Ordspel utan förberedelse för vikarier, gratis för eleverna. Eleverna går med i ett live-spel med en kod på sex tecken — ingen inloggning, inga konton, ingen installation. Funkar på alla enheter, med färdiga ordlistor. Perfekt när vikarieplaneringen fallerar.',
    ogTitle: 'Ordspel för vikarier — gratis för elever, noll förberedelse',
    ogDescription:
      'Ingen inloggning, inga konton, inget krångel. Visa en kod, eleverna spelar. En vikarieplan som är redo. Gratis för eleverna.',
    twitterTitle: 'Ordspel för vikarier — gratis för elever',
    twitterDescription: 'Ordspel utan förberedelse och utan inloggning för vikariedagar. Visa en kod, eleverna spelar. Gratis för eleverna.',
    heroTitle: 'Vikarieplanen som inte kräver något av dig.',
    intro:
      'Vikarieplaner faller när de förutsätter förberedelser, inloggningar eller att man känner klassen. LexiClash förutsätter inget av det. Vikarien visar en kod på sex tecken, eleverna går med från vilken enhet som helst utan konto, och ett live-ordspel drar igång från en färdig lista — noll förberedelse, ingen inloggning, ingen klasslista. Det ger klassen något att göra tillsammans, håller sig akademiskt (riktig stavnings- och ordträning) och räcker från fem minuters utfyllnad till större delen av lektionen när planeringen spricker. Körs i webbläsaren och funkar i ett klassrum vikarien aldrig sett förut. Eleverna spelar alltid gratis. Lärare: 7 dagar gratis med kort, sedan $9 i månaden.',
    ctaStart: 'Prova ett klasspel',
    ctaClassroom: 'Ordspel för klassrummet',
    ctaDuels: 'Dueller 1 mot 1',
    fitsTitle: 'Därför tar vikarier till det',
    fits: [
      { title: 'Inget att förbereda', desc: 'Färdiga ordlistor gör att en vikarie startar ett riktigt spel utan någon förberedelse. Nödplanen som funkar när inget lämnats efter sig.' },
      { title: 'Ingen inloggning, ingen klasslista', desc: 'En kod på sex tecken betyder att vikarien slipper konton, namn och placeringsschema — eleverna går bara med och spelar.' },
      { title: 'Funkar på alla enheter', desc: 'Bara webbläsare — Chromebooks, plattor, telefoner, klassrummets datorer. Inget att installera i ett obekant rum.' },
      { title: 'Håller klassen engagerad', desc: 'Live-tävlingar i ord ger hela klassen en sak att fokusera på, och det hjälper på en vikariedag.' },
      { title: 'Faktiskt akademiskt', desc: 'Eleverna tränar stavning och ordförråd, så ordinarie lärare kommer tillbaka till lärande, inte till förlorad tid.' },
      { title: 'Fyller ut tiden', desc: 'Kör en omgång som utfyllnad eller flera i rad när planeringen spricker och du behöver täcka nästan hela lektionen.' },
    ],
    stepsTitle: 'Kör igång kallt, i 3 steg',
    steps: [
      { t: 'Öppna en färdig lista', d: 'Ingen förberedelse — välj en klar ordlista och en tidsgräns.' },
      { t: 'Visa koden', d: 'Eleverna skriver koden på sex tecken på valfri enhet. Inga konton, inga namn.' },
      { t: 'Spela, upprepa', d: 'En omgång som utfyllnad eller flera för att täcka lektionen. Live-topplistan håller fokus.' },
    ],
    regularTitle: 'Till ordinarie läraren',
    regularBody:
      'Lämnar du en vikarieplanering? Lägg in LexiClash-länken och en ordlista i dina vikarienoteringar. Eleverna får akademisk ordträning istället för en film eller sysslor, vikarien får en enkel plan att följa, och du kommer tillbaka till en klass som faktiskt repeterat ordförråd medan du var borta — ingen extrarättning, inget kaos att städa upp.',
    faqTitle: 'Vanliga frågor',
    faqs: [
      { q: 'Varför passar det vikarier?', a: 'För att det kräver så lite. Ingen inloggning eller kontoregistrering för eleverna, inget material att förbereda och ingen klasslista att kunna. Vikarien visar en kod på sex tecken, eleverna går med från valfri enhet, och ett live-ordspel körs — även utan någon förkunskap om klassen eller ämnet.' },
      { q: 'Behöver elever eller vikarie konton?', a: 'Eleverna aldrig. En vikarie kan öppna ett vanligt multiplayerrum utan konto, och eleverna går med via rumskoden. Ett klassrumsspel från en ordlista kräver ett lärarkonto, så förbered det innan du går.' },
      { q: 'Krävs någon förberedelse?', a: 'Ingen. Färdiga ordlistor gör att en vikarie kan starta ett helt spel utan förberedelse — perfekt för nödplaner som dyker upp samma morgon. Vill ordinarie lärare koppla det till kapitlet kan hen lämna en egen ordlista redo att spela.' },
      { q: 'Är det gratis?', a: 'Ja, att spela. Eleverna spelar alltid gratis, och ett vanligt flerspelarrum för upp till 50 spelare är gratis, utan konto och utan kort. Klassverktygen (klasspel med egna listor, läxor, rapporter) är gratis i 7 dagar med kort, sedan kostar Teacher Pro $9 i månaden tills du avslutar.' },
      { q: 'Vilka årskurser passar det?', a: 'Starkast från mellanstadiet upp till gymnasiet och vuxen-ESL. Brädstorlek och minsta ordlängd gör att vikarien kan välja en nivå som passar vilken klass som helst.' },
      { q: 'Hur länge räcker det?', a: 'Varje omgång tar ungefär 5–10 minuter och du kan köra flera i rad, så det räcker från snabb utfyllnad till större delen av en lektion när planeringen spricker.' },
    ],
    moreTitle: 'Mer för lärare',
    moreCards: [
      { title: 'Ordspel för klassrummet', sub: 'Ingen inloggning, ingen nedladdning' },
      { title: 'Ordspel för lektionsstart', sub: '5-minuters öppningar' },
      { title: 'Utbildningshubb', sub: 'Alla ordspel för klassrummet' },
    ],
    finalTitle: 'Ha länken i vikariekitet',
    finalBody:
      'Bokmärk den nu så är den redo för vilken vikariedag som helst — din eller någon annans. Du kan spela ett provspel innan du lägger till ett kort, och de första 7 dagarna med klassen är gratis. Sedan kostar det $9 i månaden tills du avslutar. Visa en kod så spelar klassen på under en minut.',
    finalCta: 'Prova ett klasspel',
  },
  ja: {
    metaTitle: '代理の先生向け単語ゲーム — 生徒は無料・準備ゼロ・ログイン不要 | LexiClash',
    metaDescription:
      '代理の先生のための、準備ゼロの単語ゲーム。生徒は無料。生徒は6文字のコードでライブゲームに参加。ログインもアカウントも設定も不要。組み込みの単語リストでどの端末でも動きます。急な代理授業やすき間時間にぴったり。',
    ogTitle: '代理の先生向け単語ゲーム — 生徒は無料・準備ゼロ',
    ogDescription:
      'ログインもアカウントも設定も不要。コードを映せば生徒が遊べます。すぐ使える代理授業プラン。生徒は無料。',
    twitterTitle: '代理の先生向け単語ゲーム — 生徒は無料',
    twitterDescription: '準備なし・ログインなしの単語ゲーム。コードを映すだけで生徒が遊べます。生徒は無料。',
    heroTitle: 'あなたに何も求めない、代理授業プラン。',
    intro:
      '代理授業のプランは、準備やログイン、クラスを知っていることを前提にすると崩れます。LexiClashはそのどれも前提にしません。6文字のコードを映すと、生徒はアカウントなしでどの端末からでも参加し、組み込みリストからライブの単語ゲームが始まります——準備ゼロ、ログインなし、名簿なし。クラス全員で取り組め、学習の中身（本物のスペルと語彙の練習）を保ち、5分のすき間から、プランが崩れたときの授業のほとんどまでカバーします。だけ、初めて入る教室でも安心です。生徒はいつでも無料。先生はカード登録で7日間無料、その後は月$9。',
    ctaStart: 'クラスゲームを試す',
    ctaClassroom: '教室向け単語ゲーム',
    ctaDuels: '1対1の対戦',
    fitsTitle: '代理の先生が選ぶ理由',
    fits: [
      { title: '準備するものなし', desc: '組み込みの単語リストがあるので、代理の先生は準備ゼロで本物のゲームを始められます。何も残されていないときに効く緊急プラン。' },
      { title: 'ログインも名簿もなし', desc: '6文字の参加コードがあれば、アカウントも名前も座席表もいりません——生徒はただ参加して遊ぶだけ。' },
      { title: 'どの端末でも動く', desc: 'ブラウザだけ——Chromebook、タブレット、スマホ、教室のノートPC。慣れない教室でもインストール不要。' },
      { title: 'クラスを引きつけ続ける', desc: 'ライブの対戦形式の単語ラウンドは、クラス全員が同じことに集中できるので、代理授業の日に役立ちます。' },
      { title: 'ちゃんと学習になる', desc: '生徒はスペルと語彙を練習するので、担任の先生は失われた時間ではなく学びに戻ってこられます。' },
      { title: '時間に合わせて伸ばせる', desc: 'すき間に1ラウンド、プランが崩れて授業のほとんどを埋める必要があるときは連続で数ラウンド。' },
    ],
    stepsTitle: '準備なしで始める3ステップ',
    steps: [
      { t: '組み込みリストを開く', d: '準備不要——できあいの単語リストと制限時間を選ぶだけ。' },
      { t: 'コードを映す', d: '生徒はどの端末でも6文字のコードを入力。アカウントも名前も不要。' },
      { t: '遊んで、繰り返す', d: 'すき間に1ラウンド、授業を埋めるなら数ラウンド。ライブのランキングで集中が続きます。' },
    ],
    regularTitle: '担任の先生へ',
    regularBody:
      '代理授業のプランを残しますか？ 引き継ぎメモにLexiClashの参加リンクと単語リストを入れておいてください。生徒は動画や作業のかわりに学習としての単語練習ができ、代理の先生はわかりやすいプランを手にし、あなたは自分がいない間にちゃんと語彙を復習したクラスに戻れます——追加の採点も、片づける混乱もありません。',
    faqTitle: 'よくある質問',
    faqs: [
      { q: 'なぜ代理の先生に向いているの？', a: '必要なものがとても少ないからです。生徒のログインやアカウント作成も、準備する教材も、覚えるべき名簿もありません。代理の先生が6文字のコードを映し、生徒はどの端末からでも参加し、ライブの単語ゲームが動きます——クラスや教科の予備知識がなくても。' },
      { q: '生徒や代理の先生にアカウントは必要？', a: '生徒には不要です。代理の先生は通常のマルチプレイルームをアカウントなしで開け、生徒はルームコードで参加します。単語リストを使うクラスゲームには先生のアカウントが必要なので、事前に用意しておいてください。' },
      { q: '準備は必要？', a: 'まったく不要です。組み込みの単語リストで、代理の先生は準備なしで丸ごとゲームを始められます——その朝に渡される急な代理プランに最適。担任が単元に合わせたいなら、カスタムの単語リストを用意しておけます。' },
      { q: '無料ですか？', a: '遊ぶだけなら無料です。生徒はいつでも無料で遊べ、通常のマルチプレイルーム（最大50人）もアカウントやカードなしで無料です。クラス向けの機能（自分の単語リストでのクラスゲーム、宿題、レポート）はカード登録で7日間無料、その後は解約するまでTeacher Proが月$9です。' },
      { q: 'どの学年に合う？', a: '小学校高学年から高校、そして大人のESLに最も向いています。盤のサイズと最小の単語の長さで、入った教室に合わせてレベルを選べます。' },
      { q: 'どのくらい時間を埋められる？', a: '1ラウンドは約5〜10分で、連続して数ラウンド回せます。だからちょっとしたすき間から、プランが崩れたときの授業のほとんどまで対応できます。' },
    ],
    moreTitle: '先生向けの他のページ',
    moreCards: [
      { title: '教室向け単語ゲーム', sub: 'ログインなし・ダウンロードなし' },
      { title: '授業開始の単語ゲーム', sub: '5分のウォームアップ' },
      { title: '教育ハブ', sub: '教室向け単語ゲームすべて' },
    ],
    finalTitle: '代理キットにリンクを入れておこう',
    finalBody:
      '今ブックマークしておけば、あなたのぶんも誰かのぶんも、どんな代理授業の日にもすぐ使えます。カードを登録する前にサンプルゲームを遊べ、クラスでの最初の7日間は無料です。その後は解約するまで月$9です。コードを映せば、1分もかからずクラスが遊び始めます。',
    finalCta: 'クラスゲームを試す',
  },
  es: {
    metaTitle: 'Juegos de palabras para profesores suplentes — gratis para alumnos, sin preparación, sin registro | LexiClash',
    metaDescription:
      'Juegos de palabras sin preparación para profesores suplentes, gratis para los alumnos. Los alumnos entran a una partida en vivo con un código de 6 caracteres: sin registro, sin cuentas, sin configuración. Funciona en cualquier dispositivo, con listas de palabras incluidas. Ideal para cubrir clases de improviso.',
    ogTitle: 'Juegos de palabras para suplentes — gratis para alumnos, sin preparación',
    ogDescription:
      'Sin registro, sin cuentas, sin configuración. Proyecta un código y los alumnos juegan. Un plan de suplencia listo para usar. Gratis para los alumnos.',
    twitterTitle: 'Juegos de palabras para suplentes — gratis para alumnos',
    twitterDescription: 'Juegos de palabras sin preparación ni registro para días de suplencia. Proyecta un código y juegan. Gratis para los alumnos.',
    heroTitle: 'El plan de suplencia que no te pide nada.',
    intro:
      'Los planes de suplencia fallan cuando dan por hecho que hay preparación, cuentas o que conoces a la clase. LexiClash no da por hecho nada de eso. El suplente proyecta un código de 6 caracteres, los alumnos entran desde cualquier dispositivo sin cuenta, y arranca una partida de palabras en vivo desde una lista incluida: sin preparación, sin registro, sin lista de nombres. Da a la clase algo que hacer en grupo, sigue siendo académico (práctica real de ortografía y vocabulario) y sirve desde un relleno de cinco minutos hasta casi toda la hora cuando el plan se cae. En el navegador y fiable en un aula que el suplente nunca ha visto. El alumnado siempre juega gratis. Docentes: 7 días gratis con tarjeta y después $9 al mes.',
    ctaStart: 'Prueba una partida de clase',
    ctaClassroom: 'Juegos de palabras para el aula',
    ctaDuels: 'Duelos 1 contra 1',
    fitsTitle: 'Por qué los suplentes recurren a esto',
    fits: [
      { title: 'Nada que preparar', desc: 'Las listas de palabras incluidas hacen que un suplente empiece una partida de verdad sin ninguna preparación. El plan de emergencia que funciona cuando no dejaron nada.' },
      { title: 'Sin registro, sin lista de nombres', desc: 'Un código de 6 caracteres significa que el suplente no necesita cuentas, nombres ni plano de asientos: los alumnos solo entran y juegan.' },
      { title: 'Funciona en cualquier dispositivo', desc: 'Solo navegador: Chromebooks, tablets, móviles, los portátiles del aula. Nada que instalar en un aula desconocida.' },
      { title: 'Mantiene a la clase enganchada', desc: 'Las rondas de palabras en vivo y competitivas dan a toda la clase una sola cosa en la que centrarse, y eso ayuda en un día de suplencia.' },
      { title: 'De verdad académico', desc: 'Los alumnos practican ortografía y vocabulario, así que el profesor titular vuelve al aprendizaje, no al tiempo perdido.' },
      { title: 'Se adapta para llenar el tiempo', desc: 'Una ronda de relleno o varias seguidas cuando el plan se cae y necesitas cubrir casi toda la hora.' },
    ],
    stepsTitle: 'Arrancar en frío, en 3 pasos',
    steps: [
      { t: 'Abre una lista incluida', d: 'Sin preparación: elige una lista de palabras lista y un límite de tiempo.' },
      { t: 'Proyecta el código', d: 'Los alumnos escriben el código de 6 caracteres en cualquier dispositivo. Sin cuentas, sin nombres.' },
      { t: 'Juega, repite', d: 'Una ronda de relleno o varias para cubrir la hora. La tabla en vivo mantiene el foco.' },
    ],
    regularTitle: 'Para el profesor titular',
    regularBody:
      '¿Dejas un plan de suplencia? Añade el enlace de LexiClash y una lista de palabras a tus notas para el suplente. Tus alumnos practican vocabulario académico en lugar de ver una peli o hacer relleno, el suplente recibe un plan sencillo, y vuelves a una clase que de verdad repasó vocabulario mientras no estabas: sin correcciones extra, sin caos que limpiar.',
    faqTitle: 'Preguntas frecuentes',
    faqs: [
      { q: '¿Por qué es bueno para profesores suplentes?', a: 'Porque pide muy poco. Los alumnos no se registran ni crean cuentas, y no hay materiales que preparar, ni lista de la clase que conocer. El suplente proyecta un código de 6 caracteres, los alumnos entran desde cualquier dispositivo y arranca una partida de palabras en vivo, incluso sin conocer de antemano la clase o la materia.' },
      { q: '¿Los alumnos o el suplente necesitan cuenta?', a: 'Los alumnos, nunca. El suplente puede abrir una sala multijugador normal sin cuenta, y los alumnos entran con el código de la sala. Una partida de clase con lista de palabras necesita una cuenta docente, así que déjala preparada.' },
      { q: '¿Hace falta preparación?', a: 'Ninguna. Las listas incluidas permiten que un suplente empiece una partida completa sin preparación, ideal para planes de emergencia que llegan esa misma mañana. Si el titular quiere ligarlo a la unidad, puede dejar una lista de palabras personalizada lista para jugar.' },
      { q: '¿Es gratis?', a: 'Jugar, sí. El alumnado siempre juega gratis, y una sala multijugador normal para hasta 50 jugadores es gratis, sin cuenta ni tarjeta. Las herramientas de clase (partidas con tus propias listas, tareas e informes) son gratis 7 días con tarjeta y después Teacher Pro cuesta $9 al mes hasta que canceles.' },
      { q: '¿Para qué cursos sirve?', a: 'Funciona mejor desde el último ciclo de primaria hasta secundaria y ESL para adultos. La dificultad la fijas tú: tamaño del tablero y longitud mínima de palabra, así el suplente elige un nivel que encaje con la clase que le toque.' },
      { q: '¿Cuánto tiempo llena?', a: 'Cada ronda dura unos 5–10 minutos y puedes encadenar varias, así que sirve desde un relleno rápido hasta casi toda una hora cuando el plan se cae.' },
    ],
    moreTitle: 'Más para profesores',
    moreCards: [
      { title: 'Juegos de palabras para el aula', sub: 'Sin registro, sin descargas' },
      { title: 'Juegos para empezar la clase', sub: 'Arranques de 5 minutos' },
      { title: 'Centro de educación', sub: 'Todos los juegos de palabras para el aula' },
    ],
    finalTitle: 'Guarda el enlace en tu kit de suplencia',
    finalBody:
      'Guárdalo ahora y estará listo para cualquier día de suplencia, tuyo o de otra persona. Puedes jugar una partida de muestra antes de añadir una tarjeta, y los primeros 7 días con tu clase son gratis. Después cuesta $9 al mes hasta que canceles. Proyecta un código y el aula está jugando en menos de un minuto.',
    finalCta: 'Prueba una partida de clase',
  },
  ru: {
    metaTitle: 'Словесные игры для учителей на замене — бесплатно для учеников, без подготовки и регистрации | LexiClash',
    metaDescription:
      'Словесные игры без подготовки для учителей на замене, бесплатно для учеников. Ученики входят в живую игру по коду из 6 символов — без регистрации, без аккаунтов, без настройки. Работает на любом устройстве, со встроенными списками слов. Идеально, когда план замены сорвался.',
    ogTitle: 'Словесные игры для учителей на замене — бесплатно для учеников, без подготовки',
    ogDescription:
      'Без регистрации, без аккаунтов, без настройки. Показали код — ученики играют. Готовый план на замену. Бесплатно для учеников.',
    twitterTitle: 'Словесные игры для учителей на замене — бесплатно для учеников',
    twitterDescription: 'Словесные игры без подготовки и без входа для дней замены. Показали код — ученики играют. Бесплатно для учеников.',
    heroTitle: 'План замены, которому от вас ничего не нужно.',
    intro:
      'Планы замены рушатся, когда рассчитывают на подготовку, вход в аккаунт или знание класса. LexiClash не рассчитывает ни на что из этого. Учитель на замене показывает код из 6 символов, ученики заходят с любого устройства без аккаунта, и живая словесная игра запускается из встроенного списка — без подготовки, без входа, без списка класса. Она даёт классу общее занятие, остаётся учебной (настоящая практика орфографии и словарного запаса) и растягивается от пятиминутной паузы до почти всего урока, когда план сорвался. Прямо в браузере и надёжно даже в классе, который учитель видит впервые. Ученики всегда играют бесплатно. Учителю: 7 дней бесплатно с картой, затем $9 в месяц.',
    ctaStart: 'Попробовать игру для класса',
    ctaClassroom: 'Словесные игры для класса',
    ctaDuels: 'Дуэли 1 на 1',
    fitsTitle: 'Почему учителя на замене берут именно это',
    fits: [
      { title: 'Нечего готовить', desc: 'Встроенные списки слов означают, что учитель на замене начинает настоящую игру без всякой подготовки. План на крайний случай, который работает, когда ничего не оставили.' },
      { title: 'Без входа, без списка класса', desc: 'код из 6 символов для входа означает, что не нужны аккаунты, имена или схема рассадки — ученики просто заходят и играют.' },
      { title: 'Работает на любом устройстве', desc: 'Только браузер — Chromebook, планшеты, телефоны, ноутбуки класса. Ничего не нужно устанавливать в незнакомом кабинете.' },
      { title: 'Держит класс вовлечённым', desc: 'Живые соревновательные раунды со словами дают всему классу одно общее дело, и в день замены это помогает.' },
      { title: 'По-настоящему учебное', desc: 'Ученики тренируют орфографию и словарный запас, так что постоянный учитель возвращается к учёбе, а не к потерянному времени.' },
      { title: 'Растягивается под время', desc: 'Один раунд как пауза или несколько подряд, когда план сорвался и нужно закрыть почти весь урок.' },
    ],
    stepsTitle: 'Запуск с нуля, за 3 шага',
    steps: [
      { t: 'Откройте встроенный список', d: 'Без подготовки — выберите готовый список слов и лимит времени.' },
      { t: 'Покажите код', d: 'Ученики вводят код из 6 символов на любом устройстве. Без аккаунтов, без имён.' },
      { t: 'Играйте, повторяйте', d: 'Один раунд как пауза или несколько, чтобы закрыть урок. Живая таблица лидеров держит фокус.' },
    ],
    regularTitle: 'Постоянному учителю',
    regularBody:
      'Оставляете план замене? Добавьте в свои заметки ссылку на вход в LexiClash и список слов. Ученики получают учебную практику слов вместо фильма или занятости ради занятости, заменяющий получает простой план, а вы возвращаетесь к классу, который действительно повторил словарь, пока вас не было — без дополнительной проверки, без беспорядка, который надо разгребать.',
    faqTitle: 'Частые вопросы',
    faqs: [
      { q: 'Чем это хорошо для учителей на замене?', a: 'Тем, что нужно совсем немного. Ученикам не нужны вход и аккаунт, нет материалов для подготовки и нет списка класса, который надо знать. Заменяющий показывает код из 6 символов, ученики заходят с любого устройства, и живая словесная игра запускается — даже без предварительного знания класса или предмета.' },
      { q: 'Нужны ли аккаунты ученикам или заменяющему?', a: 'Ученикам — никогда. Заменяющий может открыть обычную многопользовательскую комнату без аккаунта, а ученики войдут по коду комнаты. Для игры класса со списком слов нужен аккаунт учителя, поэтому подготовьте её заранее.' },
      { q: 'Нужна ли подготовка?', a: 'Никакой. Встроенные списки слов позволяют заменяющему начать полноценную игру без подготовки — идеально для срочных планов замены, которые дают тем же утром. Если постоянный учитель хочет привязать это к теме, он может оставить готовый список слов.' },
      { q: 'Это бесплатно?', a: 'Играть можно бесплатно. Ученики всегда играют бесплатно, и обычная многопользовательская комната до 50 игроков тоже бесплатна: без аккаунта и без карты. Инструменты для класса (игры со своими списками, домашние задания, отчёты) бесплатны 7 дней с картой, затем Teacher Pro стоит $9 в месяц, пока вы его не отмените.' },
      { q: 'Для каких классов подходит?', a: 'Сильнее всего от старших классов начальной школы до старшей школы и взрослого ESL. Размер доски и минимальная длина слова позволяют заменяющему выбрать уровень под любой класс, в который он попадает.' },
      { q: 'Сколько времени можно закрыть?', a: 'Каждый раунд около 5–10 минут, и их можно запускать несколько подряд, так что это растягивается от быстрой паузы до почти всего урока, когда план сорвался.' },
    ],
    moreTitle: 'Ещё для учителей',
    moreCards: [
      { title: 'Словесные игры для класса', sub: 'Без входа, без загрузки' },
      { title: 'Игры для начала урока', sub: '5-минутные разминки' },
      { title: 'Образовательный центр', sub: 'Все словесные игры для класса' },
    ],
    finalTitle: 'Держите ссылку в наборе для замены',
    finalBody:
      'Добавьте её в закладки сейчас — и она готова к любому дню замены, вашему или чужому. Пробную игру можно сыграть до добавления карты, а первые 7 дней с классом бесплатны. Затем $9 в месяц, пока вы не отмените. Показали код — и класс играет меньше чем через минуту.',
    finalCta: 'Попробовать игру для класса',
  },
};

export function getSubstituteContent(locale: string): LocaleContent {
  return contentMap[(locale as SubstituteLocale)] ?? contentMap.en;
}
