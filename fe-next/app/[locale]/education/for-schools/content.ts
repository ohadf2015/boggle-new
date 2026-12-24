// Content for /education/for-schools -- the school/district lead-capture + commercial
// SEO + GEO page. Localized natively per locale (all six EDUCATION_LOCALES are indexed;
// see page.tsx robots). The conversion form itself is localized separately via t().
//
// Prices, caps, trial length and mode count come from lib/education/proFeatures.ts (P).
// Admin dashboards, district analytics, curriculum libraries and SSO are roadmap asks,
// never advertised as included. Google Classroom: say "share to your Classroom Stream".

import { PRO_COPY_PARAMS as P } from '@/lib/education/proFeatures';

// New teachers have no free plan: a card starts ${P.days} free days, then ${P.price} a month.
// The first paragraph a teacher reads must say all of it (content.cardTrial.test.ts).

export const EDUCATION_LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
export type EducationLocale = (typeof EDUCATION_LOCALES)[number];

export interface ForSchoolsFaq {
  q: string;
  a: string;
}

export interface ForSchoolsCompareRow {
  competitor: string;
  freeTierLimit: string;
  lexiclash: string;
}

export interface ForSchoolsContent {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  heroTag: string;
  heroH1: string;
  heroHighlight: string;
  heroSubtitle: string;
  freeForeverTitle: string;
  freeForeverBody: string;
  whyTitle: string;
  why: { title: string; body: string }[];
  compareTitle: string;
  compareIntro: string;
  /** Comparison-table column headers. Previously hardcoded English. */
  compareHeaders: { tool: string; theirFreeTier: string };
  compareRows: ForSchoolsCompareRow[];
  compareBreakdownPrompt: string;
  compareBreakdownCta: string;
  comingTitle: string;
  comingIntro: string;
  coming: { title: string; body: string }[];
  leadTitle: string;
  leadIntro: string;
  faqTitle: string;
  faqs: ForSchoolsFaq[];
  heroCta1: string;
  heroCta2: string;
  closingTitle: string;
  closingCta: string;
}

const EN: ForSchoolsContent = {
  metaTitle: 'Vocabulary & ESL Word Games for Schools — LexiClash',
  metaDescription:
    'Vocabulary games and ESL spelling practice for K-12 classrooms — no student logins, 6 languages (English, Hebrew, Spanish, Swedish, Japanese, Russian), 1v1 word duels and whole-class play for up to 50 students, no ads. 7 days free with a card, then Teacher Pro $9/mo; Schools & departments from $49 per teacher / year (5+ teachers, invoice/PO).',
  ogTitle: 'LexiClash for Schools — Vocabulary & ESL Word Games',
  ogDescription:
    'Vocabulary and ESL word games for every classroom — no student logins, 6 languages, 1v1 duels, no ads. 7 days free with a card, then Teacher Pro $9/mo; Schools & departments from $49 per teacher / year.',
  heroTag: 'For Schools & Districts',
  heroH1: 'Vocabulary games your whole school can',
  heroHighlight: 'actually use',
  heroSubtitle:
    `Teachers get ${P.days} days free with their class, then Teacher Pro is ${P.price} a month. A card is needed to start, nothing is charged during the free days, and you can cancel anytime. Students always play free, with no logins and no ads anywhere in the classroom, ever. You get all ${P.modes} live game modes, unlimited classes and ${P.languages} languages including Hebrew RTL. Buying for a school or department? Ask us for a quote.`,
  freeForeverTitle: `${P.days} days free, then Teacher Pro ${P.price}/mo. Schools & departments from ${P.schoolPrice} per teacher / year`,
  freeForeverBody:
    `Every new teacher starts with ${P.days} free days of Teacher Pro (card needed): live whole-class play, all ${P.modes} game modes, custom word lists, homework, per-class analytics, PDF/CSV progress reports, unlimited classes and no ads. We email you the day before the first charge. Cancel before then and you pay nothing; otherwise it is ${P.price}/mo until you cancel. Schools & departments are ${P.schoolPrice} per teacher per year for ${P.schoolMin}+ teachers, paid by invoice or purchase order — request a quote below. Admin dashboards, cross-class analytics, curriculum libraries and SSO are on our roadmap -- tell us what you need below.`,
  whyTitle: 'Why schools choose LexiClash',
  why: [
    { title: 'No student logins', body: 'Students join with a class code and a display name. There are no student accounts, emails or passwords to set up. Teachers can still see class progress and print reports.' },
    { title: '6 languages, including Hebrew RTL', body: 'English, Hebrew (full right-to-left), Spanish, Swedish, Japanese and Russian with native dictionaries -- built for bilingual, ESL and immersion classrooms.' },
    { title: '1v1 duels + whole-class', body: 'Pair students head-to-head or run a live whole-class round, for up to 50 students. Word-building gameplay, not passive multiple-choice.' },
    { title: 'Zero prep, zero ads', body: 'Pick a word list -- yours or ours -- pick a mode, share the code. No setup, and no ads anywhere in the classroom, ever.' },
  ],
  compareTitle: 'What you can run before you pay',
  compareHeaders: { tool: 'Tool', theirFreeTier: 'Their free tier' },
  compareIntro:
    `Free classroom tools vary a lot in what they actually let a real class do before charging per teacher or per student. LexiClash gives teachers ${P.days} free days rather than a free plan. Here is the honest comparison.`,
  compareRows: [
    { competitor: 'Kahoot', freeTierLimit: 'Free tier allows 10-40 live players depending on account type -- tight for a full class.', lexiclash: `${P.days} free days, then ${P.price}/mo. Up to ${P.students} students in a live game, with analytics and reports included.` },
    { competitor: 'Gimkit', freeTierLimit: 'Free tier allows unlimited players on featured modes, but reports and pro modes are paid.', lexiclash: `${P.days} free days, then ${P.price}/mo. Reports and every mode included, plus ${P.languages} languages including Hebrew RTL.` },
    { competitor: 'Vocabulary.com', freeTierLimit: 'No meaningful free tier for real classroom use -- paid plans required to get started.', lexiclash: `Also paid for class use: ${P.days} free days to try it with your class (card needed), then ${P.price}/mo.` },
    { competitor: 'Wordwall', freeTierLimit: 'Free tier limited to a small number of activity types.', lexiclash: `Every game mode and unlimited classes for ${P.days} free days, then ${P.price}/mo.` },
  ],
  compareBreakdownPrompt: 'Want the full breakdown?',
  compareBreakdownCta: 'LexiClash vs Kahoot — feature-by-feature comparison',
  comingTitle: 'On our roadmap for schools & districts',
  comingIntro:
    "These are the features schools tell us they need at scale. The classroom game and Teacher Pro's analytics and reports are shipping today -- the items below are not built yet. Tell us what your school needs and we'll follow up as they become available.",
  coming: [
    { title: 'District admin dashboard', body: 'Roadmap: see usage across every class and teacher in your school or district from one place.' },
    { title: 'Cross-class & district analytics', body: 'Roadmap: cohort benchmarks and district-wide reports, beyond the per-class reports Teacher Pro already gives you today.' },
    { title: 'Curriculum content libraries', body: 'Roadmap: curated multilingual word sets mapped to your curriculum, across all six languages.' },
    { title: 'Single sign-on (SSO)', body: 'Roadmap: Clever, ClassLink and Google Sign-In for easy district rollout. Tell us which one your school uses.' },
  ],
  leadTitle: 'Get a school quote',
  leadIntro:
    `Using LexiClash with your class, or rolling it out to a whole school or department? Tell us what you need -- we'll follow up with a school quote (${P.schoolPrice} per teacher / year for ${P.schoolMin}+ teachers, invoice or PO), or early access to the roadmap features above.`,
  faqTitle: 'Schools & districts -- frequently asked',
  faqs: [
    { q: 'Is LexiClash free for teachers?', a: `Free for the first ${P.days} days. You add a card to start, nothing is charged during the free days, and we email you the day before the first charge. After that Teacher Pro is ${P.price}/month until you cancel. It includes whole-class play, all ${P.modes} game modes, all six languages, unlimited classes, homework, per-class analytics and PDF/CSV progress reports, with no ads and no student logins. Students always play free, and you can play a sample class game before adding a card.` },
    { q: 'What does a school or district plan include?', a: `Schools & departments are ${P.schoolPrice} per teacher per year for ${P.schoolMin}+ teachers, paid by invoice or purchase order via the form on this page — every teacher gets Teacher Pro (analytics, reports, homework tools). Admin dashboards, cross-class analytics, curriculum libraries and SSO for school or district rollout are on our roadmap, not shipped yet -- tell us what you need and we will follow up.` },
    { q: 'Do students need accounts or logins?', a: 'No. Students join with a class code and a display name. There are no student accounts, emails or passwords to set up. Teachers can still see class progress and print reports. That makes a school-wide rollout far simpler than tools that require rostering or SSO before play.' },
    { q: 'Which languages are supported?', a: 'English, Hebrew (full right-to-left support), Spanish, Swedish, Japanese and Russian, each with a native dictionary -- built for ESL, bilingual and immersion classrooms.' },
    { q: 'How do we start our trial or get a school plan?', a: `Sign up as a teacher and add a card to start your own ${P.days}-day free trial of Teacher Pro (then ${P.price}/month, cancel anytime). Rolling out to a school or department instead? Fill in the form on this page with your role, school and how many teachers need Pro, and we'll follow up with a school quote (${P.schoolPrice} per teacher / year, ${P.schoolMin}+ teachers, invoice/PO).` },
    { q: 'How is this different from Kahoot, Gimkit or Quizlet?', a: `Those are quiz/flashcard tools that are English-first. LexiClash is a word-building game (not multiple-choice), supports six languages including Hebrew RTL, fits a whole class of up to ${P.students} students, and has ${P.modes} live game modes.` },
    { q: 'Can I use LexiClash for ESL or English language learner (ELL) students?', a: 'Yes — LexiClash was built with language learners in mind. It supports English, Hebrew (RTL), Spanish, Swedish, Japanese and Russian with native dictionaries. Students can compete in their own language or practice the language they are learning, making it a natural fit for ESL, bilingual and immersion classrooms. Word-building gameplay reinforces vocabulary and spelling organically, without passive multiple-choice.' },
    { q: 'Can students use LexiClash as a spelling practice game?', a: 'Yes. LexiClash\'s word-building format — where students find, spell and submit real words against a live opponent or the whole class — makes spelling practice competitive and engaging rather than passive. Teachers use it for spelling warm-ups, end-of-unit vocabulary reviews and in-class tournaments.' },
    { q: 'Does LexiClash work on Chromebooks and school devices?', a: 'Yes. LexiClash runs entirely in the browser — no app to install, no student accounts to provision. It works on Chromebooks, iPads, desktops and phones. Students join with a game code, and teachers can share assignments straight to Google Classroom. District SSO (Clever, ClassLink) is on our roadmap.' },
  ],
  heroCta1: 'Try a sample class game',
  heroCta2: 'Get a school quote',
  closingTitle: 'Ready to bring LexiClash to your school?',
  closingCta: 'Get a school quote',
};

