// Written for the person who checks an app before a school pays for it. Every line states what the
// code does today, gaps included; change a line together with the behaviour it describes.

export interface StudentDataContent {
  metaTitle: string;
  metaDescription: string;
  breadcrumb: string;
  heroTag: string;
  heroH1: string;
  heroHighlight: string;
  heroLead: string;
  heroCta: string;
  heroCtaSecondary: string;
  storedTitle: string;
  storedIntro: string;
  storedColumns: string[];
  stored: string[][];
  sharedTitle: string;
  shared: { title: string; body: string }[];
  deleteTitle: string;
  deleteIntro: string;
  deleteSteps: { title: string; body: string }[];
  gapsTitle: string;
  gapsIntro: string;
  gaps: { title: string; body: string }[];
  faqTitle: string;
  faqs: { q: string; a: string }[];
  closingTitle: string;
  policyLink: string;
}

export const STUDENT_DATA_CONTACT = 'lexiclash.game@gmail.com';

const EN: StudentDataContent = {
  metaTitle: 'Student data in LexiClash: what we store and how to delete it',
  metaDescription:
    'For school privacy and IT leads: what LexiClash stores when a student joins a class, who can see it, which services run, how to delete it, and what we do not have yet.',
  breadcrumb: 'Student data',
  heroTag: 'For school privacy & IT leads',
  heroH1: 'What we store about your students,',
  heroHighlight: 'and what we don’t have yet.',
  heroLead:
    'Students join a class with a code and a display name. We don’t ask them for an email or a password, and class pages have no ads. The rest of this page is the detail you need to approve or refuse us.',
  heroCta: 'Ask a question or get a quote',
  heroCtaSecondary: 'How to delete data',
  storedTitle: 'What is stored',
  storedIntro: 'This is what we keep when a student joins with a class code, without signing in.',
  storedColumns: ['What', 'Why', 'Who sees it'],
  stored: [
    ['Display name and avatar', 'So the teacher and classmates know who is playing. A first name or nickname is enough.', 'The teacher and the class'],
    ['Class and the time they joined', 'To keep the class list', 'The teacher'],
    ['Words found and missed, quiz answers, time played', 'For the class report and practice', 'The teacher. Classmates see scores and words during a live game. A parent sees a summary if the teacher shares a link'],
    ['Country', 'Saved with the player profile. We work it out from the IP address', 'Us and the services listed below'],
    ['A random account ID', 'To keep a student’s progress together', 'Us and the services listed below'],
    ['IP address, browser, device and pages opened', 'To run the app, count visits and fix errors', 'Us and the services listed below'],
  ],
  sharedTitle: 'Who else is involved',
  shared: [
    { title: 'No ads', body: 'Teacher, student and classroom pages don’t load ads, and neither does a game linked to a class. We don’t sell student data.' },
    { title: 'Services that run the app', body: 'Railway hosts the app, and Supabase keeps the database and accounts. Sentry receives error reports, which can include the player’s username. PostHog, hosted in the EU, and Google Analytics count use of the app.' },
    { title: 'No recording of student screens', body: 'We record some visits elsewhere on the site to find bugs. Growth Radar and PostHog stop when a student, join, parent report or class game screen opens. Teacher screens can be recorded, with the words replaced by stars, and recordings are deleted after 30 days. LogRocket never starts on a class page, but a recording that began on another page with consent can continue there.' },
    { title: 'Country lookup', body: 'To find the country, our server sends the IP address to ip-api.com. No name or class goes with it.' },
    { title: 'Games outside the class', body: 'The rest of LexiClash is a public game with ads and leaderboards. A student who plays there can appear on a public leaderboard under their display name.' },
    { title: 'Students who sign in', body: 'Signing in is optional. A student who uses Google or Discord also shares their name, email and profile picture with us. With a class code, none of that is needed.' },
  ],
  deleteTitle: 'How to delete student data',
  deleteIntro: 'The teacher can do this in the app, on any plan. It happens straight away and can’t be undone.',
  deleteSteps: [
    { title: 'One student or the whole class', body: 'Open the class, choose to remove the student or delete the class, and tick “Also delete their records”. Without the tick, the student only leaves the class list and the records stay.' },
    { title: 'What goes', body: 'Practice and game records for that class, the class seat, and the guest account with its display name, unless the student is also in another class. A student who signed in keeps their own account and can delete it in Settings.' },
    { title: 'What we delete on our own', body: 'A guest account nobody has used for 12 months is deleted, with its display name, practice, game and class records. That includes students who already left the class list.' },
    { title: 'What to ask us for', body: `Email ${STUDENT_DATA_CONTACT} about students who already left the list, students who came back on another device, or usage events held by the services above. Those events carry the random account ID, not the display name.` },
  ],
  gapsTitle: 'What we don’t have',
  gapsIntro: 'If one of these is a requirement for your school, it’s better to know now.',
  gaps: [
    { title: 'No outside certification', body: 'We hold no privacy or security seal, and no SOC 2 or ISO 27001 report.' },
    { title: 'No independent accessibility audit', body: 'The app has settings for less motion, no sound, higher contrast and larger text. Nobody outside has tested it against WCAG.' },
    { title: 'No automatic deletion for signed-in students', body: 'A student who signed in keeps their account and class records until they, the teacher or a parent has them deleted. Only guest accounts expire.' },
    { title: 'No single sign-on or school admin panel', body: 'Each teacher manages their own classes.' },
  ],
  faqTitle: 'Questions privacy leads ask',
  faqs: [
    { q: 'Do students need an email address or a password?', a: 'No. They type a class code and a display name.' },
    { q: 'Should students use their full name?', a: 'No. A first name or nickname works, as long as the teacher can recognise it.' },
    { q: 'Who is responsible for parental consent?', a: 'Where the law lets a school agree for parents, that covers classroom use only. We stay responsible for our own duties under children’s privacy laws. A school or parent can ask us to show, correct or delete a student’s data, or to stop collecting it.' },
    { q: 'Will you sign our data agreement?', a: 'Send it to us before you buy. We’ll read it and tell you which parts we can meet and which we can’t.' },
    { q: 'What can a parent see?', a: 'Only what the teacher shares. A report link shows the student’s name, class, teacher, progress and words to practise. Links expire after 30 days.' },
    { q: 'Who runs LexiClash?', a: 'Ohad Fisher, a sole proprietor in Israel. Questions about student data go straight to the person who builds the app.' },
  ],
  closingTitle: 'Something missing for your review?',
  policyLink: 'Read the full privacy policy',
};

