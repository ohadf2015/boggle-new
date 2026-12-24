// Content for /education/for-principals -- the page a teacher sends to their principal or
// department head. Written for the person who signs the purchase, not the person who plays:
// what it is, what it costs, how it is paid, what is not built yet. English and Hebrew only
// (BODY_LOCALES in lib/seo/bodyLocales.ts); any other locale shows the English copy noindexed.
//
// Numbers come from lib/education/proFeatures.ts (P) and lib/education/pro/schoolPricing.ts so
// this page can never disagree with /education/for-schools or /teacher/upgrade. The school tier
// is quote-only: there is no public checkout for it, so the one school CTA is the quote form.
// Admin dashboards, cross-class analytics, curriculum libraries and SSO are roadmap, never
// advertised as included.

import { PRO_COPY_PARAMS as P } from '@/lib/education/proFeatures';
import { estimateSchoolAnnualUsd } from '@/lib/education/pro/schoolPricing';

export interface PrincipalFaq {
  q: string;
  a: string;
}

export interface PrincipalContent {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  breadcrumb: string;
  heroTag: string;
  heroH1: string;
  heroHighlight: string;
  heroLead: string;
  heroCta: string;
  heroCtaSecondary: string;
  /** `{name}` is the teacher who shared the page (sanitised, from the share link). */
  sharedBy: string;
  priceTitle: string;
  priceIntro: string;
  priceTiles: { title: string; body: string }[];
  whatTitle: string;
  what: { title: string; body: string }[];
  stepsTitle: string;
  steps: { title: string; body: string }[];
  dataTitle: string;
  dataBody: string;
  dataCta: string;
  roadmapTitle: string;
  roadmapBody: string;
  quoteTitle: string;
  quoteIntro: string;
  soloTitle: string;
  soloBody: string;
  soloCta: string;
  faqTitle: string;
  faqs: PrincipalFaq[];
  closingTitle: string;
  closingCta: string;
}

const FIVE = estimateSchoolAnnualUsd(P.schoolMin) ?? P.schoolMin * 49;