const RU: ForSchoolsContent = {
  metaTitle: 'Игры на словарный запас для школ — LexiClash',
  metaDescription:
    'Игры для изучения лексики и английского языка в школах — без входа ученика, 6 языков (английский, иврит, испанский, шведский, японский, русский), словесные поединки 1 на 1 и командные игры для всего класса (до 50 учеников), без рекламы. 7 дней бесплатно (нужна карта), затем Teacher Pro за $9/мес; для школ и кафедр от $49 за учителя в год.',
  ogTitle: 'LexiClash для школ — игры на словарный запас',
  ogDescription:
    'Словесные игры для каждого класса — без входа ученика, 6 языков, поединки 1 на 1, без рекламы. 7 дней бесплатно (нужна карта), затем Teacher Pro за $9/мес; для школ и кафедр от $49 за учителя в год.',
  heroTag: 'Для школ и районов',
  heroH1: 'Словесные игры, которые ваша школа действительно может',
  heroHighlight: 'использовать',
  heroSubtitle:
    `Учитель играет с классом ${P.days} дней бесплатно, затем Teacher Pro стоит ${P.price} в месяц. Для начала нужна карта, в бесплатные дни ничего не списывается, отменить можно в любой момент. Ученики всегда играют бесплатно, без входа и без рекламы на уроках. Доступны все живые режимы (${P.modes}), неограниченное количество классов и ${P.languages} языков, включая иврит с поддержкой RTL. Нужно для школы или кафедры? Запросите расчёт цены.`,
  freeForeverTitle: `${P.days} дней бесплатно, затем Teacher Pro за ${P.price}/мес. Для школ и кафедр от ${P.schoolPrice} за учителя в год`,
  freeForeverBody:
    `Каждый новый учитель начинает с ${P.days} бесплатных дней Teacher Pro (нужна карта): живая игра для всего класса, все ${P.modes} игровых режимов, собственные списки слов, домашние задания, аналитика по классу, отчёты о прогрессе в PDF/CSV, неограниченное количество классов и никакой рекламы. За день до первого списания мы пришлём письмо. Отмените до этого и ничего не заплатите, иначе подписка стоит ${P.price}/мес до отмены. План для школ и кафедр стоит ${P.schoolPrice} за учителя в год при подключении от ${P.schoolMin} учителей, оплата по счёту или заказу на закупку — запросите расчёт цены ниже. Панель администратора, аналитика между классами, библиотеки учебных материалов и SSO — в нашей дорожной карте. Расскажите нам, что вам нужно, в форме ниже.`,
  whyTitle: 'Почему школы выбирают LexiClash',
  why: [
    { title: 'Без входа для учеников', body: 'Ученики входят по коду класса и указывают отображаемое имя. Не нужно создавать аккаунты, указывать почту или придумывать пароли. При этом учитель видит прогресс класса и может печатать отчёты.' },
    { title: '6 языков, включая иврит с RTL', body: 'Английский, иврит (полная поддержка справа налево), испанский, шведский, японский и русский с встроенными словарями — разработано для двуязычных, ESL и погруженных в языковую среду классов.' },
    { title: 'Поединки 1 на 1 и командные игры', body: 'Ставьте учеников в пары для поединков или запускайте командную игру в реальном времени для всего класса, до 50 учеников. Игра в составление слов, а не пассивный множественный выбор.' },
    { title: 'Без подготовки, без рекламы', body: 'Выберите список слов — свой или наш, — выберите режим, поделитесь кодом. Без подготовки и без рекламы на уроках, никогда.' },
  ],
  compareTitle: 'Что можно попробовать до оплаты',
  compareHeaders: { tool: 'Сервис', theirFreeTier: 'Их бесплатный тариф' },
  compareIntro:
    `Бесплатные инструменты для уроков сильно различаются в том, что они реально позволяют делать настоящему классу, прежде чем начать брать плату за учителя или ученика. В LexiClash у учителя не бесплатный план, а ${P.days} бесплатных дней. Вот честное сравнение.`,
  compareRows: [
    { competitor: 'Kahoot', freeTierLimit: 'Бесплатная версия допускает 10–40 живых игроков в зависимости от типа аккаунта — тесно для полного класса.', lexiclash: `${P.days} бесплатных дней, затем ${P.price}/мес. До ${P.students} учеников в живой игре, аналитика и отчёты включены.` },
    { competitor: 'Gimkit', freeTierLimit: 'Бесплатная версия допускает неограниченное число игроков в основных режимах, но отчёты и pro-режимы платные.', lexiclash: `${P.days} бесплатных дней, затем ${P.price}/мес. Отчёты и все режимы включены, плюс ${P.languages} языков, включая иврит с RTL.` },
    { competitor: 'Vocabulary.com', freeTierLimit: 'Нет полноценной бесплатной версии для реального использования в классе — для начала нужен платный план.', lexiclash: `Для класса тоже платно: ${P.days} бесплатных дней на пробу (нужна карта), затем ${P.price}/мес.` },
    { competitor: 'Wordwall', freeTierLimit: 'Бесплатная версия ограничена небольшим числом типов активностей.', lexiclash: `Все игровые режимы и любое число классов на ${P.days} бесплатных дней, затем ${P.price}/мес.` },
  ],
  compareBreakdownPrompt: 'Хотите полное сравнение?',
  compareBreakdownCta: 'LexiClash против Kahoot — сравнение функций',
  comingTitle: 'В нашей дорожной карте для школ и районов',
  comingIntro:
    'Это функции, которые школы говорят нам, что им нужны в большом масштабе. Командная игра, а также аналитика и отчёты Teacher Pro уже доступны сегодня — пункты ниже пока не реализованы. Расскажите нам, что нужно вашей школе, и мы свяжемся с вами, когда они появятся.',
  coming: [
    { title: 'Панель администратора района', body: 'В дорожной карте: смотрите использование во всех классах и учителями вашей школы или района в одном месте.' },
    { title: 'Аналитика между классами и по району', body: 'В дорожной карте: сравнительные тесты и отчёты на уровне района, в дополнение к аналитике по классу, которую Teacher Pro уже даёт вам сегодня.' },
    { title: 'Библиотеки учебных материалов', body: 'В дорожной карте: отобранные наборы слов на нескольких языках, соответствующие вашей программе, на всех шести языках.' },
    { title: 'Единый вход (SSO)', body: 'В дорожной карте: Clever, ClassLink и вход через Google для простого развёртывания на уровне района. Расскажите нам, какой из них использует ваша школа.' },
  ],
  leadTitle: 'Запросить цену для школы',
  leadIntro:
    `Уже играете в LexiClash с классом или хотите подключить всю школу или кафедру? Расскажите, что вам нужно, — мы пришлём расчёт цены для школы (${P.schoolPrice} за учителя в год, от ${P.schoolMin} учителей, оплата по счёту или заказу на закупку) или откроем ранний доступ к функциям из дорожной карты выше.`,
  faqTitle: 'Часто задаваемые вопросы школ и районов',
  faqs: [
    { q: 'LexiClash бесплатен для учителей?', a: `Первые ${P.days} дней бесплатно. Для начала нужна карта, в бесплатные дни ничего не списывается, а за день до первого списания мы пришлём письмо. Затем Teacher Pro стоит ${P.price} в месяц, пока вы его не отмените. В него входят командные игры, все ${P.modes} игровых режимов, все шесть языков, неограниченное количество классов, домашние задания, аналитика по классу и отчёты о прогрессе в PDF/CSV, без рекламы и без входа для учеников. Ученики всегда играют бесплатно, а пробную игру для класса можно сыграть ещё до привязки карты.` },
    { q: 'Что включает школьный или районный план?', a: `План для школ и кафедр стоит ${P.schoolPrice} за учителя в год при подключении от ${P.schoolMin} учителей. Оплата — по счёту или заказу на закупку, заявка — через форму на этой странице. Каждый учитель получает Teacher Pro: аналитику, отчёты и инструменты для домашних заданий. Панель администратора, аналитика между классами, библиотеки учебных материалов и SSO для развёртывания на уровне школы или района — в нашей дорожной карте и пока не реализованы. Расскажите нам, что вам нужно, и мы свяжемся с вами.` },
    { q: 'Нужны ли учащимся аккаунты или вход?', a: 'Нет. Ученики входят по коду класса и указывают отображаемое имя. Не нужно создавать аккаунты, указывать почту или придумывать пароли. При этом учитель видит прогресс класса и может печатать отчёты. Поэтому запустить игру во всей школе намного проще, чем с инструментами, которые требуют регистрации или SSO перед игрой.' },
    { q: 'Какие языки поддерживаются?', a: 'Английский, иврит (с полной поддержкой справа налево), испанский, шведский, японский и русский, каждый со встроенным словарем — разработано для ESL, двуязычных и погруженных в языковую среду классов.' },
    { q: 'Как начать пробный период или получить школьный план?', a: `Зарегистрируйтесь как учитель и добавьте карту, чтобы начать ${P.days} бесплатных дней Teacher Pro (затем ${P.price}/мес, отмена в любой момент). Подключаете школу или кафедру? Заполните форму на этой странице: укажите свою роль, школу и скольким учителям нужен Pro — мы пришлём расчёт цены (${P.schoolPrice} за учителя в год, от ${P.schoolMin} учителей, оплата по счёту или заказу на закупку).` },
    { q: 'Чем это отличается от Kahoot, Gimkit или Quizlet?', a: `Это инструменты викторин/карточек, ориентированные на английский язык. LexiClash — это игра в составление слов (не множественный выбор), поддерживает шесть языков, включая иврит с RTL, вмещает весь класс до ${P.students} учеников и предлагает ${P.modes} живых режимов.` },
    { q: 'Можно ли использовать LexiClash для ESL или учеников, изучающих английский язык?', a: 'Да — LexiClash разработан с учетом изучающих языки. Поддерживает английский, иврит (RTL), испанский, шведский, японский и русский со встроенными словарями. Ученики могут соревноваться на своем языке или тренировать изучаемый язык, что делает его естественным выбором для ESL, двуязычных и погруженных в языковую среду классов. Игра в составление слов — где ученики находят, пишут и вводят настоящие слова против живого противника или класса — укрепляет словарный запас и орфографию органически, без пассивного множественного выбора.' },
    { q: 'Могут ли ученики использовать LexiClash как игру для тренировки орфографии?', a: 'Да. Формат LexiClash, где ученики находят, пишут и вводят настоящие слова против живого противника или класса, делает тренировку орфографии конкурентной и увлекательной, а не пассивной. Учители используют ее для словарных разминок, финальных обзоров и школьных турниров.' },
    { q: 'Работает ли LexiClash на Chromebook и школьных устройствах?', a: 'Да. LexiClash работает полностью в браузере — не нужно устанавливать приложение, не нужно создавать аккаунты для учеников. Это работает на Chromebook, iPad, ПК и телефонах. Ученики присоединяются по коду игры, а учителя могут делиться заданиями прямо в Google Classroom. SSO на уровне района (Clever, ClassLink) — в нашей дорожной карте.' },
  ],
  heroCta1: 'Попробовать игру для класса',
  heroCta2: 'Запросить цену для школы',
  closingTitle: 'Готовы принести LexiClash в свою школу?',
  closingCta: 'Запросить цену для школы',
};