const HE: StudentDataContent = {
  metaTitle: 'נתוני תלמידים ב-LexiClash: מה נשמר ואיך מוחקים',
  metaDescription:
    'לאחראי פרטיות ומחשוב בבתי ספר: מה LexiClash שומר כשתלמיד מצטרף לכיתה, מי רואה את זה, אילו שירותים פועלים, איך מוחקים ומה עדיין אין לנו.',
  breadcrumb: 'נתוני תלמידים',
  heroTag: 'לאחראי פרטיות ומחשוב בבית הספר',
  heroH1: 'מה אנחנו שומרים על התלמידים שלכם,',
  heroHighlight: 'ומה עדיין אין לנו.',
  heroLead:
    'תלמידים מצטרפים לכיתה עם קוד ושם תצוגה. אנחנו לא מבקשים מהם אימייל או סיסמה, ואין פרסומות בעמודי הכיתה. בהמשך העמוד נמצא כל מה שצריך כדי לאשר אותנו או לסרב.',
  heroCta: 'שאלה או הצעת מחיר',
  heroCtaSecondary: 'איך מוחקים נתונים',
  storedTitle: 'מה נשמר',
  storedIntro: 'זה מה שאנחנו שומרים כשתלמיד מצטרף עם קוד כיתה, בלי להתחבר לחשבון.',
  storedColumns: ['מה', 'למה', 'מי רואה'],
  stored: [
    ['שם תצוגה ודמות', 'כדי שהמורה והכיתה ידעו מי משחק. שם פרטי או כינוי מספיקים.', 'המורה והכיתה'],
    ['הכיתה ומועד ההצטרפות', 'כדי לנהל את רשימת הכיתה', 'המורה'],
    ['מילים שנמצאו ושהוחמצו, תשובות בחידון, זמן משחק', 'לדוח הכיתה ולתרגול', 'המורה. בזמן משחק חי גם הכיתה רואה ניקוד ומילים. הורה רואה סיכום אם המורה שיתף קישור'],
    ['מדינה', 'נשמרת בפרופיל השחקן. אנחנו מזהים אותה לפי כתובת ה-IP', 'אנחנו והשירותים שמפורטים למטה'],
    ['מזהה חשבון אקראי', 'כדי לשמור את ההתקדמות של התלמיד במקום אחד', 'אנחנו והשירותים שמפורטים למטה'],
    ['כתובת IP, דפדפן, מכשיר והעמודים שנפתחו', 'כדי להפעיל את האפליקציה, לספור ביקורים ולתקן תקלות', 'אנחנו והשירותים שמפורטים למטה'],
  ],
  sharedTitle: 'מי עוד מעורב',
  shared: [
    { title: 'בלי פרסומות', body: 'בעמודי המורה, התלמיד והכיתה לא נטענות פרסומות, וגם לא במשחק ששייך לכיתה. אנחנו לא מוכרים נתוני תלמידים.' },
    { title: 'שירותים שמפעילים את האפליקציה', body: 'האפליקציה מתארחת ב-Railway, ומסד הנתונים והחשבונות נמצאים ב-Supabase. Sentry מקבל דיווחי שגיאות, שיכולים לכלול את שם המשתמש של השחקן. PostHog, שמאוחסן באיחוד האירופי, ו-Google Analytics סופרים את השימוש באפליקציה.' },
    { title: 'מסכי תלמידים לא מוקלטים', body: 'אנחנו מקליטים חלק מהביקורים בשאר האתר כדי למצוא תקלות. Growth Radar ו-PostHog נעצרים כשנפתח מסך של תלמיד, הצטרפות, דוח להורים או משחק כיתה. מסכי מורה יכולים להיות מוקלטים, כשהמילים מוחלפות בכוכביות, וההקלטות נמחקות אחרי 30 יום. LogRocket לא מתחיל להקליט בעמוד כיתה, אבל הקלטה שהתחילה בעמוד אחר בהסכמה יכולה להימשך בו.' },
    { title: 'זיהוי המדינה', body: 'כדי לזהות את המדינה, השרת שלנו שולח את כתובת ה-IP לשירות ip-api.com. השם והכיתה לא נשלחים.' },
    { title: 'משחקים מחוץ לכיתה', body: 'שאר LexiClash הוא משחק ציבורי עם פרסומות וטבלאות שיאים. תלמיד שמשחק שם יכול להופיע בטבלה ציבורית עם שם התצוגה שלו.' },
    { title: 'תלמידים שמתחברים לחשבון', body: 'אין חובה להתחבר. תלמיד שמתחבר עם Google או Discord משתף איתנו גם שם, אימייל ותמונת פרופיל. עם קוד כיתה אין צורך בכל אלה.' },
  ],
  deleteTitle: 'איך מוחקים נתוני תלמידים',
  deleteIntro: 'המורה יכול לעשות את זה באפליקציה, בכל מסלול. המחיקה מיידית ואי אפשר לשחזר.',
  deleteSteps: [
    { title: 'תלמיד אחד או כל הכיתה', body: 'פותחים את הכיתה, בוחרים להסיר את התלמיד או למחוק את הכיתה, ומסמנים את האפשרות למחוק גם את הנתונים. בלי הסימון התלמיד רק יורד מהרשימה, והרשומות נשארות.' },
    { title: 'מה נמחק', body: 'רשומות התרגול והמשחק של הכיתה, המקום בכיתה, וחשבון האורח עם שם התצוגה, אלא אם התלמיד נמצא גם בכיתה אחרת. תלמיד שנכנס עם חשבון משלו שומר עליו, ויכול למחוק אותו בהגדרות.' },
    { title: 'מה אנחנו מוחקים לבד', body: 'חשבון אורח שאף אחד לא השתמש בו 12 חודשים נמחק, יחד עם שם התצוגה ורשומות התרגול, המשחק והכיתה. זה כולל תלמידים שכבר ירדו מהרשימה.' },
    { title: 'במה פונים אלינו', body: `כותבים ל-${STUDENT_DATA_CONTACT} לגבי תלמידים שכבר ירדו מהרשימה, תלמידים שחזרו ממכשיר אחר, או נתוני שימוש ששמורים בשירותים שלמעלה. בנתונים האלה מופיע מזהה החשבון האקראי, לא שם התצוגה.` },
  ],
  gapsTitle: 'מה אין לנו',
  gapsIntro: 'אם אחד מאלה הוא תנאי אצלכם, עדיף לדעת עכשיו.',
  gaps: [
    { title: 'אין אישור של גוף חיצוני', body: 'אין לנו תו תקן לפרטיות או לאבטחה, ואין דוח SOC 2 או ISO 27001.' },
    { title: 'אין בדיקת נגישות חיצונית', body: 'יש הגדרות להפחתת תנועה, השתקה, ניגודיות גבוהה וטקסט גדול. אף גורם חיצוני לא בדק את האפליקציה מול תקן WCAG.' },
    { title: 'אין מחיקה אוטומטית לתלמידים שהתחברו', body: 'תלמיד שהתחבר עם חשבון שומר עליו ועל רשומות הכיתה עד שהתלמיד, המורה או ההורים מוחקים אותם. רק חשבונות אורח נמחקים מעצמם.' },
    { title: 'אין כניסה עם חשבון בית הספר ואין לוח ניהול', body: 'כל מורה מנהל את הכיתות שלו.' },
  ],
  faqTitle: 'שאלות של אחראי פרטיות',
  faqs: [
    { q: 'התלמידים צריכים אימייל או סיסמה?', a: 'לא. הם מקלידים קוד כיתה ושם תצוגה.' },
    { q: 'כדאי שתלמידים ירשמו שם מלא?', a: 'לא. שם פרטי או כינוי מספיקים, כל עוד המורה מזהה אותם.' },
    { q: 'מי אחראי להסכמת ההורים?', a: 'במקום שבו החוק מאפשר לבית הספר להסכים בשם ההורים, ההסכמה תקפה רק לשימוש בכיתה. האחריות לחובות שלנו לפי חוקי הפרטיות של ילדים נשארת שלנו. בית ספר או הורה יכולים לבקש לראות את נתוני התלמיד, לתקן או למחוק אותם, או שנפסיק לאסוף אותם.' },
    { q: 'תחתמו על הסכם הגנת הפרטיות שלנו?', a: 'שלחו לנו אותו לפני הרכישה. נקרא ונגיד לכם באילו סעיפים אנחנו עומדים ובאילו לא.' },
    { q: 'מה הורה יכול לראות?', a: 'רק מה שהמורה משתף. בקישור לדוח מופיעים שם התלמיד, הכיתה, המורה, ההתקדמות והמילים לתרגול. הקישור פג אחרי 30 יום.' },
    { q: 'מי מפעיל את LexiClash?', a: 'אוהד פישר, עצמאי מישראל. שאלות על נתוני תלמידים מגיעות ישר למי שבונה את האפליקציה.' },
  ],
  closingTitle: 'חסר לכם משהו לבדיקה?',
  policyLink: 'למדיניות הפרטיות המלאה',
};

export function getStudentDataContent(locale: string): StudentDataContent {
  return locale === 'he' ? HE : EN;
}
