// Native per-locale copy for the LexiClash vs VocabularySpellingCity comparison page.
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
  ctaSpelling: string;
  ctaDuels: string;
  compareTitle: string;
  compareFootnote: string;
  compareRows: ReadonlyArray<readonly [string, string, string]>;
  beatsTitle: string;
  beats: Array<{ title: string; desc: string }>;
  stillWinsTitle: string;
  stillWinsBody: string;
  faqTitle: string;
  faqs: Array<{ q: string; a: string }>;
  moreTitle: string;
  moreCards: Array<{ title: string; sub: string }>;
  finalTitle: string;
  finalBody: string;
  finalCta: string;
};

export const COMPARISON_LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
export type ComparisonLocale = typeof COMPARISON_LOCALES[number];

const contentMap: Partial<Record<ComparisonLocale, LocaleContent>> & { en: LocaleContent } = {
  en: {
    metaTitle: 'LexiClash vs VocabularySpellingCity — Free Multiplayer Alternative (2026) | LexiClash',
    metaDescription:
      'LexiClash vs VocabularySpellingCity compared: live whole-class multiplayer word games vs individual spelling drills. No student login, 6 languages, custom word lists. Students play free; teachers get 7 days free, then $9/mo.',
    ogTitle: 'LexiClash vs VocabularySpellingCity — The Free Alternative',
    ogDescription:
      'Live multiplayer word games beat solo spelling drills for engagement. No login. 6 languages. Teachers get 7 days free, then $9/mo.',
    twitterTitle: 'LexiClash vs SpellingCity — Free Alternative',
    twitterDescription: 'Multiplayer spelling + vocabulary games. No login. 6 languages. 7 days free, then $9/mo.',
    heroTitle: 'SpellingCity drills alone. LexiClash plays the whole class.',
    intro:
      'VocabularySpellingCity built a deep library of spelling and vocabulary games students work through one device at a time. It works — but it\'s a solo, log-in, mostly-Premium model. LexiClash takes the same custom word lists and turns them into live, no-login multiplayer: whole-class games and 1v1 duels on Boggle-style grids, anagrams, and wheels, in six languages. Practice the same words; replace solo drilling with competitive review.',
    ctaStart: 'Try LexiClash Free',
    ctaSpelling: 'Spelling Practice',
    ctaDuels: 'Vocabulary Duels',
    compareTitle: 'Side-by-side, no spin',
    compareFootnote:
      'VocabularySpellingCity tier features and pricing as of 2026 — check the vendor for current Premium plans.',
    compareRows: [
      ['Price for class use', '7 days free, then $9/mo', 'Free tier; Premium for most games'],
      ['No student login', '✓ 6-character join code', '✗ Student accounts'],
      ['Core format', 'Live multiplayer word games', 'Individual self-paced games'],
      ['Live whole-class multiplayer', '✓ Up to 50', '✗ Solo practice model'],
      ['1v1 duels with student pairing', '✓', '✗'],
      ['Spelling + vocabulary focus', '✓ Word game core', '✓ Spelling-first'],
      ['Custom curriculum word lists', '✓', '✓'],
      ['6 languages with native dictionaries', '✓ EN/HE/SV/JA/ES/RU', 'English spelling-first'],
      ['Class analytics dashboard', '✓ Teacher Pro', '✓ (Premium)'],
      ['Best grade band', 'Upper-elem → adult ESL', 'K-5 heavy'],
      ['Best for', 'Engaging review games', 'Individual spelling practice'],
      ['Setup time', 'Under 60 seconds', 'Build list + assign'],
    ] as const,
    beatsTitle: 'When LexiClash beats SpellingCity',
    beats: [
      {
        title: 'Whole-class engagement',
        desc: 'SpellingCity is individual practice. LexiClash is live multiplayer — the energy of the whole class playing the same word list at once.',
      },
      {
        title: 'No student logins',
        desc: 'A 6-character join code means no account provisioning. Every student plays in seconds, including those without rostered logins.',
      },
      {
        title: 'One plan, everything in it',
        desc: 'Most SpellingCity games sit behind Premium. LexiClash is one teacher plan with every game mode and unlimited classes: 7 days free with a card, then $9 a month.',
      },
      {
        title: '1v1 duels',
        desc: 'Pair students head-to-head on your word list for a fast, competitive review format SpellingCity does not offer.',
      },
      {
        title: 'Spans older + ESL learners',
        desc: 'Full-language dictionaries fit middle school and adult ESL, not just K-5 spelling.',
      },
      {
        title: '6 native-dictionary languages',
        desc: 'EN/HE/ES/SV/JA/RU word validation for bilingual and language programs. SpellingCity is English-spelling-first.',
      },
    ],
    stillWinsTitle: 'When SpellingCity still wins',
    stillWinsBody:
      'If you teach early elementary and need structured, self-paced spelling and sight-word practice with audio of each word read aloud, VocabularySpellingCity\'s K-5 library and per-student recordkeeping are purpose-built for that. LexiClash is stronger for upper-elementary through adult ESL and for live, whole-class review. Many teachers assign SpellingCity for individual practice and run LexiClash for the in-class review game.',
    faqTitle: 'Frequently asked questions',
    faqs: [
      {
        q: 'Is LexiClash a free alternative to VocabularySpellingCity?',
        a: 'Partly. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel. VocabularySpellingCity (part of the Learning A-Z / Vocabulary A-Z family) has a free tier and puts most games, recordkeeping, and class management behind a paid Premium membership.',
      },
      {
        q: 'What is the main difference?',
        a: 'VocabularySpellingCity is built around individual, self-paced spelling and vocabulary games students rotate through on their own devices. LexiClash is live and social — whole-class multiplayer and 1v1 duels on Boggle-style grids, anagrams, and word wheels. Same spelling/vocabulary goal, but engagement comes from real-time competition rather than solo practice.',
      },
      {
        q: 'Do students need logins on LexiClash?',
        a: 'No. Students join with a 6-character code shown by the teacher — no individual accounts. SpellingCity students typically log into assigned accounts to track their practice.',
      },
      {
        q: 'Can I use my own spelling lists?',
        a: 'Yes on both. LexiClash teachers upload custom word lists from any unit and play them in duels, whole-class games, or practice. SpellingCity is also built around custom lists — the difference is multiplayer and zero login on LexiClash.',
      },
      {
        q: 'Is LexiClash only for older students?',
        a: 'LexiClash is strongest for upper-elementary through adult ESL — its full-language dictionaries span beginner to advanced. SpellingCity skews K-5. For early elementary sight-word drilling, SpellingCity may fit better; for middle school, ESL, and review games, LexiClash fits better.',
      },
      {
        q: 'Does LexiClash support other languages?',
        a: 'Yes — native dictionaries for English, Hebrew (RTL), Spanish, Swedish, Japanese, and Russian. SpellingCity is English-spelling focused.',
      },
    ],
    moreTitle: 'More comparisons',
    moreCards: [
      { title: 'LexiClash vs Quizlet', sub: 'Word games vs flashcards.' },
      { title: 'LexiClash vs Flocabulary', sub: 'Play words vs watch videos' },
      { title: 'Education Hub', sub: 'All classroom word games' },
    ],
    finalTitle: 'Try it before next class',
    finalBody:
      'Upload this week\'s spelling list, project the join code, and let the whole class play it at once. No student logins to provision. You can play a sample game before adding a card, and your first 7 days with the class are free. Then it is $9 a month until you cancel.',
    finalCta: 'Try a Class Game',
  },
  he: {
    metaTitle: 'LexiClash מול VocabularySpellingCity — חלופה ללא תשלום מרובה שחקנים (2026) | LexiClash',
    metaDescription:
      'השוואה בין LexiClash ו-VocabularySpellingCity: משחקי מילים בחיים ולכל הכיתה מול תרגול כתיב אישי. ללא התחברות תלמיד, 6 שפות, רשימות מילים מותאמות. תלמידים משחקים בחינם; מורים מקבלים 7 ימים חינם, ואז $9 לחודש.',
    ogTitle: 'LexiClash מול VocabularySpellingCity — החלופה החינמית',
    ogDescription:
      'משחקי מילים בחיים מרובי שחקנים עוקפים תרגול כתיב בודד בהתאמה. ללא התחברות. 6 שפות. 7 ימים חינם, ואז $9 לחודש.',
    twitterTitle: 'LexiClash מול SpellingCity — חלופה חינמית',
    twitterDescription: 'משחקי כתיב + אוצר מילים מרובי שחקנים. ללא התחברות. 6 שפות. 7 ימים חינם, ואז $9 לחודש.',
    heroTitle: 'SpellingCity תורגל לבד. LexiClash משחק כל כיתה.',
    intro:
      'VocabularySpellingCity בנתה ספריה עמוקה של משחקי כתיב ואוצר מילים שתלמידים עובדים דרכם הכשב אחד. זה עובד — אבל זה מודל בודד, כניסה לחשבון, בעיקר Premium. LexiClash לוקח את אותן רשימות מילים מותאמות והופכן למשחקי מרובי שחקנים בחיים ללא התחברות: משחקי כיתה שלמה ודו-קרבות 1v1 בגרידים דמויי Boggle, אנגרמות וגלגלים, ב-6 שפות. תרגול של אותן מילים; החליפו תרגול בודד בביקורת תחרותית.',
    ctaStart: 'נסו את LexiClash בחינם',
    ctaSpelling: 'תרגול כתיב',
    ctaDuels: 'דו-קרבות אוצר מילים',
    compareTitle: 'זה לצד זה, ללא הטיה',
    compareFootnote:
      'תכונות רמה וקביעת מחיר של VocabularySpellingCity עד 2026 — בדוקו אצל הספק לתוכניות Premium נוכחיות.',
    compareRows: [
      ['מחיר לשימוש בכיתה', '7 ימים חינם, ואז $9 לחודש', 'רמה חינמית; Premium לרוב המשחקים'],
      ['ללא התחברות תלמיד', '✓ קוד הצטרפות ל-6 תווים', '✗ חשבונות תלמידים'],
      ['פורמט ליבה', 'משחקי מילים בחיים מרובי שחקנים', 'משחקים אישיים בקצב עצמי'],
      ['מרובה שחקנים בחיים לכל הכיתה', '✓ עד 50', '✗ מודל תרגול בודד'],
      ['דו-קרבות 1v1 עם זיווג תלמידים', '✓', '✗'],
      ['מיקוד כתיב + אוצר מילים', '✓ ליבת משחק מילים', '✓ כתיב ראשון'],
      ['רשימות מילים של תכנית לימודים מותאמות', '✓', '✓'],
      ['6 שפות עם מילונים מקוריים', '✓ EN/HE/SV/JA/ES/RU', 'כתיב אנגלית ראשון'],
      ['לוח בקרה עם ניתוח נתוני הכיתה', '✓ Teacher Pro', '✓ (Premium)'],
      ['רצועת כיתה הטובה ביותר', 'חטיבה עליונה → ESL למבוגרים', 'כיתות א-ה כבדות'],
      ['הטוב ביותר עבור', 'משחקי ביקורת משכנעים', 'תרגול כתיב אישי'],
      ['זמן הגדרה', 'פחות מ-60 שניות', 'בנייה + הקצאה'],
    ] as const,
    beatsTitle: 'כאשר LexiClash מנצח את SpellingCity',
    beats: [
      {
        title: 'הישתתפות כיתה שלמה',
        desc: 'SpellingCity הוא תרגול אישי. LexiClash הוא מרובה שחקנים בחיים — האנרגיה של כל הכיתה משחקת את אותה רשימת מילים בו-זמנית.',
      },
      {
        title: 'ללא התחברות תלמיד',
        desc: 'קוד הצטרפות ל-6 תווים פירושו ללא הספקת חשבון. כל תלמיד משחק תוך שניות, כולל אלה ללא התחברות רשומה.',
      },
      {
        title: 'תוכנית אחת, הכול בפנים',
        desc: 'רוב משחקי SpellingCity יושבים מאחורי Premium. ב-LexiClash יש תוכנית מורים אחת עם כל מצבי המשחק וכיתות ללא הגבלה: 7 ימים חינם עם כרטיס, ואז $9 לחודש.',
      },
      {
        title: 'דו-קרבות 1v1',
        desc: 'שימו תלמידים זה מול זה על רשימת המילים שלכם לפורמט ביקורת מהיר ותחרותי ש-SpellingCity לא מציע.',
      },
      {
        title: 'מכסה תלמידים מבוגרים יותר + ESL',
        desc: 'מילונים מלאים משתלבים בחטיבה ו-ESL למבוגרים, לא רק כתיב כיתות ייסוד.',
      },
      {
        title: '6 שפות עם מילונים מקוריים',
        desc: 'אימות מילים EN/HE/ES/SV/JA/RU לתוכניות דו-לשוניות ותוכניות שפה. SpellingCity הוא כתיב אנגלית ראשון.',
      },
    ],
    stillWinsTitle: 'כאשר SpellingCity עדיין מנצח',
    stillWinsBody:
      'אם אתה מלמד חטיבה יסודית מוקדמת וצריך תרגול כתיב וביקורת במילות ראייה מובנה, בקצב עצמי, עם אודיו של כל מילה נקראת בקול רם, ספריית כיתות ייסוד של VocabularySpellingCity וניהול רשומות לכל תלמיד בנויים לכך. LexiClash חזק יותר לחטיבה עליונה עד ESL למבוגרים ולביקורת כיתה שלמה בחיים. מורים רבים משייכים SpellingCity לתרגול אישי ומנהלים LexiClash למשחק ביקורת בכיתה.',
    faqTitle: 'שאלות נפוצות',
    faqs: [
      {
        q: 'האם LexiClash היא חלופה חינמית ל-VocabularySpellingCity?',
        a: 'חלקית. תלמידים תמיד משחקים בחינם, וחדר מרובה משתתפים רגיל לעד 50 שחקנים פתוח בחינם, בלי חשבון ובלי כרטיס. כלי הכיתה (משחקי כיתה עם רשימות משלכם, שיעורי בית ודוחות) חינם ל-7 ימים עם כרטיס, ואחר כך Teacher Pro עולה $9 לחודש עד שמבטלים. ל-VocabularySpellingCity (חלק מ-Learning A-Z / Vocabulary A-Z) יש רמה חינמית, ורוב המשחקים, ניהול הרשומות וניהול הכיתה נמצאים במנוי Premium בתשלום.',
      },
      {
        q: 'מה ההבדל העיקרי?',
        a: 'VocabularySpellingCity בנויה סביב משחקי כתיב ואוצר מילים אישיים בקצב עצמי שתלמידים מסתובבים דרכם במכשיריהם. LexiClash בחיים ותחברתית — מרובה שחקנים בכיתה שלמה ודו-קרבות 1v1 בגרידים דמויי Boggle, אנגרמות וגלגלי מילים. אותה מטרה כתיב/אוצר מילים, אבל ההשתתפות מגיעה מתחרות בזמן אמת במקום תרגול בודד.',
      },
      {
        q: 'האם תלמידים צריכים התחברות ב-LexiClash?',
        a: 'לא. תלמידים מצטרפים עם קוד ל-6 תווים המוצג על ידי המורה — ללא חשבונות אישיים. תלמידי SpellingCity בדרך כלל מתחברים לחשבונות מוקצים לתחקור התרגול שלהם.',
      },
      {
        q: 'האם אוכל להשתמש ברשימות הכתיב שלי?',
        a: 'כן בשניהם. מורים LexiClash מעלים רשימות מילים מותאמות מכל יחידה ומשחקים אותן בדו-קרבות, משחקי כיתה שלמה או תרגול. SpellingCity גם בנויה סביב רשימות מותאמות — ההבדל הוא מרובה שחקנים והתחברות אפס ב-LexiClash.',
      },
      {
        q: 'האם LexiClash רק לתלמידים מבוגרים יותר?',
        a: 'LexiClash חזקה ביותר לחטיבה עליונה עד ESL למבוגרים — המילונים המלאים שלה משתרעים ממתחילים ועד מתקדמים. SpellingCity סוטה לכיתות ייסוד. לתרגול במילות ראייה מוקדם, SpellingCity עשויה להתאים טוב יותר; לחטיבה, ESL ומשחקי ביקורת, LexiClash מתאימה יותר.',
      },
      {
        q: 'האם LexiClash תומכת בשפות אחרות?',
        a: 'כן — מילונים מקוריים לאנגלית, עברית (RTL), ספרדית, שוודית, יפנית ורוסית. SpellingCity היא כתיב אנגלית מיוחדת.',
      },
    ],
    moreTitle: 'עוד השוואות',
    moreCards: [
      { title: 'LexiClash מול Quizlet', sub: 'משחקי מילים מול כרטיסי פלאש.' },
      { title: 'LexiClash מול Flocabulary', sub: 'נגן מילים מול צפיה בסרטונים' },
      { title: 'מרכז חינוך', sub: 'כל משחקי מילים בכיתה' },
    ],
    finalTitle: 'נסו זאת לפני השיעור הבא',
    finalBody:
      'העלו את רשימת הכתיב של השבוע הזה, הקרינו את קוד ההצטרפות, והשאירו את כל הכיתה למשחק בבת אחת. בלי חשבונות תלמידים. אפשר לשחק משחק לדוגמה עוד לפני שמוסיפים כרטיס, ו-7 הימים הראשונים עם הכיתה חינם. אחר כך $9 לחודש עד שמבטלים.',
    finalCta: 'נסו משחק כיתתי',
  },
  es: {
    metaTitle: 'LexiClash vs VocabularySpellingCity — Alternativa gratuita multijugador (2026) | LexiClash',
    metaDescription:
      'LexiClash vs VocabularySpellingCity comparacion: juegos de palabras multijugador en vivo de toda la clase versus ejercicios de ortografia individual. Sin inicio de sesion de estudiante, 6 idiomas, listas de palabras personalizadas. El alumnado juega gratis; docentes, 7 días gratis y después $9/mes.',
    ogTitle: 'LexiClash vs VocabularySpellingCity — La alternativa gratuita',
    ogDescription:
      'Los juegos de palabras multijugador en vivo vencen los ejercicios de ortografia en solitario para el compromiso. Sin inicio de sesion. 6 idiomas. 7 días gratis, después $9/mes.',
    twitterTitle: 'LexiClash vs SpellingCity — Alternativa gratuita',
    twitterDescription: 'Juegos de ortografia + vocabulario multijugador. Sin inicio de sesion. 6 idiomas. 7 días gratis, después $9/mes.',
    heroTitle: 'SpellingCity practica solo. LexiClash juega toda la clase.',
    intro:
      'VocabularySpellingCity construyó una biblioteca profunda de juegos de ortografía y vocabulario por los que los estudiantes trabajan de uno en uno en sus dispositivos. Funciona — pero es un modelo solo, inicio de sesión, principalmente Premium. LexiClash toma las mismas listas de palabras personalizadas y las convierte en multijugador en vivo, sin inicio de sesión: juegos de clase completa y duelos 1v1 en cuadrículas de estilo Boggle, anagramas y ruedas, en seis idiomas. Practica las mismas palabras; reemplaza la práctica individual con revisión competitiva.',
    ctaStart: 'Prueba LexiClash gratis',
    ctaSpelling: 'Práctica de ortografía',
    ctaDuels: 'Duelos de vocabulario',
    compareTitle: 'Lado a lado, sin sesgo',
    compareFootnote:
      'Características de nivel de VocabularySpellingCity y precios a partir de 2026 — verifique con el proveedor los planes Premium actuales.',
    compareRows: [
      ['Precio para usarlo en clase', '7 días gratis, después $9/mes', 'Nivel gratuito; Premium para la mayoría de juegos'],
      ['Sin inicio de sesión de estudiante', 'Código de unión de 6 caracteres', 'Cuentas de estudiante'],
      ['Formato central', 'Juegos de palabras multijugador en vivo', 'Juegos individuales a su propio ritmo'],
      ['Multijugador de clase completa en vivo', 'Hasta 50', 'Modelo de práctica individual'],
      ['Duelos 1v1 con emparejamiento de estudiantes', 'ok', 'x'],
      ['Foco de ortografía + vocabulario', 'Núcleo de juego de palabras', 'Ortografía primero'],
      ['Listas de palabras curriculares personalizadas', 'ok', 'ok'],
      ['6 idiomas con diccionarios nativos', 'EN/HE/SV/JA/ES/RU', 'Ortografía inglesa primero'],
      ['Panel de análisis de clase', 'Teacher Pro', 'Premium'],
      ['Mejor banda de grado', 'Primaria superior → ESL adulto', 'Primaria pesada'],
      ['Mejor para', 'Juegos de revisión atractivos', 'Práctica de ortografía individual'],
      ['Tiempo de instalación', 'Menos de 60 segundos', 'Generar lista + asignar'],
    ] as const,
    beatsTitle: 'Cuando LexiClash vence a SpellingCity',
    beats: [
      {
        title: 'Participación de toda la clase',
        desc: 'SpellingCity es práctica individual. LexiClash es multijugador en vivo — la energía de toda la clase jugando la misma lista de palabras a la vez.',
      },
      {
        title: 'Sin inicio de sesión de estudiante',
        desc: 'Un código de unión de 6 caracteres significa sin aprovisionamiento de cuentas. Todos los estudiantes juegan en segundos, incluidos los sin inicios de sesión registrados.',
      },
      {
        title: 'Un solo plan con todo',
        desc: 'La mayoría de los juegos de SpellingCity están detrás de Premium. LexiClash tiene un único plan docente con todos los modos de juego y clases ilimitadas: 7 días gratis con tarjeta y después $9 al mes.',
      },
      {
        title: 'Duelos 1v1',
        desc: 'Empareja estudiantes entre sí en tu lista de palabras para un formato de revisión rápido y competitivo que SpellingCity no ofrece.',
      },
      {
        title: 'Abarca estudiantes mayores + ESL',
        desc: 'Los diccionarios completos se ajustan a la escuela secundaria y ESL adulto, no solo a la ortografía de primaria.',
      },
      {
        title: '6 idiomas con diccionarios nativos',
        desc: 'Validación de palabras EN/HE/ES/SV/JA/RU para programas bilingües y de idiomas. SpellingCity es ortografía inglesa primero.',
      },
    ],
    stillWinsTitle: 'Cuando SpellingCity aún gana',
    stillWinsBody:
      'Si enseña primaria temprana y necesita práctica de ortografía y palabras de vista estructurada, a su propio ritmo, con audio de cada palabra leída en voz alta, la biblioteca de primaria de VocabularySpellingCity y el mantenimiento de registros por estudiante están construidos para eso. LexiClash es más fuerte para primaria superior a través de ESL adulto y para revisión de clase completa en vivo. Muchos maestros asignan SpellingCity para práctica individual y ejecutan LexiClash para el juego de revisión en clase.',
    faqTitle: 'Preguntas frecuentes',
    faqs: [
      {
        q: '¿Es LexiClash una alternativa gratuita a VocabularySpellingCity?',
        a: 'En parte. El alumnado siempre juega gratis, y una sala multijugador normal para hasta 50 jugadores es gratis, sin cuenta ni tarjeta. Las herramientas de clase (partidas con tus propias listas, tareas e informes) son gratis 7 días con tarjeta y después Teacher Pro cuesta $9 al mes hasta que canceles. VocabularySpellingCity (parte de la familia Learning A-Z / Vocabulary A-Z) tiene un nivel gratuito y deja la mayoría de los juegos, el registro y la gestión de clases en la membresía Premium de pago.',
      },
      {
        q: '¿Cuál es la principal diferencia?',
        a: 'VocabularySpellingCity está construido en torno a juegos de ortografía y vocabulario individuales, a su propio ritmo, que los estudiantes trabajan en sus dispositivos. LexiClash es en vivo y social — multijugador de clase completa y duelos 1v1 en cuadrículas de estilo Boggle, anagramas y ruedas de palabras. El mismo objetivo de ortografía/vocabulario, pero el compromiso viene de la competencia en tiempo real en lugar de la práctica solo.',
      },
      {
        q: '¿Los estudiantes necesitan inicios de sesión en LexiClash?',
        a: 'No. Los estudiantes se unen con un código de 6 caracteres mostrado por el maestro — sin cuentas individuales. Los estudiantes de SpellingCity generalmente inician sesión en cuentas asignadas para rastrear su práctica.',
      },
      {
        q: '¿Puedo usar mis propias listas de ortografía?',
        a: 'Sí, en ambos. Los maestros de LexiClash cargan listas de palabras personalizadas de cualquier unidad y las juegan en duelos, juegos de clase completa o práctica. SpellingCity también se construye alrededor de listas personalizadas — la diferencia es multijugador e inicio de sesión cero en LexiClash.',
      },
      {
        q: '¿Es LexiClash solo para estudiantes mayores?',
        a: 'LexiClash es más fuerte para primaria superior a través de ESL adulto — sus diccionarios completos abarcan desde principiante hasta avanzado. SpellingCity se inclina hacia la primaria. Para la práctica de palabras de vista de primaria temprana, SpellingCity puede ser mejor; para la escuela secundaria, ESL y juegos de revisión, LexiClash es mejor.',
      },
      {
        q: '¿LexiClash admite otros idiomas?',
        a: 'Sí — diccionarios nativos para inglés, hebreo (RTL), español, sueco, japonés y ruso. SpellingCity se enfoca en la ortografía inglesa.',
      },
    ],
    moreTitle: 'Más comparaciones',
    moreCards: [
      { title: 'LexiClash vs Quizlet', sub: 'Juegos de palabras vs tarjetas.' },
      { title: 'LexiClash vs Flocabulary', sub: 'Juega palabras vs mira videos' },
      { title: 'Centro educativo', sub: 'Todos los juegos de palabras de aula' },
    ],
    finalTitle: 'Pruébalo antes de la próxima clase',
    finalBody:
      'Carga la lista de ortografía de esta semana, proyecta el código de unión y deja que toda la clase juegue a la vez. Sin cuentas de estudiantes. Puedes jugar una partida de muestra antes de añadir una tarjeta, y los primeros 7 días con tu clase son gratis. Después cuesta $9 al mes hasta que canceles.',
    finalCta: 'Prueba una partida de clase',
  },
  ru: {
    metaTitle: 'LexiClash vs VocabularySpellingCity — бесплатная альтернатива для многопользовательской игры (2026) | LexiClash',
    metaDescription:
      'LexiClash vs VocabularySpellingCity сравнение: живые многопользовательские словесные игры всего класса против индивидуальных упражнений по орфографии. Без входа учащегося, 6 языков, пользовательские списки слов. Ученики играют бесплатно; учителю 7 дней бесплатно, затем $9/мес.',
    ogTitle: 'LexiClash vs VocabularySpellingCity — бесплатная альтернатива',
    ogDescription:
      'Живые многопользовательские словесные игры превосходят отдельные упражнения по орфографии в плане вовлечения. Без входа. 6 языков. 7 дней бесплатно, затем $9/мес.',
    twitterTitle: 'LexiClash vs SpellingCity — бесплатная альтернатива',
    twitterDescription: 'Многопользовательские игры орфографии + словарного запаса. Без входа. 6 языков. 7 дней бесплатно, затем $9/мес.',
    heroTitle: 'SpellingCity тренируется в одиночку. LexiClash играет весь класс.',
    intro:
      'VocabularySpellingCity создала обширную библиотеку игр по орфографии и словарному запасу, через которые учащиеся работают один за другим на своих устройствах. Это работает — но это модель для одного пользователя, с входом, в основном платный. LexiClash берет те же пользовательские списки слов и превращает их в живую многопользовательскую игру без входа: игры для всего класса и дуэли 1v1 на сетках в стиле Boggle, анаграммы и колеса, на шести языках. Практикуйте одни и те же слова; замените отдельные упражнения на конкурентный обзор.',
    ctaStart: 'Попробуйте LexiClash бесплатно',
    ctaSpelling: 'Тренировка орфографии',
    ctaDuels: 'Дуэли словарного запаса',
    compareTitle: 'Рядом, без пристрастия',
    compareFootnote:
      'Функции уровня VocabularySpellingCity и цены по состоянию на 2026 — проверьте у поставщика текущие планы Premium.',
    compareRows: [
      ['Цена для класса', '7 дней бесплатно, затем $9/мес.', 'Бесплатный уровень; Premium для большинства игр'],
      ['Без входа учащегося', '✓ код из 6 символов присоединения', '✗ Учетные записи учащихся'],
      ['Основной формат', 'Живые многопользовательские словесные игры', 'Индивидуальные игры с собственным темпом'],
      ['Живая многопользовательская игра для всего класса', '✓ До 50', '✗ Модель отдельных упражнений'],
      ['Дуэли 1v1 с парованием учащихся', '✓', '✗'],
      ['Фокус на орфографию + словарный запас', '✓ Суть словесной игры', '✓ Орфография в первую очередь'],
      ['Пользовательские списки слов программы', '✓', '✓'],
      ['6 языков с собственными словарями', '✓ EN/HE/SV/JA/ES/RU', 'Английская орфография в первую очередь'],
      ['Панель аналитики класса', '✓ Teacher Pro', '✓ (Premium)'],
      ['Лучший диапазон классов', 'Старшие классы начальной школы → ESL для взрослых', 'Начальные классы, основной акцент'],
      ['Лучше всего для', 'Увлекательные игры на повторение', 'Отдельные упражнения по орфографии'],
      ['Время настройки', 'Менее 60 секунд', 'Создание списка + назначение'],
    ] as const,
    beatsTitle: 'Когда LexiClash побеждает SpellingCity',
    beats: [
      {
        title: 'Вовлечение всего класса',
        desc: 'SpellingCity это отдельные упражнения. LexiClash это живая многопользовательская игра — энергия всего класса, играющего в один и тот же список слов одновременно.',
      },
      {
        title: 'Без входа учащегося',
        desc: 'код из 6 символов присоединения означает отсутствие необходимости в подготовке учетной записи. Каждый ученик может начать играть за секунды, включая тех, кто не зарегистрирован в системе.',
      },
      {
        title: 'Один план, и в нём всё',
        desc: 'Большинство игр SpellingCity находятся за платным планом. У LexiClash один план для учителя со всеми режимами и неограниченным числом классов: 7 дней бесплатно с картой, затем $9 в месяц.',
      },
      {
        title: 'Дуэли 1v1',
        desc: 'Расставьте учащихся друг против друга на ваш список слов для быстрого и конкурентного формата повторения, который SpellingCity не предлагает.',
      },
      {
        title: 'Охватывает старших учащихся + ESL',
        desc: 'Полные словари подходят для средней школы и ESL для взрослых, а не только для орфографии начальной школы.',
      },
      {
        title: '6 языков с собственными словарями',
        desc: 'Проверка слов EN/HE/ES/SV/JA/RU для двуязычных и языковых программ. SpellingCity это орфография на английском языке в первую очередь.',
      },
    ],
    stillWinsTitle: 'Когда SpellingCity все еще побеждает',
    stillWinsBody:
      'Если вы преподаете в начальной школе и вам нужны структурированные упражнения по орфографии и работе со словами для зрительного восприятия в собственном темпе с аудиопроизношением каждого слова, библиотека начальной школы VocabularySpellingCity и ведение записей по каждому учащемуся специально для этого созданы. LexiClash сильнее для старших классов начальной школы до ESL для взрослых и для живого повторения всего класса. Многие учителя назначают SpellingCity для отдельных упражнений и используют LexiClash для игры на повторение в классе.',
    faqTitle: 'Часто задаваемые вопросы',
    faqs: [
      {
        q: 'LexiClash это бесплатная альтернатива VocabularySpellingCity?',
        a: 'Частично. Ученики всегда играют бесплатно, и обычная многопользовательская комната до 50 игроков тоже бесплатна: без аккаунта и без карты. Инструменты для класса (игры со своими списками, домашние задания, отчёты) бесплатны 7 дней с картой, затем Teacher Pro стоит $9 в месяц, пока вы его не отмените. У VocabularySpellingCity (часть семейства Learning A-Z / Vocabulary A-Z) есть бесплатный уровень, а большинство игр, ведение записей и управление классом входят в платную подписку Premium.',
      },
      {
        q: 'В чем главное отличие?',
        a: 'VocabularySpellingCity построена на основе отдельных игр по орфографии и словарному запасу с собственным темпом, через которые учащиеся проходят на своих устройствах. LexiClash живая и социальная — многопользовательская игра для всего класса и дуэли 1v1 на сетках в стиле Boggle, анаграммы и колеса. Одна и та же цель по орфографии и словарному запасу, но вовлечение достигается за счет конкуренции в реальном времени, а не отдельных упражнений.',
      },
      {
        q: 'Нужны ли учащимся учетные записи для входа в LexiClash?',
        a: 'Нет. Учащиеся присоединяются по коду из 6 символов, который показывает учитель — без отдельных учетных записей. Учащиеся SpellingCity обычно входят в назначенные им учетные записи для отслеживания своих упражнений.',
      },
      {
        q: 'Могу ли я использовать свои списки слов по орфографии?',
        a: 'Да в обоих случаях. Учителя LexiClash загружают пользовательские списки слов из любого блока и играют в них в дуэлях, играх для всего класса или упражнениях. SpellingCity также построена на основе пользовательских списков — разница в многопользовательской игре и отсутствии входа в LexiClash.',
      },
      {
        q: 'LexiClash только для старших учащихся?',
        a: 'LexiClash сильнее всего для старших классов начальной школы до ESL для взрослых — её полные словари охватывают от начинающих до продвинутых. SpellingCity ориентирована на начальные классы. Для упражнений на работу со словами для зрительного восприятия в начальной школе SpellingCity может подойти лучше; для средней школы, ESL и игр на повторение LexiClash подходит лучше.',
      },
      {
        q: 'Поддерживает ли LexiClash другие языки?',
        a: 'Да — собственные словари для английского, иврита (RTL), испанского, шведского, японского и русского языков. SpellingCity ориентирована на английскую орфографию.',
      },
    ],
    moreTitle: 'Еще сравнения',
    moreCards: [
      { title: 'LexiClash vs Quizlet', sub: 'Словесные игры vs флешкарты.' },
      { title: 'LexiClash vs Flocabulary', sub: 'Игра со словами vs просмотр видео' },
      { title: 'Образовательный центр', sub: 'Все словесные игры класса' },
    ],
    finalTitle: 'Попробуйте это перед следующим уроком',
    finalBody:
      'Загрузите список орфографии на эту неделю, проецируйте код присоединения и дайте всему классу играть одновременно. Ученикам не нужны аккаунты. Пробную игру можно сыграть до добавления карты, а первые 7 дней с классом бесплатны. Затем $9 в месяц, пока вы не отмените.',
    finalCta: 'Попробовать игру для класса',
  },
};

export function getComparisonContent(locale: string): LocaleContent {
  return contentMap[(locale as ComparisonLocale)] ?? contentMap.en;
}