const HE: ForSchoolsContent = {
  metaTitle: 'משחקי אוצר מילים ואנגלית לבתי ספר | LexiClash',
  metaDescription:
    'משחקי אוצר מילים ותרגול איות לכיתות — בלי חשבונות תלמידים, 6 שפות (אנגלית, עברית, ספרדית, שוודית, יפנית, רוסית), דו-קרבות מילים 1 על 1 ומשחק כיתתי לכל הכיתה (עד 50 תלמידים), בלי פרסומות. 7 ימים חינם (נדרש כרטיס), ואז Teacher Pro ב-$9 לחודש; בתי ספר ומחלקות החל מ-$49 למורה לשנה.',
  ogTitle: 'LexiClash לבתי ספר — משחקי אוצר מילים ואנגלית',
  ogDescription:
    'משחקי מילים לכל כיתה — בלי חשבונות תלמידים, 6 שפות, דו-קרבות 1 על 1, בלי פרסומות. 7 ימים חינם (נדרש כרטיס), ואז Teacher Pro ב-$9 לחודש; בתי ספר ומחלקות החל מ-$49 למורה לשנה.',
  heroTag: 'לבתי ספר ורשויות חינוך',
  heroH1: 'משחקי אוצר מילים שכל בית הספר שלכם',
  heroHighlight: 'באמת ישתמש בהם',
  heroSubtitle:
    `מורים משחקים עם הכיתה ${P.days} ימים חינם, ואחר כך Teacher Pro עולה ${P.price} לחודש. כדי להתחיל נדרש כרטיס, אין חיוב בימי הניסיון ואפשר לבטל בכל עת. תלמידים תמיד משחקים בחינם, בלי חשבונות ובלי פרסומות בכיתה, אף פעם. כל ${P.modes} מצבי המשחק החיים פתוחים, עם כיתות ללא הגבלה וב-${P.languages} שפות כולל עברית מימין לשמאל. רוצים את LexiClash לבית הספר או למחלקה? בקשו הצעת מחיר.`,
  freeForeverTitle: `${P.days} ימים חינם, ואז Teacher Pro ב-${P.price} לחודש. בתי ספר ומחלקות החל מ-${P.schoolPrice} למורה לשנה`,
  freeForeverBody:
    `כל מורה חדש מקבל ${P.days} ימים חינם של Teacher Pro (נדרש כרטיס): משחק חי לכל הכיתה, כל ${P.modes} מצבי המשחק, רשימות מילים משלכם, שיעורי בית, ניתוח נתונים לכל כיתה, דוחות התקדמות ל-PDF/CSV, כיתות ללא הגבלה ובלי פרסומות. יום לפני החיוב הראשון נשלח לכם מייל. אם תבטלו לפני החיוב לא תשלמו כלום, ואם לא, המחיר הוא ${P.price} לחודש עד שתבטלו. רוצים את LexiClash לכל צוות המורים? המסלול לבתי ספר ומחלקות עולה ${P.schoolPrice} למורה לשנה, מ-${P.schoolMin} מורים ומעלה, ונותן Teacher Pro לכל מורה בצוות. התשלום בחשבונית או בהזמנת רכש. לוח ניהול, ניתוח נתונים בין כיתות, ספריות תוכן לימודי וכניסה אחידה (SSO) נמצאים במפת הדרכים שלנו — ספרו לנו בטופס למטה מה חשוב לכם.`,
  whyTitle: 'למה בתי ספר בוחרים ב-LexiClash',
  why: [
    { title: 'בלי חשבונות תלמידים', body: 'התלמידים מצטרפים עם קוד כיתה ושם תצוגה. אין חשבונות תלמידים, כתובות אימייל או סיסמאות להגדיר. המורים עדיין יכולים לראות את התקדמות הכיתה ולהדפיס דוחות.' },
    { title: '6 שפות, כולל עברית מימין לשמאל', body: 'אנגלית, עברית (תמיכה מלאה מימין לשמאל), ספרדית, שוודית, יפנית ורוסית עם מילונים מובנים — מתאים לשיעורי אנגלית, לכיתות דו-לשוניות ולאולפן.' },
    { title: 'דו-קרבות 1 על 1 + משחק כיתתי', body: 'הצמידו תלמידים בדו-קרב ראש בראש או הפעילו סבב חי לכל הכיתה, עד 50 תלמידים. משחק של בניית מילים, לא שאלות סגורות פסיביות.' },
    { title: 'אפס הכנה, אפס פרסומות', body: 'בחרו רשימת מילים — שלכם או שלנו — בחרו מצב משחק, שתפו את הקוד. בלי הכנה, ובלי פרסומות בכיתה, אף פעם.' },
  ],
  compareTitle: 'מה אפשר לעשות לפני שמשלמים',
  compareHeaders: { tool: 'כלי', theirFreeTier: 'המסלול החינמי שלהם' },
  compareIntro:
    `כלים חינמיים לכיתה נבדלים מאוד במה שהם באמת מאפשרים לכיתה אמיתית לפני שגובים תשלום למורה או לתלמיד. ב-LexiClash אין למורים מסלול חינמי אלא ${P.days} ימי ניסיון בחינם. הנה ההשוואה הכנה.`,
  compareRows: [
    { competitor: 'Kahoot', freeTierLimit: 'המסלול החינמי מאפשר 10–40 שחקנים חיים בהתאם לסוג החשבון — צפוף לכיתה מלאה.', lexiclash: `${P.days} ימים חינם, ואז ${P.price} לחודש. עד ${P.students} תלמידים במשחק חי, כולל ניתוח נתונים ודוחות.` },
    { competitor: 'Gimkit', freeTierLimit: 'המסלול החינמי מאפשר מספר בלתי מוגבל של שחקנים במצבים נבחרים, אך דוחות ומצבים מתקדמים בתשלום.', lexiclash: `${P.days} ימים חינם, ואז ${P.price} לחודש. כולל דוחות וכל המצבים, ב-${P.languages} שפות כולל עברית מימין לשמאל.` },
    { competitor: 'Vocabulary.com', freeTierLimit: 'אין מסלול חינמי משמעותי לשימוש כיתתי אמיתי — נדרשת תוכנית בתשלום כדי להתחיל.', lexiclash: `גם אצלנו השימוש בכיתה בתשלום: ${P.days} ימים חינם לנסות עם הכיתה (נדרש כרטיס), ואז ${P.price} לחודש.` },
    { competitor: 'Wordwall', freeTierLimit: 'המסלול החינמי מוגבל למספר קטן של סוגי פעילויות.', lexiclash: `כל מצבי המשחק וכיתות ללא הגבלה ל-${P.days} ימים חינם, ואז ${P.price} לחודש.` },
  ],
  compareBreakdownPrompt: 'רוצים את הפירוט המלא?',
  compareBreakdownCta: 'LexiClash מול Kahoot — השוואת יכולות מלאה',
  comingTitle: 'במפת הדרכים שלנו לבתי ספר ורשויות',
  comingIntro:
    'אלה היכולות שבתי ספר מבקשים מאיתנו כשהרבה כיתות משחקות. המשחק הכיתתי וניתוח הנתונים והדוחות של Teacher Pro כבר קיימים היום — הפריטים למטה עדיין לא נבנו. ספרו לנו מה בית הספר שלכם צריך ונחזור אליכם כשהם יהיו זמינים.',
  coming: [
    { title: 'לוח ניהול לבית הספר ולרשות', body: 'במפת הדרכים: ראו את השימוש בכל כיתה וכל מורה בבית הספר או ברשות שלכם ממקום אחד.' },
    { title: 'ניתוח נתונים בין כיתות וברמת הרשות', body: 'במפת הדרכים: השוואות בין קבוצות ודוחות ברמת הרשות, מעבר לניתוח הנתונים לכל כיתה ש-Teacher Pro כבר נותן לכם היום.' },
    { title: 'ספריות תוכן לימודי', body: 'במפת הדרכים: מערכי מילים רב-לשוניים אצורים וממופים לתכנית הלימודים שלכם, בכל שש השפות.' },
    { title: 'כניסה אחידה (SSO)', body: 'במפת הדרכים: כניסה עם חשבון בית הספר, למשל חשבון Google. ספרו לנו באיזו מערכת הזדהות משתמשים בבית הספר או ברשות שלכם.' },
  ],
  leadTitle: 'ספרו לנו על בית הספר שלכם',
  leadIntro:
    `כבר משחקים ב-LexiClash בכיתה, או רוצים אותו בכל בית הספר או ברשות? ספרו לנו מה אתם צריכים — נחזור אליכם עם הצעת מחיר (${P.schoolPrice} למורה לשנה, מ-${P.schoolMin} מורים ומעלה), או עם גישה מוקדמת ליכולות שבמפת הדרכים למעלה.`,
  faqTitle: 'בתי ספר ורשויות — שאלות נפוצות',
  faqs: [
    { q: 'האם LexiClash חינם למורים?', a: `${P.days} הימים הראשונים חינם. כדי להתחיל נדרש כרטיס, אין חיוב בימי הניסיון, ויום לפני החיוב הראשון נשלח לכם מייל. אחר כך Teacher Pro עולה ${P.price} לחודש עד שמבטלים. הוא כולל משחק כיתתי, את כל ${P.modes} מצבי המשחק, את כל שש השפות, כיתות ללא הגבלה, שיעורי בית, ניתוח נתונים לכל כיתה ודוחות התקדמות ל-PDF/CSV, בלי פרסומות ובלי חשבונות תלמידים. תלמידים תמיד משחקים בחינם, ואפשר לשחק משחק כיתה לדוגמה עוד לפני שמוסיפים כרטיס.` },
    { q: 'מה כוללת תוכנית בית ספר או רשות?', a: `המסלול לבתי ספר ומחלקות (${P.schoolPrice} למורה לשנה, מ-${P.schoolMin} מורים ומעלה, דרך הטופס בעמוד הזה) נותן Teacher Pro לכל מורה בצוות: ניתוח נתונים, דוחות וכלי שיעורי בית. התשלום בחשבונית או בהזמנת רכש. לוח ניהול, ניתוח נתונים בין כיתות, ספריות תוכן לימודי וכניסה אחידה (SSO) נמצאים במפת הדרכים שלנו ועדיין לא הושקו — ספרו לנו מה אתם צריכים ונחזור אליכם, עם הצעת מחיר לפי בקשה.` },
    { q: 'האם תלמידים צריכים חשבונות או התחברות?', a: 'לא. התלמידים מצטרפים עם קוד כיתה ושם תצוגה. אין חשבונות תלמידים, כתובות אימייל או סיסמאות להגדיר. המורים עדיין יכולים לראות את התקדמות הכיתה ולהדפיס דוחות. לכן קל הרבה יותר להתחיל בכל בית הספר, לעומת כלים שדורשים רישום או כניסה אחידה (SSO) לפני שמשחקים.' },
    { q: 'אילו שפות נתמכות?', a: 'אנגלית, עברית (תמיכה מלאה מימין לשמאל), ספרדית, שוודית, יפנית ורוסית, כל אחת עם מילון מובנה — מתאים לשיעורי אנגלית, לכיתות דו-לשוניות ולאולפן.' },
    { q: 'איך מתחילים את הניסיון או מקבלים תוכנית בית ספר?', a: `הירשמו כמורים והוסיפו כרטיס כדי להתחיל ${P.days} ימים חינם של Teacher Pro (אחר כך ${P.price} לחודש, ביטול בכל עת). רוצים את LexiClash לכל בית הספר או לצוות המקצוע? מלאו בטופס שבעמוד הזה את התפקיד שלכם, את שם בית הספר וכמה מורים צריכים Pro, ונחזור אליכם עם הצעת מחיר (${P.schoolPrice} למורה לשנה, מ-${P.schoolMin} מורים ומעלה, בחשבונית או בהזמנת רכש).` },
    { q: 'במה זה שונה מ-Kahoot, Gimkit או Quizlet?', a: `אלה כלי חידונים/כרטיסיות שמתמקדים באנגלית. LexiClash הוא משחק בניית מילים (לא שאלות סגורות), תומך בשש שפות כולל עברית מימין לשמאל, מתאים לכיתה שלמה של עד ${P.students} תלמידים, עם ${P.modes} מצבי משחק חיים.` },
    { q: 'האם LexiClash מתאים ללימוד אנגלית כשפה זרה?', a: 'כן — LexiClash נבנה עם לומדי שפות במחשבה. הוא תומך באנגלית, עברית (מימין לשמאל), ספרדית, שוודית, יפנית ורוסית עם מילונים מובנים. תלמידים יכולים להתחרות בשפה שלהם או לתרגל את השפה שהם לומדים, ולכן הוא מתאים לשיעורי אנגלית, לכיתות דו-לשוניות ולעולים חדשים שלומדים עברית. משחק בניית המילים — שבו תלמידים מוצאים, מאייתים ומגישים מילים אמיתיות מול יריב חי או מול כל הכיתה — מחזק אוצר מילים ואיות באופן טבעי, בלי שאלות סגורות פסיביות.' },
    { q: 'אפשר להשתמש ב-LexiClash כמשחק לתרגול איות?', a: 'כן. פורמט בניית המילים של LexiClash — שבו תלמידים מוצאים, מאייתים ומגישים מילים אמיתיות מול יריב חי או מול כל הכיתה — הופך את תרגול האיות לתחרותי ומרתק במקום פסיבי. מורים משתמשים בו לחימום אוצר מילים, לחזרות בסוף יחידה ולטורנירים כיתתיים.' },
    { q: 'האם LexiClash עובד על Chromebook ומכשירי בית ספר?', a: 'כן. LexiClash רץ לגמרי בדפדפן — בלי אפליקציה להתקין, בלי חשבונות תלמידים להקים. הוא עובד על Chromebook, iPad, מחשבים שולחניים וטלפונים. התלמידים מצטרפים עם קוד משחק, והמורים יכולים לשתף מטלות ישירות ל-Google Classroom. כניסה עם חשבון בית הספר (SSO) נמצאת במפת הדרכים שלנו.' },
  ],
  heroCta1: 'נסו משחק כיתה לדוגמה',
  heroCta2: 'ספרו לנו על בית הספר שלכם',
  closingTitle: 'מוכנים להביא את LexiClash לבית הספר שלכם?',
  closingCta: 'ספרו לנו על בית הספר שלכם',
};

