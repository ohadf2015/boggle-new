// Native per-locale copy for the LexiClash vs Kahoot/Gimkit/Vocabulary.com comparison page.
// Page is English-slug + canonical /en + index:isEnglish by design.
// Translations preserve all factual claims exactly — no invention, no strengthening.
// Brand names stay in Latin script; keep numbers/facts identical across locales.

export type LocaleContent = {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  twitterTitle: string;
  twitterDescription: string;
  heroTitle: string;
  intro: string;
  ctaPlayClass: string;
  ctaForSchools: string;

  comparisonTitle: string;
  comparisonTableFeatureHeader: string;
  compareRows: Array<readonly [string, string, string, string, string]>;
  comparePricingFooter: string;

  whyTitle: string;
  whyCards: Array<{ title: string; desc: string }>;

  whenTitle: string;
  whenKahoots: string;
  whenGimkits: string;
  whenVocabularys: string;
  whenFinal: string;

  faqTitle: string;
  faqs: Array<{ q: string; a: string }>;

  moreTitle: string;
  moreCards: Array<{ title: string; sub: string }>;

  finalTitle: string;
  finalBody: string;
  finalCtaPlay: string;
  finalCtaSchools: string;
};

export const COMPARISON_LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
export type ComparisonLocale = typeof COMPARISON_LOCALES[number];

