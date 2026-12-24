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
    ['Words found and missed, quiz answers, time played', 'For the class report and practice', 'The teacher, and a parent if the teacher shares a report link'],
    ['Country', 'Stored with the player profile when the student joins', 'Us'],
    ['A random account ID', 'To keep a student’s progress together', 'Us and the services listed below'],
  ],
  sharedTitle: 'Who else is involved',
  shared: [
    { title: 'No ads', body: 'Teacher, student and classroom pages don’t load ads, and neither does a game linked to a class. We don’t sell student data.' },
    { title: 'Services that run the app', body: 'Supabase keeps the database and accounts. Sentry receives error reports, which can include the player’s username. PostHog, hosted in the EU, and Google Analytics count use of the app.' },
    { title: 'Screen recordings', body: 'Growth Radar records some visits so we can find bugs. On class pages every word on screen is replaced with stars. Recordings are deleted after 30 days. In the EU, UK and Switzerland they start only after consent. Elsewhere they run unless analytics cookies are turned off.' },
    { title: 'Students who sign in', body: 'Signing in is optional. A student who uses Google or Discord also shares their name, email and profile picture with us. With a class code, none of that is needed.' },
  ],
  deleteTitle: 'How to delete student data',
  deleteIntro: 'Read the second step before you rely on the first.',
  deleteSteps: [
    { title: 'The teacher removes the student or the class', body: 'The student leaves the class list straight away. Practice records and the random account can still remain in our database.' },
    { title: 'Write to us for full deletion', body: `Email ${STUDENT_DATA_CONTACT} with the teacher’s account email and the class name. We’ll delete the remaining records and tell you when it’s done.` },
  ],
  gapsTitle: 'What we don’t have',
  gapsIntro: 'If one of these is a requirement for your school, it’s better to know now.',
  gaps: [
    { title: 'No outside certification', body: 'We hold no privacy or security seal, and no SOC 2 or ISO 27001 report.' },
    { title: 'No independent accessibility audit', body: 'The app has settings for less motion, no sound, higher contrast and larger text. Nobody outside has tested it against WCAG.' },
    { title: 'No automatic deletion date', body: 'Class records stay until someone asks us to delete them.' },
    { title: 'No single sign-on or school admin panel', body: 'Each teacher manages their own classes.' },
  ],
  faqTitle: 'Questions privacy leads ask',
  faqs: [
    { q: 'Do students need an email address or a password?', a: 'No. They type a class code and a display name.' },
    { q: 'Should students use their full name?', a: 'No. A first name or nickname works, as long as the teacher can recognise it.' },
    { q: 'Will you sign our data agreement?', a: 'Send it to us before you buy. We’ll read it and tell you which parts we can meet and which we can’t.' },
    { q: 'What can a parent see?', a: 'Only what the teacher shares. A report link shows the student’s name, class, teacher, time played, accuracy and words to practise. Links expire after 30 days.' },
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
    ['מילים שנמצאו ושהוחמצו, תשובות בחידון, זמן משחק', 'לדוח הכיתה ולתרגול', 'המורה, וגם הורה אם המורה שיתף קישור לדוח'],
    ['מדינה', 'נשמרת בפרופיל השחקן כשהתלמיד מצטרף', 'אנחנו'],
    ['מזהה חשבון אקראי', 'כדי לשמור את ההתקדמות של התלמיד במקום אחד', 'אנחנו והשירותים שמפורטים למטה'],
  ],
  sharedTitle: 'מי עוד מעורב',
  shared: [
    { title: 'בלי פרסומות', body: 'בעמודי המורה, התלמיד והכיתה לא נטענות פרסומות, וגם לא במשחק ששייך לכיתה. אנחנו לא מוכרים נתוני תלמידים.' },
    { title: 'שירותים שמפעילים את האפליקציה', body: 'Supabase מחזיק את מסד הנתונים והחשבונות. Sentry מקבל דיווחי שגיאות, שיכולים לכלול את שם המשתמש של השחקן. PostHog, שמאוחסן באיחוד האירופי, ו-Google Analytics סופרים את השימוש באפליקציה.' },
    { title: 'הקלטות מסך', body: 'Growth Radar מקליט חלק מהביקורים כדי שנוכל למצוא תקלות. בעמודי הכיתה כל מילה על המסך מוחלפת בכוכביות. ההקלטות נמחקות אחרי 30 יום. באיחוד האירופי, בבריטניה ובשווייץ הן מתחילות רק אחרי הסכמה. בשאר העולם, כולל ישראל, הן פועלות כל עוד לא מכבים את עוגיות האנליטיקה.' },
    { title: 'תלמידים שמתחברים לחשבון', body: 'אין חובה להתחבר. תלמיד שמתחבר עם Google או Discord משתף איתנו גם שם, אימייל ותמונת פרופיל. עם קוד כיתה אין צורך בכל אלה.' },
  ],
  deleteTitle: 'איך מוחקים נתוני תלמידים',
  deleteIntro: 'כדאי לקרוא את השלב השני לפני שמסתמכים על הראשון.',
  deleteSteps: [
    { title: 'המורה מסיר את התלמיד או מוחק את הכיתה', body: 'התלמיד יורד מיד מרשימת הכיתה. רשומות התרגול והחשבון האקראי עדיין עשויים להישאר במסד הנתונים שלנו.' },
    { title: 'כותבים לנו למחיקה מלאה', body: `שולחים מייל ל-${STUDENT_DATA_CONTACT} עם האימייל של חשבון המורה ושם הכיתה. נמחק את מה שנשאר ונעדכן כשזה נעשה.` },
  ],
  gapsTitle: 'מה אין לנו',
  gapsIntro: 'אם אחד מאלה הוא תנאי אצלכם, עדיף לדעת עכשיו.',
  gaps: [
    { title: 'אין אישור של גוף חיצוני', body: 'אין לנו תו תקן לפרטיות או לאבטחה, ואין דוח SOC 2 או ISO 27001.' },
    { title: 'אין בדיקת נגישות חיצונית', body: 'יש הגדרות להפחתת תנועה, השתקה, ניגודיות גבוהה וטקסט גדול. אף גורם חיצוני לא בדק את האפליקציה מול תקן WCAG.' },
    { title: 'אין מועד מחיקה אוטומטי', body: 'נתוני הכיתה נשמרים עד שמבקשים מאיתנו למחוק אותם.' },
    { title: 'אין כניסה עם חשבון בית הספר ואין לוח ניהול', body: 'כל מורה מנהל את הכיתות שלו.' },
  ],
  faqTitle: 'שאלות של אחראי פרטיות',
  faqs: [
    { q: 'התלמידים צריכים אימייל או סיסמה?', a: 'לא. הם מקלידים קוד כיתה ושם תצוגה.' },
    { q: 'כדאי שתלמידים ירשמו שם מלא?', a: 'לא. שם פרטי או כינוי מספיקים, כל עוד המורה מזהה אותם.' },
    { q: 'תחתמו על הסכם הגנת הפרטיות שלנו?', a: 'שלחו לנו אותו לפני הרכישה. נקרא ונגיד לכם באילו סעיפים אנחנו עומדים ובאילו לא.' },
    { q: 'מה הורה יכול לראות?', a: 'רק מה שהמורה משתף. בקישור לדוח מופיעים שם התלמיד, הכיתה, המורה, זמן המשחק, הדיוק והמילים לתרגול. הקישור פג אחרי 30 יום.' },
    { q: 'מי מפעיל את LexiClash?', a: 'אוהד פישר, עסק עצמאי בישראל. שאלות על נתוני תלמידים מגיעות ישר למי שבונה את האפליקציה.' },
  ],
  closingTitle: 'חסר לכם משהו לבדיקה?',
  policyLink: 'למדיניות הפרטיות המלאה',
};

export function getStudentDataContent(locale: string): StudentDataContent {
  return locale === 'he' ? HE : EN;
}