const SV: ForSchoolsContent = {
  metaTitle: 'Ordförråds- och ESL-ordspel för skolor — LexiClash',
  metaDescription:
    'Ordförråds- och ESL-stavningsspel för K-12-klassrum — ingen inloggning för elever, 6 språk (engelska, hebreiska, spanska, svenska, japanska, ryska), 1v1-orddueller och klassomfattande spel för upp till 50 elever, inga annonser. 7 dagar gratis (kort krävs), sedan Teacher Pro $9/mån; Skolor och avdelningar från $49 per lärare / år.',
  ogTitle: 'LexiClash för skolor — Ordförråds- och ESL-ordspel',
  ogDescription:
    'Ord- och ordförrådsspel för varje klassrum — ingen inloggning för elever, 6 språk, 1v1-dueller, inga annonser. 7 dagar gratis (kort krävs), sedan Teacher Pro $9/mån; Skolor och avdelningar från $49 per lärare / år.',
  heroTag: 'För skolor och distrikt',
  heroH1: 'Ordspel som din skola faktiskt kan',
  heroHighlight: 'använda',
  heroSubtitle:
    `Lärare spelar gratis med sin klass i ${P.days} dagar, sedan kostar Teacher Pro ${P.price} i månaden. Kort krävs för att börja, inget dras under gratisdagarna och du kan avsluta när du vill. Eleverna spelar alltid gratis, utan inloggning och utan annonser i klassrummet, någonsin. Alla ${P.modes} livelägen och obegränsat antal klasser ingår, på ${P.languages} språk inklusive hebreiska RTL. Gäller det en skola eller avdelning? Be om en offert.`,
  freeForeverTitle: `${P.days} dagar gratis, sedan Teacher Pro ${P.price}/mån. Skolor och avdelningar från ${P.schoolPrice} per lärare / år`,
  freeForeverBody:
    `Varje ny lärare börjar med ${P.days} gratisdagar av Teacher Pro (kort krävs): livespel med hela klassen, alla ${P.modes} spellägen, egna ordlistor, läxor, statistik per klass, PDF/CSV-rapporter, obegränsat antal klasser och inga annonser. Vi mejlar dig dagen före den första betalningen. Avslutar du innan dess betalar du ingenting, annars kostar det ${P.price}/mån tills du avslutar. Planen för skolor och avdelningar kostar ${P.schoolPrice} per lärare och år för minst ${P.schoolMin} lärare och betalas mot faktura eller inköpsorder — begär en offert nedan. Administratörsöversikter, distriktsövergripande statistik, läroplansbibliotek och SSO finns på vår färdplan — berätta vad ni behöver nedan.`,
  whyTitle: 'Varför skolor väljer LexiClash',
  why: [
    { title: 'Ingen inloggning för elever', body: 'Eleverna ansluter med en klasskod och ett visningsnamn. Det finns inga elevkonton, e-postadresser eller lösenord att skapa. Läraren kan ändå se klassens framsteg och skriva ut rapporter.' },
    { title: '6 språk, inklusive hebreiska RTL', body: 'Engelska, hebreiska (fullt höger-till-vänster), spanska, svenska, japanska och ryska med inbyggda ordböcker — byggda för tvåspråkiga, ESL- och immersionsklassrum.' },
    { title: '1v1-dueller + klassomfattande spel', body: 'Para ihop elever ansikte mot ansikte eller kör en live-runda med hela klassen, upp till 50 elever. Ordbyggande spel, inte passiva flervalsfrågor.' },
    { title: 'Noll förberedelse, noll annonser', body: 'Välj en ordlista — er egen eller vår — välj ett läge, dela koden. Ingen förberedelse, och inga annonser i klassrummet, någonsin.' },
  ],
  compareTitle: 'Vad du kan göra innan du betalar',
  compareHeaders: { tool: 'Verktyg', theirFreeTier: 'Deras gratisversion' },
  compareIntro:
    `Gratis klassrumsverktyg skiljer sig mycket åt i vad de faktiskt låter en verklig klass göra innan de tar betalt per lärare eller elev. LexiClash ger lärare ${P.days} gratisdagar i stället för en gratisplan. Här är den ärliga jämförelsen.`,
  compareRows: [
    { competitor: 'Kahoot', freeTierLimit: 'Gratisversionen tillåter 10–40 livespelare beroende på kontotyp — trångt för en hel klass.', lexiclash: `${P.days} gratisdagar, sedan ${P.price}/mån. Upp till ${P.students} elever i ett livespel, statistik och rapporter ingår.` },
    { competitor: 'Gimkit', freeTierLimit: 'Gratisversionen tillåter obegränsat antal spelare i utvalda lägen, men rapporter och proläge kostar.', lexiclash: `${P.days} gratisdagar, sedan ${P.price}/mån. Rapporter och alla lägen ingår, plus ${P.languages} språk inklusive hebreiska RTL.` },
    { competitor: 'Vocabulary.com', freeTierLimit: 'Ingen meningsfull gratisversion för verklig klassrumsanvändning — betalplan krävs för att komma igång.', lexiclash: `Kostar också för klassbruk: ${P.days} gratisdagar att testa med klassen (kort krävs), sedan ${P.price}/mån.` },
    { competitor: 'Wordwall', freeTierLimit: 'Gratisversionen begränsad till ett fåtal aktivitetstyper.', lexiclash: `Alla spellägen och obegränsat antal klasser i ${P.days} gratisdagar, sedan ${P.price}/mån.` },
  ],
  compareBreakdownPrompt: 'Vill du se hela jämförelsen?',
  compareBreakdownCta: 'LexiClash vs Kahoot — jämförelse funktion för funktion',
  comingTitle: 'På vår färdplan för skolor och distrikt',
  comingIntro:
    'Det här är funktionerna som skolor säger att de behöver i stor skala. Klassrumsspelet och Teacher Pros statistik och rapporter finns redan idag — punkterna nedan är inte byggda än. Berätta vad er skola behöver, så hör vi av oss när de blir tillgängliga.',
  coming: [
    { title: 'Distriktsadministratörens instrumentpanel', body: 'Färdplan: se användningen i varje klass och från varje lärare i din skola eller ditt distrikt från en plats.' },
    { title: 'Klass- och distriktsövergripande statistik', body: 'Färdplan: kohortriktmärken och distriktsövergripande rapporter, utöver den statistik per klass som Teacher Pro redan ger dig idag.' },
    { title: 'Läroplansbibliotek', body: 'Färdplan: kurerade flerspråkiga ordsamlingar mappade till din läroplan, över alla sex språken.' },
    { title: 'Enkel inloggning (SSO)', body: 'Färdplan: Clever, ClassLink och Google Sign-In för smidig distriktsutrullning. Berätta vilken av dem er skola använder.' },
  ],
  leadTitle: 'Begär en offert för skolan',
  leadIntro:
    `Använder du LexiClash med din klass, eller vill ni införa det på hela skolan eller avdelningen? Berätta vad ni behöver — vi hör av oss med en offert (${P.schoolPrice} per lärare och år för minst ${P.schoolMin} lärare, faktura eller inköpsorder) eller tidig tillgång till funktionerna på färdplanen ovan.`,
  faqTitle: 'Skolor och distrikt — vanliga frågor',
  faqs: [
    { q: 'Är LexiClash gratis för lärare?', a: `De första ${P.days} dagarna är gratis. Kort krävs för att börja, inget dras under gratisdagarna och vi mejlar dig dagen före den första betalningen. Sedan kostar Teacher Pro ${P.price}/månad tills du avslutar. Då ingår klassomfattande spel, alla ${P.modes} spellägen, alla sex språken, obegränsat antal klasser, läxor, statistik per klass och PDF/CSV-rapporter, utan annonser och utan inloggning för elever. Eleverna spelar alltid gratis, och du kan spela ett provspel innan du lägger till ett kort.` },
    { q: 'Vad ingår i en skol- eller distriktsplan?', a: `Planen för skolor och avdelningar kostar ${P.schoolPrice} per lärare och år för minst ${P.schoolMin} lärare. Ni beställer via formuläret på den här sidan och betalar mot faktura eller inköpsorder. Varje lärare får Teacher Pro: statistik, rapporter och läxverktyg. Administratörsöversikter, distriktsövergripande statistik, läroplansbibliotek och SSO för skol- eller distriktsutrullning finns på vår färdplan och är inte lanserade än — berätta vad ni behöver så hör vi av oss.` },
    { q: 'Behöver eleverna konton eller inloggning?', a: 'Nej. Eleverna ansluter med en klasskod och ett visningsnamn. Det finns inga elevkonton, e-postadresser eller lösenord att skapa. Läraren kan ändå se klassens framsteg och skriva ut rapporter. Det gör en skolövergripande lansering mycket enklare än verktyg som kräver klasslistor eller SSO innan man kan spela.' },
    { q: 'Vilka språk stöds?', a: 'Engelska, hebreiska (fullt höger-till-vänster-stöd), spanska, svenska, japanska och ryska, var och en med en inbyggd ordbok — byggd för ESL, tvåspråkiga och immersionsklassrum.' },
    { q: 'Hur börjar vi vår provperiod eller får en skolplan?', a: `Registrera dig som lärare och lägg till ett kort för att starta dina ${P.days} gratisdagar av Teacher Pro (sedan ${P.price}/mån, avsluta när du vill). Gäller det en hel skola eller avdelning? Fyll i formuläret på den här sidan med din roll, skola och hur många lärare som behöver Pro, så hör vi av oss med en offert (${P.schoolPrice} per lärare och år, minst ${P.schoolMin} lärare, faktura eller inköpsorder).` },
    { q: 'Hur skiljer sig detta från Kahoot, Gimkit eller Quizlet?', a: `Det är quiz-/flashcardverktyg som är engelskfokuserade. LexiClash är ett ordbyggande spel (inte flervalsfrågor), stöder sex språk inklusive hebreiska RTL, rymmer en hel klass på upp till ${P.students} elever, med ${P.modes} livelägen.` },
    { q: 'Kan jag använda LexiClash för ESL eller elever med engelska som andraspråk (ELL)?', a: 'Ja — LexiClash byggdes med språkinlärare i åtanke. Det stöder engelska, hebreiska (RTL), spanska, svenska, japanska och ryska med inbyggda ordböcker. Eleverna kan tävla på sitt eget språk eller öva det språk de lär sig, vilket gör det naturligt för ESL, tvåspråkiga och immersionsklassrum. Ordbyggande spel — där elever hittar, stavar och skickar in riktiga ord mot en levande motståndare eller hela klassen — stärker ordförråd och stavning organiskt, utan passiva flervalsfrågor.' },
    { q: 'Kan eleverna använda LexiClash som ett stavningsövningsspel?', a: 'Ja. LexiClashs ordbyggande format — där elever hittar, stavar och skickar in riktiga ord mot en levande motståndare eller hela klassen — gör stavningsövning konkurrenskraftig och engagerande i stället för passiv. Lärare använder det för stavningsuppvärmningar, repetitioner i slutet av ett avsnitt och klassrumsturneringar.' },
    { q: 'Fungerar LexiClash på Chromebooks och skolenheter?', a: 'Ja. LexiClash körs helt i webbläsaren — ingen app att installera, inga elevkonton att skapa. Det fungerar på Chromebooks, iPads, stationära datorer och telefoner. Eleverna ansluter med en spelkod, och lärare kan dela uppgifter direkt till Google Classroom. Distrikts-SSO (Clever, ClassLink) finns på vår färdplan.' },
  ],
  heroCta1: 'Prova ett klasspel',
  heroCta2: 'Begär en offert för skolan',
  closingTitle: 'Redo att ta LexiClash till din skola?',
  closingCta: 'Begär en offert för skolan',
};

