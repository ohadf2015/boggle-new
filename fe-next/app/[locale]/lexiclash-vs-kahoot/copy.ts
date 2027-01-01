/**
 * Visible page text for /[locale]/lexiclash-vs-kahoot, in every locale.
 * Metadata (title, description, OG) is deliberately NOT here: it stays English
 * with a noindex on non-English locales (see page.tsx) and is SEO-frozen.
 */
import type { Locale } from '@/i18n/config';
import { vsCommonCopy, type VsCommonCopy } from '@/lib/seo/vsCommonCopy';

export interface KahootPageCopy extends VsCommonCopy {
  h1: string;
  intro: string;
  rows: ReadonlyArray<readonly [string, string, string]>;
  pricingNote: string;
  beatsTitle: string;
  beats: ReadonlyArray<{ title: string; desc: string }>;
  kahootWinsTitle: string;
  kahootWins: string;
  faqs: ReadonlyArray<{ q: string; a: string }>;
  moreComparisons: ReadonlyArray<{ title: string; desc: string }>;
  tryTitle: string;
  tryBody: string;
  tryCta: string;
  breadcrumbPage: string;
}

const pageCopy: Record<Locale, Omit<KahootPageCopy, keyof VsCommonCopy>> = {
  en: {
    h1: 'Kahoot is fun. For vocabulary, LexiClash is a word game from the start.',
    intro:
      'Kahoot owns the quiz-show classroom moment and they’re great at it. For vocabulary, spelling, and language practice, LexiClash is a word-formation game where students search for, build, and recognize words. There is no student signup, and it has native dictionaries in six languages. Teachers get 7 days free with their class, then Teacher Pro is $9 a month. A card is needed to start, and you can cancel anytime.',
    rows: [
      ['Price for class play', '7 days free, then $9/mo', 'Free Go plan with a player limit; paid Kahoot!+ plans'],
      ['No student signup', '✓ 6-character join code', '✓ PIN code'],
      ['Game type', 'Word-formation (Boggle/Wheel/Anagram)', 'Quiz / multiple choice'],
      ['Best for', 'Vocabulary, spelling, ESL', 'Trivia, fact recall, review quizzes'],
      ['Ways to play', 'Whole class live, 1v1 duels, homework', 'Whole class live, team mode, solo play'],
      ['6 languages with native dictionaries', '✓ EN/HE/SV/JA/ES/RU', 'Question text any language; no dictionaries'],
      ['Custom curriculum content', '✓ Word lists', '✓ Quiz questions'],
      ['Class analytics', 'Teacher Pro ($9/mo)', 'Basic reports free; more in Kahoot!+'],
      ['Mobile + browser', 'Any browser, plus an Android app', 'Apps + web'],
      ['Whole-class multiplayer', '✓ Up to 50 students', 'Go Free: table 40 / FAQ 10'],
      ['Players in one game (published)', '50 per class game', 'Go Free table 40 vs FAQ 10 (kahoot.com/schools/plans)'],
      ['To start', 'Pick or paste a word list', 'Pick or create a kahoot'],
    ],
    pricingNote:
      'Checked January 1, 2027: Kahoot! Go Free lists Participant limit 40 in the plans table while the same-page FAQ says Go up to 10 (kahoot.com/schools/plans); Kahoot+ tiers raise the cap. LexiClash: up to 50 students in a class game, 7 days free with a card, then $9/mo.',
    beatsTitle: 'When LexiClash beats Kahoot',
    beats: [
      { title: 'Word games, not quizzes', desc: 'For vocabulary, spelling, and language practice, students need to find, build, and recognize words — not pick from A/B/C/D.' },
      { title: 'One price for everything', desc: 'Kahoot has a free plan and moves advanced reports, larger games, and certain modes to Kahoot+. LexiClash has one teacher plan: 7 days free with a card, then $9 a month for class games, unlimited classes, analytics, printable reports, and calm-mode pressure dials. Students always play free.' },
      { title: 'One published seat cap', desc: 'Kahoot! Go Free shows Participant limit 40 in the plans table and “Go up to 10” in the same-page FAQ (kahoot.com/schools/plans). LexiClash seats up to 50 students in a class game, and the plan page says the same.' },
      { title: 'Native multilingual dictionaries', desc: 'For ESL/EFL, Hebrew immersion, Spanish bilingual classrooms — LexiClash has full dictionaries in 6 languages. Kahoot questions can be written in any language you teach.' },
      { title: '1v1 vocabulary duels', desc: 'Pair students for short head-to-head word battles on the list you are teaching.' },
      { title: 'Little to set up', desc: 'Pick a built-in word list, or paste this week’s words, and share the code. There are no questions to write.' },
      { title: 'Ad-free class games', desc: 'Students never see an ad in a LexiClash class game.' },
    ],
    kahootWinsTitle: 'When Kahoot still wins',
    kahootWins:
      'Kahoot is built for trivia, review quizzes, and presentation-driven learning. If your goal is to quiz students on history facts, science vocabulary in question form, or end-of-unit multiple-choice review, Kahoot’s format is purpose-built for that. LexiClash is the better fit for vocabulary spelling, language pattern recognition, ESL/EFL practice, and word-formation games. The two work well together: Kahoot for fact-quiz review, LexiClash for vocabulary and spelling games.',
    faqs: [
      { q: 'Is LexiClash a free alternative to Kahoot?', a: 'Partly. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel. Kahoot! Go Free is harder to size: the schools plans table lists Participant limit 40, while the same-page FAQ “What are the participant limits per game?” says Go up to 10 (kahoot.com/schools/plans). Kahoot!+ plans raise the limit and add more features; kahoot.com has the current prices.' },
      { q: 'Do students need accounts on LexiClash?', a: 'No. Students join with a 6-character code and need no account. Kahoot works in a similar way: players join with a PIN, a link or a QR code.' },
      { q: 'Is LexiClash like Kahoot?', a: 'Different category. Kahoot is a quiz-show platform: students answer multiple-choice questions on a shared timer, often projected on screen. LexiClash is a word-formation game: students search for words on Boggle-style grids, anagrams, or word wheels. Use it when the goal is vocabulary, spelling, or language practice.' },
      { q: 'Can I use Kahoot quizzes in LexiClash?', a: 'No — different formats. But you can upload your vocabulary lists from any source (Quizlet exports, CSV, manual entry) and use them in LexiClash word games. For trivia-style quizzes, Kahoot remains the right tool; for word/vocabulary practice, LexiClash is purpose-built.' },
      { q: 'Does LexiClash have multiplayer for a whole class?', a: 'Yes — LexiClash supports up to 50 students per classroom session, all in real time. Class games are free for 7 days with a card, then $9/mo. Kahoot! Go Free shows Participant limit 40 in the plans table and “Go up to 10” in the same-page FAQ on kahoot.com/schools/plans; Kahoot!+ plans raise the limit.' },
      { q: 'What are Kahoot! Go Free participant limits — table or FAQ?', a: 'On kahoot.com/schools/plans the Go Free column lists Participant limit 40, but the FAQ “What are the participant limits per game?” on that same page answers “Go: Up to 10 participants per game.” LexiClash publishes a single limit: up to 50 students in a class game.' },
      { q: 'What about ESL or language classrooms?', a: 'LexiClash has built-in dictionaries for English, Hebrew (RTL), Spanish, Swedish, Japanese and Russian — so vocabulary games work natively in each language. On Kahoot you can write questions in any language.' },
      { q: 'How long is a LexiClash classroom session?', a: 'As long as you need. Rounds are short, so one or two fit a warm-up or the end of a lesson, and you can keep adding rounds for a longer review.' },
    ],
    moreComparisons: [
      { title: 'LexiClash vs Quizlet', desc: 'Word games vs flashcards, with the real prices.' },
      { title: 'LexiClash vs Wordle', desc: 'Unlimited play vs 1 puzzle/day' },
      { title: 'Best Word Games 2026', desc: 'Complete comparison guide' },
    ],
    tryTitle: 'Try it before next class',
    tryBody:
      'Share a join code, as you would with Kahoot, and play word games instead of a quiz. You can try a sample game without a card. With your class it is 7 days free, then $9 a month.',
    tryCta: 'Try a Classroom Game',
    breadcrumbPage: 'LexiClash vs Kahoot',
  },

  he: {
    h1: 'Kahoot כיפי. לאוצר מילים יש את LexiClash, שכולו משחק מילים.',
    intro:
      'Kahoot שולט ברגע של חידון הכיתה, והם טובים בזה. לאוצר מילים, איות ותרגול שפה יש את LexiClash: משחק יצירת מילים שבו התלמידים מחפשים, בונים ומזהים מילים. אין הרשמה לתלמידים, ויש מילונים מקוריים בשש שפות. מורים מקבלים 7 ימים חינם עם הכיתה, ואחר כך Teacher Pro עולה $9 לחודש. כדי להתחיל נדרש כרטיס, ואפשר לבטל בכל עת.',
    rows: [
      ['מחיר למשחק כיתתי', '7 ימים חינם, ואז $9 לחודש', 'תוכנית Go חינמית עם מגבלת משתתפים; תוכניות Kahoot!+ בתשלום'],
      ['בלי הרשמת תלמידים', '✓ קוד הצטרפות של 6 תווים', '✓ קוד PIN'],
      ['סוג המשחק', 'יצירת מילים (Boggle / גלגל / אנגרמות)', 'חידון / שאלות אמריקאיות'],
      ['הכי מתאים ל', 'אוצר מילים, איות, לימוד אנגלית', 'טריוויה, שליפת עובדות, חידוני חזרה'],
      ['דרכים לשחק', 'כל הכיתה בשידור חי, דו-קרב אחד על אחד, שיעורי בית', 'כל הכיתה בשידור חי, קבוצות, משחק יחיד'],
      ['6 שפות עם מילונים מקוריים', '✓ EN/HE/SV/JA/ES/RU', 'טקסט השאלות בכל שפה; בלי מילונים'],
      ['תוכן לימודי מותאם', '✓ רשימות מילים', '✓ שאלות חידון'],
      ['ניתוח נתוני כיתה', 'Teacher Pro (9$ לחודש)', 'דוחות בסיסיים בחינם; עוד ב-Kahoot!+'],
      ['מובייל ודפדפן', 'כל דפדפן, וגם אפליקציית אנדרואיד', 'אפליקציות ואתר'],
      ['משחק רב-משתתפים לכל הכיתה', '✓ עד 50 תלמידים', 'Go Free: בטבלה 40 / ב-FAQ 10'],
      ['משתתפים במשחק אחד (כפי שפורסם)', '50 במשחק כיתתי', 'Go Free: בטבלה 40 מול 10 ב-FAQ (kahoot.com/schools/plans)'],
      ['איך מתחילים', 'בוחרים או מדביקים רשימת מילים', 'בוחרים או יוצרים קאהוט'],
    ],
    pricingNote:
      'נבדק ב-1 בינואר 2027: בטבלת התוכניות של Kahoot! Go Free מופיע Participant limit 40, ואילו ה-FAQ באותו עמוד אומר Go up to 10 (kahoot.com/schools/plans); מסלולי Kahoot+ מעלים את התקרה. ב-LexiClash עד 50 תלמידים במשחק כיתתי: 7 ימים חינם עם כרטיס, ואז $9 לחודש.',
    beatsTitle: 'מתי LexiClash עדיף על Kahoot',
    beats: [
      { title: 'משחקי מילים, לא חידונים', desc: 'באוצר מילים, איות ותרגול שפה תלמידים צריכים למצוא, לבנות ולזהות מילים — לא לבחור בין א׳, ב׳, ג׳ ו-ד׳.' },
      { title: 'מחיר אחד להכול', desc: 'ל-Kahoot יש תוכנית חינמית, ודוחות מתקדמים, משחקים גדולים יותר ומצבים מסוימים נמצאים ב-Kahoot+. ב-LexiClash יש תוכנית מורים אחת: 7 ימים חינם עם כרטיס, ואז $9 לחודש על משחקי כיתה, כיתות ללא הגבלה, ניתוח נתונים, דוחות להדפסה ומצב רגוע. תלמידים תמיד משחקים בחינם.' },
      { title: 'תקרת מקומות אחת ופומבית', desc: 'ב-Kahoot! Go Free מופיע Participant limit 40 בטבלת התוכניות ו-“Go up to 10” ב-FAQ באותו עמוד (kahoot.com/schools/plans). ב-LexiClash יש מקום לעד 50 תלמידים במשחק כיתתי, וכך כתוב גם בדף התוכניות.' },
      { title: 'מילונים מקוריים בכמה שפות', desc: 'לכיתות אנגלית כשפה זרה, לשיעורי עברית ולכיתות דו-לשוניות בספרדית — ל-LexiClash יש מילונים מלאים ב-6 שפות. ב-Kahoot אפשר לכתוב שאלות בכל שפה שמלמדים.' },
      { title: 'דו-קרבי אוצר מילים אחד על אחד', desc: 'מזווגים תלמידים לקרבות מילים קצרים על הרשימה שאתם מלמדים.' },
      { title: 'כמעט בלי הכנה', desc: 'בוחרים רשימת מילים מובנית או מדביקים את המילים של השבוע, ומשתפים קוד. לא צריך לכתוב שאלות.' },
      { title: 'משחקי כיתה בלי פרסומות', desc: 'תלמידים אף פעם לא רואים פרסומת במשחק כיתה של LexiClash.' },
    ],
    kahootWinsTitle: 'מתי Kahoot עדיין מנצח',
    kahootWins:
      'Kahoot נבנה לטריוויה, לחידוני חזרה וללמידה שמונחית מצגת. אם המטרה היא לבחון תלמידים בעובדות היסטוריות, באוצר מילים מדעי בצורת שאלה או בחזרה אמריקאית בסוף יחידה, הפורמט של Kahoot בנוי בדיוק לזה. LexiClash מתאים יותר לאיות אוצר מילים, זיהוי דפוסי שפה, תרגול אנגלית כשפה זרה ומשחקי יצירת מילים. השניים משתלבים היטב: Kahoot לחזרה על עובדות, ו-LexiClash למשחקי אוצר מילים ואיות.',
    faqs: [
      { q: 'האם LexiClash הוא חלופה חינמית ל-Kahoot?', a: 'חלקית. תלמידים תמיד משחקים בחינם, וחדר מרובה משתתפים רגיל לעד 50 שחקנים פתוח בחינם, בלי חשבון ובלי כרטיס. כלי הכיתה (משחקי כיתה עם רשימות משלכם, שיעורי בית ודוחות) חינם ל-7 ימים עם כרטיס, ואחר כך Teacher Pro עולה $9 לחודש עד שמבטלים. את Kahoot! Go Free קשה יותר להעריך: בטבלת התוכניות לבתי ספר מופיע Participant limit 40, ואילו ב-FAQ “What are the participant limits per game?” באותו עמוד כתוב Go up to 10 (kahoot.com/schools/plans). תוכניות Kahoot!+ מעלות את המגבלה ומוסיפות תכונות; המחירים העדכניים מופיעים ב-kahoot.com.' },
      { q: 'האם תלמידים צריכים חשבון ב-LexiClash?', a: 'לא. התלמידים מצטרפים עם קוד של 6 תווים ולא צריכים חשבון. ב-Kahoot זה עובד באופן דומה: מצטרפים עם PIN, קישור או קוד QR.' },
      { q: 'האם LexiClash דומה ל-Kahoot?', a: 'זו קטגוריה אחרת. Kahoot הוא פלטפורמת חידונים: התלמידים עונים על שאלות אמריקאיות מול שעון משותף, לרוב על מסך מוקרן. LexiClash הוא משחק יצירת מילים: התלמידים מחפשים מילים ברשתות בסגנון Boggle, באנגרמות או בגלגלי מילים. הוא מתאים כשהמטרה היא אוצר מילים, איות או תרגול שפה.' },
      { q: 'אפשר להשתמש בחידוני Kahoot ב-LexiClash?', a: 'לא — אלה פורמטים שונים. אבל אפשר להעלות רשימות אוצר מילים מכל מקור (ייצוא מ-Quizlet, CSV, הקלדה ידנית) ולהשתמש בהן במשחקי המילים של LexiClash. לחידוני טריוויה Kahoot נשאר הכלי הנכון; לתרגול מילים ואוצר מילים LexiClash בנוי בדיוק בשביל זה.' },
      { q: 'האם ב-LexiClash אפשר לשחק עם כל הכיתה יחד?', a: 'כן — LexiClash תומך בעד 50 תלמידים בכל מפגש כיתה, הכול בזמן אמת. משחקי הכיתה חינם ל-7 ימים עם כרטיס, ואז $9 לחודש. ב-Kahoot! Go Free מופיע Participant limit 40 בטבלת התוכניות ו-“Go up to 10” ב-FAQ באותו עמוד ב-kahoot.com/schools/plans; תוכניות Kahoot!+ מעלות את המגבלה.' },
      { q: 'מה מגבלת המשתתפים ב-Kahoot! Go Free — הטבלה או ה-FAQ?', a: 'ב-kahoot.com/schools/plans בעמודת Go Free כתוב Participant limit 40, אבל ה-FAQ “What are the participant limits per game?” באותו עמוד עונה “Go: Up to 10 participants per game.” ב-LexiClash מפורסמת מגבלה אחת: עד 50 תלמידים במשחק כיתתי.' },
      { q: 'ומה לגבי כיתות אנגלית או כיתות שפה?', a: 'ל-LexiClash יש מילונים מובנים באנגלית, עברית (מימין לשמאל), ספרדית, שוודית, יפנית ורוסית — כך שמשחקי אוצר המילים עובדים באופן טבעי בכל שפה. ב-Kahoot אפשר לכתוב שאלות בכל שפה.' },
      { q: 'כמה זמן נמשך מפגש כיתה ב-LexiClash?', a: 'כמה שצריך. הסבבים קצרים, כך שאחד או שניים מספיקים לחימום או לסוף השיעור, ואפשר להוסיף עוד סבבים לחזרה ארוכה יותר.' },
    ],
    moreComparisons: [
      { title: 'LexiClash מול Quizlet', desc: 'משחקי מילים מול כרטיסיות, עם המחירים האמיתיים.' },
      { title: 'LexiClash מול Wordle', desc: 'משחק בלי הגבלה מול חידה אחת ביום' },
      { title: 'משחקי המילים הטובים ביותר ב-2026', desc: 'מדריך השוואה מלא' },
    ],
    tryTitle: 'נסו לפני השיעור הבא',
    tryBody:
      'משתפים קוד הצטרפות, כמו ב-Kahoot, ומשחקים משחקי מילים במקום חידון. אפשר לנסות משחק לדוגמה בלי כרטיס. עם הכיתה שלכם: 7 ימים חינם, ואז $9 לחודש.',
    tryCta: 'נסו משחק כיתתי',
    breadcrumbPage: 'LexiClash מול Kahoot',
  },

  es: {
    h1: 'Kahoot es divertido. Para vocabulario, LexiClash es un juego de palabras de verdad.',
    intro:
      'Kahoot domina el momento del concurso en el aula y lo hace muy bien. Para vocabulario, ortografía y práctica de idiomas, LexiClash es un juego de formar palabras en el que el alumnado busca, construye y reconoce palabras. No hace falta registrar al alumnado y tiene diccionarios nativos en seis idiomas. Los docentes tienen 7 días gratis con su clase y después Teacher Pro cuesta $9 al mes. Se pide tarjeta para empezar y puedes cancelar cuando quieras.',
    rows: [
      ['Precio del juego en clase', '7 días gratis, después $9/mes', 'Plan Go gratuito con límite de jugadores; planes Kahoot!+ de pago'],
      ['Sin registro del alumnado', '✓ Código de 6 caracteres', '✓ Código PIN'],
      ['Tipo de juego', 'Formación de palabras (Boggle/Rueda/Anagramas)', 'Cuestionario / opción múltiple'],
      ['Ideal para', 'Vocabulario, ortografía, ESL', 'Trivia, memoria de datos, cuestionarios de repaso'],
      ['Formas de jugar', 'Toda la clase en vivo, duelos 1 contra 1, tareas', 'Toda la clase en vivo, modo equipo, juego individual'],
      ['6 idiomas con diccionarios nativos', '✓ EN/HE/SV/JA/ES/RU', 'Texto de las preguntas en cualquier idioma; sin diccionarios'],
      ['Contenido propio del currículo', '✓ Listas de palabras', '✓ Preguntas de cuestionario'],
      ['Analíticas de clase', 'Teacher Pro (9 $/mes)', 'Informes básicos gratis; más en Kahoot!+'],
      ['Móvil + navegador', 'Cualquier navegador y una app para Android', 'Apps + web'],
      ['Multijugador para toda la clase', '✓ Hasta 50 estudiantes', 'Go Free: 40 en la tabla / 10 en las FAQ'],
      ['Jugadores en una partida (publicado)', '50 por partida de clase', 'Go Free: 40 en la tabla frente a 10 en las FAQ (kahoot.com/schools/plans)'],
      ['Para empezar', 'Elige o pega una lista de palabras', 'Elige o crea un kahoot'],
    ],
    pricingNote:
      'Comprobado el 1 de enero de 2027: Kahoot! Go Free indica Participant limit 40 en la tabla de planes, mientras que las FAQ de la misma página dicen Go up to 10 (kahoot.com/schools/plans); los niveles de Kahoot+ suben el límite. LexiClash: hasta 50 estudiantes en una partida de clase, 7 días gratis con tarjeta, después $9/mes.',
    beatsTitle: 'Cuándo LexiClash supera a Kahoot',
    beats: [
      { title: 'Juegos de palabras, no cuestionarios', desc: 'Para vocabulario, ortografía y práctica de idiomas, el alumnado necesita encontrar, construir y reconocer palabras, no elegir entre A/B/C/D.' },
      { title: 'Un solo precio para todo', desc: 'Kahoot tiene un plan gratuito y deja los informes avanzados, las partidas más grandes y ciertos modos para Kahoot+. LexiClash tiene un único plan docente: 7 días gratis con tarjeta y después $9 al mes por partidas de clase, clases ilimitadas, analíticas, informes imprimibles y modo calma. El alumnado siempre juega gratis.' },
      { title: 'Un único límite publicado', desc: 'Kahoot! Go Free muestra Participant limit 40 en la tabla de planes y “Go up to 10” en las FAQ de la misma página (kahoot.com/schools/plans). LexiClash admite hasta 50 estudiantes en una partida de clase, y la página de planes dice lo mismo.' },
      { title: 'Diccionarios nativos en varios idiomas', desc: 'Para ESL/EFL, inmersión en hebreo o aulas bilingües de español, LexiClash tiene diccionarios completos en 6 idiomas. En Kahoot puedes escribir preguntas en cualquier idioma que enseñes.' },
      { title: 'Duelos de vocabulario 1 contra 1', desc: 'Empareja al alumnado para duelos de palabras cortos con la lista que estás enseñando.' },
      { title: 'Poca preparación', desc: 'Elige una lista integrada o pega las palabras de la semana y comparte el código. No hay preguntas que escribir.' },
      { title: 'Partidas de clase sin anuncios', desc: 'El alumnado nunca ve un anuncio en una partida de clase de LexiClash.' },
    ],
    kahootWinsTitle: 'Cuándo Kahoot sigue ganando',
    kahootWins:
      'Kahoot está pensado para trivia, cuestionarios de repaso y aprendizaje guiado por presentaciones. Si tu objetivo es examinar datos de historia, vocabulario científico en forma de pregunta o un repaso de opción múltiple al final de la unidad, el formato de Kahoot está hecho para eso. LexiClash encaja mejor con la ortografía del vocabulario, el reconocimiento de patrones del idioma, la práctica de ESL/EFL y los juegos de formar palabras. Los dos se complementan bien: Kahoot para repasar datos y LexiClash para juegos de vocabulario y ortografía.',
    faqs: [
      { q: '¿Es LexiClash una alternativa gratuita a Kahoot?', a: 'En parte. El alumnado siempre juega gratis, y una sala multijugador normal para hasta 50 jugadores es gratis, sin cuenta ni tarjeta. Las herramientas de clase (partidas con tus propias listas, tareas e informes) son gratis 7 días con tarjeta y después Teacher Pro cuesta $9 al mes hasta que canceles. Kahoot! Go Free es más difícil de dimensionar: la tabla de planes para escuelas indica Participant limit 40, mientras que las FAQ “What are the participant limits per game?” de la misma página dicen Go up to 10 (kahoot.com/schools/plans). Los planes Kahoot!+ suben el límite y añaden funciones; los precios actuales están en kahoot.com.' },
      { q: '¿Necesita el alumnado una cuenta en LexiClash?', a: 'No. El alumnado se une con un código de 6 caracteres y no necesita cuenta. En Kahoot es parecido: se entra con un PIN, un enlace o un código QR.' },
      { q: '¿Se parece LexiClash a Kahoot?', a: 'Es otra categoría. Kahoot es una plataforma de concursos: el alumnado responde preguntas de opción múltiple con un temporizador compartido, a menudo proyectado en pantalla. LexiClash es un juego de formar palabras: se buscan palabras en cuadrículas estilo Boggle, anagramas o ruedas de palabras. Úsalo cuando el objetivo sea vocabulario, ortografía o práctica de idiomas.' },
      { q: '¿Puedo usar cuestionarios de Kahoot en LexiClash?', a: 'No, son formatos distintos. Pero puedes subir tus listas de vocabulario de cualquier origen (exportaciones de Quizlet, CSV, entrada manual) y usarlas en los juegos de palabras de LexiClash. Para cuestionarios de trivia, Kahoot sigue siendo la herramienta adecuada; para practicar palabras y vocabulario, LexiClash está hecho a propósito.' },
      { q: '¿Tiene LexiClash multijugador para toda la clase?', a: 'Sí: LexiClash admite hasta 50 estudiantes por sesión de clase, todos en tiempo real. Las partidas de clase son gratis 7 días con tarjeta, después $9/mes. Kahoot! Go Free muestra Participant limit 40 en la tabla de planes y “Go up to 10” en las FAQ de la misma página de kahoot.com/schools/plans; los planes Kahoot!+ suben el límite.' },
      { q: '¿Cuál es el límite de participantes de Kahoot! Go Free: el de la tabla o el de las FAQ?', a: 'En kahoot.com/schools/plans la columna Go Free indica Participant limit 40, pero las FAQ “What are the participant limits per game?” de esa misma página responden “Go: Up to 10 participants per game.” LexiClash publica un único límite: hasta 50 estudiantes en una partida de clase.' },
      { q: '¿Y las clases de ESL o de idiomas?', a: 'LexiClash tiene diccionarios integrados para inglés, hebreo (de derecha a izquierda), español, sueco, japonés y ruso, así que los juegos de vocabulario funcionan de forma nativa en cada idioma. En Kahoot puedes escribir preguntas en cualquier idioma.' },
      { q: '¿Cuánto dura una sesión de clase en LexiClash?', a: 'Lo que necesites. Las rondas son cortas: una o dos sirven de calentamiento o de cierre, y puedes añadir más para un repaso más largo.' },
    ],
    moreComparisons: [
      { title: 'LexiClash vs Quizlet', desc: 'Juegos de palabras frente a tarjetas, con los precios reales.' },
      { title: 'LexiClash vs Wordle', desc: 'Juego ilimitado frente a 1 palabra al día' },
      { title: 'Mejores juegos de palabras 2026', desc: 'Guía comparativa completa' },
    ],
    tryTitle: 'Pruébalo antes de la próxima clase',
    tryBody:
      'Comparte un código, como en Kahoot, y juega con palabras en lugar de hacer un cuestionario. Puedes probar una partida de muestra sin tarjeta. Con tu clase son 7 días gratis y después $9 al mes.',
    tryCta: 'Probar una partida de clase',
    breadcrumbPage: 'LexiClash vs Kahoot',
  },

  sv: {
    h1: 'Kahoot är kul. För ordförråd är LexiClash ett riktigt ordspel.',
    intro:
      'Kahoot äger quizögonblicket i klassrummet och är bra på det. För ordförråd, stavning och språkträning finns LexiClash, ett ordspel där eleverna letar efter, bygger och känner igen ord. Eleverna behöver inte registrera sig, och det finns inbyggda ordböcker på sex språk. Lärare får 7 dagar gratis med sin klass, sedan kostar Teacher Pro $9 i månaden. Kort krävs för att börja och du kan avsluta när du vill.',
    rows: [
      ['Pris för klasspel', '7 dagar gratis, sedan $9/mån', 'Gratisplanen Go med spelargräns; Kahoot!+ är betalplaner'],
      ['Ingen elevregistrering', '✓ Anslutningskod med 6 tecken', '✓ PIN-kod'],
      ['Speltyp', 'Ordbildning (Boggle/Hjul/Anagram)', 'Quiz / flerval'],
      ['Bäst för', 'Ordförråd, stavning, engelska som andraspråk', 'Allmänbildning, faktaminne, repetitionsquiz'],
      ['Sätt att spela', 'Hela klassen live, dueller 1 mot 1, läxor', 'Hela klassen live, lagläge, spel på egen hand'],
      ['6 språk med inbyggda ordlistor', '✓ EN/HE/SV/JA/ES/RU', 'Frågetext på valfritt språk; inga ordlistor'],
      ['Eget kursinnehåll', '✓ Ordlistor', '✓ Quizfrågor'],
      ['Klassanalys', 'Teacher Pro (9 USD/mån)', 'Enkla rapporter gratis; mer i Kahoot!+'],
      ['Mobil + webbläsare', 'Alla webbläsare och en Android-app', 'Appar + webb'],
      ['Flerspelarläge för hela klassen', '✓ Upp till 50 elever', 'Go Free: 40 i tabellen / 10 i FAQ'],
      ['Spelare i ett spel (publicerat)', '50 per klasspel', 'Go Free: 40 i tabellen mot 10 i FAQ (kahoot.com/schools/plans)'],
      ['Så börjar du', 'Välj eller klistra in en ordlista', 'Välj eller skapa en kahoot'],
    ],
    pricingNote:
      'Kontrollerat 1 januari 2027: Kahoot! Go Free anger Participant limit 40 i plantabellen medan FAQ på samma sida säger Go up to 10 (kahoot.com/schools/plans); Kahoot+-nivåerna höjer gränsen. LexiClash: upp till 50 elever i ett klasspel, 7 dagar gratis med kort, sedan $9/mån.',
    beatsTitle: 'När LexiClash slår Kahoot',
    beats: [
      { title: 'Ordspel, inte quiz', desc: 'För ordförråd, stavning och språkträning behöver eleverna hitta, bygga och känna igen ord — inte välja mellan A/B/C/D.' },
      { title: 'Ett pris för allt', desc: 'Kahoot har en gratisplan och lägger avancerade rapporter, större spel och vissa lägen i Kahoot+. LexiClash har en enda lärarplan: 7 dagar gratis med kort, sedan $9 i månaden för klasspel, obegränsat antal klasser, klassanalys, utskrivbara rapporter och lugnt läge. Eleverna spelar alltid gratis.' },
      { title: 'En enda publicerad gräns', desc: 'Kahoot! Go Free visar Participant limit 40 i plantabellen och ”Go up to 10” i FAQ på samma sida (kahoot.com/schools/plans). LexiClash rymmer upp till 50 elever i ett klasspel, och plansidan säger samma sak.' },
      { title: 'Inbyggda ordlistor på flera språk', desc: 'För engelska som främmande språk, hebreiska och tvåspråkiga spanska klassrum har LexiClash fullständiga ordlistor på 6 språk. I Kahoot kan du skriva frågor på det språk du undervisar i.' },
      { title: 'Ordduell 1 mot 1', desc: 'Para ihop eleverna i korta ordstrider med listan du undervisar om.' },
      { title: 'Lite att förbereda', desc: 'Välj en inbyggd ordlista eller klistra in veckans ord och dela koden. Du behöver inte skriva några frågor.' },
      { title: 'Klasspel utan reklam', desc: 'Eleverna ser aldrig reklam i ett klasspel i LexiClash.' },
    ],
    kahootWinsTitle: 'När Kahoot fortfarande vinner',
    kahootWins:
      'Kahoot är byggt för allmänbildning, repetitionsquiz och presentationsstyrt lärande. Om målet är att testa eleverna på historiska fakta, naturvetenskapliga begrepp i frågeform eller flervalsrepetition i slutet av ett område är Kahoots format gjort för det. LexiClash passar bättre för stavning av ordförråd, igenkänning av språkmönster, träning i engelska som främmande språk och ordbildningsspel. De två kompletterar varandra: Kahoot för faktarepetition och LexiClash för ordförråds- och stavningsspel.',
    faqs: [
      { q: 'Är LexiClash ett gratis alternativ till Kahoot?', a: 'Delvis. Eleverna spelar alltid gratis, och ett vanligt flerspelarrum för upp till 50 spelare är gratis, utan konto och utan kort. Klassverktygen (klasspel med egna listor, läxor, rapporter) är gratis i 7 dagar med kort, sedan kostar Teacher Pro $9 i månaden tills du avslutar. Kahoot! Go Free är svårare att bedöma: plantabellen för skolor anger Participant limit 40, medan FAQ ”What are the participant limits per game?” på samma sida säger Go up to 10 (kahoot.com/schools/plans). Kahoot!+ höjer gränsen och lägger till fler funktioner; aktuella priser finns på kahoot.com.' },
      { q: 'Behöver eleverna konton i LexiClash?', a: 'Nej. Eleverna ansluter med en kod på 6 tecken och behöver inget konto. Kahoot fungerar på liknande sätt: man ansluter med PIN, länk eller QR-kod.' },
      { q: 'Är LexiClash som Kahoot?', a: 'Det är en annan kategori. Kahoot är en quizplattform: eleverna svarar på flervalsfrågor mot en gemensam timer, ofta visad på storbild. LexiClash är ett ordbildningsspel: eleverna letar efter ord i rutnät i Boggle-stil, anagram eller ordhjul. Använd det när målet är ordförråd, stavning eller språkträning.' },
      { q: 'Kan jag använda Kahoot-quiz i LexiClash?', a: 'Nej — det är olika format. Men du kan ladda upp dina ordlistor från vilken källa som helst (Quizlet-exporter, CSV, manuell inmatning) och använda dem i LexiClashs ordspel. För quiz med allmänbildning är Kahoot fortfarande rätt verktyg; för ord- och ordförrådsträning är LexiClash byggt för uppgiften.' },
      { q: 'Har LexiClash flerspelarläge för hela klassen?', a: 'Ja — LexiClash stöder upp till 50 elever per klassrumssession, alla i realtid. Klasspelen är gratis i 7 dagar med kort, sedan $9/mån. Kahoot! Go Free visar Participant limit 40 i plantabellen och ”Go up to 10” i FAQ på samma sida på kahoot.com/schools/plans; Kahoot!+ höjer gränsen.' },
      { q: 'Vad är deltagargränsen i Kahoot! Go Free — tabellen eller FAQ?', a: 'På kahoot.com/schools/plans anger kolumnen Go Free Participant limit 40, men FAQ ”What are the participant limits per game?” på samma sida svarar ”Go: Up to 10 participants per game.” LexiClash publicerar en enda gräns: upp till 50 elever i ett klasspel.' },
      { q: 'Hur fungerar det för engelska som andraspråk och språkklassrum?', a: 'LexiClash har inbyggda ordlistor för engelska, hebreiska (höger till vänster), spanska, svenska, japanska och ryska — så ordförrådsspelen fungerar naturligt på varje språk. I Kahoot kan du skriva frågor på vilket språk som helst.' },
      { q: 'Hur lång är en klassrumssession i LexiClash?', a: 'Så länge du behöver. Omgångarna är korta: en eller två räcker som uppvärmning eller avslutning, och du kan lägga till fler för en längre repetition.' },
    ],
    moreComparisons: [
      { title: 'LexiClash vs Quizlet', desc: 'Ordspel mot flashcards, med de verkliga priserna.' },
      { title: 'LexiClash vs Wordle', desc: 'Obegränsat spelande mot 1 pussel per dag' },
      { title: 'Bästa ordspelen 2026', desc: 'Komplett jämförelseguide' },
    ],
    tryTitle: 'Testa före nästa lektion',
    tryBody:
      'Dela en kod, som i Kahoot, och spela ordspel i stället för ett quiz. Du kan prova ett provspel utan kort. Med din klass är det gratis i 7 dagar, sedan $9 i månaden.',
    tryCta: 'Prova ett klassrumsspel',
    breadcrumbPage: 'LexiClash vs Kahoot',
  },

  ja: {
    h1: 'Kahootは楽しいツールです。語彙学習なら、単語ゲームそのもののLexiClashがあります。',
    intro:
      'クイズ番組のような教室の盛り上がりはKahootの得意分野で、そこは本当によくできています。LexiClashは、語彙・スペル・言語練習のための単語づくりのゲームで、生徒が自分で単語を探し、組み立て、見分けます。生徒の登録は不要で、6言語のネイティブ辞書があります。先生はクラスで7日間無料、その後はTeacher Proが月$9です。開始にはカード登録が必要で、いつでも解約できます。',
    rows: [
      ['クラスで使う料金', '7日間無料、その後は月$9', '無料のGoプランは人数制限あり。Kahoot!+ は有料プラン'],
      ['生徒の登録不要', '✓ 6文字の参加コード', '✓ PINコード'],
      ['ゲームの種類', '単語づくり（Boggle／ホイール／アナグラム）', 'クイズ／選択式'],
      ['向いている用途', '語彙、スペル、英語学習（ESL）', '雑学、知識の確認、復習クイズ'],
      ['遊び方', 'クラス全員でライブ、1対1の対戦、宿題', 'クラス全員でライブ、チーム戦、ひとりでプレイ'],
      ['ネイティブ辞書つきの6言語', '✓ EN/HE/SV/JA/ES/RU', '問題文はどの言語でも可。辞書はなし'],
      ['カリキュラムに合わせた内容', '✓ 単語リスト', '✓ クイズの問題'],
      ['クラスの分析', 'Teacher Pro（月9ドル）', '基本レポートは無料。詳しい機能はKahoot!+'],
      ['モバイル＋ブラウザ', '各種ブラウザとAndroidアプリ', 'アプリ＋ウェブ'],
      ['クラス全員での同時プレイ', '✓ 最大50人', 'Go Free：表では40／FAQでは10'],
      ['1ゲームの参加人数上限（公表値）', 'クラスゲーム1回につき50人', 'Go Free：表は40、FAQは10（kahoot.com/schools/plans）'],
      ['始め方', '単語リストを選ぶか貼り付ける', 'kahootを選ぶか作る'],
    ],
    pricingNote:
      '2027年1月1日確認：Kahoot! Go Freeはプラン表でParticipant limit 40と記載されていますが、同じページのFAQではGo up to 10とされています（kahoot.com/schools/plans）。Kahoot+の各プランで上限は上がります。LexiClashはクラスゲームに最大50人、カード登録で7日間無料、その後は月$9です。',
    beatsTitle: 'LexiClashがKahootより向いている場面',
    beats: [
      { title: 'クイズではなく単語ゲーム', desc: '語彙・スペル・言語練習では、A/B/C/Dから選ぶのではなく、単語を見つけ、組み立て、見分ける力が必要です。' },
      { title: 'ひとつの料金ですべて', desc: 'Kahootには無料プランがあり、詳しいレポート、大人数のゲーム、一部のモードはKahoot+に含まれます。LexiClashの先生向けプランは1つだけです。カード登録で7日間無料、その後は月$9で、クラスゲーム、クラス数無制限、分析、印刷できるレポート、落ち着いたモードが使えます。生徒はいつでも無料で遊べます。' },
      { title: '人数上限が1つだけ', desc: 'Kahoot! Go Freeは、プラン表ではParticipant limit 40、同じページのFAQでは「Go up to 10」と書かれています（kahoot.com/schools/plans）。LexiClashはクラスゲームに最大50人で、プランページの記載も同じです。' },
      { title: 'ネイティブ辞書で多言語に対応', desc: '英語学習（ESL/EFL）、ヘブライ語の没入授業、スペイン語のバイリンガル学級でも、LexiClashには6言語の完全な辞書があります。Kahootでは、教えている言語で問題を書けます。' },
      { title: '1対1の語彙バトル', desc: 'いま教えている単語リストを使って、生徒どうしが短い単語対決をします。' },
      { title: '準備はほとんど不要', desc: '組み込みの単語リストを選ぶか、今週の単語を貼り付けて、コードを共有するだけです。問題を作る必要はありません。' },
      { title: '広告のないクラスゲーム', desc: 'LexiClashのクラスゲームで、生徒に広告が表示されることはありません。' },
    ],
    kahootWinsTitle: 'それでもKahootが強い場面',
    kahootWins:
      'Kahootは、雑学、復習クイズ、プレゼン中心の授業のために作られています。歴史の知識、問題形式の理科用語、単元末の選択式の復習などを出題したいなら、Kahootの形式はまさにそのためのものです。LexiClashは、語彙のスペル、言語パターンの認識、ESL/EFLの練習、単語づくりのゲームに向いています。知識の復習にはKahoot、語彙とスペルのゲームにはLexiClashと、使い分けるのもおすすめです。',
    faqs: [
      { q: 'LexiClashはKahootの無料の代わりになりますか？', a: '一部は無料です。生徒はいつでも無料で遊べ、通常のマルチプレイルーム（最大50人）もアカウントやカードなしで無料です。クラス向けの機能（自分の単語リストでのクラスゲーム、宿題、レポート）はカード登録で7日間無料、その後は解約するまでTeacher Proが月$9です。Kahoot! Go Freeは人数の見積もりが難しく、学校向けプラン表ではParticipant limit 40ですが、同じページのFAQ「What are the participant limits per game?」ではGo up to 10とあります（kahoot.com/schools/plans）。Kahoot!+では上限が上がり、機能も増えます。最新の料金はkahoot.comにあります。' },
      { q: 'LexiClashでは生徒のアカウントが必要ですか？', a: 'いいえ。生徒は6文字のコードで参加します。アカウントは不要です。Kahootも似た仕組みで、PIN、リンク、QRコードで参加します。' },
      { q: 'LexiClashはKahootと似ていますか？', a: '種類が違います。Kahootはクイズ番組型のプラットフォームで、生徒が共通のタイマーのもと、多くは画面に映した選択式の問題に答えます。LexiClashは単語づくりのゲームで、Boggle風のマス目、アナグラム、ワードホイールから単語を探します。語彙、スペル、言語練習が目的のときに使ってください。' },
      { q: 'Kahootのクイズを LexiClash で使えますか？', a: 'いいえ、形式が違うため使えません。ただし、語彙リストはどこで作ったもの（Quizletの書き出し、CSV、手入力）でもアップロードして、LexiClashの単語ゲームで使えます。雑学型のクイズにはこれからもKahootが適しており、単語や語彙の練習にはLexiClashが専用に作られています。' },
      { q: 'LexiClashはクラス全員で対戦できますか？', a: 'はい。1回の授業で最大50人がリアルタイムで一緒に遊べます。クラスゲームはカード登録で7日間無料、その後は月$9です。Kahoot! Go Freeは、kahoot.com/schools/plansのプラン表でParticipant limit 40、同じページのFAQで「Go up to 10」と書かれています。Kahoot!+では上限が上がります。' },
      { q: 'Kahoot! Go Freeの参加人数の上限は、表とFAQのどちらが正しいのですか？', a: 'kahoot.com/schools/plansのGo Free欄にはParticipant limit 40とありますが、同じページのFAQ「What are the participant limits per game?」には「Go: Up to 10 participants per game.」と答えが出ています。LexiClashが公表している上限は1つだけで、クラスゲーム1回につき最大50人です。' },
      { q: '英語学習（ESL）や語学の授業ではどうですか？', a: 'LexiClashには、英語、ヘブライ語（右から左）、スペイン語、スウェーデン語、日本語、ロシア語の辞書が組み込まれているので、語彙ゲームはどの言語でもそのまま使えます。Kahootでは問題文をどの言語でも書けます。' },
      { q: 'LexiClashの授業は何分くらいですか？', a: '必要な長さに調整できます。1ラウンドは短いので、ウォームアップや授業の最後には1〜2ラウンド、長めの復習ならラウンドを追加してください。' },
    ],
    moreComparisons: [
      { title: 'LexiClash と Quizlet の比較', desc: '単語ゲームとフラッシュカードを、実際の料金で比べます。' },
      { title: 'LexiClash と Wordle の比較', desc: '無制限に遊べるか、1日1問か' },
      { title: '2026年のおすすめ単語ゲーム', desc: 'まとめて比べられる総合ガイド' },
    ],
    tryTitle: '次の授業の前に試してみましょう',
    tryBody:
      'Kahootと同じようにコードを共有し、クイズの代わりに単語ゲームで遊びます。サンプルゲームはカードなしで試せます。クラスで使う場合は7日間無料、その後は月$9です。',
    tryCta: 'クラス用ゲームを試す',
    breadcrumbPage: 'LexiClash と Kahoot の比較',
  },

  ru: {
    h1: 'Kahoot — это весело. Для словарного запаса есть LexiClash: настоящая игра в слова.',
    intro:
      'Kahoot владеет атмосферой викторины в классе, и у них это отлично получается. Для словарного запаса, правописания и языковой практики есть LexiClash — игра на составление слов, где ученики сами ищут, собирают и узнают слова. Ученикам не нужна регистрация, а родные словари есть для шести языков. Учитель получает 7 бесплатных дней с классом, затем Teacher Pro стоит $9 в месяц. Для начала нужна карта, отменить можно в любой момент.',
    rows: [
      ['Цена игры с классом', '7 дней бесплатно, затем $9/мес.', 'Бесплатный план Go с лимитом игроков; платные планы Kahoot!+'],
      ['Без регистрации учеников', '✓ Код входа из 6 символов', '✓ PIN-код'],
      ['Тип игры', 'Составление слов (Boggle / колесо / анаграммы)', 'Викторина / выбор ответа'],
      ['Лучше всего подходит для', 'Словарного запаса, правописания, изучения английского', 'Викторин, запоминания фактов, проверочных тестов'],
      ['Как можно играть', 'Всем классом вживую, дуэли 1 на 1, домашние задания', 'Всем классом вживую, командами, в одиночку'],
      ['6 языков с родными словарями', '✓ EN/HE/SV/JA/ES/RU', 'Текст вопросов на любом языке; словарей нет'],
      ['Свой учебный материал', '✓ Списки слов', '✓ Вопросы викторины'],
      ['Аналитика класса', 'Teacher Pro (9 $/мес.)', 'Базовые отчёты бесплатно; больше в Kahoot!+'],
      ['Мобильное приложение и браузер', 'Любой браузер и приложение для Android', 'Приложения и веб'],
      ['Мультиплеер для всего класса', '✓ До 50 учеников', 'Go Free: 40 в таблице / 10 в FAQ'],
      ['Игроков в одной игре (как опубликовано)', '50 в игре с классом', 'Go Free: 40 в таблице против 10 в FAQ (kahoot.com/schools/plans)'],
      ['Как начать', 'Выбрать или вставить список слов', 'Выбрать или создать кахут'],
    ],
    pricingNote:
      'Проверено 1 января 2027 года: в таблице планов Kahoot! Go Free указано Participant limit 40, а в FAQ на той же странице — Go up to 10 (kahoot.com/schools/plans); тарифы Kahoot+ поднимают лимит. LexiClash: до 50 учеников в игре с классом, 7 дней бесплатно с картой, затем $9/мес.',
    beatsTitle: 'Когда LexiClash лучше Kahoot',
    beats: [
      { title: 'Словесные игры, а не викторины', desc: 'Для словарного запаса, правописания и языковой практики ученикам нужно находить, собирать и узнавать слова, а не выбирать между А/Б/В/Г.' },
      { title: 'Одна цена за всё', desc: 'У Kahoot есть бесплатный план, а расширенные отчёты, большие игры и некоторые режимы доступны в Kahoot+. У LexiClash один план для учителя: 7 дней бесплатно с картой, затем $9 в месяц за игры с классом, неограниченное число классов, аналитику, отчёты для печати и спокойный режим. Ученики всегда играют бесплатно.' },
      { title: 'Один опубликованный лимит', desc: 'В Kahoot! Go Free в таблице планов указано Participant limit 40, а в FAQ на той же странице — «Go up to 10» (kahoot.com/schools/plans). LexiClash вмещает до 50 учеников в игре с классом, и на странице планов указано то же самое.' },
      { title: 'Родные словари на нескольких языках', desc: 'Для изучения английского (ESL/EFL), уроков иврита и двуязычных классов испанского в LexiClash есть полные словари на 6 языках. В Kahoot можно писать вопросы на любом языке, который вы преподаёте.' },
      { title: 'Словарные дуэли 1 на 1', desc: 'Объединяйте учеников в пары для коротких словесных поединков по списку, который вы проходите.' },
      { title: 'Почти без подготовки', desc: 'Выберите встроенный список или вставьте слова этой недели и поделитесь кодом. Писать вопросы не нужно.' },
      { title: 'Игры с классом без рекламы', desc: 'Ученики никогда не видят рекламу в игре LexiClash с классом.' },
    ],
    kahootWinsTitle: 'Когда Kahoot по-прежнему лучше',
    kahootWins:
      'Kahoot создан для викторин, проверочных тестов и обучения вокруг презентации. Если цель — проверить знание исторических фактов, научных терминов в форме вопроса или повторить тему в конце раздела с выбором ответа, формат Kahoot создан именно для этого. LexiClash лучше подходит для правописания слов, распознавания языковых закономерностей, практики ESL/EFL и игр на составление слов. Сервисы хорошо дополняют друг друга: Kahoot для повторения фактов, LexiClash для игр на словарный запас и правописание.',
    faqs: [
      { q: 'Является ли LexiClash бесплатной альтернативой Kahoot?', a: 'Частично. Ученики всегда играют бесплатно, и обычная многопользовательская комната до 50 игроков тоже бесплатна: без аккаунта и без карты. Инструменты для класса (игры со своими списками, домашние задания, отчёты) бесплатны 7 дней с картой, затем Teacher Pro стоит $9 в месяц, пока вы его не отмените. Kahoot! Go Free оценить сложнее: в таблице планов для школ указано Participant limit 40, а в FAQ «What are the participant limits per game?» на той же странице — Go up to 10 (kahoot.com/schools/plans). Планы Kahoot!+ повышают лимит и добавляют функции; актуальные цены есть на kahoot.com.' },
      { q: 'Нужны ли ученикам аккаунты в LexiClash?', a: 'Нет. Ученики входят по коду из 6 символов, аккаунт не нужен. В Kahoot похоже: вход по PIN-коду, ссылке или QR-коду.' },
      { q: 'LexiClash похож на Kahoot?', a: 'Это другая категория. Kahoot — платформа для викторин: ученики отвечают на вопросы с вариантами ответа под общий таймер, чаще всего на экране проектора. LexiClash же игра на составление слов: ученики ищут слова на сетках в стиле Boggle, в анаграммах или на колёсах слов. Берите её, если нужны словарный запас, правописание или языковая практика.' },
      { q: 'Можно ли использовать викторины Kahoot в LexiClash?', a: 'Нет — форматы разные. Но можно загрузить списки слов из любого источника (экспорт из Quizlet, CSV, ручной ввод) и использовать их в словесных играх LexiClash. Для викторин на эрудицию Kahoot остаётся подходящим инструментом; для практики слов и словарного запаса LexiClash создан специально.' },
      { q: 'Есть ли в LexiClash мультиплеер для всего класса?', a: 'Да, LexiClash поддерживает до 50 учеников в одной сессии класса, все играют в реальном времени. Игры с классом бесплатны 7 дней с картой, затем $9/мес. В Kahoot! Go Free в таблице планов указано Participant limit 40, а в FAQ на той же странице kahoot.com/schools/plans — «Go up to 10»; планы Kahoot!+ повышают лимит.' },
      { q: 'Какой лимит участников у Kahoot! Go Free — по таблице или по FAQ?', a: 'На kahoot.com/schools/plans в столбце Go Free указано Participant limit 40, но FAQ «What are the participant limits per game?» на той же странице отвечает: «Go: Up to 10 participants per game.» LexiClash публикует один лимит: до 50 учеников в игре с классом.' },
      { q: 'А как насчёт классов английского и языковых занятий?', a: 'В LexiClash встроены словари английского, иврита (справа налево), испанского, шведского, японского и русского, поэтому игры на словарный запас работают на каждом языке как родные. В Kahoot вопросы можно писать на любом языке.' },
      { q: 'Сколько длится сессия в классе LexiClash?', a: 'Сколько нужно. Раунды короткие: одного-двух хватает для разминки или конца урока, а для долгого повторения можно добавить ещё.' },
    ],
    moreComparisons: [
      { title: 'LexiClash и Quizlet', desc: 'Словесные игры и карточки, с реальными ценами.' },
      { title: 'LexiClash и Wordle', desc: 'Игра без ограничений и одна загадка в день' },
      { title: 'Лучшие словесные игры 2026', desc: 'Полное руководство по сравнению' },
    ],
    tryTitle: 'Попробуйте до следующего урока',
    tryBody:
      'Поделитесь кодом, как в Kahoot, и играйте в слова вместо викторины. Пробную игру можно сыграть без карты. С классом: 7 дней бесплатно, затем $9 в месяц.',
    tryCta: 'Попробовать игру для класса',
    breadcrumbPage: 'LexiClash и Kahoot',
  },
};

export const copies: Record<Locale, KahootPageCopy> = Object.fromEntries(
  (Object.keys(pageCopy) as Locale[]).map((l) => [l, { ...vsCommonCopy[l], ...pageCopy[l] }]),
) as Record<Locale, KahootPageCopy>;

export { resolveVsLocale } from '@/lib/seo/vsCommonCopy';
