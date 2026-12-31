/**
 * Homepage publisher content — the single source for both the visible
 * About/FAQ section (HomepageContentSection) and the FAQPage JSON-LD emitted
 * by page.tsx.
 *
 * Google requires FAQPage structured data to match copy that is actually
 * visible on the page, which is why these two outputs must read the same
 * array. Until 2026-08-25 the JSON-LD came from a second, divergent copy in
 * lib/seo/homepageFaqJsonLd.ts whose first four questions only branched on
 * `he`/`ru` — /es and /sv shipped English answers inside their structured
 * data (confirmed live by curl). That file is gone; edit the FAQ here.
 */

import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';

export interface HomepageSeoContent {
  title: string;
  description: string;
  features: string[];
  faq: { question: string; answer: string }[];
}

export const WHAT_IS_QUESTION = 'What is LexiClash?';

export const seoContent: Record<string, HomepageSeoContent> = {
  en: {
    title: 'LexiClash — Free Multiplayer Word Game Online',
    description:
      'LexiClash is a free online multiplayer word game that combines the grid-based word hunting of Boggle with real-time competitive gameplay. Find words on a shared letter grid, race against friends or strangers, and climb the leaderboard — all in your browser with no download or signup required. Play in English, Hebrew, Swedish, Japanese, Spanish, or Russian across multiple game modes including Classic, Word Hunt, Blast, and the daily Word Wheel challenge. LexiClash also features Adventure Mode with 100 progressive levels across 10 themed worlds, Brain Training drills for cognitive improvement, and a Party Mode designed for group play on a shared TV screen.',
    features: [
      `Real-time multiplayer word battles — 2 to ${MAX_PLAYERS_PER_ROOM} players on the same grid simultaneously`,
      'Six distinct game modes: Classic, Word Hunt, Blast, Wheel Rush, Adventure, and Brain Training',
      'Daily Word Wheel challenge with global leaderboards and streak tracking',
      'Adventure Mode with 70 levels across 10 themed worlds, boss fights, and progressive difficulty',
      'Brain Training drills: Lightning Round, Rare Gems, Combo Master, Pattern Switcher, Memory Hunt',
      'Party Mode for game nights — play on a shared TV with phones as controllers',
      'Five language support: English, Hebrew (RTL), Swedish, Japanese, Spanish, and Russian',
      'No download, no signup — play instantly in any modern browser on phone, tablet, or desktop',
      'Custom avatars, achievements, XP progression, and seasonal leaderboards',
      'Built on peer-reviewed cognitive science — word games improve vocabulary, memory, and processing speed',
    ],
    faq: [
      {
        question: WHAT_IS_QUESTION,
        answer:
          'LexiClash is a free multiplayer word game you play in the browser. Find words on a shared letter grid in real time, race friends or ranked opponents, and climb a global leaderboard. No download and no signup. Play in six languages and start a match in seconds.',
      },
      {
        question: 'How do I play LexiClash?',
        answer:
          'LexiClash is a free multiplayer word game where you find words on a letter grid in real time. Swipe or type to connect adjacent letters and form words before the timer runs out. Longer words score more points, and finding words quickly builds combos that add bonus points. You can play solo, against AI, or challenge friends in private rooms.',
      },
      {
        question: 'Is LexiClash free to play?',
        answer:
          'Yes — LexiClash is completely free with no download or account required. Open it in your browser and start playing immediately. Every game mode is free to play. Outside of class, you may see an ad between games, a banner in the mobile app, or a video you choose to watch for a reward. Teacher, student and classroom pages have no ads, and neither do games played with a class.',
      },
      {
        question: 'How is LexiClash different from Boggle, Scrabble, or Wordle?',
        answer:
          'Unlike Scrabble (turn-based tile placement) or Wordle (single daily guess), LexiClash is a real-time competitive word hunt on a shared grid. Everyone plays simultaneously under time pressure, with live score feeds and combo chains. Think of it as Boggle meets esports — same grid-search concept, but multiplayer, scored, and fast.',
      },
      {
        question: 'What languages does LexiClash support?',
        answer:
          'LexiClash supports six languages: English, Hebrew (with full right-to-left support), Swedish, Japanese, Spanish, and Russian. Each language has its own validated dictionary, scoring system, and localized UI. You can switch languages at any time from the settings menu.',
      },
      {
        question: 'Can I play LexiClash on my phone?',
        answer:
          'Yes — LexiClash is a progressive web app optimized for mobile browsers. It works on any modern smartphone, tablet, or desktop without downloading an app. Swipe to find words on touch screens or type on desktop keyboards.',
      },
      {
        question: 'What is the Daily Word Wheel?',
        answer:
          'The Daily Word Wheel is a free daily word puzzle: a wheel of letters where you form as many words as possible, and every word must include the center letter. All players worldwide get the same wheel at midnight UTC. No download, no signup — play in your browser and share results like Wordle.',
      },
      {
        question: 'What is Word Hunt?',
        answer:
          'Word Hunt is a daily word-search puzzle: you have 10 attempts to find the hidden word on the board. All players worldwide get the same board at midnight UTC. Share your result with friends. Play free on LexiClash — no download, no signup.',
      },
      {
        question: 'Which word games can I play on LexiClash?',
        answer:
          'LexiClash has free word games you can play in your browser without downloading anything or signing up. They include Classic (real-time word battles for 2–50 players), Word Wheel, Word Hunt, Word Bridge, Blast Mode, and Adventure. The All games section on this page lists every current game.',
      },
    ],
  },
  ru: {
    title: 'LexiClash — бесплатная игра в слова онлайн',
    description:
      'LexiClash — это бесплатная многопользовательская игра в слова, которая соединяет поиск слов на буквенном поле в духе «Балды» и «Боггла» с соревновательным геймплеем в реальном времени. Составляйте слова из букв на общем поле, соревнуйтесь с друзьями или случайными соперниками и поднимайтесь в таблице лидеров — прямо в браузере, без скачивания и регистрации. Играйте на русском, английском, иврите, шведском, японском или испанском в нескольких режимах: «Классический», «Охота за словами», «Бласт» и ежедневное «Колесо слов». В LexiClash также есть режим приключений с 70 уровнями в 10 тематических мирах, тренировки для мозга и режим вечеринки для игры компанией на одном экране телевизора.',
    features: [
      `Битвы в слова в реальном времени — от 2 до ${MAX_PLAYERS_PER_ROOM} игроков на одном поле одновременно`,
      'Шесть режимов: «Классический», «Охота за словами», «Бласт», «Колесо слов», «Приключение» и «Тренировка мозга»',
      'Ежедневное «Колесо слов» (слово дня) с мировыми таблицами лидеров и сериями',
      'Режим приключений: 70 уровней в 10 тематических мирах, боссы и растущая сложность',
      'Тренировки мозга: молниеносный раунд, редкие самоцветы, мастер комбо, переключатель шаблонов',
      'Режим вечеринки для игровых вечеров — играйте на экране телевизора, телефоны как пульты',
      'Поддержка шести языков: русский, английский, иврит (RTL), шведский, японский и испанский',
      'Без скачивания и регистрации — играйте сразу в любом современном браузере на телефоне, планшете или компьютере',
      'Свои аватары, достижения, прокачка опыта и сезонные таблицы лидеров',
      'Игры в слова развивают словарный запас, память и скорость мышления',
    ],
    faq: [
      {
        question: 'Что такое LexiClash и как играть?',
        answer:
          'LexiClash — это бесплатная игра в слова для нескольких игроков, где вы ищете слова на буквенном поле в реальном времени. Проводите пальцем или печатайте, чтобы соединять соседние буквы и составлять слова, пока не вышло время. Чем длиннее слово, тем больше очков, а быстрые находки подряд собирают комбо, которое добавляет бонусные очки. Можно играть в одиночку, против ИИ или бросить вызов друзьям в закрытой комнате.',
      },
      {
        question: 'LexiClash бесплатный?',
        answer:
          'Да — LexiClash полностью бесплатный, без скачивания и без регистрации. Откройте его в браузере и сразу начинайте играть. Все режимы бесплатны. Вне уроков реклама может появиться между играми, баннером в мобильном приложении или в виде ролика, который вы сами решаете посмотреть за награду. На страницах для учителей, учеников и классов рекламы нет, в играх с классом тоже.',
      },
      {
        question: 'Чем LexiClash отличается от «Балды», «Эрудита» или Wordle?',
        answer:
          'В отличие от «Эрудита» (расстановка фишек по очереди) или Wordle (одна догадка в день), LexiClash — это соревновательный поиск слов в реальном времени на общем поле. Все играют одновременно под таймером, со счётом в прямом эфире и цепочками комбо. Представьте «Балду», только быструю, многопользовательскую и с очками.',
      },
      {
        question: 'Какие языки поддерживает LexiClash?',
        answer:
          'LexiClash поддерживает шесть языков: русский, английский, иврит (с полной поддержкой письма справа налево), шведский, японский и испанский. У каждого языка свой проверенный словарь, своя система очков и переведённый интерфейс. Язык можно сменить в любой момент в настройках.',
      },
      {
        question: 'Можно ли играть в LexiClash на телефоне?',
        answer:
          'Да — LexiClash это прогрессивное веб-приложение, оптимизированное для мобильных браузеров. Оно работает на любом современном смартфоне, планшете или компьютере без установки приложения. Ищите слова свайпом на сенсорном экране или печатайте на клавиатуре.',
      },
      {
        question: 'Что такое ежедневное Колесо Слов?',
        answer:
          'Ежедневное Колесо Слов — это бесплатный новый паззл каждый день: колесо с буквами, из которых составляешь как можно больше слов, и каждое слово должно содержать центральную букву. Все игроки мира получают одно и то же колесо в полночь UTC. Без скачивания, без регистрации — играй в браузере и делись результатами как в Wordle.',
      },
      {
        question: 'Что такое Word Hunt (Охота на Слова)?',
        answer:
          'Word Hunt — ежедневный паззл поиска слов: у тебя есть 10 попыток найти скрытое слово на доске. Все игроки мира получают одну и ту же доску в полночь UTC. Делись результатом с друзьями. Играй бесплатно в LexiClash — без скачивания и регистрации.',
      },
      {
        question: 'В какие словесные игры можно играть в LexiClash?',
        answer:
          'В LexiClash есть бесплатные словесные игры в браузере, без скачивания и регистрации. Среди них Классика (словесные битвы в реальном времени для 2–50 игроков), Словесное колесо, Охота за словами, Цепь слов, Режим взрыва и Приключение. Полный список текущих игр находится в разделе «Все игры» на этой странице.',
      },
    ],
  },
  he: {
    title: 'LexiClash — משחק מילים מרובה משתתפים חינם',
    description:
      'LexiClash הוא משחק מילים מרובה משתתפים חינמי בעברית שמשלב את חיפוש המילים על לוח אותיות בסגנון בוגל עם משחק תחרותי בזמן אמת בסגנון סקרבל. מצאו מילים על לוח משותף, התחרו ראש בראש מול חברים או יריבים אקראיים, וטפסו בטבלת המובילים — הכל ישירות בדפדפן, בלי הורדה ובלי הרשמה. שחקו בעברית, אנגלית, שוודית, יפנית, ספרדית או רוסית במגוון מצבי משחק: קלאסי, ציד מילים, בלאסט, גלגל מילים (מילת היום), מצב הרפתקה עם 50+ שלבים, ואימוני מוח לשיפור אוצר מילים, זיכרון ומהירות עיבוד. LexiClash כולל גם מצב מסיבה למשחק קבוצתי על מסך טלוויזיה משותף עם הטלפונים כשלטים.',
    features: [
      `קרבות מילים מרובי משתתפים בזמן אמת — 2 עד ${MAX_PLAYERS_PER_ROOM} שחקנים על אותו לוח בו-זמנית`,
      'שישה מצבי משחק: קלאסי, ציד מילים, בלאסט, גלגל מילים, הרפתקה ואימון מוח',
      'אתגר מילת היום בגלגל מילים יומי עם טבלאות מובילים גלובליות ומעקב רצפים',
      'מצב הרפתקה עם 50+ שלבים, קרבות בוסים ורמת קושי עולה',
      'אימוני מוח: סיבוב ברק, אבנים נדירות, מאסטר קומבו, מחליף תבניות וציד זיכרון',
      'מצב מסיבה לערבי משחקים — שחקו על מסך טלוויזיה משותף עם טלפונים כשלטים',
      'תמיכה בשש שפות: עברית (RTL מלא), אנגלית, שוודית, יפנית, ספרדית ורוסית',
      'ללא הורדה, ללא הרשמה — שחקו מיד בכל דפדפן מודרני בטלפון, בטאבלט או במחשב',
      'אווטרים מותאמים אישית, הישגים, התקדמות XP וטבלאות מובילים עונתיות',
      'מבוסס על מדע קוגניטיבי — משחקי מילים משפרים אוצר מילים, זיכרון ומהירות עיבוד',
    ],
    faq: [
      {
        question: 'מה זה LexiClash ואיך משחקים?',
        answer:
          'LexiClash הוא משחק מילים מרובה משתתפים חינמי שבו מוצאים מילים על לוח אותיות בזמן אמת. מחליקים אצבע או מקלידים כדי לחבר אותיות סמוכות ולהרכיב מילים לפני שייגמר הזמן. ככל שהמילה ארוכה יותר, כך מקבלים יותר נקודות, ומציאת מילים במהירות בונה קומבו שמוסיף נקודות בונוס. אפשר לשחק לבד, מול המחשב, או לאתגר חברים בחדר פרטי.',
      },
      {
        question: 'האם LexiClash חינמי לשחק?',
        answer:
          'כן — LexiClash חינמי לגמרי, בלי הורדה ובלי צורך בחשבון. פותחים בדפדפן ומתחילים לשחק מיד. כל מצבי המשחק חינמיים. מחוץ לכיתה אפשר להיתקל בפרסומת בין משחקים, בבאנר באפליקציה לנייד או בסרטון שבוחרים לראות כדי לקבל פרס. בדפים של מורים, תלמידים וכיתות אין פרסומות, וגם לא במשחקים עם הכיתה.',
      },
      {
        question: 'במה LexiClash שונה מבוגל, סקרבל או וורדל?',
        answer:
          'בניגוד לסקרבל (הנחת אריחים בתורות) או וורדל (ניחוש יומי בודד), LexiClash הוא ציד מילים תחרותי בזמן אמת על לוח משותף. כולם משחקים בו-זמנית תחת לחץ של שעון, הניקוד מתעדכן לנגד העיניים ויש שרשראות קומבו. תחשבו על בוגל — רק מהיר, תחרותי ומלא אקשן: אותו רעיון של חיפוש מילים על הלוח, אבל מרובה משתתפים ועם ניקוד.',
      },
      {
        question: 'באילו שפות LexiClash תומך?',
        answer:
          'LexiClash תומך בשש שפות: עברית (עם תמיכה מלאה מימין לשמאל), אנגלית, שוודית, יפנית, ספרדית ורוסית. לכל שפה מילון מאומת משלה, שיטת ניקוד משלה, וממשק מתורגם. ניתן להחליף שפה בכל עת מתפריט ההגדרות.',
      },
      {
        question: 'האם אפשר לשחק ב-LexiClash מהטלפון?',
        answer:
          'כן — LexiClash הוא אפליקציית אינטרנט מתקדמת (PWA) מותאמת לדפדפני מובייל. היא עובדת בכל סמארטפון, טאבלט או מחשב מודרניים ללא צורך בהורדת אפליקציה. החליקו כדי למצוא מילים במסך מגע או הקלידו במקלדת שולחנית.',
      },
      {
        question: 'מה זה גלגל המילה היומית?',
        answer:
          'גלגל המילה היומית הוא פאזל חינמי חדש מדי יום: גלגל של אותיות שממנו יוצרים כמה שיותר מילים, כאשר כל מילה חייבת לכלול את האות המרכזית. כל העולם מקבל את אותו הגלגל בחצות UTC. ללא הורדה, ללא הרשמה — שחקו בדפדפן ושלחו לחברים את התוצאה.',
      },
      {
        question: 'מה זה Word Hunt (חיפוש מילים)?',
        answer:
          'Word Hunt הוא פאזל חיפוש מילים יומי: יש לכם 10 ניסיונות למצוא את המילה המוסתרת בלוח. כל העולם מקבל את אותו הלוח בחצות UTC. שתפו את התוצאה עם חברים. שחקו חינם בלקסיקלאש — ללא הורדה, ללא הרשמה.',
      },
      {
        question: 'אילו משחקי מילים אפשר לשחק ב-LexiClash?',
        answer:
          'ב-LexiClash יש משחקי מילים חינמיים שאפשר לשחק בהם בדפדפן, בלי הורדה ובלי הרשמה. בין השאר יש משחק קלאסי (קרבות מילים בזמן אמת ל-2–50 שחקנים), גלגל מילים, ציד מילים, ראש זנב, מצב פיצוץ והרפתקה. הרשימה המלאה נמצאת בחלק "כל המשחקים" בדף הזה.',
      },
      {
        question: 'יש ב-LexiClash משחקי מילים למבוגרים?',
        answer:
          'כן. אותם משחקים מתאימים לגמרי למבוגרים. לערב עם חברים פותחים חדר פרטי ושולחים קישור, וכל סיבוב בחדר חדש נמשך דקה. לבד אפשר לשחק בגלגל המילים היומי או בראש זנב, שבו מחפשים את המילה שמחברת בין שתי מילים. לא צריך להוריד אפליקציה או להירשם.',
      },
    ],
  },
  sv: {
    title: 'LexiClash — Gratis Multiplayer-ordspel Online',
    description:
      'LexiClash är ett gratis online multiplayer-ordspel som kombinerar rutnätsbaserad ordjakt med tävlingsinriktad realtidsspelning. Hitta ord på ett delat bokstavsrutnät, tävla mot vänner eller främlingar och klättra på topplistan — allt i din webbläsare utan nedladdning eller registrering.',
    features: [
      `Ordstrider i realtid — 2 till ${MAX_PLAYERS_PER_ROOM} spelare på samma rutnät samtidigt`,
      'Sex spellägen: Klassiskt, Ordjakt, Blast, Ordhjul, Äventyr och Hjärnträning',
      'Daglig Ordhjulsutmaning med globala topplistor',
      'Äventyrsläge med 50+ nivåer och stigande svårighetsgrad',
      'Sex språk: engelska, hebreiska, svenska, japanska, spanska och ryska',
      'Ingen nedladdning — spela direkt i valfri modern webbläsare',
    ],
    faq: [
      {
        question: 'Vad är LexiClash och hur spelar man?',
        answer:
          'LexiClash är ett gratis multiplayer-ordspel där du hittar ord på ett bokstavsrutnät i realtid. Svep eller skriv för att koppla ihop intilliggande bokstäver och bilda ord innan tiden tar slut.',
      },
      {
        question: 'Är LexiClash gratis?',
        answer:
          'Ja — LexiClash är helt gratis utan nedladdning eller konto. Öppna i webbläsaren och börja spela direkt. Utanför klassrummet kan du få se en annons mellan spel, en banner i mobilappen eller en video som du själv väljer att titta på för att få en belöning. Sidorna för lärare, elever och klasser är helt reklamfria, och det är även spel med klassen.',
      },
      {
        question: 'Vad är Dagligt Ordhjul?',
        answer:
          'Dagligt Ordhjul är ett gratis ordpussel som förnyas varje dag: ett hjul med bokstäver där du bildar så många ord som möjligt, och varje ord måste innehålla mittbokstaven. Alla spelare världen över får samma hjul vid midnatt UTC. Ingen nedladdning, ingen registrering — spela i webbläsaren och dela resultat som Wordle.',
      },
      {
        question: 'Vad är Ordjakt?',
        answer:
          'Ordjakt är ett dagligt ordpussel: du har 10 försök att hitta det dolda ordet på brädet. Alla spelare världen över får samma bräde vid midnatt UTC. Dela ditt resultat med vänner. Spela gratis på LexiClash — ingen nedladdning, ingen registrering.',
      },
      {
        question: 'Vilka ordspel kan jag spela på LexiClash?',
        answer:
          'LexiClash har gratis ordspel som du spelar i webbläsaren utan att ladda ner något eller registrera dig. Bland dem finns Klassiskt (ordstrider i realtid för 2–50 spelare), Ordhjulet, Ordjakt, Ordkedja, Blast-läge och Äventyr. Avsnittet Alla spel på den här sidan visar alla aktuella spel.',
      },
    ],
  },
  ja: {
    title: 'LexiClash — 無料マルチプレイヤーワードゲーム',
    description:
      'LexiClashは、グリッドベースのワードハンティングとリアルタイム対戦を組み合わせた無料オンラインマルチプレイヤーワードゲームです。共有レターグリッド上で単語を見つけ、友達や見知らぬ人と競い、リーダーボードを駆け上がりましょう。ダウンロードもサインアップも不要で、ブラウザですぐにプレイできます。',
    features: [
      `リアルタイムマルチプレイヤーワードバトル — 同じグリッドで2〜${MAX_PLAYERS_PER_ROOM}人が同時プレイ`,
      '6つのゲームモード：クラシック、ワードハント、ブラスト、ワードホイール、アドベンチャー、脳トレ',
      'デイリーワードホイールチャレンジとグローバルリーダーボード',
      'アドベンチャーモード：50以上のレベルとプログレッシブ難易度',
      '6言語対応：英語、ヘブライ語、スウェーデン語、日本語、スペイン語、ロシア語',
      'ダウンロード不要 — 任意のモダンブラウザで即座にプレイ',
    ],
    faq: [
      {
        question: 'LexiClashとは何ですか？どうやってプレイしますか？',
        answer:
          'LexiClashは、レターグリッド上でリアルタイムに単語を見つける無料マルチプレイヤーワードゲームです。スワイプまたはタイプで隣接する文字をつなげて単語を作り、タイマーが切れる前にスコアを稼ぎましょう。',
      },
      {
        question: 'LexiClashは無料ですか？',
        answer:
          'はい — LexiClashはダウンロード不要、アカウント不要で完全無料です。ブラウザを開いてすぐにプレイを開始できます。授業以外では、ゲームとゲームの間の広告やモバイルアプリのバナーが表示されることがあります。報酬をもらうために、自分で選んで動画広告を見ることもできます。先生・生徒・クラス用のページと、クラスで遊ぶゲームには広告が出ません。',
      },
      {
        question: 'デイリーワードホイールとは？',
        answer:
          'デイリーワードホイールは毎日新しい無料パズル。文字のホイールから単語を作り、すべての単語に中心文字を含める必要があります。全プレイヤーが世界中でUTC午前0時に同じホイールを受け取ります。ダウンロード・登録不要、ブラウザでプレイし、Wordleのように結果を共有できます。',
      },
      {
        question: 'ワードハントとは？',
        answer:
          'ワードハントは毎日のワードサーチパズルです。10回の試行で隠された単語を見つけます。全プレイヤーが世界中でUTC午前0時に同じボードを受け取ります。結果を友達とシェアできます。LexiClashで無料でプレイ — ダウンロード・登録不要。',
      },
      {
        question: 'LexiClashではどんなワードゲームで遊べますか？',
        answer:
          'LexiClashには、ダウンロードや登録なしでブラウザから遊べる無料のワードゲームがあります。クラシック（2〜50人で遊べるリアルタイムの単語バトル）、ワードホイール、ワードハント、ワードチェーン、ブラストモード、アドベンチャーなどがあります。現在遊べるすべてのゲームは、このページの「すべてのゲーム」に載っています。',
      },
    ],
  },
  es: {
    title: 'LexiClash — Juego de Palabras Multijugador Gratis Online',
    description:
      'LexiClash es un juego de palabras multijugador, gratis y en línea: todos buscan palabras en el mismo tablero a la vez, contra amigos o contra gente de cualquier país, y suben en la clasificación sin descargar nada ni registrarse.',
    features: [
      `Batallas de palabras en tiempo real — de 2 a ${MAX_PLAYERS_PER_ROOM} jugadores en el mismo tablero simultáneamente`,
      'Seis modos de juego: Clásico, Caza de Palabras, Blast, Rueda de Palabras, Aventura y Entrenamiento Cerebral',
      'Desafío diario de Rueda de Palabras con tablas de clasificación globales',
      'Modo Aventura con más de 50 niveles y dificultad progresiva',
      'Seis idiomas: inglés, hebreo, sueco, japonés, español y ruso',
      'Sin descarga — juega directamente en cualquier navegador moderno',
    ],
    faq: [
      {
        question: '¿Puedo jugar scrabble online español multijugador en LexiClash?',
        answer:
          'Sí. Crea una sala desde la página de Scrabble online español multijugador, comparte el enlace y hasta 50 jugadores compiten en tiempo real en español — sin app ni registro.',
      },
      {
        question: '¿Qué es LexiClash y cómo se juega?',
        answer:
          'LexiClash es un juego de palabras multijugador gratuito donde encuentras palabras en un tablero de letras en tiempo real. Desliza o escribe para conectar letras adyacentes y formar palabras antes de que se acabe el tiempo.',
      },
      {
        question: '¿Es gratis LexiClash?',
        answer:
          'Sí — LexiClash es completamente gratis sin descarga ni cuenta. Abre el navegador y empieza a jugar al instante. Fuera de clase, puede salirte un anuncio entre partidas, un banner en la app móvil o un vídeo que tú eliges ver a cambio de una recompensa. Las páginas de profesores, alumnos y clases no llevan anuncios, y las partidas con la clase tampoco.',
      },
      {
        question: '¿Qué es la Rueda de Palabras diaria?',
        answer:
          'La Rueda de Palabras diaria es un puzzle gratuito nuevo cada día: una rueda de letras donde formas la mayor cantidad de palabras posible, y cada palabra debe incluir la letra central. Todos los jugadores del mundo reciben la misma rueda a medianoche UTC. Sin descargas, sin registro — juega en el navegador y comparte resultados como Wordle.',
      },
      {
        question: '¿Qué es Caza de palabras?',
        answer:
          'Caza de palabras es un puzzle diario: tienes 10 intentos para encontrar la palabra oculta en el tablero. Todos los jugadores del mundo reciben el mismo tablero a medianoche UTC. Comparte tu resultado con amigos. Juega gratis en LexiClash — sin descargas, sin registro.',
      },
      {
        question: '¿A qué juegos de palabras puedo jugar en LexiClash?',
        answer:
          'LexiClash tiene juegos de palabras gratis a los que puedes jugar en el navegador, sin descargas ni registro. Entre ellos están Clásico (batallas de palabras en tiempo real para 2 a 50 jugadores), Rueda de palabras, Caza de palabras, Cadena de Palabras, Modo Blast y Aventura. La sección «Todos los juegos» de esta página muestra todos los juegos actuales.',
      },
    ],
  },
};
