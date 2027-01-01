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
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com for classrooms, compared honestly. See the free-tier limits (Kahoot 10-40 players, Gimkit Pro modes 5 players, Vocabulary.com $199 a year for 25 students) and what LexiClash costs: 7 days free, then $9/mo. No student logins, 6 languages, 1v1 duels.',
    ogTitle: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — for Classrooms',
    ogDescription: 'The honest price comparison. No per-student fee, 6 languages, no student logins. 7 days free, then $9/mo.',
    twitterTitle: 'Best Classroom Vocabulary Game (2026)',
    twitterDescription: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — honest comparison.',
    heroTitle: 'The classroom vocabulary game your whole class can use, with no student logins.',
    intro:
      'Kahoot, Gimkit and Vocabulary.com are all good tools, and each one prices classroom use differently. Kahoot’s free plan limits live players, Gimkit Basic keeps its Pro Exclusive modes to 5 players, and Vocabulary.com sells a yearly classroom licence. LexiClash has no free teacher plan either: it is 7 days free with a card, then $9 a month, for up to 50 students in a class game, no student logins, 1v1 duels, and native dictionaries in six languages. Students always play free. Here is the honest, side-by-side comparison.',
    ctaPlayClass: 'Try a Class Game',
    ctaForSchools: 'For Schools & Districts',

    comparisonTitle: 'Side-by-side, no spin',
    comparisonTableFeatureHeader: 'Feature',
    compareRows: [
      ['Free for a full class', '7 days free, up to 50 students', '40 in the plans table, 10 in the FAQ', 'Free on featured modes; 5 in Pro modes', 'Free trial, then a yearly licence'],
      ['Paid tier (schools)', '$9/mo; schools $49/teacher/yr', 'Kahoot!+ per teacher', '$650/yr (up to 20 teachers) or $1,000/yr (school)', '$199/yr for 25 students'],
      ['No student logins', '✓ Join by code', '✓ PIN, link or QR', '✓ Game code or QR', 'Vocabulary Jam joins by the host’s code'],
      ['Core format', 'Word-formation game', 'Quiz / multiple choice', 'Quiz + game economy', 'Adaptive vocabulary drills'],
      ['Live class game', '✓ Up to 50, plus 1v1 duels', '✓ Live quiz', '✓ Live kits', '✓ Vocabulary Jam'],
      ['Languages', '✓ Dictionaries: EN/HE/SV/JA/ES/RU', 'Questions in any language', 'Custom language setting', 'English vocabulary'],
      ['Best for', 'Vocabulary, spelling, ESL', 'Trivia / fact review', 'Review with game loop', 'Adaptive vocab mastery'],
      ['To start', 'Pick or paste a word list', 'Pick or write a quiz', 'Pick or write a kit', 'Pick a word list'],
    ] as const,
    comparePricingFooter:
      'Checked January 1, 2027 on each vendor’s own pages: Kahoot! Go lists a participant limit of 40 in its plans table and 10 in its FAQ; Gimkit Basic includes reports and featured modes for as many students as you want, with Pro Exclusive modes at 5 players; a Vocabulary.com classroom licence is $199 a year for 25 students. Always confirm current pricing on each vendor\'s site.',

    whyTitle: 'Why teachers reach for LexiClash',
    whyCards: [
      { title: 'One small price', desc: 'Every game mode, unlimited classes and reports in one teacher plan: 7 days free with a card, then $9 a month. Students always play free.' },
      { title: 'No student logins', desc: 'Students join with a code. There are no accounts for you to set up or passwords to reset.' },
      { title: 'Word games, not quizzes', desc: 'For vocabulary, spelling and language practice, students find and build words instead of picking A/B/C/D.' },
      { title: '6 languages incl. Hebrew RTL', desc: 'Native dictionaries for EN/HE/SV/JA/ES/RU, for ESL, bilingual and immersion classrooms.' },
      { title: '1v1 vocabulary duels', desc: 'Pair students for short head-to-head word battles on your own word list.' },
      { title: 'Scales to your school', desc: 'Teacher Pro for the whole team, from $49 per teacher a year for 5 or more teachers, by invoice or purchase order. See the For Schools page.' },
    ],

    whenTitle: 'When each tool still wins',
    whenKahoots: 'for trivia, fact recall and presentation-driven review quizzes, its quiz-show format is purpose-built and hard to beat.',
    whenGimkits: 'its money/upgrade game loop is genuinely motivating for review days when you want a game-economy hook.',
    whenVocabularys: 'for deep, adaptive, curriculum-aligned vocabulary mastery with per-student progression, it\'s a strong dedicated platform.',
    whenFinal: 'You can use more than one. If you want live word-building in several languages with no student logins, LexiClash is built for exactly that.',

    faqTitle: 'Frequently asked questions',
    faqs: [
      {
        q: 'What is the best vocabulary game for the classroom?',
        a: 'For word and vocabulary practice specifically, LexiClash gives a whole class of up to 50 one live game with no student logins and native dictionaries in 6 languages (English, Hebrew RTL, Spanish, Swedish, Japanese, Russian). It is 7 days free with a card, then $9 a month. Kahoot, Gimkit and Vocabulary.com are strong tools with their own prices: Kahoot’s free plan limits live players, Gimkit Basic keeps Pro Exclusive modes to 5 players, and a Vocabulary.com classroom licence is $199 a year for 25 students.',
      },
      {
        q: 'Is LexiClash a free alternative to Gimkit?',
        a: 'Partly. Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel. Gimkit Basic is free, with featured modes for as many students as you want and reports included. Gimkit Pro adds every mode, assignments and media uploads, and its group plans are $650 a year for up to 20 teachers or $1,000 for a school. Gimkit\'s game-economy mechanic is fun for review; LexiClash is made for word-formation and vocabulary.',
      },
      {
        q: 'Is LexiClash a free alternative to Vocabulary.com?',
        a: 'Vocabulary.com is a strong adaptive-vocabulary platform with a free trial. A classroom licence for 25 students is $199 a year. LexiClash is 7 days free with a card, then $9 a month, with multiplayer word games, 1v1 duels and 6 languages. Pick Vocabulary.com for adaptive practice, which also includes the live Vocabulary Jam, and LexiClash for live games where students build the words.',
      },
      {
        q: 'How does LexiClash compare to Kahoot for vocabulary?',
        a: 'Kahoot is a quiz-show platform: students answer questions on a timer. LexiClash is a word-formation game: students search for, build and recognize words. Kahoot suits checking what words mean; LexiClash suits spelling and finding words. On price, Kahoot has a free plan (participant limit 40 in the plans table, 10 in the FAQ) with more in Kahoot!+; LexiClash is 7 days free with a card, then $9 a month.',
      },
      {
        q: 'Do students need accounts or logins?',
        a: 'No. Students join a LexiClash class game with a code. There are no accounts to set up and no roster to upload, which keeps a school-wide rollout simple.',
      },
      {
        q: 'Which one is best for ESL or multilingual classrooms?',
        a: 'LexiClash has native dictionaries for English, Hebrew (full RTL), Spanish, Swedish, Japanese and Russian, so its word games check real words in the language you teach. Kahoot questions can be written in any language, and Gimkit has a custom language setting. Choose by activity: quiz questions in your language, or word-building in one of these six.',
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
      'You can play a sample game before adding a card, and your first 7 days with the class are free. Then it is $9 a month until you cancel. If you\'re thinking about a wider rollout or want to know what school and district options look like — tell us about your school and we\'ll bring you in early.',
    finalCtaPlay: 'Try a Class Game',
    finalCtaSchools: 'Tell Us About Your School',
  },

  sv: {
    metaTitle: 'Bästa ordspelet för klassrummet: LexiClash vs Kahoot, Gimkit & Vocabulary.com (2026) | LexiClash',
    metaDescription:
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com för klassrum, jämfört ärligt. Se gränserna i gratisversionerna (Kahoot 10–40 spelare, Gimkits Pro-lägen 5 spelare, Vocabulary.com $199 per år för 25 elever) och vad LexiClash kostar: 7 dagar gratis, sedan $9/mån. Ingen elevinloggning, 6 språk, 1v1-dueller.',
    ogTitle: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — för klassrum',
    ogDescription: 'Den ärliga prisjämförelsen. Ingen avgift per elev, 6 språk, ingen elevinloggning. 7 dagar gratis, sedan $9/mån.',
    twitterTitle: 'Bästa ordspelet för klassrummet (2026)',
    twitterDescription: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — ärlig jämförelse.',
    heroTitle: 'Ordspelet för klassrummet som hela klassen kan använda, utan elevinloggning.',
    intro:
      'Kahoot, Gimkit och Vocabulary.com är alla bra verktyg, och de tar betalt på olika sätt. Kahoots gratisplan begränsar antalet spelare, Gimkit Basic har högst 5 spelare i Pro Exclusive-lägena och Vocabulary.com säljer en årslicens per klassrum. LexiClash har inte heller någon gratis lärarplan: 7 dagar gratis med kort, sedan $9 i månaden, för upp till 50 elever i ett klasspel, utan elevinloggning, med 1v1-dueller och ordböcker på sex språk. Här är den ärliga jämförelsen sida vid sida.',
    ctaPlayClass: 'Prova ett klasspel',
    ctaForSchools: 'För skolor och distrikt',

    comparisonTitle: 'Sida vid sida, utan vridning',
    comparisonTableFeatureHeader: 'Funktion',
    compareRows: [
      ['Gratis för en hel klass', '7 dagar gratis, upp till 50 elever', '40 i plantabellen, 10 i FAQ', 'Gratis i utvalda lägen; 5 i Pro-lägen', 'Gratis provperiod, sedan årslicens'],
      ['Betald version (skolor)', '$9/mån; skolor $49/lärare/år', 'Kahoot!+ per lärare', '$650/år (upp till 20 lärare) eller $1,000/år (skola)', '$199/år för 25 elever'],
      ['Ingen elevinloggning', '✓ Anslut med kod', '✓ PIN, länk eller QR', '✓ Spelkod eller QR', 'Vocabulary Jam: värdens kod'],
      ['Kärnformat', 'Ordbindningsspel', 'Quiz / flervalssamling', 'Quiz + spelekonomisystem', 'Adaptiv ordöversiktsträning'],
      ['Livespel för klassen', '✓ Upp till 50, plus 1v1-dueller', '✓ Livequiz', '✓ Live med kit', '✓ Vocabulary Jam'],
      ['Språk', '✓ Ordböcker: EN/HE/SV/JA/ES/RU', 'Frågor på valfritt språk', 'Inställning för eget språk', 'Engelskt ordförråd'],
      ['Bäst för', 'Ordförråd, stavning, ESL', 'Trivia / faktaåterkallelse', 'Granskning med spelloop', 'Adaptiv ordöversiktsmästerskap'],
      ['Så börjar du', 'Välj eller klistra in en ordlista', 'Välj eller skriv ett quiz', 'Välj eller skriv ett kit', 'Välj en ordlista'],
    ] as const,
    comparePricingFooter:
      'Kontrollerat 1 januari 2027 på varje leverantörs egna sidor: Kahoot! Go anger deltagargränsen 40 i plantabellen och 10 i FAQ; Gimkit Basic innehåller rapporter och utvalda lägen för så många elever du vill, men högst 5 spelare i Pro Exclusive-lägen; en klassrumslicens för Vocabulary.com kostar $199 per år för 25 elever. Bekräfta alltid aktuella priser på leverantörens webbplats.',

    whyTitle: 'Varför lärare väljer LexiClash',
    whyCards: [
      { title: 'Ett lågt pris', desc: 'Alla spellägen, obegränsat antal klasser och rapporter i en enda lärarplan: 7 dagar gratis med kort, sedan $9 i månaden. Eleverna spelar alltid gratis.' },
      { title: 'Ingen elevinloggning', desc: 'Eleverna ansluter med en kod. Du behöver inte skapa konton eller återställa lösenord.' },
      { title: 'Ordspel, inte quiz', desc: 'För ordförråd, stavning och språkträning hittar och bygger eleverna ord istället för att välja A/B/C/D.' },
      { title: '6 språk inkl. hebreiska RTL', desc: 'Inbyggda ordböcker för EN/HE/SV/JA/ES/RU, för engelska som andraspråk, tvåspråkiga klasser och språkbad.' },
      { title: 'Ordförrådsdueller 1v1', desc: 'Para ihop elever i korta orddueller med din egen ordlista.' },
      { title: 'Skalbar för din skola', desc: 'Teacher Pro för hela kollegiet, från $49 per lärare och år för minst 5 lärare, mot faktura eller inköpsorder. Se sidan För skolor.' },
    ],

    whenTitle: 'När varje verktyg fortfarande vinner',
    whenKahoots: 'för trivia, faktaåterkallelse och presentationsdrivna granskningstester, dess quiz-show-format är specialbyggt och svårt att slå.',
    whenGimkits: 'dess pengar/uppgraderingsspelloop är genuint motiverande för granskningsdagar när du vill ha en spelekonomikrok.',
    whenVocabularys: 'för djup, adaptiv, läroplansjusterad ordöversiktsmästerskap med elevspecifik progression, det är en stark dedikerad plattform.',
    whenFinal: 'Du kan använda mer än ett. Vill du ha livespel där eleverna bygger ord på flera språk, utan elevinloggning, är LexiClash byggt just för det.',

    faqTitle: 'Vanliga frågor',
    faqs: [
      {
        q: 'Vilket är det bästa ordspelet för klassrummet?',
        a: 'För just ord och ordförråd ger LexiClash en hel klass på upp till 50 elever ett gemensamt livespel, utan elevinloggning och med inbyggda ordböcker på 6 språk (engelska, hebreiska RTL, spanska, svenska, japanska, ryska). Priset är 7 dagar gratis med kort, sedan $9 i månaden. Kahoot, Gimkit och Vocabulary.com är starka verktyg med egna priser: Kahoots gratisplan begränsar antalet spelare, Gimkit Basic har högst 5 spelare i Pro Exclusive-lägen, och en klassrumslicens för Vocabulary.com kostar $199 per år för 25 elever.',
      },
      {
        q: 'Är LexiClash ett gratis alternativ till Gimkit?',
        a: 'Delvis. Eleverna spelar alltid gratis, och ett vanligt flerspelarrum för upp till 50 spelare är gratis, utan konto och utan kort. Klassverktygen (klasspel med egna listor, läxor, rapporter) är gratis i 7 dagar med kort, sedan kostar Teacher Pro $9 i månaden tills du avslutar. Gimkit Basic är gratis, med utvalda lägen för så många elever du vill och rapporter inkluderade. Gimkit Pro ger alla lägen, uppgifter och egna bilder och ljud, och gruppplanerna kostar $650 per år för upp till 20 lärare eller $1,000 för en skola. Gimkits spelekonomi är rolig vid repetition; LexiClash är gjort för ordbildning och ordförråd.',
      },
      {
        q: 'Är LexiClash ett gratis alternativ till Vocabulary.com?',
        a: 'Vocabulary.com är en stark adaptiv plattform för ordförråd med gratis provperiod. En klassrumslicens för 25 elever kostar $199 per år. LexiClash är gratis i 7 dagar med kort, sedan $9 i månaden, med ordspel för flera spelare, 1v1-dueller och 6 språk. Välj Vocabulary.com för adaptiv träning, där även livetävlingen Vocabulary Jam ingår, och LexiClash för livespel där eleverna bygger orden.',
      },
      {
        q: 'Hur jämförs LexiClash med Kahoot för ordförråd?',
        a: 'Kahoot är en quizplattform: eleverna svarar på frågor på tid. LexiClash är ett ordbildningsspel: eleverna letar efter, bygger och känner igen ord. Kahoot passar för att kontrollera vad ord betyder; LexiClash passar för att stava och hitta ord. Priset: Kahoot har en gratisplan (deltagargräns 40 i plantabellen, 10 i FAQ) och mer i Kahoot!+; LexiClash är gratis i 7 dagar med kort, sedan $9 i månaden.',
      },
      {
        q: 'Behöver elever konton eller loggning?',
        a: 'Nej. Eleverna ansluter till ett klasspel i LexiClash med en kod. Det finns inga konton att skapa och ingen klasslista att ladda upp, så det är enkelt att införa på hela skolan.',
      },
      {
        q: 'Vilken är bäst för ESL eller flerspråkiga klassrum?',
        a: 'LexiClash har inbyggda ordböcker för engelska, hebreiska (full RTL), spanska, svenska, japanska och ryska, så ordspelen kontrollerar riktiga ord på språket du undervisar i. Frågor i Kahoot kan skrivas på valfritt språk, och Gimkit har en inställning för eget språk. Välj efter aktivitet: quizfrågor på ditt språk, eller ordbygge på ett av dessa sex.',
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
      'Du kan spela ett provspel innan du lägger till ett kort, och de första 7 dagarna med klassen är gratis. Sedan kostar det $9 i månaden tills du avslutar. Om du tänker på en bredare utbyggnad eller vill veta hur skol- och distriktsalternativ ser ut — berätta om din skola och vi tar in dig tidigt.',
    finalCtaPlay: 'Prova ett klasspel',
    finalCtaSchools: 'Berätta om din skola',
  },

  ja: {
    metaTitle: 'クラス向けの最高の単語ゲーム：LexiClash vs Kahoot、Gimkit、Vocabulary.com（2026）| LexiClash',
    metaDescription:
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com を正直に比較。無料版の制限（Kahoot 10〜40人、Gimkit の Pro モードは5人、Vocabulary.com は25人で年$199）と、LexiClash の料金（7日間無料、その後は月$9）を確認できます。生徒ログインなし、6言語、1v1デュエル。',
    ogTitle: 'LexiClash vs Kahoot、Gimkit、Vocabulary.com — クラス向け',
    ogDescription: '正直な料金比較。学生ごとの手数料なし、6言語、生徒ログインなし。7日間無料、その後は月$9。',
    twitterTitle: 'クラス向けの最高の単語ゲーム（2026）',
    twitterDescription: 'LexiClash vs Kahoot、Gimkit、Vocabulary.com — 正直な比較。',
    heroTitle: 'クラス全員で使える、生徒ログイン不要の単語ゲーム。',
    intro:
      'Kahoot、Gimkit、Vocabulary.com はどれも優れたツールで、授業で使うときの料金のしくみがそれぞれ違います。Kahoot の無料プランには参加人数の上限があり、Gimkit Basic では Pro Exclusive モードの上限が5人、Vocabulary.com は教室単位の年間ライセンスです。LexiClash にも先生向けの無料プランはありません。カード登録で7日間無料、その後は月$9で、クラスゲームに最大50人が参加でき、生徒はいつでも無料です。生徒のログインは不要で、1v1デュエルと6言語のネイティブ辞書があります。4つを並べて正直に比べます。',
    ctaPlayClass: 'クラスゲームを試す',
    ctaForSchools: '学校と地区向け',

    comparisonTitle: '横並び、偏りなし',
    comparisonTableFeatureHeader: '機能',
    compareRows: [
      ['クラス全体で無料', '7日間無料、最大50人', 'プラン表では40人、FAQでは10人', '注目モードは無料、Proモードは5人', '無料トライアル後は年間ライセンス'],
      ['有料版（学校）', '月$9、学校は教員1人あたり年$49', 'Kahoot!+（先生ごと）', '年$650（教員は最大20名）または年$1,000（学校）', '25人で年$199'],
      ['生徒ログインなし', '✓ コードで参加', '✓ PIN・リンク・QR', '✓ ゲームコードまたはQR', 'Vocabulary Jam はホストのコードで参加'],
      ['コア形式', '単語形成ゲーム', 'クイズ/多肢選択', 'クイズ + ゲーム経済', '適応型語彙ドリル'],
      ['クラスのライブゲーム', '✓ 最大50人、1v1デュエルも', '✓ ライブクイズ', '✓ キットでライブ', '✓ Vocabulary Jam'],
      ['言語', '✓ 辞書: EN/HE/SV/JA/ES/RU', '問題文はどの言語でも可', 'カスタム言語の設定あり', '英語の語彙'],
      ['最適な用途', '語彙、綴り、ESL', '雑学/事実のリコール', 'ゲーム経済ループによるレビュー', '適応型語彙習得'],
      ['始め方', '単語リストを選ぶか貼り付ける', 'クイズを選ぶか作る', 'キットを選ぶか作る', '単語リストを選ぶ'],
    ] as const,
    comparePricingFooter:
      '2027年1月1日に各社の公式ページで確認：Kahoot! Go の参加人数の上限は、プラン表では40人、FAQでは10人です。Gimkit Basic はレポートと、人数を気にせず使える注目モードを含み、Pro Exclusive モードの上限は5人です。Vocabulary.com の教室ライセンスは25人で年$199です。最新の料金は各社のサイトでご確認ください。',

    whyTitle: '教師が LexiClash を選ぶ理由',
    whyCards: [
      { title: '手ごろな料金ひとつ', desc: 'すべてのゲームモード、クラス数無制限、レポートが1つの先生向けプランに。カード登録で7日間無料、その後は月$9です。生徒はいつでも無料で遊べます。' },
      { title: '生徒ログインなし', desc: '生徒はコードで参加します。先生がアカウントを作ったり、パスワードを再設定したりする必要はありません。' },
      { title: '単語ゲーム、クイズではない', desc: '語彙、綴り、言語練習の場合、生徒は A/B/C/D を選ぶ代わりに単語を見つけて構築します。' },
      { title: 'ヘブライ語 RTL を含む 6言語', desc: 'EN/HE/SV/JA/ES/RU のネイティブ辞書があり、ESL、バイリンガル、イマージョンのクラスで使えます。' },
      { title: '1v1 語彙デュエル', desc: '自分の単語リストを使って、生徒どうしが短い1対1の単語対決をします。' },
      { title: 'あなたの学校にスケール', desc: '教員5人以上なら、1人あたり年$49からTeacher Proを使えます（請求書・発注書対応）。「学校向け」ページをご覧ください。' },
    ],

    whenTitle: '各ツールがまだ勝つ場合',
    whenKahoots: '雑学、事実のリコール、プレゼンテーション駆動型のレビュークイズの場合、そのクイズショー形式は特別に作られており、打ち破るのは困難です。',
    whenGimkits: 'お金/アップグレードゲームループは、レビュー日にゲーム経済フックが欲しい時に本当に動機付けられます。',
    whenVocabularys: '深く、適応型で、カリキュラム調整された語彙習得に学生別の進捗で、強力な専用プラットフォームです。',
    whenFinal: '複数を使い分けてもかまいません。生徒ログインなしで、多言語の単語づくりをライブで楽しむなら、LexiClash がそのために作られています。',

    faqTitle: 'よくある質問',
    faqs: [
      {
        q: 'クラス向けの最高の単語ゲームは何ですか？',
        a: '単語と語彙の練習なら、LexiClash は最大50人のクラス全員が1つのライブゲームに参加でき、生徒ログインは不要、6言語（英語、ヘブライ語 RTL、スペイン語、スウェーデン語、日本語、ロシア語）のネイティブ辞書があります。料金はカード登録で7日間無料、その後は月$9です。Kahoot、Gimkit、Vocabulary.com も優れたツールで、料金はそれぞれ違います。Kahoot の無料プランには人数の上限があり、Gimkit Basic の Pro Exclusive モードの上限は5人、Vocabulary.com の教室ライセンスは25人で年$199です。',
      },
      {
        q: 'LexiClash は Gimkit の無料代替品ですか？',
        a: '一部は無料です。生徒はいつでも無料で遊べ、通常のマルチプレイルーム（最大50人）もアカウントやカードなしで無料です。クラス向けの機能（自分の単語リストでのクラスゲーム、宿題、レポート）はカード登録で7日間無料、その後は解約するまでTeacher Proが月$9です。Gimkit Basic は無料で、注目モードは人数を気にせず使え、レポートも含まれます。Gimkit Pro では全モード、課題、画像や音声の追加が使え、団体プランは教員最大20名で年$650、学校全体で年$1,000です。Gimkit のゲーム内のお金のしくみは復習に楽しく、LexiClash は単語づくりと語彙のために作られています。',
      },
      {
        q: 'LexiClash は Vocabulary.com の無料代替品ですか？',
        a: 'Vocabulary.com は優れた適応型の語彙学習サービスで、無料トライアルがあります。教室ライセンスは25人で年$199です。LexiClash はカード登録で7日間無料、その後は月$9で、みんなで遊ぶ単語ゲーム、1v1デュエル、6言語に対応しています。適応型の練習（ライブ対戦の Vocabulary Jam もあります）なら Vocabulary.com、生徒が単語を組み立てるライブゲームなら LexiClash が向いています。',
      },
      {
        q: 'LexiClash は語彙の面で Kahoot とどのように比較されますか？',
        a: 'Kahoot はクイズ番組型のサービスで、生徒は制限時間の中で問題に答えます。LexiClash は単語づくりのゲームで、生徒は単語を探し、組み立て、見分けます。単語の意味の確認には Kahoot、スペルや単語探しには LexiClash が向いています。料金面では、Kahoot に無料プラン（上限はプラン表で40人、FAQで10人）があり、追加機能は Kahoot!+ です。LexiClash はカード登録で7日間無料、その後は月$9です。',
      },
      {
        q: '生徒はアカウントまたはログインが必要ですか？',
        a: 'いいえ。生徒は LexiClash のクラスゲームにコードで参加します。アカウントの作成も名簿のアップロードも不要なので、学校全体でも導入しやすくなっています。',
      },
      {
        q: 'ESL またはマルチリンガルクラス向けはどれが最適ですか？',
        a: 'LexiClash には英語、ヘブライ語（完全 RTL）、スペイン語、スウェーデン語、日本語、ロシア語のネイティブ辞書があり、教えている言語の単語を実際に判定します。Kahoot の問題文はどの言語でも書け、Gimkit にはカスタム言語の設定があります。自分の言語でクイズを出すか、この6言語で単語を組み立てるか、活動に合わせて選んでください。',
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
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com para aulas, comparación honesta. Consulta los límites de las versiones gratuitas (Kahoot 10-40 jugadores, modos Pro de Gimkit 5 jugadores, Vocabulary.com $199 al año por 25 estudiantes) y cuánto cuesta LexiClash: 7 días gratis, después $9/mes. Sin inicio de sesión de estudiantes, 6 idiomas, duelos 1v1.',
    ogTitle: 'LexiClash vs Kahoot, Gimkit y Vocabulary.com — para aulas',
    ogDescription: 'La comparación honesta de precios. Sin cuotas por estudiante, 6 idiomas, sin inicio de sesión de estudiantes. 7 días gratis, después $9/mes.',
    twitterTitle: 'Mejor juego de vocabulario para el aula (2026)',
    twitterDescription: 'LexiClash vs Kahoot, Gimkit y Vocabulary.com — comparación honesta.',
    heroTitle: 'El juego de palabras para el aula que puede usar toda la clase, sin cuentas de estudiantes.',
    intro:
      'Kahoot, Gimkit y Vocabulary.com son buenas herramientas, y cada una cobra el uso en clase a su manera. El plan gratuito de Kahoot limita los jugadores en vivo, Gimkit Basic deja los modos Pro Exclusive en 5 jugadores y Vocabulary.com vende una licencia anual por aula. LexiClash tampoco tiene un plan docente gratuito: 7 días gratis con tarjeta y después $9 al mes, con hasta 50 estudiantes en una partida de clase, sin inicio de sesión de estudiantes, duelos 1v1 y diccionarios nativos en seis idiomas. Aquí está la comparación honesta lado a lado.',
    ctaPlayClass: 'Prueba una partida de clase',
    ctaForSchools: 'Para escuelas y distritos',

    comparisonTitle: 'Lado a lado, sin sesgo',
    comparisonTableFeatureHeader: 'Función',
    compareRows: [
      ['Gratuito para una clase completa', '7 días gratis, hasta 50 estudiantes', '40 en la tabla de planes, 10 en las FAQ', 'Gratis en modos destacados; 5 en modos Pro', 'Prueba gratuita, después licencia anual'],
      ['Nivel de pago (escuelas)', '$9/mes; escuelas $49/docente/año', 'Kahoot!+ por docente', '$650/año (hasta 20 docentes) o $1,000/año (escuela)', '$199/año por 25 estudiantes'],
      ['Sin inicio de sesión de estudiantes', '✓ Únete por código', '✓ PIN, enlace o QR', '✓ Código de partida o QR', 'Vocabulary Jam: código del anfitrión'],
      ['Formato principal', 'Juego de formación de palabras', 'Quiz / opción múltiple', 'Quiz + economía de juego', 'Ejercicios de vocabulario adaptativos'],
      ['Juego en vivo para la clase', '✓ Hasta 50, más duelos 1v1', '✓ Quiz en vivo', '✓ Kits en vivo', '✓ Vocabulary Jam'],
      ['Idiomas', '✓ Diccionarios: EN/HE/SV/JA/ES/RU', 'Preguntas en cualquier idioma', 'Ajuste de idioma personalizado', 'Vocabulario en inglés'],
      ['Mejor para', 'Vocabulario, ortografía, ESL', 'Trivias / recuperación de hechos', 'Revisión con bucle de juego', 'Dominio de vocabulario adaptativo'],
      ['Para empezar', 'Elige o pega una lista de palabras', 'Elige o escribe un quiz', 'Elige o escribe un kit', 'Elige una lista de palabras'],
    ] as const,
    comparePricingFooter:
      'Comprobado el 1 de enero de 2027 en las páginas de cada proveedor: Kahoot! Go indica un límite de 40 participantes en la tabla de planes y de 10 en las FAQ; Gimkit Basic incluye informes y modos destacados para todos los estudiantes que quieras, con 5 jugadores en los modos Pro Exclusive; una licencia de aula de Vocabulary.com cuesta $199 al año por 25 estudiantes. Confirma siempre los precios actuales en el sitio de cada proveedor.',

    whyTitle: 'Por qué los maestros eligen LexiClash',
    whyCards: [
      { title: 'Un solo precio pequeño', desc: 'Todos los modos de juego, clases ilimitadas e informes en un único plan docente: 7 días gratis con tarjeta y después $9 al mes. Los estudiantes siempre juegan gratis.' },
      { title: 'Sin inicio de sesión de estudiantes', desc: 'Los estudiantes se unen con un código. No tienes que crear cuentas ni restablecer contraseñas.' },
      { title: 'Juegos de palabras, no cuestionarios', desc: 'Para vocabulario, ortografía y práctica del idioma, los estudiantes encuentran y construyen palabras en lugar de elegir A/B/C/D.' },
      { title: '6 idiomas incl. hebreo RTL', desc: 'Diccionarios nativos para EN/HE/SV/JA/ES/RU, para aulas de ESL, bilingües y de inmersión.' },
      { title: 'Duelos de vocabulario 1v1', desc: 'Empareja estudiantes para duelos de palabras cortos con tu propia lista.' },
      { title: 'Se escala a tu escuela', desc: 'Teacher Pro para todo el equipo, desde $49 por docente al año a partir de 5 docentes, con factura u orden de compra. Mira la página Para escuelas.' },
    ],

    whenTitle: 'Cuándo cada herramienta aún gana',
    whenKahoots: 'para trivias, recuperación de hechos y cuestionarios de revisión dirigidos por presentación, su formato de concurso está diseñado especialmente y es difícil de superar.',
    whenGimkits: 'su bucle de dinero/mejora es genuinamente motivador para días de revisión cuando quieres un gancho de economía de juego.',
    whenVocabularys: 'para dominio de vocabulario profundo, adaptativo y alineado con el currículo con progresión por estudiante, es una plataforma dedicada fuerte.',
    whenFinal: 'Puedes usar más de una. Si quieres formar palabras en vivo, en varios idiomas y sin cuentas de estudiantes, LexiClash está hecho justo para eso.',

    faqTitle: 'Preguntas frecuentes',
    faqs: [
      {
        q: '¿Cuál es el mejor juego de vocabulario para el aula?',
        a: 'Para practicar palabras y vocabulario, LexiClash reúne a una clase de hasta 50 estudiantes en una misma partida en vivo, sin inicio de sesión de estudiantes y con diccionarios nativos en 6 idiomas (inglés, hebreo RTL, español, sueco, japonés, ruso). Son 7 días gratis con tarjeta y después $9 al mes. Kahoot, Gimkit y Vocabulary.com son herramientas sólidas con sus propios precios: el plan gratuito de Kahoot limita los jugadores en vivo, Gimkit Basic deja los modos Pro Exclusive en 5 jugadores y una licencia de aula de Vocabulary.com cuesta $199 al año por 25 estudiantes.',
      },
      {
        q: '¿Es LexiClash una alternativa gratuita a Gimkit?',
        a: 'En parte. El alumnado siempre juega gratis, y una sala multijugador normal para hasta 50 jugadores es gratis, sin cuenta ni tarjeta. Las herramientas de clase (partidas con tus propias listas, tareas e informes) son gratis 7 días con tarjeta y después Teacher Pro cuesta $9 al mes hasta que canceles. Gimkit Basic es gratis, con modos destacados para todos los estudiantes que quieras e informes incluidos. Gimkit Pro añade todos los modos, tareas e imágenes y audio propios, y sus planes de grupo cuestan $650 al año para hasta 20 docentes o $1,000 para una escuela. La economía de juego de Gimkit es divertida para repasar; LexiClash está hecho para formar palabras y practicar vocabulario.',
      },
      {
        q: '¿Es LexiClash una alternativa gratuita a Vocabulary.com?',
        a: 'Vocabulary.com es una plataforma sólida de vocabulario adaptativo con prueba gratuita. Una licencia de aula para 25 estudiantes cuesta $199 al año. LexiClash ofrece 7 días gratis con tarjeta y después $9 al mes, con juegos de palabras multijugador, duelos 1v1 y 6 idiomas. Elige Vocabulary.com para la práctica adaptativa, que también incluye la competición en vivo Vocabulary Jam, y LexiClash para partidas en vivo en las que se construyen las palabras.',
      },
      {
        q: '¿Cómo compara LexiClash con Kahoot para vocabulario?',
        a: 'Kahoot es una plataforma de concursos: los estudiantes responden preguntas con un temporizador. LexiClash es un juego de formar palabras: los estudiantes buscan, construyen y reconocen palabras. Kahoot va bien para comprobar qué significan las palabras; LexiClash, para escribirlas y encontrarlas. En cuanto al precio, Kahoot tiene un plan gratuito (límite de 40 participantes en la tabla de planes, 10 en las FAQ) y más funciones en Kahoot!+; LexiClash ofrece 7 días gratis con tarjeta y después $9 al mes.',
      },
      {
        q: '¿Los estudiantes necesitan cuentas o inicios de sesión?',
        a: 'No. Los estudiantes se unen a una partida de clase de LexiClash con un código. No hay cuentas que crear ni listas de clase que subir, así que es sencillo usarlo en toda la escuela.',
      },
      {
        q: '¿Cuál es mejor para aulas ESL o multilingües?',
        a: 'LexiClash tiene diccionarios nativos para inglés, hebreo (RTL completo), español, sueco, japonés y ruso, así que sus juegos comprueban palabras reales en el idioma que enseñas. Las preguntas de Kahoot se pueden escribir en cualquier idioma, y Gimkit tiene un ajuste de idioma personalizado. Elige según la actividad: preguntas en tu idioma, o formar palabras en uno de estos seis.',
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
      'Puedes jugar una partida de muestra antes de añadir una tarjeta, y los primeros 7 días con tu clase son gratis. Después cuesta $9 al mes hasta que canceles. Si estás pensando en un despliegue más amplio o quieres saber cómo se ven las opciones de escuela y distrito — cuéntanos sobre tu escuela y te llevaremos temprano.',
    finalCtaPlay: 'Prueba una partida de clase',
    finalCtaSchools: 'Cuéntanos sobre tu escuela',
  },

  he: {
    metaTitle: 'משחק אוצר המילים הטוב ביותר לכיתה: LexiClash vs Kahoot, Gimkit & Vocabulary.com (2026) | LexiClash',
    metaDescription:
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com לכיתות, השוואה כנה. ראו את המגבלות בגרסאות החינמיות (Kahoot 10–40 שחקנים, מצבי Pro של Gimkit עד 5 שחקנים, Vocabulary.com $199 לשנה ל-25 תלמידים) וכמה עולה LexiClash: 7 ימים חינם, ואז $9 לחודש. ללא חשבונות תלמידים, 6 שפות, דו קרבות 1v1.',
    ogTitle: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — לכיתות',
    ogDescription: 'השוואת מחירים כנה. ללא עלות לכל תלמיד, 6 שפות, ללא חשבונות תלמידים. 7 ימים חינם, ואז $9 לחודש.',
    twitterTitle: 'משחק אוצר המילים הטוב ביותר לכיתה (2026)',
    twitterDescription: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — השוואה כנה.',
    heroTitle: 'משחק אוצר המילים שכל הכיתה משחקת יחד, בלי חשבונות תלמידים.',
    intro:
      'Kahoot, Gimkit ו-Vocabulary.com הם כלים טובים, וכל אחד מהם מתמחר שימוש בכיתה בדרך אחרת. בתוכנית החינמית של Kahoot יש הגבלה על מספר השחקנים, ב-Gimkit Basic מצבי Pro Exclusive מוגבלים ל-5 שחקנים, ו-Vocabulary.com מוכר רישיון שנתי לכיתה. גם ל-LexiClash אין תוכנית מורים חינמית: 7 ימים חינם עם כרטיס, ואז $9 לחודש, עם עד 50 תלמידים במשחק כיתתי, בלי חשבונות תלמידים, עם דו קרבות 1v1 ומילונים מובנים בשש שפות. הנה ההשוואה הכנה, זה לצד זה.',
    ctaPlayClass: 'נסו משחק כיתתי',
    ctaForSchools: 'לבתי ספר ומחוזות',

    comparisonTitle: 'זה לצד זה, בלי הטיות',
    comparisonTableFeatureHeader: 'תכונה',
    compareRows: [
      ['חינם לכיתה מלאה', '7 ימים חינם, עד 50 תלמידים', '40 בטבלת התוכניות, 10 ב-FAQ', 'חינם במצבים נבחרים; 5 במצבי Pro', 'תקופת ניסיון חינם, ואז רישיון שנתי'],
      ['רמה בתשלום (בתי ספר)', '$9 לחודש; בתי ספר $49 למורה לשנה', 'Kahoot!+ לכל מורה', '$650 לשנה (עד 20 מורים) או $1,000 לשנה (בית ספר)', '$199 לשנה ל-25 תלמידים'],
      ['בלי כניסה לתלמידים', '✓ מצטרפים עם קוד', '✓ PIN, קישור או QR', '✓ קוד משחק או QR', 'Vocabulary Jam: קוד של המארח'],
      ['פורמט ליבה', 'משחק יצירת מילים', 'חידון / בחירה מרובה', 'חידון + כלכלת משחק', 'תרגילי אוצר מילים אדפטיביים'],
      ['משחק כיתתי חי', '✓ עד 50, וגם דו קרבות 1v1', '✓ חידון חי', '✓ ערכות במשחק חי', '✓ Vocabulary Jam'],
      ['שפות', '✓ מילונים: EN/HE/SV/JA/ES/RU', 'שאלות בכל שפה', 'הגדרת שפה מותאמת', 'אוצר מילים באנגלית'],
      ['הטוב ביותר ל', 'אוצר מילים, איות, ESL', 'טריוויה / ציטוט עובדות', 'סקירה עם לולאת משחק', 'שליטה באוצר מילים אדפטיבית'],
      ['איך מתחילים', 'בוחרים או מדביקים רשימת מילים', 'בוחרים או כותבים חידון', 'בוחרים או כותבים ערכה', 'בוחרים רשימת מילים'],
    ] as const,
    comparePricingFooter:
      'נבדק ב-1 בינואר 2027 בעמודים של כל ספק: ב-Kahoot! Go מופיעה מגבלה של 40 משתתפים בטבלת התוכניות ו-10 ב-FAQ; Gimkit Basic כולל דוחות ומצבים נבחרים לכמה תלמידים שרוצים, ומצבי Pro Exclusive מוגבלים ל-5 שחקנים; רישיון כיתה ב-Vocabulary.com עולה $199 לשנה ל-25 תלמידים. תמיד כדאי לבדוק את המחיר העדכני באתר של כל ספק.',

    whyTitle: 'למה מורים בוחרים ב-LexiClash',
    whyCards: [
      { title: 'מחיר אחד קטן', desc: 'כל מצבי המשחק, כיתות ללא הגבלה ודוחות בתוכנית מורים אחת: 7 ימים חינם עם כרטיס, ואז $9 לחודש. תלמידים תמיד משחקים בחינם.' },
      { title: 'בלי כניסה לתלמידים', desc: 'התלמידים מצטרפים עם קוד. לא צריך לפתוח להם חשבונות או לאפס סיסמאות.' },
      { title: 'משחקי מילים, לא חידונים', desc: 'עבור אוצר מילים, איות ותרגול שפה, תלמידים מוצאים ובונים מילים במקום לבחור A/B/C/D.' },
      { title: '6 שפות כולל עברית (מימין לשמאל)', desc: 'מילונים מובנים ל-EN/HE/SV/JA/ES/RU, לכיתות אנגלית, לכיתות דו-לשוניות ולכיתות טבילה בשפה.' },
      { title: 'דו קרבות אוצר מילים 1v1', desc: 'מזווגים תלמידים לקרבות מילים קצרים, אחד מול אחד, על רשימת המילים שלכם.' },
      { title: 'מתרחב לבית הספר שלך', desc: 'Teacher Pro לכל הצוות, החל מ-$49 למורה לשנה מ-5 מורים ומעלה, בחשבונית או בהזמנת רכש. הפרטים בעמוד לבתי ספר.' },
    ],

    whenTitle: 'כאשר כל כלי עדיין מנצח',
    whenKahoots: 'לטריוויה, ציטוט עובדות וחידונים סקירה מונעים הצגה, פורמט המשחק שלו בנוי למטרה וקשה להשמיט.',
    whenGimkits: 'לולאת המשחק שלה של כסף/שדרוג היא באמת מוטיבציה לימי סקירה כשאתה רוצה קולב כלכלת משחק.',
    whenVocabularys: 'לשליטה עמוקה, אדפטיבית ומיושרת בתוכנית לימודים בהתקדמות לתלמיד, היא פלטפורמה ייעודית חזקה.',
    whenFinal: 'אפשר להשתמש ביותר מכלי אחד. אם אתם רוצים בניית מילים חיה, בכמה שפות ובלי חשבונות תלמידים, LexiClash נבנה בדיוק בשביל זה.',

    faqTitle: 'שאלות נפוצות',
    faqs: [
      {
        q: 'מהו משחק אוצר המילים הטוב ביותר לכיתה?',
        a: 'לתרגול מילים ואוצר מילים, LexiClash מכניס כיתה שלמה של עד 50 תלמידים למשחק חי אחד, בלי חשבונות תלמידים ועם מילונים מובנים בשש שפות (אנגלית, עברית (מימין לשמאל), ספרדית, שוודית, יפנית, רוסית). המחיר: 7 ימים חינם עם כרטיס, ואז $9 לחודש. Kahoot, Gimkit ו-Vocabulary.com הם כלים חזקים עם מחירים משלהם: התוכנית החינמית של Kahoot מגבילה את מספר השחקנים, ב-Gimkit Basic מצבי Pro Exclusive מוגבלים ל-5 שחקנים, ורישיון כיתה ב-Vocabulary.com עולה $199 לשנה ל-25 תלמידים.',
      },
      {
        q: 'האם LexiClash חלופה חינם ל-Gimkit?',
        a: 'חלקית. תלמידים תמיד משחקים בחינם, וחדר מרובה משתתפים רגיל לעד 50 שחקנים פתוח בחינם, בלי חשבון ובלי כרטיס. כלי הכיתה (משחקי כיתה עם רשימות משלכם, שיעורי בית ודוחות) חינם ל-7 ימים עם כרטיס, ואחר כך Teacher Pro עולה $9 לחודש עד שמבטלים. Gimkit Basic חינמי, עם מצבים נבחרים לכמה תלמידים שרוצים ועם דוחות. Gimkit Pro מוסיף את כל המצבים, מטלות והעלאת תמונות ושמע, והתוכניות הקבוצתיות עולות $650 לשנה לעד 20 מורים או $1,000 לבית ספר. כלכלת המשחק של Gimkit כיפית לחזרה; LexiClash בנוי ליצירת מילים ולאוצר מילים.',
      },
      {
        q: 'האם LexiClash חלופה חינם ל-Vocabulary.com?',
        a: 'Vocabulary.com היא פלטפורמה חזקה ללימוד אוצר מילים אדפטיבי, עם תקופת ניסיון חינם. רישיון כיתה ל-25 תלמידים עולה $199 לשנה. ב-LexiClash מקבלים 7 ימים חינם עם כרטיס, ואז $9 לחודש, עם משחקי מילים לכל הכיתה, דו קרבות 1v1 ו-6 שפות. Vocabulary.com מתאימה לתרגול אדפטיבי, ויש בה גם תחרות חיה בשם Vocabulary Jam; LexiClash מתאים למשחקים חיים שבהם התלמידים בונים את המילים.',
      },
      {
        q: 'כיצד LexiClash משווה ל-Kahoot עבור אוצר מילים?',
        a: 'Kahoot היא פלטפורמת חידונים: התלמידים עונים על שאלות מול שעון. LexiClash הוא משחק יצירת מילים: התלמידים מחפשים, בונים ומזהים מילים. Kahoot מתאים לבדוק מה פירוש המילים; LexiClash מתאים לאיות ולמציאת מילים. מבחינת מחיר, ל-Kahoot יש תוכנית חינמית (מגבלה של 40 משתתפים בטבלת התוכניות, 10 ב-FAQ) ועוד תכונות ב-Kahoot!+; ב-LexiClash 7 ימים חינם עם כרטיס, ואז $9 לחודש.',
      },
      {
        q: 'תלמידים צריכים חשבונות או כניסות?',
        a: 'לא. התלמידים מצטרפים למשחק כיתה ב-LexiClash עם קוד. לא צריך לפתוח חשבונות או להעלות רשימת תלמידים, ולכן קל להכניס אותו לכל בית הספר.',
      },
      {
        q: 'איזה הטוב ביותר לכיתות ESL או רב-לשוניות?',
        a: 'ל-LexiClash יש מילונים מובנים לאנגלית, עברית (RTL מלא), ספרדית, שוודית, יפנית ורוסית, כך שמשחקי המילים בודקים מילים אמיתיות בשפה שאתם מלמדים. ב-Kahoot אפשר לכתוב שאלות בכל שפה, וב-Gimkit יש הגדרת שפה מותאמת. בחרו לפי הפעילות: שאלות חידון בשפה שלכם, או בניית מילים באחת משש השפות האלה.',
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
      'אפשר לשחק משחק לדוגמה עוד לפני שמוסיפים כרטיס, ו-7 הימים הראשונים עם הכיתה חינם. אחר כך $9 לחודש עד שמבטלים. אם אתה חושב על התפשטות רחבה יותר או רוצה לדעת איך נראות אפשרויות בית ספר ומחוז — ספר לנו על בית הספר שלך ואנחנו נביא אותך בזמן מוקדם.',
    finalCtaPlay: 'נסו משחק כיתתי',
    finalCtaSchools: 'ספר לנו על בית הספר שלך',
  },

  ru: {
    metaTitle: 'Лучшая игра для обучения лексике в классе: LexiClash vs Kahoot, Gimkit и Vocabulary.com (2026) | LexiClash',
    metaDescription:
      'LexiClash vs Kahoot vs Gimkit vs Vocabulary.com для классов, честное сравнение. Смотрите лимиты бесплатных версий (Kahoot 10–40 игроков, режимы Pro в Gimkit 5 игроков, Vocabulary.com $199 в год за 25 учеников) и сколько стоит LexiClash: 7 дней бесплатно, затем $9/мес. Без входа учеников, 6 языков, 1v1 дуэли.',
    ogTitle: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — для классов',
    ogDescription: 'Честное сравнение цен. Без платы за каждого ученика, 6 языков, без входа учеников. 7 дней бесплатно, затем $9/мес.',
    twitterTitle: 'Лучшая игра для обучения лексике в классе (2026)',
    twitterDescription: 'LexiClash vs Kahoot, Gimkit & Vocabulary.com — честное сравнение.',
    heroTitle: 'Игра для обучения лексике, в которую играет весь класс, без входа для учеников.',
    intro:
      'Kahoot, Gimkit и Vocabulary.com — хорошие инструменты, и каждый по-своему берёт плату за работу с классом. Бесплатный план Kahoot ограничивает число игроков, в Gimkit Basic режимы Pro Exclusive рассчитаны на 5 игроков, а Vocabulary.com продаёт годовую лицензию на класс. У LexiClash тоже нет бесплатного плана для учителя: 7 дней бесплатно с картой, затем $9 в месяц, до 50 учеников в игре с классом, без входа учеников, с дуэлями 1v1 и нативными словарями на шести языках. Вот честное сравнение.',
    ctaPlayClass: 'Попробовать игру для класса',
    ctaForSchools: 'Для школ и округов',

    comparisonTitle: 'Рядом, без уловок',
    comparisonTableFeatureHeader: 'Функция',
    compareRows: [
      ['Бесплатно для полного класса', '7 дней бесплатно, до 50 учеников', '40 в таблице планов, 10 в FAQ', 'Бесплатно в избранных режимах; 5 в режимах Pro', 'Пробный период, затем годовая лицензия'],
      ['Платная версия (школы)', '$9/мес.; школам $49 за учителя в год', 'Kahoot!+ на учителя', '$650/год (до 20 учителей) или $1,000/год (школа)', '$199/год за 25 учеников'],
      ['Без входа учеников', '✓ Вход по коду', '✓ PIN, ссылка или QR', '✓ Код игры или QR', 'Vocabulary Jam: код ведущего'],
      ['Основной формат', 'Игра на составление слов', 'Викторина / множественный выбор', 'Викторина + игровая экономика', 'Адаптивные упражнения по лексике'],
      ['Живая игра с классом', '✓ До 50 учеников и дуэли 1v1', '✓ Живая викторина', '✓ Живая игра по наборам', '✓ Vocabulary Jam'],
      ['Языки', '✓ Словари: EN/HE/SV/JA/ES/RU', 'Вопросы на любом языке', 'Настройка своего языка', 'Английская лексика'],
      ['Лучше всего для', 'Лексика, орфография, ESL', 'Викторина / вспоминание фактов', 'Повторение с игровым циклом', 'Адаптивное овладение лексикой'],
      ['Как начать', 'Выбрать или вставить список слов', 'Выбрать или составить викторину', 'Выбрать или составить набор', 'Выбрать список слов'],
    ] as const,
    comparePricingFooter:
      'Проверено 1 января 2027 года на страницах самих сервисов: у Kahoot! Go в таблице планов указан лимит 40 участников, а в FAQ 10; Gimkit Basic включает отчёты и избранные режимы для любого числа учеников, а режимы Pro Exclusive — до 5 игроков; лицензия Vocabulary.com на класс из 25 учеников стоит $199 в год. Всегда проверяйте текущие цены на сайте каждого сервиса.',

    whyTitle: 'Почему учителя выбирают LexiClash',
    whyCards: [
      { title: 'Одна небольшая цена', desc: 'Все режимы, неограниченное число классов и отчёты в одном плане для учителя: 7 дней бесплатно с картой, затем $9 в месяц. Ученики всегда играют бесплатно.' },
      { title: 'Без входа учеников', desc: 'Ученики входят по коду. Вам не нужно создавать аккаунты и сбрасывать пароли.' },
      { title: 'Словесные игры, не викторины', desc: 'Для обучения лексике, орфографии и практики языка ученики ищут и составляют слова вместо выбора A/B/C/D.' },
      { title: '6 языков включая иврит (RTL)', desc: 'Нативные словари EN/HE/SV/JA/ES/RU: для изучения английского, двуязычных классов и языкового погружения.' },
      { title: 'Словарные дуэли 1v1', desc: 'Объединяйте учеников в пары для коротких словесных поединков по вашему списку слов.' },
      { title: 'Масштабируется для вашей школы', desc: 'Teacher Pro для всей команды: от $49 за учителя в год при подключении от 5 учителей, по счёту или заказу на закупку. Подробнее на странице "Для школ".' },
    ],

    whenTitle: 'Когда каждый инструмент по-прежнему побеждает',
    whenKahoots: 'для викторин, вспоминания фактов и викторин на основе презентаций, его формат викторины специально разработан и трудно превзойти.',
    whenGimkits: 'его игровой цикл денег/улучшений действительно мотивирует в дни повторения, когда вам нужен крючок игровой экономики.',
    whenVocabularys: 'для глубокого, адаптивного овладения лексикой, согласованного с учебной программой, с прогрессом на ученика, это мощная специализированная платформа.',
    whenFinal: 'Можно пользоваться несколькими сразу. Если вам нужна живая игра в составление слов на разных языках и без входа для учеников, LexiClash создана именно для этого.',

    faqTitle: 'Часто задаваемые вопросы',
    faqs: [
      {
        q: 'Какая игра лучше всего подходит для обучения лексике в классе?',
        a: 'Для практики слов и лексики LexiClash собирает целый класс до 50 учеников в одной живой игре, без входа учеников и с нативными словарями на 6 языках (английский, иврит (RTL), испанский, шведский, японский, русский). Цена: 7 дней бесплатно с картой, затем $9 в месяц. Kahoot, Gimkit и Vocabulary.com — сильные инструменты со своими ценами: бесплатный план Kahoot ограничивает число игроков, в Gimkit Basic режимы Pro Exclusive рассчитаны на 5 игроков, а лицензия Vocabulary.com на класс из 25 учеников стоит $199 в год.',
      },
      {
        q: 'Является ли LexiClash бесплатной альтернативой Gimkit?',
        a: 'Частично. Ученики всегда играют бесплатно, и обычная многопользовательская комната до 50 игроков тоже бесплатна: без аккаунта и без карты. Инструменты для класса (игры со своими списками, домашние задания, отчёты) бесплатны 7 дней с картой, затем Teacher Pro стоит $9 в месяц, пока вы его не отмените. Gimkit Basic бесплатен: избранные режимы для любого числа учеников и отчёты. Gimkit Pro добавляет все режимы, задания, свои изображения и аудио, а групповые планы стоят $650 в год до 20 учителей или $1,000 на школу. Игровая экономика Gimkit хороша для повторения; LexiClash создана для составления слов и лексики.',
      },
      {
        q: 'Является ли LexiClash бесплатной альтернативой Vocabulary.com?',
        a: 'Vocabulary.com — сильная адаптивная платформа для лексики с бесплатным пробным периодом. Лицензия на класс из 25 учеников стоит $199 в год. LexiClash: 7 дней бесплатно с картой, затем $9 в месяц, с многопользовательскими словесными играми, дуэлями 1v1 и 6 языками. Vocabulary.com подойдёт для адаптивных упражнений, там есть и живое соревнование Vocabulary Jam; LexiClash для живых игр, где ученики сами составляют слова.',
      },
      {
        q: 'Как LexiClash сравнивается с Kahoot по лексике?',
        a: 'Kahoot — платформа для викторин: ученики отвечают на вопросы на время. LexiClash же игра на составление слов: ученики ищут, составляют и узнают слова. Kahoot удобен, чтобы проверить значение слов, LexiClash удобен, чтобы тренировать правописание и поиск слов. О цене: у Kahoot есть бесплатный план (лимит 40 участников в таблице планов, 10 в FAQ), остальное входит в Kahoot!+; LexiClash: 7 дней бесплатно с картой, затем $9 в месяц.',
      },
      {
        q: 'Нужны ли ученикам аккаунты или входы?',
        a: 'Нет. Ученики входят в игру класса LexiClash по коду. Не нужно создавать аккаунты и загружать список класса, поэтому подключить всю школу несложно.',
      },
      {
        q: 'Какой лучше всего для ESL или многоязычных классов?',
        a: 'У LexiClash есть нативные словари английского, иврита (полный RTL), испанского, шведского, японского и русского, поэтому игра проверяет настоящие слова на языке, который вы преподаёте. Вопросы в Kahoot можно писать на любом языке, а в Gimkit есть настройка своего языка. Выбирайте по заданию: вопросы викторины на вашем языке или составление слов на одном из этих шести.',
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
      'Пробную игру можно сыграть до добавления карты, а первые 7 дней с классом бесплатны. Затем $9 в месяц, пока вы не отмените. Если вы думаете о более широком развертывании или хотите узнать, как выглядят варианты школы и округа — расскажите нам о вашей школе, и мы привлечем вас рано.',
    finalCtaPlay: 'Попробовать игру для класса',
    finalCtaSchools: 'Расскажите нам о вашей школе',
  },
};

export function getComparisonContent(locale: string): LocaleContent {
  return contentMap[(locale as ComparisonLocale) || 'en'] || contentMap.en;
}