const EN: PrincipalContent = {
  metaTitle: `LexiClash for schools: from ${P.schoolPrice} per teacher / year | For principals`,
  metaDescription: `A one-page summary for principals and department heads: LexiClash Education runs live classroom word games and class reports. Schools & departments from ${P.schoolPrice} per teacher per year for ${P.schoolMin}+ teachers (about $${FIVE} a year for ${P.schoolMin}), paid by invoice or PO. Get a quote.`,
  ogTitle: `LexiClash for schools: from ${P.schoolPrice} per teacher / year`,
  ogDescription: `Live classroom word games and class reports. Schools & departments from ${P.schoolPrice} per teacher per year for ${P.schoolMin}+ teachers, paid by invoice or PO. No student logins, no ads.`,
  breadcrumb: 'For principals',
  heroTag: 'For principals & department heads',
  heroH1: 'A teacher asked you to look at LexiClash.',
  heroHighlight: 'Here is the short version.',
  heroLead: `LexiClash Education is a set of live word games for the classroom, plus class reports that show which words students missed. Schools & departments is ${P.schoolPrice} per teacher per year for ${P.schoolMin}+ teachers (about $${FIVE} a year for ${P.schoolMin} teachers), paid by invoice or purchase order.`,
  heroCta: 'Get a school quote',
  heroCtaSecondary: 'See what teachers get',
  sharedBy: '{name} shared this page with you.',
  priceTitle: 'What it costs',
  priceIntro: `One school price, quoted to you in writing. There is no public checkout for schools, so nothing is charged by clicking around this page.`,
  priceTiles: [
    { title: `From ${P.schoolPrice} per teacher / year`, body: `Schools & departments, for ${P.schoolMin}+ teachers. Every teacher on the plan gets Teacher Pro.` },
    { title: `About $${FIVE} a year for ${P.schoolMin} teachers`, body: `${P.schoolMin} teachers at ${P.schoolPrice} each. A bigger team? Put the number of teachers in the form and we quote it.` },
    { title: 'Invoice or purchase order', body: 'Paid the way schools pay: you request a quote below and we send an invoice or work to your PO. No card needed from you.' },
  ],
  whatTitle: 'What LexiClash Education is',
  what: [
    { title: 'Live classroom word games', body: `Students play word-building games against each other: 1v1 duels or a whole-class round for up to ${P.students} students, across ${P.modes} game modes. It runs in any browser, including Chromebooks.` },
    { title: 'Class reports for the teacher', body: 'Teacher Pro adds per-class analytics and PDF/CSV progress reports, so a teacher can see which words the class missed and what to reteach.' },
    { title: 'No student logins', body: 'Students join with a class code. There are no student accounts to create and no roster to import before the first game.' },
    { title: 'No ads in the classroom', body: `${P.languages} languages including Hebrew right-to-left, and no ads anywhere in the classroom experience.` },
  ],
  stepsTitle: 'How a school plan works',
  steps: [
    { title: '1. Tell us how many teachers', body: 'Fill in the short quote form below: your role, school and number of teachers.' },
    { title: '2. We send a quote', body: `We follow up with a written quote at ${P.schoolPrice} per teacher per year, to be paid by invoice or your purchase order.` },
    { title: '3. Teachers get Teacher Pro', body: 'Every teacher on the plan gets Teacher Pro: unlimited classes, analytics, progress reports and homework tools.' },
  ],
  dataTitle: 'For whoever checks privacy',
  dataBody: 'Students type a display name and a class code. We don’t ask them for an email or a password. One page lists what is stored, who sees it, how to delete it and which certificates we don’t have. Forward it to your IT or privacy lead before you ask for a quote.',
  dataCta: 'See what we store about students',
  roadmapTitle: 'What is not built yet',
  roadmapBody: 'A district admin dashboard, cross-class analytics, curriculum libraries and single sign-on (Clever, ClassLink) are on our roadmap, not shipped. The plan above is Teacher Pro for every teacher. If one of these decides it for your school, say so in the form.',
  quoteTitle: 'Get a school quote',
  quoteIntro: `Tell us your role, school and how many teachers would use it. We follow up with a quote (${P.schoolPrice} per teacher / year, ${P.schoolMin}+ teachers, invoice or PO).`,
  soloTitle: 'Only one teacher?',
  soloBody: `A single teacher can start a ${P.days}-day Teacher Pro trial (a card is needed to start, then ${P.price}/month, cancel anytime). Students always play free.`,
  soloCta: `Teacher Pro, ${P.price}/month for one teacher`,
  faqTitle: 'Questions principals ask',
  faqs: [
    { q: 'How much does LexiClash cost for a school?', a: `Schools & departments is ${P.schoolPrice} per teacher per year for ${P.schoolMin}+ teachers, so about $${FIVE} a year for ${P.schoolMin} teachers. It is paid by invoice or purchase order after you request a quote. A single teacher can instead use Teacher Pro at ${P.price}/month.` },
    { q: 'How do we pay?', a: 'By invoice or purchase order. Request a quote with the form on this page; there is no public checkout for the school plan, so no card is taken from the school.' },
    { q: 'What do our teachers get?', a: `Teacher Pro for every teacher on the plan: unlimited classes, per-class analytics, PDF/CSV progress reports and homework tools, on top of the live classroom games, which include ${P.modes} game modes.` },
    { q: 'Do students need accounts?', a: 'No. Students join a class game with a code and a display name. There is nothing for your IT team to set up and no roster to import before the first game.' },
    { q: 'Is there anything not available yet?', a: 'Yes. A district admin dashboard, cross-class analytics, curriculum libraries and SSO are on the roadmap and not shipped. Tell us in the quote form if one of them is a requirement.' },
    { q: 'Can a teacher try it before the school decides?', a: `Yes. Any teacher can start a ${P.days}-day Teacher Pro trial on their own (a card is needed to start, then ${P.price}/month unless cancelled). After a cancelled trial the classes and reports are saved, but closed until the teacher or the school starts Teacher Pro again.` },
    { q: 'Which languages does it support?', a: `${P.languages} languages: English, Hebrew (full right-to-left), Spanish, Swedish, Japanese and Russian.` },
  ],
  closingTitle: 'Ready to get a quote for your school?',
  closingCta: 'Get a school quote',
};

