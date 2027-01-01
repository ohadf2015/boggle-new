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
    heroTitle: 'Learning A-Z invites SpellingCity teachers to Vocabulary A-Z. LexiClash plays the whole class live.',
    intro:
      'Learning A-Z now invites VocabularySpellingCity teachers to upgrade to Vocabulary A-Z, which carries the game-based activities over and adds lesson materials and reports for K-5. LexiClash does a different job: it turns your word list into a live game for the whole class, with no student logins. Students play on Boggle-style grids, anagrams, and wheels, or in 1v1 duels, in six languages.',
    ctaStart: 'Try LexiClash Free',
    ctaSpelling: 'Spelling Practice',
    ctaDuels: 'Vocabulary Duels',
    compareTitle: 'Side-by-side, no spin',
    compareFootnote:
      'Checked January 1, 2027 on the Learning A-Z page “Upgrade From VocabularySpellingCity to Vocabulary A-Z”. The SpellingCity column describes Vocabulary A-Z. Check learninga-z.com for current prices.',
    compareRows: [
      ['Price for class use', '7 days free, then $9/mo', 'One-year classroom subscription'],
      ['Free trial', '7 days, card needed', '90 days, no card needed'],
      ['How students play', '✓ 6-character join code, no login', 'Online, or in the Kids A-Z app'],
      ['Core format', 'Live multiplayer word games', 'Game-based activities, quizzes and lesson plans'],
      ['Live whole-class game', '✓ Up to 50 students, plus 1v1 duels', 'Practice activities and quizzes from assigned lessons'],
      ['Focus', '✓ Vocabulary and spelling word games', '✓ Vocabulary, spelling and phonics'],
      ['Word lists', '✓ Your own lists, plus built-in ones', '✓ Lists from its word bank'],
      ['Languages with native dictionaries', '✓ EN/HE/SV/JA/ES/RU', 'Not listed on the page we checked'],
      ['Reports', '✓ Teacher Pro', '✓ Skills, activity and assignment reports'],
      ['Best grade band', 'Upper-elem → adult ESL', 'K-5'],
      ['Best for', 'Live review games', 'K-5 vocabulary lessons and practice'],
      ['To start', 'Pick or paste a list, share the code', 'Assign a lesson'],
    ] as const,
    beatsTitle: 'When LexiClash fits better',
    beats: [
      {
        title: 'The whole class in one game',
        desc: 'Up to 50 students play the same word list at the same time and watch the scores move.',
      },
      {
        title: 'No student logins',
        desc: 'Students type a 6-character join code. There are no accounts for you to set up.',
      },
      {
        title: 'One plan, everything in it',
        desc: 'LexiClash has one teacher plan with every class game mode and unlimited classes: 7 days free with a card, then $9 a month.',
      },
      {
        title: '1v1 duels',
        desc: 'Pair students head-to-head on your word list for a quick review.',
      },
      {
        title: 'Older and ESL learners',
        desc: 'Full-language dictionaries suit middle school and adult ESL. Vocabulary A-Z is written for K-5.',
      },
      {
        title: '6 native-dictionary languages',
        desc: 'Word checking in EN/HE/ES/SV/JA/RU for bilingual and language programs.',
      },
    ],
    stillWinsTitle: 'When Vocabulary A-Z fits better',
    stillWinsBody:
      'If you teach K-5 and want ready-made vocabulary lessons, Vocabulary A-Z is built for that. It has auto-generated five-day lesson plans you can print, a word bank with definitions and sample sentences, phonics work, and skills, activity, and assignment reports. Its trial is also longer: 90 days with no card. LexiClash suits upper-elementary through adult ESL and live whole-class review. You could assign Vocabulary A-Z for practice and run LexiClash as the in-class review game.',
    faqTitle: 'Frequently asked questions',
    faqs: [
      {
        q: 'Is LexiClash a free alternative to VocabularySpellingCity?',
        a: 'Partly. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel. Learning A-Z offers VocabularySpellingCity teachers Vocabulary A-Z, with a free 90-day trial that needs no card and then a one-year classroom subscription.',
      },
      {
        q: 'What is the main difference?',
        a: 'Vocabulary A-Z, which Learning A-Z invites VocabularySpellingCity teachers to try, gives K-5 students game-based activities and quizzes built from the lessons you assign. LexiClash is a live game: the whole class plays together, or in 1v1 duels, on Boggle-style grids, anagrams, and word wheels.',
      },
      {
        q: 'Do students need logins on LexiClash?',
        a: 'No. Students join with a 6-character code shown by the teacher and need no account.',
      },
      {
        q: 'Can I use my own spelling lists?',
        a: 'Yes. Paste or upload a word list from any unit and play it in whole-class games, duels, or homework. LexiClash also has built-in lists if you have nothing ready.',
      },
      {
        q: 'Is LexiClash only for older students?',
        a: 'It works best from upper-elementary through adult ESL, because the dictionaries cover the full language. For younger K-5 students who need phonics and guided lessons, Vocabulary A-Z may be the better choice.',
      },
      {
        q: 'Does LexiClash support other languages?',
        a: 'Yes. It has native dictionaries for English, Hebrew (RTL), Spanish, Swedish, Japanese, and Russian.',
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
      'Upload this week\'s spelling list, project the join code, and let the whole class play it at once. No student logins to set up. You can play a sample game before adding a card, and your first 7 days with the class are free. Then it is $9 a month until you cancel.',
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
    heroTitle: 'Learning A-Z מזמינה מורים של SpellingCity ל-Vocabulary A-Z. ב-LexiClash כל הכיתה משחקת יחד.',
    intro:
      'חברת Learning A-Z מזמינה היום מורים שעבדו עם VocabularySpellingCity לעבור ל-Vocabulary A-Z, שכוללת את הפעילויות המשחקיות ומוסיפה חומרי לימוד ודוחות לגן עד כיתה ה׳. LexiClash עושה משהו אחר: הופך את רשימת המילים שלכם למשחק חי לכל הכיתה, בלי חשבונות תלמידים. משחקים על לוחות אותיות בסגנון Boggle, באנגרמות ובגלגלי מילים, או בדו-קרב אחד על אחד, בשש שפות.',
    ctaStart: 'נסו את LexiClash בחינם',
    ctaSpelling: 'תרגול איות',
    ctaDuels: 'דו-קרבות אוצר מילים',
    compareTitle: 'זה לצד זה, בלי הטיות',
    compareFootnote:
      'נבדק ב-1 בינואר 2027 בעמוד של Learning A-Z בשם “Upgrade From VocabularySpellingCity to Vocabulary A-Z”. העמודה של SpellingCity מתארת את Vocabulary A-Z. מחירים עדכניים מופיעים ב-learninga-z.com.',
    compareRows: [
      ['מחיר לשימוש בכיתה', '7 ימים חינם, ואז $9 לחודש', 'מנוי כיתתי לשנה'],
      ['תקופת ניסיון', '7 ימים, צריך כרטיס', '90 יום, בלי כרטיס'],
      ['איך התלמידים משחקים', '✓ קוד הצטרפות בן 6 תווים, בלי חשבון', 'באתר או באפליקציה Kids A-Z'],
      ['מה עושים', 'משחקי מילים חיים לכל הכיתה', 'פעילויות משחקיות, מבדקים ומערכי שיעור'],
      ['משחק חי לכל הכיתה', '✓ עד 50 תלמידים, וגם דו-קרב 1v1', 'פעילויות תרגול ומבדקים לפי השיעור שהוקצה'],
      ['מיקוד', '✓ משחקי מילים לאוצר מילים ולאיות', '✓ אוצר מילים, איות ופוניקה'],
      ['רשימות מילים', '✓ רשימות משלכם, וגם רשימות מובנות', '✓ רשימות ממאגר המילים שלה'],
      ['שפות עם מילון מובנה', '✓ EN/HE/SV/JA/ES/RU', 'לא צוין בעמוד שבדקנו'],
      ['דוחות', '✓ Teacher Pro', '✓ דוחות מיומנויות, פעילות ומטלות'],
      ['לאילו גילים', 'סוף היסודי ועד לומדי אנגלית מבוגרים', 'גן עד כיתה ה׳'],
      ['מתאים במיוחד ל', 'משחקי חזרה חיים', 'שיעורי אוצר מילים ותרגול בגן עד כיתה ה׳'],
      ['איך מתחילים', 'בוחרים או מדביקים רשימה ומשתפים קוד', 'מקצים שיעור'],
    ] as const,
    beatsTitle: 'מתי LexiClash מתאים יותר',
    beats: [
      {
        title: 'כל הכיתה במשחק אחד',
        desc: 'עד 50 תלמידים משחקים על אותה רשימת מילים באותו זמן ורואים את הניקוד משתנה.',
      },
      {
        title: 'בלי חשבונות תלמידים',
        desc: 'התלמידים מקלידים קוד הצטרפות בן 6 תווים. לא צריך לפתוח להם חשבונות.',
      },
      {
        title: 'תוכנית אחת, הכול בפנים',
        desc: 'ב-LexiClash יש תוכנית מורים אחת עם כל מצבי המשחק הכיתתיים וכיתות ללא הגבלה: 7 ימים חינם עם כרטיס, ואז $9 לחודש.',
      },
      {
        title: 'דו-קרב אחד על אחד',
        desc: 'מזווגים תלמידים לקרב קצר על רשימת המילים שלכם.',
      },
      {
        title: 'גם לתלמידים גדולים וללומדי אנגלית',
        desc: 'המילונים מלאים, ולכן מתאימים לחטיבת הביניים וללומדי אנגלית מבוגרים. Vocabulary A-Z מיועדת לגן עד כיתה ה׳.',
      },
      {
        title: '6 שפות עם מילון מובנה',
        desc: 'בדיקת מילים ב-EN/HE/ES/SV/JA/RU לתוכניות דו-לשוניות ולהוראת שפות.',
      },
    ],
    stillWinsTitle: 'מתי Vocabulary A-Z מתאימה יותר',
    stillWinsBody:
      'אם אתם מלמדים בגן עד כיתה ה׳ ורוצים שיעורי אוצר מילים מוכנים, Vocabulary A-Z נבנתה לזה. יש בה מערכי שיעור לחמישה ימים שנוצרים אוטומטית ואפשר להדפיס, מאגר מילים עם הגדרות ומשפטים לדוגמה, תרגול פוניקה, ודוחות על מיומנויות, פעילות ומטלות. גם תקופת הניסיון שלה ארוכה יותר: 90 יום בלי כרטיס. LexiClash מתאים מסוף היסודי ועד לומדי אנגלית מבוגרים, ולחזרה חיה עם כל הכיתה. אפשר להקצות תרגול ב-Vocabulary A-Z ולשחק ב-LexiClash כמשחק החזרה בכיתה.',
    faqTitle: 'שאלות נפוצות',
    faqs: [
      {
        q: 'האם LexiClash היא חלופה חינמית ל-VocabularySpellingCity?',
        a: 'חלקית. תלמידים תמיד משחקים בחינם, וחדר מרובה משתתפים רגיל לעד 50 שחקנים פתוח בחינם, בלי חשבון ובלי כרטיס. כלי הכיתה (משחקי כיתה עם רשימות משלכם, שיעורי בית ודוחות) חינם ל-7 ימים עם כרטיס, ואחר כך Teacher Pro עולה $9 לחודש עד שמבטלים. חברת Learning A-Z מציעה למורים של VocabularySpellingCity את Vocabulary A-Z: 90 ימי ניסיון חינם בלי כרטיס, ואחר כך מנוי כיתתי לשנה.',
      },
      {
        q: 'מה ההבדל העיקרי?',
        a: 'Vocabulary A-Z, שאליה Learning A-Z מזמינה לעבור מורים של VocabularySpellingCity, נותנת לתלמידי גן עד כיתה ה׳ פעילויות משחקיות ומבדקים לפי השיעורים שהקציתם. LexiClash הוא משחק חי: כל הכיתה משחקת יחד, או בדו-קרב אחד על אחד, על לוחות אותיות בסגנון Boggle, באנגרמות ובגלגלי מילים.',
      },
      {
        q: 'האם תלמידים צריכים חשבון ב-LexiClash?',
        a: 'לא. התלמידים מצטרפים עם קוד בן 6 תווים שהמורה מציג, בלי חשבון.',
      },
      {
        q: 'אפשר להשתמש ברשימות האיות שלי?',
        a: 'כן. מדביקים או מעלים רשימת מילים מכל יחידת לימוד ומשחקים איתה עם כל הכיתה, בדו-קרב או בשיעורי בית. יש גם רשימות מובנות, אם אין לכם רשימה מוכנה.',
      },
      {
        q: 'האם LexiClash מתאים רק לתלמידים גדולים?',
        a: 'הוא מתאים במיוחד מסוף היסודי ועד לומדי אנגלית מבוגרים, כי המילונים מכסים את כל השפה. לתלמידים צעירים שצריכים פוניקה ושיעורים מודרכים, Vocabulary A-Z עשויה להתאים יותר.',
      },
      {
        q: 'האם LexiClash תומך בשפות אחרות?',
        a: 'כן. יש בו מילונים מובנים לאנגלית, עברית (RTL), ספרדית, שוודית, יפנית ורוסית.',
      },
    ],
    moreTitle: 'עוד השוואות',
    moreCards: [
      { title: 'LexiClash מול Quizlet', sub: 'משחקי מילים מול כרטיסיות.' },
      { title: 'LexiClash מול Flocabulary', sub: 'לשחק עם מילים או לצפות בסרטונים' },
      { title: 'מרכז החינוך', sub: 'כל משחקי המילים לכיתה' },
    ],
    finalTitle: 'נסו לפני השיעור הבא',
    finalBody:
      'מעלים את רשימת האיות של השבוע, מקרינים את קוד ההצטרפות, וכל הכיתה משחקת יחד. בלי חשבונות תלמידים. אפשר לשחק משחק לדוגמה עוד לפני שמוסיפים כרטיס, ו-7 הימים הראשונים עם הכיתה חינם. אחר כך $9 לחודש עד שמבטלים.',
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
    heroTitle: 'Learning A-Z invita a los docentes de SpellingCity a Vocabulary A-Z. Con LexiClash juega toda la clase en vivo.',
    intro:
      'Learning A-Z invita ahora a los docentes de VocabularySpellingCity a pasarse a Vocabulary A-Z, que mantiene las actividades basadas en juegos y añade materiales e informes para K-5. LexiClash hace otra cosa: convierte tu lista de palabras en una partida en vivo para toda la clase, sin cuentas de estudiantes. Se juega en cuadrículas de estilo Boggle, anagramas y ruedas, o en duelos 1v1, en seis idiomas.',
    ctaStart: 'Prueba LexiClash gratis',
    ctaSpelling: 'Práctica de ortografía',
    ctaDuels: 'Duelos de vocabulario',
    compareTitle: 'Lado a lado, sin sesgo',
    compareFootnote:
      'Comprobado el 1 de enero de 2027 en la página de Learning A-Z “Upgrade From VocabularySpellingCity to Vocabulary A-Z”. La columna SpellingCity describe Vocabulary A-Z. Consulta los precios actuales en learninga-z.com.',
    compareRows: [
      ['Precio para usarlo en clase', '7 días gratis, después $9/mes', 'Suscripción de aula de un año'],
      ['Prueba gratuita', '7 días, con tarjeta', '90 días, sin tarjeta'],
      ['Cómo juega el alumnado', '✓ Código de 6 caracteres, sin cuenta', 'En línea o en la app Kids A-Z'],
      ['Formato principal', 'Juegos de palabras multijugador en vivo', 'Actividades basadas en juegos, cuestionarios y planes de clase'],
      ['Partida en vivo para toda la clase', '✓ Hasta 50 estudiantes, más duelos 1v1', 'Actividades y cuestionarios de las lecciones asignadas'],
      ['Enfoque', '✓ Juegos de vocabulario y ortografía', '✓ Vocabulario, ortografía y fonética'],
      ['Listas de palabras', '✓ Tus propias listas y otras integradas', '✓ Listas de su banco de palabras'],
      ['Idiomas con diccionario nativo', '✓ EN/HE/SV/JA/ES/RU', 'No se indica en la página consultada'],
      ['Informes', '✓ Teacher Pro', '✓ Informes de habilidades, actividad y tareas'],
      ['Nivel escolar', 'Final de primaria → ESL para adultos', 'K-5'],
      ['Ideal para', 'Repasos en vivo', 'Lecciones y práctica de vocabulario K-5'],
      ['Para empezar', 'Elige o pega una lista y comparte el código', 'Asigna una lección'],
    ] as const,
    beatsTitle: 'Cuándo encaja mejor LexiClash',
    beats: [
      {
        title: 'Toda la clase en una partida',
        desc: 'Hasta 50 estudiantes juegan a la vez con la misma lista y ven cómo cambia el marcador.',
      },
      {
        title: 'Sin cuentas de estudiantes',
        desc: 'Los estudiantes escriben un código de 6 caracteres. No tienes que crearles cuentas.',
      },
      {
        title: 'Un solo plan con todo',
        desc: 'LexiClash tiene un único plan docente con todos los modos de clase y clases ilimitadas: 7 días gratis con tarjeta y después $9 al mes.',
      },
      {
        title: 'Duelos 1v1',
        desc: 'Empareja estudiantes para un repaso rápido con tu lista de palabras.',
      },
      {
        title: 'Estudiantes mayores y de ESL',
        desc: 'Los diccionarios completos sirven para secundaria y ESL de adultos. Vocabulary A-Z está pensado para K-5.',
      },
      {
        title: '6 idiomas con diccionario nativo',
        desc: 'Comprobación de palabras en EN/HE/ES/SV/JA/RU para programas bilingües y de idiomas.',
      },
    ],
    stillWinsTitle: 'Cuándo encaja mejor Vocabulary A-Z',
    stillWinsBody:
      'Si enseñas en K-5 y quieres lecciones de vocabulario ya preparadas, Vocabulary A-Z está hecho para eso. Tiene planes de cinco días generados automáticamente que puedes imprimir, un banco de palabras con definiciones y frases de ejemplo, trabajo de fonética e informes de habilidades, actividad y tareas. Su prueba también es más larga: 90 días sin tarjeta. LexiClash va bien desde el final de primaria hasta ESL para adultos y para repasos en vivo con toda la clase. Puedes asignar Vocabulary A-Z para practicar y usar LexiClash como juego de repaso en el aula.',
    faqTitle: 'Preguntas frecuentes',
    faqs: [
      {
        q: '¿Es LexiClash una alternativa gratuita a VocabularySpellingCity?',
        a: 'En parte. El alumnado siempre juega gratis, y una sala multijugador normal para hasta 50 jugadores es gratis, sin cuenta ni tarjeta. Las herramientas de clase (partidas con tus propias listas, tareas e informes) son gratis 7 días con tarjeta y después Teacher Pro cuesta $9 al mes hasta que canceles. Learning A-Z ofrece a los docentes de VocabularySpellingCity el producto Vocabulary A-Z, con una prueba gratuita de 90 días sin tarjeta y después una suscripción de aula de un año.',
      },
      {
        q: '¿Cuál es la principal diferencia?',
        a: 'Vocabulary A-Z, al que Learning A-Z invita a los docentes de VocabularySpellingCity, ofrece al alumnado de K-5 actividades basadas en juegos y cuestionarios a partir de las lecciones que asignas. LexiClash es una partida en vivo: toda la clase juega junta, o en duelos 1v1, en cuadrículas de estilo Boggle, anagramas y ruedas de palabras.',
      },
      {
        q: '¿Los estudiantes necesitan una cuenta en LexiClash?',
        a: 'No. Se unen con un código de 6 caracteres que muestra el docente, sin cuenta.',
      },
      {
        q: '¿Puedo usar mis propias listas de ortografía?',
        a: 'Sí. Pega o sube una lista de cualquier unidad y úsala con toda la clase, en duelos o como tarea. LexiClash también tiene listas integradas por si no tienes ninguna preparada.',
      },
      {
        q: '¿Es LexiClash solo para estudiantes mayores?',
        a: 'Funciona mejor desde el final de primaria hasta ESL para adultos, porque los diccionarios cubren todo el idioma. Para estudiantes más pequeños de K-5 que necesitan fonética y lecciones guiadas, Vocabulary A-Z puede ser mejor opción.',
      },
      {
        q: '¿LexiClash admite otros idiomas?',
        a: 'Sí. Tiene diccionarios nativos para inglés, hebreo (RTL), español, sueco, japonés y ruso.',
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
    heroTitle: 'Learning A-Z приглашает учителей SpellingCity в Vocabulary A-Z. В LexiClash весь класс играет вживую.',
    intro:
      'Learning A-Z сейчас предлагает учителям VocabularySpellingCity перейти на Vocabulary A-Z: игровые задания сохранились, а к ним добавились учебные материалы и отчёты для K-5. У LexiClash другая задача: превратить ваш список слов в живую игру для всего класса, без входа для учеников. Играть можно на полях в стиле Boggle, в анаграммы и на колесе слов или в дуэлях 1 на 1, на шести языках.',
    ctaStart: 'Попробуйте LexiClash бесплатно',
    ctaSpelling: 'Тренировка орфографии',
    ctaDuels: 'Дуэли словарного запаса',
    compareTitle: 'Рядом, без пристрастия',
    compareFootnote:
      'Проверено 1 января 2027 года на странице Learning A-Z «Upgrade From VocabularySpellingCity to Vocabulary A-Z». Столбец SpellingCity описывает Vocabulary A-Z. Актуальные цены смотрите на learninga-z.com.',
    compareRows: [
      ['Цена для класса', '7 дней бесплатно, затем $9/мес.', 'Подписка для класса на год'],
      ['Пробный период', '7 дней, нужна карта', '90 дней, без карты'],
      ['Как играют ученики', '✓ Код из 6 символов, без входа', 'На сайте или в приложении Kids A-Z'],
      ['Основной формат', 'Живые многопользовательские игры в слова', 'Игровые задания, тесты и планы уроков'],
      ['Живая игра для всего класса', '✓ До 50 учеников и дуэли 1 на 1', 'Задания и тесты по назначенным урокам'],
      ['Чему посвящено', '✓ Игры на лексику и правописание', '✓ Лексика, правописание и фонетика'],
      ['Списки слов', '✓ Ваши списки и встроенные', '✓ Списки из банка слов сервиса'],
      ['Языки со своим словарём', '✓ EN/HE/SV/JA/ES/RU', 'На проверенной странице не указано'],
      ['Отчёты', '✓ Teacher Pro', '✓ Отчёты по навыкам, активности и заданиям'],
      ['Для какого возраста', 'Конец начальной школы → взрослые, изучающие английский', 'K-5'],
      ['Лучше всего для', 'Живого повторения', 'Уроков лексики и практики в K-5'],
      ['Как начать', 'Выбрать или вставить список и дать код', 'Назначить урок'],
    ] as const,
    beatsTitle: 'Когда лучше подойдёт LexiClash',
    beats: [
      {
        title: 'Весь класс в одной игре',
        desc: 'До 50 учеников одновременно играют с одним списком слов и видят, как меняется счёт.',
      },
      {
        title: 'Без входа для учеников',
        desc: 'Ученики вводят код из 6 символов. Вам не нужно создавать им аккаунты.',
      },
      {
        title: 'Один план, и в нём всё',
        desc: 'У LexiClash один план для учителя со всеми режимами для класса и неограниченным числом классов: 7 дней бесплатно с картой, затем $9 в месяц.',
      },
      {
        title: 'Дуэли 1 на 1',
        desc: 'Объединяйте учеников в пары для быстрого повторения по вашему списку слов.',
      },
      {
        title: 'Старшие ученики и ESL',
        desc: 'Полные словари подходят для средней школы и взрослых, изучающих английский. Vocabulary A-Z рассчитан на K-5.',
      },
      {
        title: '6 языков со своими словарями',
        desc: 'Проверка слов на EN/HE/ES/SV/JA/RU для двуязычных и языковых программ.',
      },
    ],
    stillWinsTitle: 'Когда лучше подойдёт Vocabulary A-Z',
    stillWinsBody:
      'Если вы работаете с K-5 и вам нужны готовые уроки лексики, Vocabulary A-Z сделан именно для этого. Там есть автоматически составленные планы на пять дней, которые можно распечатать, банк слов с определениями и примерами, фонетика и отчёты по навыкам, активности и заданиям. Пробный период тоже длиннее: 90 дней без карты. LexiClash подходит от конца начальной школы до взрослых, изучающих английский, и для живого повторения всем классом. Можно назначать практику в Vocabulary A-Z, а на уроке повторять слова в LexiClash.',
    faqTitle: 'Часто задаваемые вопросы',
    faqs: [
      {
        q: 'LexiClash это бесплатная альтернатива VocabularySpellingCity?',
        a: 'Частично. Ученики всегда играют бесплатно, и обычная многопользовательская комната до 50 игроков тоже бесплатна: без аккаунта и без карты. Инструменты для класса (игры со своими списками, домашние задания, отчёты) бесплатны 7 дней с картой, затем Teacher Pro стоит $9 в месяц, пока вы его не отмените. У Учителям VocabularySpellingCity компания Learning A-Z предлагает Vocabulary A-Z: бесплатный пробный период 90 дней без карты, затем подписка для класса на год.',
      },
      {
        q: 'В чём главное отличие?',
        a: 'Vocabulary A-Z, куда Learning A-Z приглашает перейти учителей VocabularySpellingCity, даёт ученикам K-5 игровые задания и тесты по назначенным вами урокам. LexiClash — живая игра: весь класс играет вместе или в дуэлях 1 на 1 на полях в стиле Boggle, в анаграммы и на колесе слов.',
      },
      {
        q: 'Нужен ли ученикам вход в LexiClash?',
        a: 'Нет. Ученики входят по коду из 6 символов, который показывает учитель. Аккаунт не нужен.',
      },
      {
        q: 'Можно ли использовать свои списки слов?',
        a: 'Да. Вставьте или загрузите список из любой темы и играйте всем классом, в дуэлях или задайте на дом. Если готового списка нет, в LexiClash есть встроенные.',
      },
      {
        q: 'LexiClash только для старших учеников?',
        a: 'Лучше всего он подходит от конца начальной школы до взрослых, изучающих английский, потому что словари охватывают весь язык. Младшим ученикам K-5, которым нужны фонетика и уроки с сопровождением, может больше подойти Vocabulary A-Z.',
      },
      {
        q: 'Поддерживает ли LexiClash другие языки?',
        a: 'Да. Есть словари английского, иврита (RTL), испанского, шведского, японского и русского.',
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