const JA: ForSchoolsContent = {
  metaTitle: '学校向け語彙・ESL単語ゲーム — LexiClash',
  metaDescription:
    'K-12クラス向けの語彙とESLスペリング練習 — 学生ログイン不要、6言語（英語、ヘブライ語、スペイン語、スウェーデン語、日本語、ロシア語）、1v1単語決闘とクラス全体（最大50人）プレイ、広告なし。7日間無料（カード登録が必要）、その後はTeacher Pro 月額$9、学校・学科は教員1人あたり年$49から。',
  ogTitle: '学校向けLexiClash — 語彙とESL単語ゲーム',
  ogDescription:
    'すべてのクラスルーム向け語彙・ESL単語ゲーム — 学生ログイン不要、6言語、1v1決闘、広告なし。7日間無料（カード登録が必要）、その後はTeacher Pro 月額$9、学校・学科は教員1人あたり年$49から。',
  heroTag: '学校・学区向け',
  heroH1: 'あなたの学校が実際に',
  heroHighlight: '使える語彙ゲーム',
  heroSubtitle:
    `先生はクラスで${P.days}日間無料、その後はTeacher Proが月${P.price}です。開始にはカード登録が必要ですが、無料期間中の請求はなく、いつでも解約できます。生徒はいつでも無料で、ログインは不要、授業内の広告も一切ありません。${P.modes}つのライブモードすべてとクラス数無制限を、ヘブライ語RTL対応を含む${P.languages}言語で使えます。学校・学科での導入なら、お見積もりをご依頼ください。`,
  freeForeverTitle: `${P.days}日間無料、その後はTeacher Pro 月額${P.price}。学校・学科は教員1人あたり年${P.schoolPrice}から`,
  freeForeverBody:
    `新しく始める先生は、Teacher Proを${P.days}日間無料で使えます（カード登録が必要）。ライブのクラス全体プレイ、${P.modes}つのゲームモードすべて、独自の単語リスト、宿題、クラスごとの分析、PDF/CSVの進捗レポート、クラス数無制限、広告なし。最初の請求の前日にメールでお知らせします。それまでに解約すれば料金はかからず、解約しない場合は月額${P.price}です。学校・学科プランは教員1人あたり年${P.schoolPrice}で、教員${P.schoolMin}人以上からお申し込みいただけます。お支払いは請求書または発注書に対応しています。お見積もりは下のフォームからご依頼ください。管理者ダッシュボード、クラス間分析、カリキュラムライブラリ、SSOは今後の開発計画にあります — 下のフォームで必要な機能をお知らせください。`,
  whyTitle: 'なぜ学校がLexiClashを選ぶのか',
  why: [
    { title: '学生ログイン不要', body: '学生はクラスコードと表示名で参加します。学生用のアカウント、メールアドレス、パスワードを用意する必要はありません。先生はクラスの進み具合を確認し、レポートを印刷できます。' },
    { title: '6言語対応（ヘブライ語RTL含む）', body: '英語、ヘブライ語（完全なRTLサポート）、スペイン語、スウェーデン語、日本語、ロシア語 — ネイティブ辞書を完備し、バイリンガル、ESL、イマージョンのクラスルーム向けです。' },
    { title: '1v1決闘とクラス全体プレイ', body: '学生をペアで対戦させるか、最大50人のライブのクラス全体ラウンドを実施。単語構築ゲームで、受動的な選択式ではありません。' },
    { title: '準備ゼロ、広告ゼロ', body: '単語リストを選び（自分のリストでも当社のリストでも）、モードを選び、コードを共有するだけ。準備は不要、そして授業内の広告は一切ありません。' },
  ],
  compareTitle: '支払う前にどこまで使えるか',
  compareHeaders: { tool: 'ツール', theirFreeTier: '他社の無料プラン' },
  compareIntro:
    `無料のクラスルームゲームツールは、教師や学生ごとに課金される前に実際のクラスで何ができるかが大きく異なります。LexiClashにあるのは先生向けの無料プランではなく、${P.days}日間の無料期間です。以下が正直な比較です。`,
  compareRows: [
    { competitor: 'Kahoot', freeTierLimit: '無料プランはアカウントの種類によりライブプレイヤー数が10〜40人に制限され、クラス全体には手狭です。', lexiclash: `${P.days}日間無料、その後は月${P.price}。ライブゲームは最大${P.students}人、分析とレポートも含まれます。` },
    { competitor: 'Gimkit', freeTierLimit: '無料プランは主要モードでは人数無制限ですが、レポートとプロモードは有料です。', lexiclash: `${P.days}日間無料、その後は月${P.price}。レポートと全モード込みで、ヘブライ語RTLを含む${P.languages}言語に対応。` },
    { competitor: 'Vocabulary.com', freeTierLimit: '実際のクラス運用に使える無料プランは実質なく、始めるには有料プランが必要です。', lexiclash: `クラスでの利用はこちらも有料です。${P.days}日間無料で試せて（カード登録が必要）、その後は月${P.price}。` },
    { competitor: 'Wordwall', freeTierLimit: '無料プランは少数のアクティビティ種類に制限されています。', lexiclash: `すべてのゲームモードとクラス数無制限を${P.days}日間無料で、その後は月${P.price}。` },
  ],
  compareBreakdownPrompt: '詳しい比較をご覧になりますか？',
  compareBreakdownCta: 'LexiClash vs Kahoot — 機能ごとの徹底比較',
  comingTitle: '学校・学区向けの今後の開発計画',
  comingIntro:
    'これらは、規模を拡大する際に学校が必要だと教えてくれる機能です。クラスルームゲームとTeacher Proの分析・レポートはすでに提供中です — 以下の項目はまだ構築されていません。学校に必要なことを教えてください。ご利用可能になり次第、ご連絡します。',
  coming: [
    { title: '学区管理者ダッシュボード', body: '開発計画中：学校や学区内のすべてのクラスと教師の利用状況を、1か所から確認できます。' },
    { title: 'クラス間・学区分析', body: '開発計画中：コホート比較と学区全体のレポートを、Teacher Proがすでに提供しているクラスごとの分析に加えて提供します。' },
    { title: 'カリキュラムコンテンツライブラリ', body: '開発計画中：あなたのカリキュラムにマッピングされた多言語の単語セットを、6言語すべてで提供します。' },
    { title: 'シングルサインオン（SSO）', body: '開発計画中：学区への簡単な導入のためのClever、ClassLink、Googleサインイン。学校でどれを使用しているか教えてください。' },
  ],
  leadTitle: '学校向けの見積もりを依頼',
  leadIntro:
    `すでにクラスでLexiClashをお使いですか？それとも学校や学科全体への導入をお考えですか？ご要望をお聞かせください。学校向けのお見積もり（教員1人あたり年${P.schoolPrice}、教員${P.schoolMin}人以上、請求書・発注書対応）、または上記の開発計画中の機能への早期アクセスについてご連絡します。`,
  faqTitle: '学校・学区 — よくある質問',
  faqs: [
    { q: 'LexiClashは教師にとって無料ですか？', a: `最初の${P.days}日間は無料です。開始にはカード登録が必要ですが、無料期間中の請求はなく、最初の請求の前日にメールでお知らせします。その後は、解約するまでTeacher Proが月額${P.price}です。クラス全体プレイ、${P.modes}つのゲームモードすべて、${P.languages}言語すべて、クラス数無制限、宿題、クラスごとの分析、PDF/CSVの進捗レポートが含まれ、広告も学生ログインもありません。生徒はいつでも無料で、サンプルのクラスゲームはカード登録なしで遊べます。` },
    { q: '学校または学区プランには何が含まれますか？', a: `学校・学科プランは教員1人あたり年${P.schoolPrice}で、教員${P.schoolMin}人以上からご利用いただけます。このページのフォームからお申し込みいただき、請求書または発注書でお支払いください。教員全員がTeacher Pro（分析、レポート、宿題ツール）を使えます。学校・学区への導入向けの管理者ダッシュボード、クラス間分析、カリキュラムライブラリ、SSOは今後の開発計画にあり、まだ提供されていません — 必要なことを教えていただければご連絡します。` },
    { q: '学生にアカウントやログインは必要ですか？', a: 'いいえ。学生はクラスコードと表示名で参加します。学生用のアカウント、メールアドレス、パスワードを用意する必要はありません。先生はクラスの進み具合を確認し、レポートを印刷できます。これにより、名簿登録やプレイ前のSSOを必要とするツールよりも、学校全体への展開がはるかに簡単になります。' },
    { q: 'どの言語に対応していますか？', a: '英語、ヘブライ語（完全なRTLサポート）、スペイン語、スウェーデン語、日本語、ロシア語 — それぞれネイティブ辞書を完備し、ESL、バイリンガル、イマージョンのクラスルーム向けです。' },
    { q: 'トライアルを始める、または学校プランを取得するにはどうすればよいですか？', a: `教師として登録し、カードを登録すると、Teacher Proの${P.days}日間無料トライアルを開始できます（その後は月${P.price}、いつでも解約できます）。学校や学科全体への導入をお考えの場合は、このページのフォームに役職、学校名、Proが必要な教員の人数をご記入ください。学校向けのお見積もり（教員1人あたり年${P.schoolPrice}、教員${P.schoolMin}人以上、請求書・発注書対応）をお送りします。` },
    { q: 'Kahoot、Gimkit、Quizletとどう違いますか？', a: `それらは英語優先のクイズ／フラッシュカードツールです。LexiClashは単語構築ゲーム（選択式ではありません）で、ヘブライ語RTLを含む${P.languages}言語に対応し、最大${P.students}人のクラス全体で一緒に遊べて、${P.modes}つのライブモードを提供します。` },
    { q: 'ESLや英語学習者（ELL）の学生にLexiClashを使えますか？', a: 'はい — LexiClashは言語学習者を念頭に作られました。英語、ヘブライ語（RTL）、スペイン語、スウェーデン語、日本語、ロシア語にネイティブ辞書で対応しています。学生は自分の言語で競い合ったり、学んでいる言語を練習したりできるため、ESL、バイリンガル、イマージョンのクラスルームに自然にフィットします。単語構築ゲーム — 学生がライブの対戦相手やクラス全体を相手に本物の単語を見つけ、つづり、送信する — は、受動的な選択式なしで語彙とつづりを自然に強化します。' },
    { q: '学生はLexiClashをスペリング練習ゲームとして使えますか？', a: 'はい。LexiClashの単語構築フォーマット — 学生がライブの対戦相手やクラス全体を相手に本物の単語を見つけ、つづり、送信する — は、スペリング練習を受動的ではなく競争的で魅力的なものにします。教師は語彙のウォーミングアップ、単元末のレビュー、クラス内トーナメントに活用しています。' },
    { q: 'LexiClashはChromebookや学校の端末で動作しますか？', a: 'はい。LexiClashはブラウザで完全に動作します — アプリのインストール不要、学生アカウントの用意も不要です。Chromebook、iPad、デスクトップ、スマートフォンで動作します。学生はゲームコードで参加し、教師は課題をGoogle Classroomに直接共有できます。学区向けのSSO（Clever、ClassLink）は今後の開発計画にあります。' },
  ],
  heroCta1: 'クラスゲームのサンプルを遊ぶ',
  heroCta2: '学校向けの見積もりを依頼',
  closingTitle: 'LexiClashを学校に導入する準備はできましたか？',
  closingCta: '学校向けの見積もりを依頼',
};