const contentMap: Record<ComparisonLocale, LocaleContent> = {
  en: {
    metaTitle: 'Best Classroom Vocabulary Game: LexiClash vs Kahoot, Gimkit & Vocabulary.com (2026) | LexiClash',
    metaDescription:
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com for classrooms, compared honestly. See the free-tier caps (Kahoot 10-40 players, Gimkit gates Pro modes, Vocabulary.com $199/classroom) and what LexiClash costs: 7 days free, then $9/mo. No student logins, 6 languages, 1v1 duels.',
    ogTitle: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — for Classrooms',
    ogDescription: 'The honest price comparison. No per-student fee, 6 languages, no student logins. 7 days free, then $9/mo.',
    twitterTitle: 'Best Classroom Vocabulary Game (2026)',
    twitterDescription: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — honest comparison.',
    heroTitle: 'The classroom vocabulary game your whole class can use, with no student logins.',
    intro:
      'Kahoot, Gimkit and Vocabulary.com are all good tools — but each one caps or prices its free tier in a way that bites a real classroom. Kahoot limits live players, Gimkit gates its Pro modes and reports behind Gimkit Pro, and Vocabulary.com has no real free classroom tier at all. LexiClash has no free teacher plan either: it is 7 days free with a card, then $9 a month, for up to 50 students in a class game, no student logins, 1v1 duels, and native dictionaries in six languages. Students always play free. Here is the honest, side-by-side comparison.',
    ctaPlayClass: 'Try a Class Game',
    ctaForSchools: 'For Schools & Districts',

    comparisonTitle: 'Side-by-side, no spin',
    comparisonTableFeatureHeader: 'Feature',
    compareRows: [
      ['Free for a full class', '7 days free, up to 50 students', '40-player cap', 'Free on featured modes; 5 in Pro modes', '✗ No free tier'],
      ['Paid tier (schools)', '$9/mo; schools $49/teacher/yr', 'Kahoot+ per teacher', '~$650–$1,000/yr', '~$199/classroom/yr'],
      ['No student logins', '✓ Join by code', '✓ PIN', 'Account-based', 'Account-based'],
      ['Core format', 'Word-formation game', 'Quiz / multiple choice', 'Quiz + game economy', 'Adaptive vocabulary drills'],
      ['1v1 duels', '✓ Built-in', '✗', '✗', '✗'],
      ['Languages (native dict.)', '✓ EN/HE/SV/JA/ES/RU', 'Text any lang; no dict.', 'English-first', 'English-first'],
      ['Hebrew RTL', '✓', '✗', '✗', '✗'],
      ['Best for', 'Vocabulary, spelling, ESL', 'Trivia / fact review', 'Review with game loop', 'Adaptive vocab mastery'],
      ['Setup time', 'Under 60 seconds', '2–5 min/quiz', '2–5 min/kit', 'Account + list setup'],
    ] as const,
    comparePricingFooter:
      'Pricing as of 2026, from public pricing pages: Kahoot free tier caps live players with Kahoot+ for advanced features; Gimkit Basic is free and unlimited on its rotating featured modes, but gates Pro modes and reports; Vocabulary.com from ~$199/classroom/yr with no free classroom tier. Always confirm current pricing on each vendor\'s site.',

    whyTitle: 'Why teachers reach for LexiClash',
    whyCards: [
      { title: 'One small price', desc: 'Every game mode, unlimited classes and reports in one teacher plan: 7 days free with a card, then $9 a month. Students always play free.' },
      { title: 'No student logins', desc: 'Students join with a code. Nothing to provision, no student data to manage — the easiest tool to roll out school-wide.' },
      { title: 'Word games, not quizzes', desc: 'For vocabulary, spelling and language practice, students find and build words instead of picking A/B/C/D. A better fit for the goal.' },
      { title: '6 languages incl. Hebrew RTL', desc: 'Native dictionaries for EN/HE/SV/JA/ES/RU — built for ESL, bilingual and immersion classrooms the others don\'t serve.' },
      { title: '1v1 vocabulary duels', desc: 'Pair students for 2–3 minute head-to-head word battles — a mode none of these three offer.' },
      { title: 'Scales to your school', desc: 'Teacher Pro for the whole team, from $49 per teacher a year for 5 or more teachers, by invoice or purchase order. See the For Schools page.' },
    ],

    whenTitle: 'When each tool still wins',
    whenKahoots: 'for trivia, fact recall and presentation-driven review quizzes, its quiz-show format is purpose-built and hard to beat.',
    whenGimkits: 'its money/upgrade game loop is genuinely motivating for review days when you want a game-economy hook.',
    whenVocabularys: 'for deep, adaptive, curriculum-aligned vocabulary mastery with per-student progression, it\'s a strong dedicated platform.',
    whenFinal: 'Many teachers use more than one. The point isn\'t that the others are bad — it\'s that for live, multilingual word-building with no student logins, LexiClash is built for exactly that.',

    faqTitle: 'Frequently asked questions',
    faqs: [
      {
        q: 'What is the best vocabulary game for the classroom?',
        a: 'For word and vocabulary practice specifically, LexiClash gives a whole class of up to 50 one live game with no student logins and native dictionaries in 6 languages (English, Hebrew RTL, Spanish, Swedish, Japanese, Russian). It is 7 days free with a card, then $9 a month. Kahoot, Gimkit and Vocabulary.com are strong tools with their own prices: Kahoot limits live players, Gimkit gates its Pro modes and reports behind Gimkit Pro, and Vocabulary.com has no real free classroom tier ($199/classroom to start).',
      },
      {
        q: 'Is LexiClash a free alternative to Gimkit?',
        a: 'Partly. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel. Gimkit Basic is free and unlimited on featured modes, with Pro modes and reports paid, and its school plans run roughly $650–$1,000 per year. Gimkit\'s game-economy mechanic is fun for review; LexiClash is purpose-built for word-formation and vocabulary.',
      },
      {
        q: 'Is LexiClash a free alternative to Vocabulary.com?',
        a: 'Vocabulary.com is a strong adaptive-vocabulary platform, but it has no real free classroom tier — pricing starts around $199 per classroom per year. LexiClash is 7 days free with a card, then $9 a month, with multiplayer word games, 1v1 duels and 6 languages. For curriculum-aligned adaptive drilling Vocabulary.com is excellent; for fun, multiplayer vocabulary practice LexiClash fits better.',
      },
      {
        q: 'How does LexiClash compare to Kahoot for vocabulary?',
        a: 'Kahoot is a quiz-show platform — students answer multiple-choice questions on a timer. LexiClash is a word-formation game — students search for, build and recognize words. For vocabulary, spelling and language practice, word-building is a better fit than multiple-choice. On price, Kahoot has a free tier capped at 40 live players with advanced features in Kahoot+; LexiClash is 7 days free with a card, then $9 a month.',
      },
      {
        q: 'Do students need accounts or logins?',
        a: 'No. Students join a LexiClash class game with a code — no accounts to provision and no student data to manage. That makes a school- or district-wide rollout far simpler than tools that require rostering or sign-in before play.',
      },
      {
        q: 'Which one is best for ESL or multilingual classrooms?',
        a: 'LexiClash, by a wide margin: it has native dictionaries for English, Hebrew (full RTL), Spanish, Swedish, Japanese and Russian, so word games work in the target language. Kahoot, Gimkit and Vocabulary.com are English-first and do not have language-game mechanics tied to per-language dictionaries.',
      },
      {
        q: 'Can a whole school or district use LexiClash?',
        a: 'Yes. Schools and departments get Teacher Pro for every teacher from $49 per teacher a year (5 or more teachers, by invoice or purchase order). The "For Schools" page is also where you can register interest in what we have not built yet: a district admin dashboard, cross-class analytics, content libraries and SSO.',
      },
    ],

    moreTitle: 'More comparisons',
    moreCards: [
      { title: 'LexiClash vs Kahoot', sub: 'Word games vs quiz-show format.' },
      { title: 'LexiClash vs Quizlet', sub: 'Word games vs flashcards.' },
      { title: 'LexiClash for Schools', sub: 'One plan for the whole team.' },
    ],

    finalTitle: 'Bringing it to your school?',
    finalBody:
      'You can play a sample game before adding a card, and your first 7 days with the class are free. Then it is $9 a month until you cancel. If you\'re thinking about a wider rollout — or want to know what school and district options look like — tell us about your school and we\'ll bring you in early.',
    finalCtaPlay: 'Try a Class Game',
    finalCtaSchools: 'Tell Us About Your School',
  },

  sv: {
    metaTitle: 'Bästa ordspelet för klassrummet: LexiClash vs Kahoot, Gimkit & Vocabulary.com (2026) | LexiClash',
    metaDescription:
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com för klassrum, jämfört ärligt. Se begränsningarna för gratisversioner (Kahoot 40 spelare, Gimkit 5 elever, Vocabulary.com $199/klassrum) och vad LexiClash kostar: 7 dagar gratis, sedan $9/mån. Ingen elevinloggning, 6 språk, 1v1-dueller.',
    ogTitle: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — för klassrum',
    ogDescription: 'Den ärliga prisjämförelsen. Ingen avgift per elev, 6 språk, ingen elevinloggning. 7 dagar gratis, sedan $9/mån.',
    twitterTitle: 'Bästa ordspelet för klassrummet (2026)',
    twitterDescription: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — ärlig jämförelse.',
    heroTitle: 'Ordspelet för klassrummet som hela klassen kan använda, utan elevinloggning.',
    intro:
      'Kahoot, Gimkit och Vocabulary.com är alla bra verktyg — men var och en begränsar eller prissätter sin gratisversion på ett sätt som påverkar riktiga klassrum. Kahoot begränsar antalet direktspelare, Gimkit lägger sina Pro-lägen och rapporter i Gimkit Pro, och Vocabulary.com har ingen gratis klassrumsversion alls. LexiClash har inte heller någon gratis lärarplan: 7 dagar gratis med kort, sedan $9 i månaden, för upp till 50 elever i ett klasspel, utan elevinloggning, med 1v1-dueller och ordböcker på sex språk. Här är den ärliga jämförelsen sida vid sida.',
    ctaPlayClass: 'Prova ett klasspel',
    ctaForSchools: 'För skolor och distrikt',

    comparisonTitle: 'Sida vid sida, utan vridning',
    comparisonTableFeatureHeader: 'Funktion',
    compareRows: [
      ['Gratis för en hel klass', '7 dagar gratis, upp till 50 elever', 'Gräns på 40 spelare', 'Gratis i utvalda lägen; 5 i Pro-lägen', '✗ Ingen gratisversion'],
      ['Betald version (skolor)', '$9/mån; skolor $49/lärare/år', 'Kahoot+ per lärare', '~$650–$1,000/år', '~$199/klassrum/år'],
      ['Ingen elevloggning', '✓ Anslut med kod', '✓ PIN', 'Kontobaserad', 'Kontobaserad'],
      ['Kärnformat', 'Ordbindningsspel', 'Quiz / flervalssamling', 'Quiz + spelekonomisystem', 'Adaptiv ordöversiktsträning'],
      ['1v1-dueller', '✓ Inbyggt', '✗', '✗', '✗'],
      ['Språk (inbyggd ordbok)', '✓ EN/HE/SV/JA/ES/RU', 'Text på vilket språk som helst; ingen ordbok', 'Engelskfokuserad', 'Engelskfokuserad'],
      ['Hebreiska RTL', '✓', '✗', '✗', '✗'],
      ['Bäst för', 'Ordförråd, stavning, ESL', 'Trivia / faktaåterkallelse', 'Granskning med spelloop', 'Adaptiv ordöversiktsmästerskap'],
      ['Installationstid', 'Under 60 sekunder', '2–5 min/frågesport', '2–5 min/kit', 'Konto + listinstallation'],
    ] as const,
    comparePricingFooter:
      'Prissättning från 2026, från offentliga prissidor: Kahoots gratisversion begränsar direktspelarna med Kahoot+ för avancerade funktioner; Gimkit Basic är gratis och obegränsat i de utvalda lägena, Pro-lägen och rapporter kostar, skolplaner ~$650–$1,000/år; Vocabulary.com från ~$199/klassrum/år utan gratis klassrumsversion. Bekräfta alltid aktuell prissättning på varje leverantörs webbplats.',

    whyTitle: 'Varför lärare väljer LexiClash',
    whyCards: [
      { title: 'Ett lågt pris', desc: 'Alla spellägen, obegränsat antal klasser och rapporter i en enda lärarplan: 7 dagar gratis med kort, sedan $9 i månaden. Eleverna spelar alltid gratis.' },
      { title: 'Ingen elevloggning', desc: 'Elever ansluter med en kod. Ingenting att etablera, ingen elevdata att hantera — det enklaste verktyget för utbyggnad på skolnivå.' },
      { title: 'Ordspel, inte quiz', desc: 'För ordförråd, stavning och språkträning hittar och bygger eleverna ord istället för att välja A/B/C/D. En bättre passning för målet.' },
      { title: '6 språk inkl. hebreiska RTL', desc: 'Inbyggda ordböcker för EN/HE/SV/JA/ES/RU — designade för ESL, tvåspråkiga och nedsänkningsklassrum som de andra inte tjänar.' },
      { title: '1v1 ordöversikt-dueller', desc: 'Para elever för 2–3 minuters rakt motsatt ordbataljer — ett läge som ingen av dessa tre erbjuder.' },
      { title: 'Skalbar för din skola', desc: 'Teacher Pro för hela kollegiet, från $49 per lärare och år för minst 5 lärare, mot faktura eller inköpsorder. Se sidan För skolor.' },
    ],

    whenTitle: 'När varje verktyg fortfarande vinner',
    whenKahoots: 'för trivia, faktaåterkallelse och presentationsdrivna granskningstester, dess quiz-show-format är specialbyggt och svårt att slå.',
    whenGimkits: 'dess pengar/uppgraderingsspelloop är genuint motiverande för granskningsdagar när du vill ha en spelekonomikrok.',
    whenVocabularys: 'för djup, adaptiv, läroplansjusterad ordöversiktsmästerskap med elevspecifik progression, det är en stark dedikerad plattform.',
    whenFinal: 'Många lärare använder mer än en. Poängen är inte att de andra är dåliga — det är att LexiClash är byggt just för live-ordspel på flera språk utan elevinloggning.',

    faqTitle: 'Vanliga frågor',
    faqs: [
      {
        q: 'Vilket är det bästa ordspelet för klassrummet?',
        a: 'För ordförråds- och ordöversiktsträning specifikt ger LexiClash en hel klass på upp till 50 elever ett gemensamt livespel, utan elevinloggning och med inbyggda ordböcker på 6 språk (engelska, hebreiska RTL, spanska, svenska, japanska, ryska). Priset är 7 dagar gratis med kort, sedan $9 i månaden. Kahoot, Gimkit och Vocabulary.com är starka verktyg med egna priser: Kahoot begränsar antalet spelare, Gimkit lägger Pro-lägen och rapporter i Gimkit Pro, och Vocabulary.com har ingen gratis klassrumsversion ($199/klassrum för att börja).',
      },
      {
        q: 'Är LexiClash ett gratis alternativ till Gimkit?',
        a: 'Delvis. Eleverna spelar alltid gratis, och ett vanligt flerspelarrum för upp till 50 spelare är gratis, utan konto och utan kort. Klassverktygen (klasspel med egna listor, läxor, rapporter) är gratis i 7 dagar med kort, sedan kostar Teacher Pro $9 i månaden tills du avslutar. Gimkit Basic är gratis och obegränsat i de utvalda lägena, medan Pro-lägen och rapporter kostar, och skolplanerna ligger på ungefär $650–$1,000 per år. Gimkits spelekonomimekanik är rolig för granskning; LexiClash är designat för ordbindning och ordförråd.',
      },
      {
        q: 'Är LexiClash ett gratis alternativ till Vocabulary.com?',
        a: 'Vocabulary.com är en stark adaptiv ordöversiktsplattform, men den har ingen gratis klassrumsversion — prissättningen börjar omkring $199 per klassrum per år. LexiClash är gratis i 7 dagar med kort, sedan $9 i månaden, med ordspel för flera spelare, 1v1-dueller och 6 språk. För läroplansjusterad adaptiv träning är Vocabulary.com utmärkt; för rolig ordförrådsträning tillsammans passar LexiClash bättre.',
      },
      {
        q: 'Hur jämförs LexiClash med Kahoot för ordförråd?',
        a: 'Kahoot är en quiz-show-plattform — elever svarar på flervalssamlingar på en timer. LexiClash är ett ordbindningsspel — elever söker efter, bygger och känner igen ord. För ordförråd, stavning och språkträning är ordbindning en bättre passning än flervalssamling. Priset: Kahoot har en gratisversion med högst 40 spelare och avancerade funktioner i Kahoot+; LexiClash är gratis i 7 dagar med kort, sedan $9 i månaden.',
      },
      {
        q: 'Behöver elever konton eller loggning?',
        a: 'Nej. Elever ansluter till ett LexiClash klassrumsspel med en kod — inga konton att etablera och ingen elevdata att hantera. Det gör utbyggnad på skol- eller distriktnivå mycket enklare än verktyg som kräver samling eller inloggning före spel.',
      },
      {
        q: 'Vilken är bäst för ESL eller flerspråkiga klassrum?',
        a: 'LexiClash, utan tvekan: den har inbyggda ordböcker för engelska, hebreiska (full RTL), spanska, svenska, japanska och ryska, så ordspel fungerar på målspråket. Kahoot, Gimkit och Vocabulary.com är engelskfokuserade och har inte språkspelmekanik knutna till per-språkordböcker.',
      },
      {
        q: 'Kan en hel skola eller ett helt distrikt använda LexiClash?',
        a: 'Ja. Skolor och avdelningar får Teacher Pro för varje lärare från $49 per lärare och år (minst 5 lärare, faktura eller inköpsorder). På sidan "För skolor" kan ni också anmäla intresse för det vi inte har byggt än: adminpanel för distrikt, analys över flera klasser, innehållsbibliotek och SSO.',
      },
    ],

    moreTitle: 'Fler jämförelser',
    moreCards: [
      { title: 'LexiClash vs Kahoot', sub: 'Ordspel vs quiz-show-format.' },
      { title: 'LexiClash vs Quizlet', sub: 'Ordspel vs flashkort.' },
      { title: 'LexiClash för skolor', sub: 'En plan för hela kollegiet.' },
    ],

    finalTitle: 'Får du in det på din skola?',
    finalBody:
      'Du kan spela ett provspel innan du lägger till ett kort, och de första 7 dagarna med klassen är gratis. Sedan kostar det $9 i månaden tills du avslutar. Om du tänker på en bredare utbyggnad — eller vill veta hur skol- och distriktsalternativ ser ut — berätta om din skola och vi tar in dig tidigt.',
    finalCtaPlay: 'Prova ett klasspel',
    finalCtaSchools: 'Berätta om din skola',
  },

  ja: {
    metaTitle: 'クラス向けの最高の単語ゲーム：LexiClash vs Kahoot、Gimkit、Vocabulary.com（2026）| LexiClash',
    metaDescription:
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com を正直に比較。無料版の制限を確認（Kahoot 40プレイヤー、Gimkit 5名の学生、Vocabulary.com $199/教室）し、LexiClash の料金（7日間無料、その後は月$9）も比べられます。生徒ログインなし、6言語、1v1デュエル。',
    ogTitle: 'LexiClash vs Kahoot、Gimkit、Vocabulary.com — クラス向け',
    ogDescription: '正直な料金比較。学生ごとの手数料なし、6言語、生徒ログインなし。7日間無料、その後は月$9。',
    twitterTitle: 'クラス向けの最高の単語ゲーム（2026）',
    twitterDescription: 'LexiClash vs Kahoot、Gimkit、Vocabulary.com — 正直な比較。',
    heroTitle: 'クラス全員で使える、生徒ログイン不要の単語ゲーム。',
    intro:
      'Kahoot、Gimkit、Vocabulary.com はすべて優れたツールですが、それぞれ無料版をを実際のクラスルームに影響を与える方法で制限または価格設定しています。Kahoot は直接プレイ数を制限し、Gimkit は Pro モードとレポートを Gimkit Pro に含め、Vocabulary.com は実質的な無料教室版がまったくありません。LexiClash にも先生向けの無料プランはありません。カード登録で7日間無料、その後は月$9で、クラスゲームに最大50人が参加でき、生徒はいつでも無料です。生徒ログインなし、1v1デュエル、6言語のネイティブ辞書を備えています。正直な、横並びの比較をご紹介します。',
    ctaPlayClass: 'クラスゲームを試す',
    ctaForSchools: '学校と地区向け',

    comparisonTitle: '横並び、偏りなし',
    comparisonTableFeatureHeader: '機能',
    compareRows: [
      ['クラス全体で無料', '7日間無料、最大50人', '40人の人数制限', '注目モードは無料、Proモードは5人', '✗ 無料版なし'],
      ['有料版（学校）', '月$9、学校は教員1人あたり年$49', 'Kahoot+ (教師ごと)', '~$650–$1,000/年', '~$199/教室/年'],
      ['生徒ログインなし', '✓ コードで参加', '✓ PIN', 'アカウントベース', 'アカウントベース'],
      ['コア形式', '単語形成ゲーム', 'クイズ/多肢選択', 'クイズ + ゲーム経済', '適応型語彙ドリル'],
      ['1v1デュエル', '✓ 組み込み済み', '✗', '✗', '✗'],
      ['言語（ネイティブ辞書）', '✓ EN/HE/SV/JA/ES/RU', 'テキストは任意の言語; 辞書なし', '英語が中心', '英語が中心'],
      ['ヘブライ語RTL', '✓', '✗', '✗', '✗'],
      ['最適な用途', '語彙、綴り、ESL', '雑学/事実のリコール', 'ゲーム経済ループによるレビュー', '適応型語彙習得'],
      ['セットアップ時間', '60秒以内', '2–5分/クイズ', '2–5分/キット', 'アカウント + リストセットアップ'],
    ] as const,
    comparePricingFooter:
      '2026年の価格は公開の価格ページから：Kahoot の無料版はプレイ人数を制限し、Kahoot+ で高度な機能をゲート；Gimkit Basic は注目モードが無料で人数無制限、Pro モードとレポートは有料、学校プランは約 $650–$1,000/年；Vocabulary.com は約 $199/教室/年から始まり、無料の教室版がありません。常に各ベンダーのサイトで現在の価格を確認してください。',

    whyTitle: '教師が LexiClash を選ぶ理由',
    whyCards: [
      { title: '手ごろな料金ひとつ', desc: 'すべてのゲームモード、クラス数無制限、レポートが1つの先生向けプランに。カード登録で7日間無料、その後は月$9です。生徒はいつでも無料で遊べます。' },
      { title: '生徒ログインなし', desc: '生徒はコードで参加します。セットアップするものはなく、生徒データを管理する必要がありません — 学校全体にロールアウトするための最も簡単なツール。' },
      { title: '単語ゲーム、クイズではない', desc: '語彙、綴り、言語練習の場合、生徒は A/B/C/D を選ぶ代わりに単語を見つけて構築します。目標により適合しています。' },
      { title: 'ヘブライ語 RTL を含む 6言語', desc: 'EN/HE/SV/JA/ES/RU 用のネイティブ辞書 — ESL、二言語、没入型教室用に設計された、他のツールがサポートしていません。' },
      { title: '1v1 語彙デュエル', desc: '学生を2～3分のヘッド・トゥ・ヘッドの単語対戦でペアにします — これら3つのどれもが提供していないモード。' },
      { title: 'あなたの学校にスケール', desc: '教員5人以上なら、1人あたり年$49からTeacher Proを使えます（請求書・発注書対応）。「学校向け」ページをご覧ください。' },
    ],

    whenTitle: '各ツールがまだ勝つ場合',
    whenKahoots: '雑学、事実のリコール、プレゼンテーション駆動型のレビュークイズの場合、そのクイズショー形式は特別に作られており、打ち破るのは困難です。',
    whenGimkits: 'お金/アップグレードゲームループは、レビュー日にゲーム経済フックが欲しい時に本当に動機付けられます。',
    whenVocabularys: '深く、適応型で、カリキュラム調整された語彙習得に学生別の進捗で、強力な専用プラットフォームです。',
    whenFinal: '多くの教師は複数を使用しています。ポイントは他のツールが悪いということではなく、生徒ログインなしで多言語の単語づくりをライブで楽しむなら、LexiClash がそのために作られているということです。',

    faqTitle: 'よくある質問',
    faqs: [
      {
        q: 'クラス向けの最高の単語ゲームは何ですか？',
        a: '単語と語彙練習の場合、LexiClash は最大50人のクラス全員が1つのライブゲームに参加でき、生徒ログインなし、6言語（英語、ヘブライ語 RTL、スペイン語、スウェーデン語、日本語、ロシア語）のネイティブ辞書を備えています。料金はカード登録で7日間無料、その後は月$9です。Kahoot、Gimkit、Vocabulary.com は強力なツールですが、それぞれ料金があります：Kahoot は参加人数を制限し、Gimkit は Pro モードとレポートを Gimkit Pro に含め、Vocabulary.com は無料の教室版がありません（開始するには $199/教室）。',
      },
      {
        q: 'LexiClash は Gimkit の無料代替品ですか？',
        a: '一部は無料です。生徒はいつでも無料で遊べ、通常のマルチプレイルーム（最大50人）もアカウントやカードなしで無料です。クラス向けの機能（自分の単語リストでのクラスゲーム、宿題、レポート）はカード登録で7日間無料、その後は解約するまでTeacher Proが月$9です。Gimkit Basic は注目モードが無料で人数無制限ですが、Pro モードとレポートは有料で、学校プランは年間約 $650–$1,000 です。Gimkit のゲーム経済メカニズムはレビューに楽しいです；LexiClash は単語形成と語彙向けに特別に設計されています。',
      },
      {
        q: 'LexiClash は Vocabulary.com の無料代替品ですか？',
        a: 'Vocabulary.com は強力な適応型語彙プラットフォームですが、実質的な無料教室版がなく — 価格は年間約 $199 クラスあたり $199 から始まります。LexiClash はカード登録で7日間無料、その後は月$9で、マルチプレイヤー単語ゲーム、1v1デュエル、6言語があります。カリキュラム調整された適応型ドリルの場合、Vocabulary.com は優れています；楽しいマルチプレイヤー語彙練習の場合、LexiClash がより適しています。',
      },
      {
        q: 'LexiClash は語彙の面で Kahoot とどのように比較されますか？',
        a: 'Kahoot はクイズショープラットフォームです — 学生はタイマー上の多肢選択問題に答えます。LexiClash は単語形成ゲームです — 学生は単語を検索、構築、認識します。語彙、綴り、言語練習の場合、単語構築は多肢選択よりも適切です。料金面では、Kahoot には最大40人の無料版があり、高度な機能は Kahoot+ に含まれます。LexiClash はカード登録で7日間無料、その後は月$9です。',
      },
      {
        q: '生徒はアカウントまたはログインが必要ですか？',
        a: 'いいえ。生徒は LexiClash クラスゲームにコードで参加します — アカウント プロビジョニング不要、生徒データ管理不要。これにより、ロースター化またはプレイ前のサインインが必要なツールよりも、学校または地区全体のロールアウトがはるかに簡単になります。',
      },
      {
        q: 'ESL またはマルチリンガルクラス向けはどれが最適ですか？',
        a: 'LexiClash、圧倒的に：英語、ヘブライ語（完全 RTL）、スペイン語、スウェーデン語、日本語、ロシア語のネイティブ辞書があり、単語ゲームは対象言語で機能します。Kahoot、Gimkit、Vocabulary.com は英語が中心で、言語別辞書に関連する言語ゲームメカニクスがありません。',
      },
      {
        q: '学校全体または地区全体が LexiClash を使用できますか？',
        a: 'はい。学校・学科では、教員1人あたり年$49から（5人以上、請求書・発注書対応）全員がTeacher Proを使えます。「学校向け」ページでは、まだ開発していない機能（地区管理ダッシュボード、クラス横断の分析、コンテンツライブラリ、SSO）へのご関心も登録できます。',
      },
    ],

    moreTitle: 'その他の比較',
    moreCards: [
      { title: 'LexiClash vs Kahoot', sub: '単語ゲーム vs クイズショー形式。' },
      { title: 'LexiClash vs Quizlet', sub: '単語ゲーム vs フラッシュカード。' },
      { title: '学校向け LexiClash', sub: '先生全員で使えるプラン。' },
    ],

    finalTitle: '学校に導入しようとしていますか？',
    finalBody:
      'カードを登録する前にサンプルゲームを遊べ、クラスでの最初の7日間は無料です。その後は解約するまで月$9です。より広いロールアウトを検討している場合、または学校と地区のオプションがどのように見えるかを知りたい場合は、学校について教えていただければ、早期にお連れします。',
    finalCtaPlay: 'クラスゲームを試す',
    finalCtaSchools: 'あなたの学校について教えてください',
  },

  es: {
    metaTitle: 'Mejor juego de vocabulario para el aula: LexiClash vs Kahoot, Gimkit y Vocabulary.com (2026) | LexiClash',
    metaDescription:
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com para aulas, comparación honesta. Consulta los límites de versión gratuita (Kahoot 40 jugadores, Gimkit 5 estudiantes, Vocabulary.com $199/aula) y cuánto cuesta LexiClash: 7 días gratis, después $9/mes. Sin inicio de sesión de estudiantes, 6 idiomas, duelos 1v1.',
    ogTitle: 'LexiClash vs Kahoot, Gimkit y Vocabulary.com — para aulas',
    ogDescription: 'La comparación honesta de precios. Sin cuotas por estudiante, 6 idiomas, sin inicio de sesión de estudiantes. 7 días gratis, después $9/mes.',
    twitterTitle: 'Mejor juego de vocabulario para el aula (2026)',
    twitterDescription: 'LexiClash vs Kahoot, Gimkit y Vocabulary.com — comparación honesta.',
    heroTitle: 'El juego de palabras para el aula que puede usar toda la clase, sin cuentas de estudiantes.',
    intro:
      'Kahoot, Gimkit y Vocabulary.com son herramientas valiosas — pero cada una limita o fija el precio de su versión gratuita de una manera que afecta a las aulas reales. Kahoot limita los jugadores en vivo, Gimkit deja sus modos Pro y los informes en Gimkit Pro, y Vocabulary.com no tiene una versión de aula verdaderamente gratuita. LexiClash tampoco tiene un plan docente gratuito: 7 días gratis con tarjeta y después $9 al mes, con hasta 50 estudiantes en una partida de clase, sin inicio de sesión de estudiantes, duelos 1v1 y diccionarios nativos en seis idiomas. Aquí está la comparación honesta lado a lado.',
    ctaPlayClass: 'Prueba una partida de clase',
    ctaForSchools: 'Para escuelas y distritos',

    comparisonTitle: 'Lado a lado, sin sesgo',
    comparisonTableFeatureHeader: 'Función',
    compareRows: [
      ['Gratuito para una clase completa', '7 días gratis, hasta 50 estudiantes', 'Límite de 40 jugadores', 'Gratis en modos destacados; 5 en modos Pro', '✗ Sin versión gratuita'],
      ['Nivel de pago (escuelas)', '$9/mes; escuelas $49/docente/año', 'Kahoot+ por maestro', '~$650–$1,000/año', '~$199/aula/año'],
      ['Sin inicio de sesión de estudiantes', '✓ Únete por código', '✓ PIN', 'Basado en cuenta', 'Basado en cuenta'],
      ['Formato principal', 'Juego de formación de palabras', 'Quiz / opción múltiple', 'Quiz + economía de juego', 'Ejercicios de vocabulario adaptativos'],
      ['Duelos 1v1', '✓ Integrado', '✗', '✗', '✗'],
      ['Idiomas (diccionario nativo)', '✓ EN/HE/SV/JA/ES/RU', 'Texto en cualquier idioma; sin diccionario', 'Centrado en inglés', 'Centrado en inglés'],
      ['Hebreo RTL', '✓', '✗', '✗', '✗'],
      ['Mejor para', 'Vocabulario, ortografía, ESL', 'Trivias / recuperación de hechos', 'Revisión con bucle de juego', 'Dominio de vocabulario adaptativo'],
      ['Tiempo de configuración', 'Menos de 60 segundos', '2–5 min/quiz', '2–5 min/kit', 'Cuenta + configuración de lista'],
    ] as const,
    comparePricingFooter:
      'Precios a partir de 2026, desde páginas de precios públicas: la versión gratuita de Kahoot limita los jugadores en vivo con Kahoot+ para funciones avanzadas; Gimkit Basic es gratis e ilimitado en los modos destacados, con los modos Pro y los informes de pago, planes escolares ~$650–$1,000/año; Vocabulary.com desde ~$199/aula/año sin versión de aula gratuita. Siempre confirma los precios actuales en el sitio de cada proveedor.',

    whyTitle: 'Por qué los maestros eligen LexiClash',
    whyCards: [
      { title: 'Un solo precio pequeño', desc: 'Todos los modos de juego, clases ilimitadas e informes en un único plan docente: 7 días gratis con tarjeta y después $9 al mes. Los estudiantes siempre juegan gratis.' },
      { title: 'Sin inicio de sesión de estudiantes', desc: 'Los estudiantes se unen con un código. Nada que configurar, sin datos de estudiantes que administrar — la herramienta más fácil para implementar en toda la escuela.' },
      { title: 'Juegos de palabras, no cuestionarios', desc: 'Para vocabulario, ortografía y práctica del idioma, los estudiantes encuentran y construyen palabras en lugar de elegir A/B/C/D. Mejor adaptación al objetivo.' },
      { title: '6 idiomas incl. hebreo RTL', desc: 'Diccionarios nativos para EN/HE/SV/JA/ES/RU — diseñados para aulas de ESL, bilingües e inmersión que los otros no atienden.' },
      { title: 'Duelos de vocabulario 1v1', desc: 'Empareja estudiantes para batallas de palabras cara a cara de 2–3 minutos — un modo que ninguno de estos tres ofrece.' },
      { title: 'Se escala a tu escuela', desc: 'Teacher Pro para todo el equipo, desde $49 por docente al año a partir de 5 docentes, con factura u orden de compra. Mira la página Para escuelas.' },
    ],

    whenTitle: 'Cuándo cada herramienta aún gana',
    whenKahoots: 'para trivias, recuperación de hechos y cuestionarios de revisión dirigidos por presentación, su formato de concurso está diseñado especialmente y es difícil de superar.',
    whenGimkits: 'su bucle de dinero/mejora es genuinamente motivador para días de revisión cuando quieres un gancho de economía de juego.',
    whenVocabularys: 'para dominio de vocabulario profundo, adaptativo y alineado con el currículo con progresión por estudiante, es una plataforma dedicada fuerte.',
    whenFinal: 'Muchos maestros usan más de una. El punto no es que los otros sean malos — es que LexiClash está hecho justo para formar palabras en vivo, en varios idiomas y sin cuentas de estudiantes.',

    faqTitle: 'Preguntas frecuentes',
    faqs: [
      {
        q: '¿Cuál es el mejor juego de vocabulario para el aula?',
        a: 'Para práctica de palabras y vocabulario específicamente, LexiClash reúne a una clase de hasta 50 estudiantes en una misma partida en vivo, sin inicio de sesión de estudiantes y con diccionarios nativos en 6 idiomas (inglés, hebreo RTL, español, sueco, japonés, ruso). Cuesta así: 7 días gratis con tarjeta y después $9 al mes. Kahoot, Gimkit y Vocabulary.com son herramientas sólidas con sus propios precios: Kahoot limita los jugadores en vivo, Gimkit deja los modos Pro y los informes en Gimkit Pro, y Vocabulary.com no tiene una versión de aula verdaderamente gratuita ($199/aula para comenzar).',
      },
      {
        q: '¿Es LexiClash una alternativa gratuita a Gimkit?',
        a: 'En parte. El alumnado siempre juega gratis, y una sala multijugador normal para hasta 50 jugadores es gratis, sin cuenta ni tarjeta. Las herramientas de clase (partidas con tus propias listas, tareas e informes) son gratis 7 días con tarjeta y después Teacher Pro cuesta $9 al mes hasta que canceles. Gimkit Basic es gratis e ilimitado en los modos destacados, los modos Pro y los informes son de pago, y sus planes escolares cuestan aproximadamente $650–$1,000 por año. La mecánica de economía de juego de Gimkit es divertida para revisar; LexiClash está diseñado específicamente para formación de palabras y vocabulario.',
      },
      {
        q: '¿Es LexiClash una alternativa gratuita a Vocabulary.com?',
        a: 'Vocabulary.com es una plataforma de vocabulario adaptativa sólida, pero no tiene una versión de aula verdaderamente gratuita — la fijación de precios comienza alrededor de $199 por aula por año. LexiClash ofrece 7 días gratis con tarjeta y después $9 al mes, con juegos de palabras multijugador, duelos 1v1 y 6 idiomas. Para ejercicios adaptativos alineados con el currículo, Vocabulary.com es excelente; para práctica de vocabulario divertida y multijugador, LexiClash encaja mejor.',
      },
      {
        q: '¿Cómo compara LexiClash con Kahoot para vocabulario?',
        a: 'Kahoot es una plataforma de concurso — los estudiantes responden preguntas de opción múltiple en un temporizador. LexiClash es un juego de formación de palabras — los estudiantes buscan, construyen y reconocen palabras. Para vocabulario, ortografía y práctica del idioma, la formación de palabras es mejor que la opción múltiple. En cuanto al precio, Kahoot tiene una versión gratuita de hasta 40 jugadores y deja las funciones avanzadas en Kahoot+; LexiClash ofrece 7 días gratis con tarjeta y después $9 al mes.',
      },
      {
        q: '¿Los estudiantes necesitan cuentas o inicios de sesión?',
        a: 'No. Los estudiantes se unen a un juego de clase LexiClash con un código — sin cuentas que configurar, sin datos de estudiantes que administrar. Eso hace que un despliegue en toda la escuela o distrito sea mucho más simple que las herramientas que requieren nómina o inicio de sesión antes de jugar.',
      },
      {
        q: '¿Cuál es mejor para aulas ESL o multilingües?',
        a: 'LexiClash, por mucho: tiene diccionarios nativos para inglés, hebreo (RTL completo), español, sueco, japonés y ruso, para que los juegos de palabras funcionen en el idioma de destino. Kahoot, Gimkit y Vocabulary.com están centrados en inglés y no tienen mecánicas de juego de idioma vinculadas a diccionarios por idioma.',
      },
      {
        q: '¿Puede una escuela o distrito completo usar LexiClash?',
        a: 'Sí. Las escuelas y los departamentos tienen Teacher Pro para cada docente desde $49 por docente al año (a partir de 5 docentes, con factura u orden de compra). En la página "Para escuelas" también puedes registrar interés en lo que aún no hemos construido: panel de administración del distrito, análisis entre clases, bibliotecas de contenido y SSO.',
      },
    ],

    moreTitle: 'Más comparaciones',
    moreCards: [
      { title: 'LexiClash vs Kahoot', sub: 'Juegos de palabras vs formato de concurso.' },
      { title: 'LexiClash vs Quizlet', sub: 'Juegos de palabras vs tarjetas de memoria.' },
      { title: 'LexiClash para escuelas', sub: 'Un plan para todo el equipo.' },
    ],

    finalTitle: '¿Lo llevas a tu escuela?',
    finalBody:
      'Puedes jugar una partida de muestra antes de añadir una tarjeta, y los primeros 7 días con tu clase son gratis. Después cuesta $9 al mes hasta que canceles. Si estás pensando en un despliegue más amplio — o quieres saber cómo se ven las opciones de escuela y distrito — cuéntanos sobre tu escuela y te llevaremos temprano.',
    finalCtaPlay: 'Prueba una partida de clase',
    finalCtaSchools: 'Cuéntanos sobre tu escuela',
  },

  he: {
    metaTitle: 'משחק אוצר המילים הטוב ביותר לכיתה: LexiClash vs Kahoot, Gimkit & Vocabulary.com (2026) | LexiClash',
    metaDescription:
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com לכיתות, השוואה כנה. ראו את המגבלות בגרסה החינם (Kahoot 40 משחקים, Gimkit 5 תלמידים, Vocabulary.com $199 לכיתה) וכמה עולה LexiClash: 7 ימים חינם, ואז $9 לחודש. ללא חשבונות תלמידים, 6 שפות, דו קרבות 1v1.',
    ogTitle: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — לכיתות',
    ogDescription: 'השוואת מחירים כנה. ללא עלות לכל תלמיד, 6 שפות, ללא חשבונות תלמידים. 7 ימים חינם, ואז $9 לחודש.',
    twitterTitle: 'משחק אוצר המילים הטוב ביותר לכיתה (2026)',
    twitterDescription: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — השוואה כנה.',
    heroTitle: 'משחק אוצר המילים שכל הכיתה משחקת יחד, בלי חשבונות תלמידים.',
    intro:
      'Kahoot, Gimkit ו-Vocabulary.com הם כלים טובים — אבל כל אחד מגביל או מתמחר את הגרסה החינם בדרך שפוגעת בכיתה אמיתית. Kahoot מגביל משחקים חי, Gimkit שומר את מצבי ה-Pro ואת הדוחות ל-Gimkit Pro, ו-Vocabulary.com אין לה בכלל גרסת כיתה חינם. גם ל-LexiClash אין תוכנית מורים חינמית: 7 ימים חינם עם כרטיס, ואז $9 לחודש, עם עד 50 תלמידים במשחק כיתתי, בלי חשבונות תלמידים, עם דו קרבות 1v1, ומילונים מובנים בשש שפות. הנה ההשוואה הכנה זו לצד זו.',
    ctaPlayClass: 'נסו משחק כיתתי',
    ctaForSchools: 'לבתי ספר ומחוזות',

    comparisonTitle: 'זה לצד זה, ללא טרנדים',
    comparisonTableFeatureHeader: 'תכונה',
    compareRows: [
      ['חינם לכיתה מלאה', '7 ימים חינם, עד 50 תלמידים', 'עד 40 שחקנים', 'חינם במצבים נבחרים; 5 במצבי Pro', '✗ ללא גרסה חינם'],
      ['רמה בתשלום (בתי ספר)', '$9 לחודש; בתי ספר $49 למורה לשנה', 'Kahoot+ לכל מורה', '~$650–$1,000/שנה', '~$199/כיתה/שנה'],
      ['ללא כניסה לתלמידים', '✓ הצטרף לפי קוד', '✓ PIN', 'מבוסס חשבון', 'מבוסס חשבון'],
      ['פורמט ליבה', 'משחק יצירת מילים', 'חידון / בחירה מרובה', 'חידון + כלכלת משחק', 'תרגילי אוצר מילים אדפטיביים'],
      ['דו קרבות 1v1', '✓ מובנה', '✗', '✗', '✗'],
      ['שפות (מילון נטיבי)', '✓ EN/HE/SV/JA/ES/RU', 'טקסט בכל שפה; ללא מילון', 'ממוקדת באנגלית', 'ממוקדת באנגלית'],
      ['עברית (מימין לשמאל)', '✓', '✗', '✗', '✗'],
      ['הטוב ביותר ל', 'אוצר מילים, איות, ESL', 'טריוויה / ציטוט עובדות', 'סקירה עם לולאת משחק', 'שליטה באוצר מילים אדפטיבית'],
      ['זמן הגדרה', 'פחות מ-60 שניות', '2-5 דקות/חידון', '2-5 דקות/ערכה', 'חשבון + הגדרת רשימה'],
    ] as const,
    comparePricingFooter:
      'תמחור מ-2026, מעמודי תמחור ציבוריים: גרסה חינם של Kahoot מגבילה משחקים חי עם Kahoot+ לתכונות מתקדמות; Gimkit Basic חינמי וללא הגבלה במצבים הנבחרים, מצבי Pro ודוחות בתשלום, תוכניות בתי ספר ~$650–$1,000/שנה; Vocabulary.com מ-~$199/כיתה/שנה ללא גרסת כיתה חינם. תמיד אמת את התמחור הנוכחי בעמוד של כל ספק.',

    whyTitle: 'למה מורים בוחרים ב-LexiClash',
    whyCards: [
      { title: 'מחיר אחד קטן', desc: 'כל מצבי המשחק, כיתות ללא הגבלה ודוחות בתוכנית מורים אחת: 7 ימים חינם עם כרטיס, ואז $9 לחודש. תלמידים תמיד משחקים בחינם.' },
      { title: 'ללא כניסה לתלמידים', desc: 'תלמידים מצטרפים עם קוד. לא צריך להגדיר, ללא נתוני תלמידים לניהול — הכלי הקל ביותר להרמה ברמה בית הספר.' },
      { title: 'משחקי מילים, לא חידונים', desc: 'עבור אוצר מילים, איות ותרגול שפה, תלמידים מוצאים ובונים מילים במקום לבחור A/B/C/D. התאמה טובה יותר לתכלית.' },
      { title: '6 שפות כולל עברית (מימין לשמאל)', desc: 'מילונים מובנים עבור EN/HE/SV/JA/ES/RU — בנוי לכיתות ESL, דו-לשוניות וטבילה שאחרים לא משרתים.' },
      { title: 'דו קרבות אוצר מילים 1v1', desc: 'זווג תלמידים לקרבות מילים פנים אל פנים של 2-3 דקות — מצב שאחד מהשלושה לא מציע.' },
      { title: 'מתרחב לבית הספר שלך', desc: 'Teacher Pro לכל הצוות, החל מ-$49 למורה לשנה מ-5 מורים ומעלה, בחשבונית או בהזמנת רכש. הפרטים בעמוד לבתי ספר.' },
    ],

    whenTitle: 'כאשר כל כלי עדיין מנצח',
    whenKahoots: 'לטריוויה, ציטוט עובדות וחידונים סקירה מונעים הצגה, פורמט המשחק שלו בנוי למטרה וקשה להשמיט.',
    whenGimkits: 'לולאת המשחק שלה של כסף/שדרוג היא באמת מוטיבציה לימי סקירה כשאתה רוצה קולב כלכלת משחק.',
    whenVocabularys: 'לשליטה עמוקה, אדפטיבית ומיושרת בתוכנית לימודים בהתקדמות לתלמיד, היא פלטפורמה ייעודית חזקה.',
    whenFinal: 'מורים רבים משתמשים ביותר מאחד. העניין אינו שאחרים רעים — זה ש-LexiClash נבנה בדיוק בשביל בניית מילים חיה, בכמה שפות ובלי חשבונות תלמידים.',

    faqTitle: 'שאלות נפוצות',
    faqs: [
      {
        q: 'מהו משחק אוצר המילים הטוב ביותר לכיתה?',
        a: 'עבור תרגול מילים ואוצר מילים ספציפיים, LexiClash מכניס כיתה שלמה של עד 50 תלמידים למשחק חי אחד, בלי חשבונות תלמידים ועם מילונים מובנים בשש שפות (אנגלית, עברית (מימין לשמאל), ספרדית, שוודית, יפנית, רוסית). המחיר: 7 ימים חינם עם כרטיס, ואז $9 לחודש. Kahoot, Gimkit ו-Vocabulary.com הם כלים חזקים עם מחירים משלהם: Kahoot מגביל את מספר השחקנים, Gimkit שומר את מצבי ה-Pro ואת הדוחות ל-Gimkit Pro, ול-Vocabulary.com אין גרסת כיתה חינם אמיתית ($199/כיתה להתחיל).',
      },
      {
        q: 'האם LexiClash חלופה חינם ל-Gimkit?',
        a: 'חלקית. תלמידים תמיד משחקים בחינם, וחדר מרובה משתתפים רגיל לעד 50 שחקנים פתוח בחינם, בלי חשבון ובלי כרטיס. כלי הכיתה (משחקי כיתה עם רשימות משלכם, שיעורי בית ודוחות) חינם ל-7 ימים עם כרטיס, ואחר כך Teacher Pro עולה $9 לחודש עד שמבטלים. Gimkit Basic חינמי וללא הגבלה במצבים הנבחרים, מצבי Pro ודוחות בתשלום, ותוכניות בתי הספר עולות בערך $650–$1,000 בשנה. מכניקת כלכלת המשחק של Gimkit היא מהנה לסקירה; LexiClash בנוי במטרה ליצירת מילים ואוצר מילים.',
      },
      {
        q: 'האם LexiClash חלופה חינם ל-Vocabulary.com?',
        a: 'Vocabulary.com היא פלטפורמה חזקה של אוצר מילים אדפטיבי, אבל אין לה גרסת כיתה חינם אמיתית — התמחור מתחיל בסביבות $199 לכיתה בשנה. ב-LexiClash 7 ימים חינם עם כרטיס, ואז $9 לחודש, עם משחקי מילים לכמה שחקנים, דו קרבות 1v1 ו-6 שפות. לתרגילים אדפטיביים מיושרים בתוכנית לימודים Vocabulary.com מעולה; לתרגול אוצר מילים כיפי עם כל הכיתה LexiClash מתאימה טוב יותר.',
      },
      {
        q: 'כיצד LexiClash משווה ל-Kahoot עבור אוצר מילים?',
        a: 'Kahoot היא פלטפורמת משחק חידון — תלמידים עונים לשאלות בחירה מרובה בטיימר. LexiClash היא משחק יצירת מילים — תלמידים חיפושים, בונים ומזהים מילים. עבור אוצר מילים, איות ותרגול שפה, יצירת מילים היא התאמה טובה יותר מבחירה מרובה. ומבחינת מחיר, ל-Kahoot יש גרסה חינמית לעד 40 שחקנים והתכונות המתקדמות ב-Kahoot+; ב-LexiClash 7 ימים חינם עם כרטיס, ואז $9 לחודש.',
      },
      {
        q: 'תלמידים צריכים חשבונות או כניסות?',
        a: 'לא. תלמידים מצטרפים למשחק כיתה LexiClash עם קוד — ללא חשבונות לאספקה ללא נתוני תלמידים לניהול. זה הופך התפשטות ברחבי בית הספר או מחוז לפשוטה הרבה יותר מאשר כלים הדורשים רישום או כניסה לפני משחק.',
      },
      {
        q: 'איזה הטוב ביותר לכיתות ESL או רב-לשוניות?',
        a: 'LexiClash, בשולי רחוקים: יש לה מילונים מובנים לאנגלית, עברית (RTL מלא), ספרדית, שוודית, יפנית ורוסית, אז משחקי מילים עובדים בשפת המטרה. Kahoot, Gimkit ו-Vocabulary.com ממוקדות באנגלית ואין להן מכניקות משחק שפה הקשורות למילונים לכל שפה.',
      },
      {
        q: 'האם בית ספר או מחוז שלם יכול להשתמש ב-LexiClash?',
        a: 'כן. בתי ספר וצוותים מקבלים Teacher Pro לכל מורה החל מ-$49 למורה לשנה (מ-5 מורים ומעלה, בחשבונית או בהזמנת רכש). בעמוד "לבתי ספר" אפשר גם להביע עניין במה שעוד לא בנינו: לוח ניהול לרשת בתי ספר, ניתוח נתונים בין כיתות, ספריות תוכן וכניסה אחידה (SSO).',
      },
    ],

    moreTitle: 'עוד השוואות',
    moreCards: [
      { title: 'LexiClash vs Kahoot', sub: 'משחקי מילים vs פורמט משחק חידון.' },
      { title: 'LexiClash vs Quizlet', sub: 'משחקי מילים vs כרטיסי הבזק.' },
      { title: 'LexiClash לבתי ספר', sub: 'תוכנית אחת לכל הצוות.' },
    ],

    finalTitle: 'מביא את זה לבית הספר שלך?',
    finalBody:
      'אפשר לשחק משחק לדוגמה עוד לפני שמוסיפים כרטיס, ו-7 הימים הראשונים עם הכיתה חינם. אחר כך $9 לחודש עד שמבטלים. אם אתה חושב על התפשטות רחבה יותר — או רוצה לדעת איך נראות אפשרויות בית ספר ומחוז — ספר לנו על בית הספר שלך ואנחנו נביא אותך בזמן מוקדם.',
    finalCtaPlay: 'נסו משחק כיתתי',
    finalCtaSchools: 'ספר לנו על בית הספר שלך',
  },

  ru: {
    metaTitle: 'Лучшая игра для обучения лексике в классе: LexiClash vs Kahoot, Gimkit и Vocabulary.com (2026) | LexiClash',
    metaDescription:
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com для классов, честное сравнение. Смотрите ограничения бесплатных версий (Kahoot 40 игроков, Gimkit 5 учеников, Vocabulary.com $199/класс) и сколько стоит LexiClash: 7 дней бесплатно, затем $9/мес. Без входа учеников, 6 языков, 1v1 дуэли.',
    ogTitle: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — для классов',
    ogDescription: 'Честное сравнение цен. Без платы за каждого ученика, 6 языков, без входа учеников. 7 дней бесплатно, затем $9/мес.',
    twitterTitle: 'Лучшая игра для обучения лексике в классе (2026)',
    twitterDescription: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — честное сравнение.',
    heroTitle: 'Игра для обучения лексике, в которую играет весь класс, без входа для учеников.',
    intro:
      'Kahoot, Gimkit и Vocabulary.com — все хорошие инструменты — но каждый ограничивает или устанавливает цену на свою бесплатную версию так, что влияет на реальный класс. Kahoot ограничивает количество активных игроков, Gimkit оставляет режимы Pro и отчёты в Gimkit Pro, а Vocabulary.com вообще не имеет бесплатной версии для класса. У LexiClash тоже нет бесплатного плана для учителя: 7 дней бесплатно с картой, затем $9 в месяц, до 50 учеников в игре с классом, без входа учеников, с 1v1 дуэлями и нативными словарями на шести языках. Вот честное сравнение этих решений.',
    ctaPlayClass: 'Попробовать игру для класса',
    ctaForSchools: 'Для школ и округов',

    comparisonTitle: 'Рядом, без уловок',
    comparisonTableFeatureHeader: 'Функция',
    compareRows: [
      ['Бесплатно для полного класса', '7 дней бесплатно, до 50 учеников', 'Ограничение 40 игроков', 'Бесплатно в избранных режимах; 5 в режимах Pro', '✗ Нет бесплатной версии'],
      ['Платная версия (школы)', '$9/мес.; школам $49 за учителя в год', 'Kahoot+ на учителя', '~$650–$1,000/год', '~$199/класс/год'],
      ['Без входа учеников', '✓ Присоединиться по коду', '✓ PIN', 'На основе аккаунта', 'На основе аккаунта'],
      ['Основной формат', 'Игра на составление слов', 'Викторина / множественный выбор', 'Викторина + игровая экономика', 'Адаптивные упражнения по лексике'],
      ['1v1 дуэли', '✓ Встроено', '✗', '✗', '✗'],
      ['Языки (нативные словари)', '✓ EN/HE/SV/JA/ES/RU', 'Текст на любом языке; нет словаря', 'Ориентирована на английский', 'Ориентирована на английский'],
      ['Еврейский RTL', '✓', '✗', '✗', '✗'],
      ['Лучше всего для', 'Лексика, орфография, ESL', 'Викторина / вспоминание фактов', 'Повторение с игровым циклом', 'Адаптивное овладение лексикой'],
      ['Время настройки', 'Менее 60 секунд', '2-5 мин/викторина', '2-5 мин/набор', 'Аккаунт + настройка списка'],
    ] as const,
    comparePricingFooter:
      'Цены по состоянию на 2026 год, с официальных страниц цен: бесплатная версия Kahoot ограничивает активных игроков, Kahoot+ для расширенных функций; Gimkit Basic бесплатен и не ограничен в избранных режимах, режимы Pro и отчёты платные, школьные планы ~$650–$1,000/год; Vocabulary.com начиная с ~$199/класс/год без бесплатной версии для класса. Всегда проверяйте текущие цены на сайте каждого поставщика.',

    whyTitle: 'Почему учителя выбирают LexiClash',
    whyCards: [
      { title: 'Одна небольшая цена', desc: 'Все режимы, неограниченное число классов и отчёты в одном плане для учителя: 7 дней бесплатно с картой, затем $9 в месяц. Ученики всегда играют бесплатно.' },
      { title: 'Без входа учеников', desc: 'Студенты присоединяются по коду. Ничего не нужно настраивать, нет данных учеников для управления — самый простой инструмент для развертывания по всей школе.' },
      { title: 'Словесные игры, не викторины', desc: 'Для обучения лексике, орфографии и практики языка ученики ищут и составляют слова вместо выбора A/B/C/D. Лучше всего соответствует цели.' },
      { title: '6 языков включая иврит (RTL)', desc: 'Нативные словари для EN/HE/SV/JA/ES/RU — разработано для ESL, двуязычных и погружающих классов, которых другие не обслуживают.' },
      { title: '1v1 лексические дуэли', desc: 'Спарьте учеников на 2-3 минутные словесные поединки лицом к лицу — режим, который ни один из этих трех не предлагает.' },
      { title: 'Масштабируется для вашей школы', desc: 'Teacher Pro для всей команды: от $49 за учителя в год при подключении от 5 учителей, по счёту или заказу на закупку. Подробнее на странице "Для школ".' },
    ],

    whenTitle: 'Когда каждый инструмент по-прежнему побеждает',
    whenKahoots: 'для викторин, вспоминания фактов и викторин на основе презентаций, его формат викторины специально разработан и трудно превзойти.',
    whenGimkits: 'его игровой цикл денег/улучшений действительно мотивирует в дни повторения, когда вам нужен крючок игровой экономики.',
    whenVocabularys: 'для глубокого, адаптивного овладения лексикой, согласованного с учебной программой, с прогрессом на ученика, это мощная специализированная платформа.',
    whenFinal: 'Многие учителя используют более одного. Суть не в том, что другие плохи — а в том, что LexiClash создана именно для живой игры в слова на разных языках и без входа для учеников.',

    faqTitle: 'Часто задаваемые вопросы',
    faqs: [
      {
        q: 'Какая игра лучше всего подходит для обучения лексике в классе?',
        a: 'Для практики слов и лексики в частности, LexiClash собирает целый класс до 50 учеников в одной живой игре, без входа учеников и с нативными словарями на 6 языках (английский, иврит (RTL), испанский, шведский, японский, русский). Цена: 7 дней бесплатно с картой, затем $9 в месяц. Kahoot, Gimkit и Vocabulary.com — мощные инструменты со своими ценами: Kahoot ограничивает число игроков, Gimkit оставляет режимы Pro и отчёты в Gimkit Pro, а Vocabulary.com не имеет реальной бесплатной версии для класса ($199/класс для начала).',
      },
      {
        q: 'Является ли LexiClash бесплатной альтернативой Gimkit?',
        a: 'Частично. Ученики всегда играют бесплатно, и обычная многопользовательская комната до 50 игроков тоже бесплатна: без аккаунта и без карты. Инструменты для класса (игры со своими списками, домашние задания, отчёты) бесплатны 7 дней с картой, затем Teacher Pro стоит $9 в месяц, пока вы его не отмените. Gimkit Basic бесплатен и не ограничен в избранных режимах, режимы Pro и отчёты платные, а школьные планы стоят примерно $650–$1,000 в год. Механика игровой экономики Gimkit забавна для повторения; LexiClash специально разработана для составления слов и лексики.',
      },
      {
        q: 'Является ли LexiClash бесплатной альтернативой Vocabulary.com?',
        a: 'Vocabulary.com — это мощная адаптивная платформа лексики, но у нее нет реальной бесплатной версии для класса — цены начинаются около $199 за класс в год. LexiClash: 7 дней бесплатно с картой, затем $9 в месяц, с многопользовательскими словесными играми, 1v1 дуэлями и 6 языками. Для адаптивных упражнений, согласованных с учебной программой, Vocabulary.com отличная; для веселой многопользовательской практики лексики LexiClash подходит лучше.',
      },
      {
        q: 'Как LexiClash сравнивается с Kahoot по лексике?',
        a: 'Kahoot — это платформа викторины — ученики отвечают на вопросы с множественным выбором по таймеру. LexiClash — это игра на составление слов — ученики ищут, составляют и узнают слова. Для лексики, орфографии и практики языка составление слов лучше соответствует задаче, чем множественный выбор. О цене: у Kahoot есть бесплатная версия до 40 игроков, а расширенные функции входят в Kahoot+; LexiClash: 7 дней бесплатно с картой, затем $9 в месяц.',
      },
      {
        q: 'Нужны ли ученикам аккаунты или входы?',
        a: 'Нет. Ученики присоединяются к игре класса LexiClash по коду — нет аккаунтов для подготовки и нет данных учеников для управления. Это делает развертывание по всей школе или округу намного проще, чем инструменты, требующие регистрации или входа до игры.',
      },
      {
        q: 'Какой лучше всего для ESL или многоязычных классов?',
        a: 'LexiClash, и это не близко: у нее есть нативные словари для английского, иврита (полный RTL), испанского, шведского, японского и русского языков, поэтому словесные игры работают на целевом языке. Kahoot, Gimkit и Vocabulary.com ориентированы на английский и не имеют механики словесных игр, связанной со словарями для каждого языка.',
      },
      {
        q: 'Может ли вся школа или округ использовать LexiClash?',
        a: 'Да. Школы и кафедры получают Teacher Pro для каждого учителя от $49 за учителя в год (от 5 учителей, по счёту или заказу на закупку). На странице "Для школ" можно также сообщить об интересе к тому, что ещё не готово: панель администратора округа, аналитика между классами, библиотеки контента и SSO.',
      },
    ],

    moreTitle: 'Больше сравнений',
    moreCards: [
      { title: 'LexiClash vs Kahoot', sub: 'Словесные игры vs формат викторины.' },
      { title: 'LexiClash vs Quizlet', sub: 'Словесные игры vs карточки.' },
      { title: 'LexiClash для школ', sub: 'Один план для всей команды.' },
    ],

    finalTitle: 'Приносите это в вашу школу?',
    finalBody:
      'Пробную игру можно сыграть до добавления карты, а первые 7 дней с классом бесплатны. Затем $9 в месяц, пока вы не отмените. Если вы думаете о более широком развертывании — или хотите узнать, как выглядят варианты школы и округа — расскажите нам о вашей школе, и мы привлечем вас рано.',
    finalCtaPlay: 'Попробовать игру для класса',
    finalCtaSchools: 'Расскажите нам о вашей школе',
  },
};

export function getComparisonContent(locale: string): LocaleContent {
  return contentMap[(locale as ComparisonLocale) || 'en'] || contentMap.en;
}