const HE: PrincipalContent = {
  metaTitle: `LexiClash לבתי ספר: החל מ-${P.schoolPrice} למורה לשנה | למנהלות ולמנהלים`,
  metaDescription: `סיכום בעמוד אחד למנהלות, מנהלים ורכזי מקצוע: LexiClash Education הוא משחקי מילים חיים לכיתה ודוחות כיתה. בתי ספר ומחלקות החל מ-${P.schoolPrice} למורה לשנה, מ-${P.schoolMin} מורים ומעלה (כ-$${FIVE} לשנה ל-${P.schoolMin} מורים), בחשבונית או בהזמנת רכש. מבקשים הצעת מחיר.`,
  ogTitle: `LexiClash לבתי ספר: החל מ-${P.schoolPrice} למורה לשנה`,
  ogDescription: `משחקי מילים חיים לכיתה ודוחות כיתה. בתי ספר ומחלקות החל מ-${P.schoolPrice} למורה לשנה, מ-${P.schoolMin} מורים ומעלה, בחשבונית או בהזמנת רכש. בלי חשבונות תלמידים, בלי פרסומות.`,
  breadcrumb: 'למנהלות ולמנהלים',
  heroTag: 'למנהלות, מנהלים ורכזי מקצוע',
  heroH1: 'מורה ביקש/ה שתציצו ב-LexiClash.',
  heroHighlight: 'הנה הגרסה הקצרה.',
  heroLead: `LexiClash Education הוא סט של משחקי מילים חיים לכיתה, ודוחות כיתה שמראים אילו מילים התלמידים פספסו. בתי ספר ומחלקות: ${P.schoolPrice} למורה לשנה, מ-${P.schoolMin} מורים ומעלה (כ-$${FIVE} לשנה ל-${P.schoolMin} מורים), בחשבונית או בהזמנת רכש.`,
  heroCta: 'בקשו הצעת מחיר',
  heroCtaSecondary: 'מה המורים מקבלים',
  sharedBy: '{name} שיתפ/ה איתכם את העמוד הזה.',
  priceTitle: 'כמה זה עולה',
  priceIntro: 'מחיר אחד לבתי ספר, שנשלח אליכם בכתב. אין תשלום מקוון לבתי ספר, ולכן שום דבר לא מחויב דרך העמוד הזה.',
  priceTiles: [
    { title: `החל מ-${P.schoolPrice} למורה לשנה`, body: `בתי ספר ומחלקות, מ-${P.schoolMin} מורים ומעלה. כל מורה במסלול מקבל Teacher Pro.` },
    { title: `כ-$${FIVE} לשנה ל-${P.schoolMin} מורים`, body: `${P.schoolMin} מורים ב-${P.schoolPrice} כל אחד. צוות גדול יותר? כתבו בטופס את מספר המורים ונחזור עם הצעה.` },
    { title: 'חשבונית או הזמנת רכש', body: 'משלמים כמו שבתי ספר משלמים: מבקשים הצעת מחיר בטופס למטה, ואנחנו שולחים חשבונית או עובדים מול הזמנת הרכש שלכם. לא צריך כרטיס אשראי.' },
  ],
  whatTitle: 'מה זה LexiClash Education',
  what: [
    { title: 'משחקי מילים חיים בכיתה', body: `התלמידים משחקים זה מול זה במשחקי בניית מילים: דו-קרבות 1 על 1 או סבב לכל הכיתה, עד ${P.students} תלמידים, ב-${P.modes} מצבי משחק. עובד בכל דפדפן, כולל Chromebook.` },
    { title: 'דוחות כיתה למורה', body: 'Teacher Pro מוסיף ניתוח נתונים לכל כיתה ודוחות התקדמות ל-PDF/CSV, כך שהמורה רואה אילו מילים הכיתה פספסה ומה כדאי ללמד שוב.' },
    { title: 'בלי חשבונות תלמידים', body: 'התלמידים מצטרפים עם קוד כיתה. אין חשבונות תלמידים להקים ואין רשימת תלמידים לייבא לפני המשחק הראשון.' },
    { title: 'בלי פרסומות בכיתה', body: `${P.languages} שפות כולל עברית מימין לשמאל, ובלי פרסומות בשום מקום בחוויית הכיתה.` },
  ],
  stepsTitle: 'איך עובד מסלול לבית ספר',
  steps: [
    { title: '1. מספרים לנו כמה מורים', body: 'ממלאים את טופס הצעת המחיר הקצר למטה: התפקיד, בית הספר ומספר המורים.' },
    { title: '2. אנחנו שולחים הצעת מחיר', body: `נחזור אליכם עם הצעת מחיר בכתב, ${P.schoolPrice} למורה לשנה, לתשלום בחשבונית או בהזמנת הרכש שלכם.` },
    { title: '3. המורים מקבלים Teacher Pro', body: 'כל מורה במסלול מקבל Teacher Pro: כיתות ללא הגבלה, ניתוח נתונים, דוחות התקדמות וכלי שיעורי בית.' },
  ],
  dataTitle: 'למי שבודק פרטיות אצלכם',
  dataBody: 'תלמידים מקלידים שם תצוגה וקוד כיתה. אנחנו לא מבקשים מהם אימייל או סיסמה. עמוד אחד מפרט מה נשמר, מי רואה, איך מוחקים ואילו אישורים אין לנו. אפשר להעביר אותו לאחראי המחשוב או הפרטיות לפני שמבקשים הצעת מחיר.',
  dataCta: 'מה אנחנו שומרים על תלמידים',
  roadmapTitle: 'מה עוד לא בנוי',
  roadmapBody: 'לוח ניהול לבית הספר ולרשות, ניתוח נתונים בין כיתות, ספריות תוכן וכניסה עם חשבון בית הספר (SSO) נמצאים במפת הדרכים ועדיין לא הושקו. המסלול שלמעלה הוא Teacher Pro לכל מורה. אם אחד מאלה הכרחי לבית הספר שלכם, כתבו לנו בטופס.',
  quoteTitle: 'בקשו הצעת מחיר לבית הספר',
  quoteIntro: `ספרו לנו מה התפקיד שלכם, באיזה בית ספר מדובר וכמה מורים ישתמשו. נחזור אליכם עם הצעת מחיר (${P.schoolPrice} למורה לשנה, מ-${P.schoolMin} מורים ומעלה, חשבונית או הזמנת רכש).`,
  soloTitle: 'רק מורה אחד/ת?',
  soloBody: `מורה בודד/ת יכול/ה להתחיל ניסיון של ${P.days} ימים ב-Teacher Pro (נדרש כרטיס כדי להתחיל, אחר כך ${P.price} לחודש, ביטול בכל עת). תלמידים תמיד משחקים בחינם.`,
  soloCta: `Teacher Pro, ${P.price} לחודש למורה אחד`,
  faqTitle: 'שאלות שמנהלים שואלים',
  faqs: [
    { q: 'כמה LexiClash עולה לבית ספר?', a: `בתי ספר ומחלקות: ${P.schoolPrice} למורה לשנה, מ-${P.schoolMin} מורים ומעלה, כלומר כ-$${FIVE} לשנה ל-${P.schoolMin} מורים. התשלום בחשבונית או בהזמנת רכש אחרי שמבקשים הצעת מחיר. מורה בודד/ת יכול/ה במקום זה להשתמש ב-Teacher Pro ב-${P.price} לחודש.` },
    { q: 'איך משלמים?', a: 'בחשבונית או בהזמנת רכש. מבקשים הצעת מחיר בטופס בעמוד הזה; אין תשלום מקוון למסלול בתי ספר, ולכן בית הספר לא צריך כרטיס אשראי.' },
    { q: 'מה המורים שלנו מקבלים?', a: `Teacher Pro לכל מורה במסלול: כיתות ללא הגבלה, ניתוח נתונים לכל כיתה, דוחות התקדמות ל-PDF/CSV וכלי שיעורי בית, בנוסף למשחקי הכיתה החיים שכוללים ${P.modes} מצבי משחק.` },
    { q: 'האם התלמידים צריכים חשבונות?', a: 'לא. התלמידים מצטרפים למשחק כיתתי עם קוד. אין חשבונות תלמידים להקים ואין רשימת תלמידים לייבא לפני המשחק הראשון.' },
    { q: 'יש משהו שעוד לא זמין?', a: 'כן. לוח ניהול לבית הספר ולרשות, ניתוח נתונים בין כיתות, ספריות תוכן וכניסה עם חשבון בית הספר (SSO) נמצאים במפת הדרכים ועדיין לא הושקו. אם אחד מהם הכרחי לכם, כתבו לנו בטופס הצעת המחיר.' },
    { q: 'אפשר שמורה ינסה לפני שבית הספר מחליט?', a: `כן. כל מורה יכול/ה להתחיל לבד ניסיון של ${P.days} ימים ב-Teacher Pro (נדרש כרטיס כדי להתחיל, אחר כך ${P.price} לחודש אלא אם מבטלים). אם מבטלים, הכיתות והדוחות נשמרים, אבל נשארים סגורים עד שהמורה או בית הספר מפעילים שוב את Teacher Pro.` },
    { q: 'באילו שפות זה תומך?', a: `${P.languages} שפות: אנגלית, עברית (תמיכה מלאה מימין לשמאל), ספרדית, שוודית, יפנית ורוסית.` },
  ],
  closingTitle: 'מוכנים לקבל הצעת מחיר לבית הספר?',
  closingCta: 'בקשו הצעת מחיר',
};

/** English is the body for every locale that has no native copy (those routes are noindexed). */
export function getPrincipalContent(locale: string): PrincipalContent {
  return locale === 'he' ? HE : EN;
}