const ES: ForSchoolsContent = {
  metaTitle: 'Juegos de vocabulario y ESL para escuelas — LexiClash',
  metaDescription:
    'Juegos de vocabulario y práctica de ortografía en inglés para aulas K-12 — sin inicios de sesión de estudiantes, 6 idiomas (inglés, hebreo, español, sueco, japonés, ruso), duelos de palabras 1v1 y juego en clase completo para hasta 50 estudiantes, sin anuncios. 7 días gratis (se pide tarjeta), después Teacher Pro $9/mes; escuelas y departamentos desde $49 por docente / año.',
  ogTitle: 'LexiClash para escuelas — Juegos de vocabulario y ESL',
  ogDescription:
    'Juegos de vocabulario y ESL para cada aula — sin inicios de sesión de estudiantes, 6 idiomas, duelos 1v1, sin anuncios. 7 días gratis (se pide tarjeta), después Teacher Pro $9/mes; escuelas y departamentos desde $49 por docente / año.',
  heroTag: 'Para escuelas y distritos',
  heroH1: 'Juegos de vocabulario que toda tu escuela puede',
  heroHighlight: 'usar de verdad',
  heroSubtitle:
    `Los docentes tienen ${P.days} días gratis con su clase y después Teacher Pro cuesta ${P.price} al mes. Se pide tarjeta para empezar, no se cobra nada durante los días gratis y puedes cancelar cuando quieras. Los estudiantes siempre juegan gratis, sin inicios de sesión y sin anuncios en clase, nunca. Incluye los ${P.modes} modos en vivo, clases ilimitadas y ${P.languages} idiomas, incluido hebreo RTL. ¿Es para una escuela o un departamento? Pide una cotización.`,
  freeForeverTitle: `${P.days} días gratis, después Teacher Pro ${P.price}/mes. Escuelas y departamentos desde ${P.schoolPrice} por docente / año`,
  freeForeverBody:
    `Cada maestro nuevo empieza con ${P.days} días gratis de Teacher Pro (se pide tarjeta): juego en vivo con toda la clase, los ${P.modes} modos de juego, tus propias listas de palabras, tareas, análisis por clase, informes de progreso en PDF/CSV, clases ilimitadas y sin anuncios. Te escribimos el día antes del primer cobro. Si cancelas antes, no pagas nada; si no, cuesta ${P.price}/mes hasta que canceles. El plan para escuelas y departamentos cuesta ${P.schoolPrice} por docente al año a partir de ${P.schoolMin} docentes, y se paga con factura u orden de compra: pide una cotización más abajo. Los paneles de administración, el análisis entre clases, las bibliotecas de currículo y el SSO están en nuestra hoja de ruta — cuéntanos qué necesitas más abajo.`,
  whyTitle: 'Por qué las escuelas eligen LexiClash',
  why: [
    { title: 'Sin inicios de sesión de estudiantes', body: 'Los estudiantes entran con un código de clase y un nombre visible. No hay cuentas de estudiante, correos ni contraseñas que crear. El profesor puede ver el progreso de la clase e imprimir informes.' },
    { title: '6 idiomas, incluido hebreo RTL', body: 'Inglés, hebreo (derecha a izquierda completo), español, sueco, japonés y ruso con diccionarios nativos — diseñado para aulas bilingües, ESL e inmersión de idiomas.' },
    { title: 'Duelos 1v1 + juego en clase', body: 'Empareja estudiantes en duelos uno contra uno o ejecuta una ronda en vivo con toda la clase, hasta 50 estudiantes. Construcción de palabras, no opción múltiple pasiva.' },
    { title: 'Cero preparación, cero anuncios', body: 'Elige una lista de palabras — la tuya o la nuestra — elige un modo, comparte el código. Sin preparación, y sin anuncios en clase, nunca.' },
  ],
  compareTitle: 'Qué puedes hacer antes de pagar',
  compareHeaders: { tool: 'Herramienta', theirFreeTier: 'Su versión gratuita' },
  compareIntro:
    `Las herramientas gratuitas para el aula varían mucho en lo que realmente permiten hacer a una clase real antes de cobrar por maestro o por estudiante. LexiClash ofrece a los docentes ${P.days} días gratis en lugar de un plan gratuito. Aquí está la comparación honesta.`,
  compareRows: [
    { competitor: 'Kahoot', freeTierLimit: 'El nivel gratuito permite entre 10 y 40 jugadores en vivo según el tipo de cuenta — ajustado para una clase completa.', lexiclash: `${P.days} días gratis, después ${P.price}/mes. Hasta ${P.students} estudiantes en una partida en vivo, con análisis e informes incluidos.` },
    { competitor: 'Gimkit', freeTierLimit: 'El nivel gratuito permite jugadores ilimitados en los modos destacados, pero los informes y modos pro son de pago.', lexiclash: `${P.days} días gratis, después ${P.price}/mes. Informes y todos los modos incluidos, en ${P.languages} idiomas, incluido hebreo RTL.` },
    { competitor: 'Vocabulary.com', freeTierLimit: 'Sin un nivel gratuito real para uso real en el aula — se requiere un plan de pago para empezar.', lexiclash: `También es de pago para usarlo en clase: ${P.days} días gratis para probarlo (se pide tarjeta), después ${P.price}/mes.` },
    { competitor: 'Wordwall', freeTierLimit: 'El nivel gratuito se limita a un pequeño número de tipos de actividad.', lexiclash: `Todos los modos de juego y clases ilimitadas durante ${P.days} días gratis, después ${P.price}/mes.` },
  ],
  compareBreakdownPrompt: '¿Quieres ver el desglose completo?',
  compareBreakdownCta: 'LexiClash vs Kahoot — comparación función por función',
  comingTitle: 'En nuestra hoja de ruta para escuelas y distritos',
  comingIntro:
    'Estas son las funciones que las escuelas nos dicen que necesitan a escala. El juego de aula y el análisis e informes de Teacher Pro ya están disponibles hoy — lo de abajo todavía no está construido. Cuéntanos qué necesita tu escuela y te avisaremos cuando esté disponible.',
  coming: [
    { title: 'Panel de administración de distrito', body: 'Hoja de ruta: ve el uso en cada clase y de cada maestro de tu escuela o distrito desde un solo lugar.' },
    { title: 'Análisis entre clases y de distrito', body: 'Hoja de ruta: puntos de referencia de cohortes e informes a nivel de distrito, además del análisis por clase que Teacher Pro ya te da hoy.' },
    { title: 'Bibliotecas de contenido de currículo', body: 'Hoja de ruta: conjuntos de palabras multilingües curados y asignados a tu currículo, en los seis idiomas.' },
    { title: 'Inicio de sesión único (SSO)', body: 'Hoja de ruta: Clever, ClassLink e inicio de sesión con Google para una implementación de distrito sencilla. Cuéntanos cuál usa tu escuela.' },
  ],
  leadTitle: 'Pide una cotización para tu escuela',
  leadIntro:
    `¿Ya usas LexiClash con tu clase, o quieres llevarlo a toda la escuela o el departamento? Cuéntanos qué necesitas y te enviaremos una cotización (${P.schoolPrice} por docente al año a partir de ${P.schoolMin} docentes, con factura u orden de compra) o te daremos acceso anticipado a las funciones de la hoja de ruta de arriba.`,
  faqTitle: 'Escuelas y distritos — preguntas frecuentes',
  faqs: [
    { q: '¿Es LexiClash gratis para maestros?', a: `Los primeros ${P.days} días son gratis. Se pide tarjeta para empezar, no se cobra nada durante los días gratis y te escribimos el día antes del primer cobro. Después Teacher Pro cuesta ${P.price}/mes hasta que canceles. Incluye juego con toda la clase, los ${P.modes} modos de juego, los seis idiomas, clases ilimitadas, tareas, análisis por clase e informes de progreso en PDF/CSV, sin anuncios y sin inicios de sesión de estudiantes. Los estudiantes siempre juegan gratis, y puedes jugar una partida de muestra antes de añadir una tarjeta.` },
    { q: '¿Qué incluyen los planes escolares o de distrito?', a: `El plan para escuelas y departamentos cuesta ${P.schoolPrice} por docente al año a partir de ${P.schoolMin} docentes. Se solicita con el formulario de esta página y se paga con factura u orden de compra. Cada docente recibe Teacher Pro: análisis, informes y herramientas de tareas. Los paneles de administración, el análisis entre clases, las bibliotecas de currículo y el SSO para implementación escolar o de distrito están en nuestra hoja de ruta y aún no están disponibles — cuéntanos qué necesitas y te contactaremos.` },
    { q: '¿Los estudiantes necesitan cuentas o inicios de sesión?', a: 'No. Los estudiantes entran con un código de clase y un nombre visible. No hay cuentas de estudiante, correos ni contraseñas que crear. El profesor puede ver el progreso de la clase e imprimir informes. Eso hace que una implementación en toda la escuela sea mucho más simple que las herramientas que requieren registro o SSO antes de jugar.' },
    { q: '¿Qué idiomas son compatibles?', a: 'Inglés, hebreo (compatibilidad completa de derecha a izquierda), español, sueco, japonés y ruso, cada uno con un diccionario nativo — diseñado para aulas ESL, bilingües e inmersión de idiomas.' },
    { q: '¿Cómo iniciamos nuestra prueba u obtenemos un plan escolar?', a: `Regístrate como maestro y añade una tarjeta para iniciar tus ${P.days} días gratis de Teacher Pro (después ${P.price}/mes, cancela cuando quieras). ¿Es para toda una escuela o un departamento? Completa el formulario de esta página con tu rol, tu escuela y cuántos docentes necesitan Pro, y te enviaremos una cotización (${P.schoolPrice} por docente al año, a partir de ${P.schoolMin} docentes, con factura u orden de compra).` },
    { q: '¿En qué se diferencia de Kahoot, Gimkit o Quizlet?', a: `Esas son herramientas de cuestionarios/tarjetas que priorizan el inglés. LexiClash es un juego de construcción de palabras (no opción múltiple), admite seis idiomas incluido hebreo RTL, admite una clase completa de hasta ${P.students} estudiantes, con ${P.modes} modos en vivo.` },
    { q: '¿Puedo usar LexiClash para estudiantes de ESL o aprendices de inglés (ELL)?', a: 'Sí — LexiClash fue diseñado pensando en los aprendices de idiomas. Admite inglés, hebreo (RTL), español, sueco, japonés y ruso con diccionarios nativos. Los estudiantes pueden competir en su propio idioma o practicar el idioma que están aprendiendo, lo que lo hace naturalmente adecuado para aulas ESL, bilingües e inmersión de idiomas. La mecánica de construcción de palabras — donde los estudiantes encuentran, deletrean y envían palabras reales contra un oponente en vivo o toda la clase — refuerza el vocabulario y la ortografía de forma orgánica, sin opción múltiple pasiva.' },
    { q: '¿Pueden los estudiantes usar LexiClash como un juego de práctica de ortografía?', a: 'Sí. El formato de construcción de palabras de LexiClash — donde los estudiantes encuentran, deletrean y envían palabras reales contra un oponente en vivo o toda la clase — hace que la práctica de ortografía sea competitiva y atractiva en lugar de pasiva. Los maestros lo usan para calentamientos de vocabulario, repasos de fin de unidad y torneos en clase.' },
    { q: '¿Funciona LexiClash en Chromebooks y dispositivos escolares?', a: 'Sí. LexiClash se ejecuta completamente en el navegador — sin aplicación que instalar, sin cuentas de estudiante que crear. Funciona en Chromebooks, iPads, computadoras de escritorio y teléfonos. Los estudiantes se unen con un código de juego, y los maestros pueden compartir tareas directamente en Google Classroom. El SSO de distrito (Clever, ClassLink) está en nuestra hoja de ruta.' },
  ],
  heroCta1: 'Prueba una partida de clase',
  heroCta2: 'Pide una cotización para tu escuela',
  closingTitle: '¿Listo para llevar LexiClash a tu escuela?',
  closingCta: 'Pide una cotización para tu escuela',
};

export function getForSchoolsContent(locale: string): ForSchoolsContent {
  // All six education locales are indexed (see EDUCATION_LOCALES + page.tsx robots),
  // so the marketing body is authored natively per locale. The interactive lead form
  // is localized separately via t().
  switch (locale) {
    case 'ru':
      return RU;
    case 'he':
      return HE;
    case 'sv':
      return SV;
    case 'ja':
      return JA;
    case 'es':
      return ES;
    default:
      return EN;
  }
}
