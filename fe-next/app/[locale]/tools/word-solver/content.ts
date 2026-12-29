export type Locale = 'en' | 'he' | 'sv' | 'ja' | 'es' | 'ru';

export interface ToolContent {
  title: string;
  metaTitle?: string;
  subtitle: string;
  description: string;
  metaDescription: string;
  inputPlaceholder: string;
  inputLabel: string;
  languageLabel: string;
  solveButton: string;
  searchingText: string;
  clearButton: string;
  resultsTitle: string;
  noResults: string;
  wordsFound: string;
  showingFirst: string;
  letterWords: string;
  ctaTitle: string;
  ctaButton: string;
  ctaDescription: string;
  fullDictionaryNote: string;
  howToTitle: string;
  howToSteps: string[];
  tipsTitle: string;
  faqTitle: string;
  faqs: { question: string; answer: string }[];
  tips: { title: string; body: string }[];
  toolsHub: {
    title: string;
    description: string;
    wordSolverCard: string;
    wordSolverDesc: string;
    comingSoon: string;
  };
}

const content: Record<Locale, ToolContent> = {
  en: {
    title: 'Word Solver & Anagram Finder',
    metaTitle: 'Anagram Solver: Rearrange Letters Into Words',
    subtitle: 'What words can you make with these letters? Type them in any order and the solver lists every one, longest first.',
    description:
      'Free online anagram solver and word unscrambler. Enter your letters and instantly find all possible words. Perfect for Scrabble, Boggle, Words With Friends, and LexiClash.',
    metaDescription:
      'Free anagram solver: type up to 20 letters and see every word they make, longest first. Unscramble anagrams or rearrange letters into words. No signup.',
    inputPlaceholder: 'Enter your letters (e.g. AELRST)',
    inputLabel: 'Your Letters',
    languageLabel: 'Dictionary Language',
    solveButton: 'Find Words',
    searchingText: 'Searching...',
    clearButton: 'Clear',
    resultsTitle: 'Words Found',
    noResults: 'No words found. Try different letters!',
    wordsFound: 'words found',
    showingFirst: 'showing first',
    letterWords: '-letter words',
    ctaTitle: 'Practice Finding Words Faster',
    ctaButton: 'Play LexiClash Free',
    ctaDescription: 'Challenge friends in real-time word battles. Train your brain to spot words instantly!',
    fullDictionaryNote: 'Showing results from the full LexiClash dictionary. Play LexiClash to test your word-finding skills!',
    howToTitle: 'How to Find Words Using Your Letters',
    howToSteps: [
      'Type or paste your available letters into the input field above.',
      'Click "Find Words" or press Enter to search.',
      'Browse results grouped by word length, longest words first.',
      'Use the results to discover words you might have missed in your game.',
      'Click "Play LexiClash" to practice finding words under time pressure!',
    ],
    tipsTitle: 'Word Game Tips',
    faqTitle: 'Frequently Asked Questions',
    faqs: [
      {
        question: 'How many words can you make from 7 letters?',
        answer:
          'From 7 random letters, you can typically make between 20 and 80 valid English words, depending on the letter combination. Common vowel-consonant mixes yield more words. Our solver finds all possibilities from a curated word list instantly.',
      },
      {
        question: 'Can it solve anagrams with multiple words?',
        answer:
          "Partly. You can type a phrase with spaces, like 'moon starer', and it searches all the letters, but each result is one word, such as 'astronomer'. To build a phrase, pick a long word from the results, take its letters out of your search, and run it again on what is left.",
      },
      {
        question: 'What is an anagram solver?',
        answer:
          'An anagram solver takes a set of letters and lists every valid word you can spell from them. Type your letters above and you get the full list in about a second, grouped by length so the high-scoring plays show first.',
      },
      {
        question: 'How do I find words from letters?',
        answer:
          'Type the letters into the box above — the order does not matter — and hit Find Words. The solver checks every combination against the full LexiClash dictionary and returns each valid word, longest first. For a two-word anagram, solve the long word first, then run the leftover letters again.',
      },
      {
        question: 'How do I unscramble an anagram?',
        answer:
          'Type the scrambled letters into the box above and press Find Words. If the puzzle is a single word, the answer is usually among the longest words at the top of the list: type "tinsel" and you get listen, silent and enlist. If the puzzle is a phrase, see the multiple-word question above.',
      },
      {
        question: 'How do I rearrange letters to form words?',
        answer:
          'Type the letters in any order and press Find Words. The solver tries every arrangement and lists each real word it makes, longest first, so "listen" turns into silent, enlist and tinsel along with 116 other words. It works as an anagram decoder too: paste the scrambled word and the answer is at the top of the list.',
      },
      {
        question: 'Can I use it as an anagram cheat for Scrabble or Words With Friends?',
        answer:
          'Yes! This word finder works for any word game including Scrabble, Words With Friends, Boggle, and LexiClash. Enter your rack letters and discover every possible word you can play.',
      },
      {
        question: 'Why are some words missing from the results?',
        answer:
          'The solver checks the full LexiClash tournament dictionary — the same word list that scores multiplayer matches. Proper nouns, abbreviations, and hyphenated words are left out because they are not legal in tournament play, so a word you expected usually falls into one of those groups.',
      },
      {
        question: 'How do I get better at finding words from scrambled letters?',
        answer:
          'Practice regularly with timed word games like LexiClash. Look for common prefixes (UN-, RE-, PRE-) and suffixes (-ING, -TION, -ED). Start with longer words and work down. Our solver helps you learn words you might not know.',
      },
    ],
    tips: [
      {
        title: 'Start With Vowels and Common Consonants',
        body: 'When scanning scrambled letters, first identify your vowels (A, E, I, O, U) and high-frequency consonants (S, T, R, N, L). These letters form the backbone of most English words. Try pairing each vowel with surrounding consonants to spot 3-letter words first, then build outward to longer combinations.',
      },
      {
        title: 'Look for Common Word Patterns',
        body: 'Train your eye to recognize frequent letter patterns like -ING, -TION, -ED, -ER, -EST, and -LY. If you spot these endings in your available letters, work backward to find the root word. This technique dramatically speeds up word finding in timed games like Boggle and LexiClash.',
      },
      {
        title: 'Use Prefixes to Multiply Your Words',
        body: 'Common prefixes like UN-, RE-, PRE-, and OUT- can transform a single word into multiple valid entries. If you find "DO" in your letters, check for "UNDO" and "REDO". This strategy can double or triple your word count in competitive word games.',
      },
      {
        title: 'Practice With Daily Word Puzzles',
        body: 'Consistent practice is the fastest way to improve your anagram-solving skills. Play a daily word puzzle or challenge to build your vocabulary and pattern recognition. LexiClash offers daily challenges that test your ability to find words from a fixed grid of letters under time pressure.',
      },
      {
        title: 'Think in Letter Combinations, Not Whole Words',
        body: 'Instead of trying to see complete words at once, train yourself to spot 2-letter and 3-letter combinations (bigrams and trigrams) like TH, SH, CH, QU, STR, and PL. These building blocks appear in thousands of words and help your brain assemble valid words more quickly from random letter sets.',
      },
      {
        title: 'Do Not Overlook Short Words',
        body: 'In word games, short 2-letter and 3-letter words add up fast. Words like "QI", "ZA", "XI", "OX", and "AX" score surprisingly well. Learn the valid 2-letter words for your game of choice. In LexiClash, every word counts toward your score, so small words can make the difference between winning and losing.',
      },
    ],
    toolsHub: {
      title: 'LexiClash Tools',
      description: 'Free word game tools to boost your skills',
      wordSolverCard: 'Word Solver',
      wordSolverDesc: 'Find all possible words from your letters. Anagram solver and word unscrambler.',
      comingSoon: 'More tools coming soon!',
    },
  },
  he: {
    title: 'פותר מילים ומוצא אנגרמות',
    metaTitle: 'אנגרמה בעברית: מחשבון ומחולל אנגרמות',
    subtitle: 'אנגרמה היא מילה שבנויה מאותן אותיות של מילה אחרת, למשל "מלח" ו"לחם". הקלידו אותיות וקבלו את כל המילים שיוצאות מהן.',
    description:
      'פותר אנגרמות ומפענח מילים חינמי. הזינו אותיות ומצאו מיד את כל המילים האפשריות. מושלם למשחקי מילים ול-LexiClash.',
    metaDescription:
      'מקלידים אותיות ומקבלים את כל האנגרמות והמילים הקצרות שיוצאות מהן. מ"שלום", למשל, יוצאות 25 מילים, ובהן "מושל" ו"שולם". חינם ובלי הרשמה.',
    inputPlaceholder: 'הקלידו אותיות (למשל שלום)',
    inputLabel: 'האותיות שלכם',
    languageLabel: 'שפת המילון',
    solveButton: 'מצא מילים',
    searchingText: 'מחפש...',
    clearButton: 'נקה',
    resultsTitle: 'מילים שנמצאו',
    noResults: 'לא נמצאו מילים. נסו אותיות אחרות!',
    wordsFound: 'מילים נמצאו',
    showingFirst: 'מציג ראשונים',
    letterWords: ' אותיות',
    ctaTitle: 'תרגלו מציאת מילים מהר יותר',
    ctaButton: 'שחקו ב-LexiClash בחינם',
    ctaDescription: 'אתגרו חברים בקרבות מילים בזמן אמת. אמנו את המוח שלכם!',
    fullDictionaryNote: 'התוצאות מגיעות מהמילון העברי המלא של LexiClash, אותו מילון שבודק מילים במשחק.',
    howToTitle: 'איך להשתמש בפותר המילים',
    howToSteps: [
      'הקלידו או הדביקו את האותיות הזמינות בשדה הקלט למעלה.',
      'לחצו על "מצא מילים" או הקישו Enter לחיפוש.',
      'עיינו בתוצאות מקובצות לפי אורך מילה, המילים הארוכות ראשונות.',
      'השתמשו בתוצאות כדי לגלות מילים שאולי פספסתם במשחק.',
      'לחצו "שחקו ב-LexiClash" כדי לתרגל מציאת מילים תחת לחץ זמן!',
    ],
    tipsTitle: 'טיפים למשחקי מילים',
    faqTitle: 'שאלות נפוצות',
    faqs: [
      {
        question: 'איך מוצאים אנגרמות בעברית?',
        answer: 'אנגרמה היא מילה שנבנית מאותן אותיות בדיוק של מילה אחרת, בסדר שונה: מ"לחם" אפשר לקבל "מלח" ו"חלם", ומ"ספר" יוצא "פרס". בפותר של LexiClash מקלידים את האותיות, בוחרים במילון העברי ומקבלים את כל האנגרמות ואת כל המילים הקצרות יותר שאפשר להרכיב מהן.',
      },
      {
        question: 'מה עושים עם אותיות סופיות?',
        answer: 'לא צריך לחשוב על זה. הפותר מתייחס ל-ך, ם, ן, ף ו-ץ כמו ל-כ, מ, נ, פ ו-צ, כך שמ"מלך" תקבלו גם "לכם". אפשר להקליד בכל צורה.',
      },
      {
        question: 'כמה מילים אפשר להרכיב מ-4 אותיות בעברית?',
        answer: 'תלוי באותיות. מ"שלום" הפותר מוצא 25 מילים, ביניהן "מושל", "שולם" ו"שלמו", ומ"ספר" רק 7. אותיות נפוצות כמו ו, י, ה ו-ל מוסיפות הכי הרבה אפשרויות.',
      },
      {
        question: 'זה עובד כמחולל אנגרמות או כמחשבון אנגרמות למשחקי מילים?',
        answer: 'כן. אפשר להשתמש בו לתשבצי היגיון, לסקרבל, לבוגל או לשבץ נא, וגם כדי לבדוק אחרי משחק ב-LexiClash אילו מילים פספסתם. מוצגות עד 500 מילים, מהארוכה לקצרה.',
      },
      {
        question: 'איך משתפרים במציאת מילים?',
        answer: 'משחקים בקביעות תחת לחץ זמן. באתגר היומי של LexiClash כולם מקבלים את אותו לוח, כך שרואים בדיוק כמה מילים מצאתם לעומת אחרים.',
      },
    ],
    tips: [
      {
        title: 'התחילו עם תנועות ועיצורים נפוצים',
        body: 'כשסורקים אותיות מעורבבות, זהו קודם את התנועות והעיצורים בתדירות גבוהה. אותיות אלו מהוות את הבסיס לרוב המילים. נסו לשלב כל תנועה עם עיצורים סמוכים כדי לזהות מילים קצרות תחילה.',
      },
      {
        title: 'חפשו דפוסי מילים נפוצים',
        body: 'אמנו את העין שלכם לזהות צירופי אותיות תכופים כמו סיומות וקידומות נפוצות. אם תזהו דפוס כזה באותיות הזמינות, עבדו אחורה כדי למצוא את שורש המילה.',
      },
      {
        title: 'השתמשו בקידומות כדי להכפיל מילים',
        body: 'קידומות נפוצות יכולות להפוך מילה אחת למספר ערכים תקפים. אסטרטגיה זו יכולה להכפיל או לשלש את מספר המילים שלכם.',
      },
      {
        title: 'תרגלו עם חידות מילים יומיות',
        body: 'תרגול עקבי הוא הדרך המהירה ביותר לשפר את כישורי פתרון האנגרמות. LexiClash מציע אתגרים יומיים שבודקים את היכולת שלכם למצוא מילים תחת לחץ זמן.',
      },
      {
        title: 'חשבו בצירופי אותיות',
        body: 'במקום לנסות לראות מילים שלמות, אמנו את עצמכם לזהות צירופי 2-3 אותיות. אבני בניין אלו מופיעות באלפי מילים ועוזרות למוח שלכם להרכיב מילים מהר יותר.',
      },
      {
        title: 'אל תתעלמו ממילים קצרות',
        body: 'במשחקי מילים, מילים קצרות של 2-3 אותיות מצטברות מהר. ב-LexiClash כל מילה נחשבת לציון, אז מילים קטנות יכולות לעשות את ההבדל בין ניצחון להפסד.',
      },
    ],
    toolsHub: {
      title: 'כלי LexiClash',
      description: 'כלי משחקי מילים חינמיים לשיפור הכישורים',
      wordSolverCard: 'פותר מילים',
      wordSolverDesc: 'מצאו את כל המילים האפשריות מהאותיות שלכם. פותר אנגרמות ומפענח מילים.',
      comingSoon: 'עוד כלים בקרוב!',
    },
  },
  sv: {
    title: 'Bilda Ord av Bokstäver — Anagramlösare Svenska',
    metaTitle: 'Bilda Ord av Bokstäver Gratis — Anagramlösare Svenska',
    subtitle: 'Vilka ord kan bildas av dessa bokstäver? Skriv in dem så ser du alla svenska ord direkt, med en gratis anagramlösare och anagramgenerator.',
    description:
      'Gratis anagramlösare på svenska. Ange dina bokstäver och hitta alla möjliga ord direkt. Perfekt för Scrabble, Wordfeud och LexiClash.',
    metaDescription:
      'Bilda ord av bokstäver: skriv in dina och se direkt alla svenska ord, sorterade efter längd. Gratis och utan konto, för Wordfeud, Alfapet och Scrabble.',
    inputPlaceholder: 'Ange dina bokstäver (t.ex. AELRST)',
    inputLabel: 'Dina bokstäver',
    languageLabel: 'Ordboksspråk',
    solveButton: 'Hitta ord',
    searchingText: 'Söker...',
    clearButton: 'Rensa',
    resultsTitle: 'Hittade ord',
    noResults: 'Inga ord hittades. Prova andra bokstäver!',
    wordsFound: 'ord hittade',
    showingFirst: 'visar första',
    letterWords: '-bokstavsord',
    ctaTitle: 'Öva på att hitta ord snabbare',
    ctaButton: 'Spela LexiClash gratis',
    ctaDescription: 'Utmana vänner i ordstrider i realtid. Träna din hjärna!',
    fullDictionaryNote: 'Visar upp till 500 ord, de längsta först. Orden kontrolleras mot samma svenska ordlista som i LexiClash, med drygt 400 000 ord.',
    howToTitle: 'Så skapar du ord av dina bokstäver',
    howToSteps: [
      'Skriv eller klistra in dina tillgängliga bokstäver i fältet ovan.',
      'Klicka på "Hitta ord" eller tryck Enter för att söka.',
      'Bläddra bland resultat grupperade efter ordlängd.',
      'Använd resultaten för att upptäcka ord du kanske missade.',
      'Klicka "Spela LexiClash" för att öva under tidspress!',
    ],
    faqTitle: 'Vanliga frågor',
    faqs: [
      { question: 'Hur bildar man ord med bokstäver?', answer: 'Ange dina bokstäver i fältet ovan och klicka "Hitta ord" — verktyget hittar automatiskt alla möjliga ord du kan bilda av dina bokstäver på svenska. Resultaten sorteras efter ordlängd.' },
      { question: 'Hur många ord kan man bilda av 7 bokstäver?', answer: 'Det beror helt på vilka bokstäver det är. ”Stjärna” ger 114 ord, medan ”kärlek” med sex bokstäver bara ger 27. En blank bricka (?) ökar antalet snabbt.' },
      { question: 'Vad är en anagramlösare?', answer: 'En anagramlösare tar en uppsättning bokstäver och hittar alla giltiga ord som kan bildas.' },
      { question: 'Funkar det för Scrabble och Boggle?', answer: 'Ja. Skriv in brickorna eller tärningsbokstäverna du har så ser du vilka svenska ord som går att bilda. Ett ord som är godkänt hos oss kan ändå saknas i ett annat spels ordlista.' },
      { question: 'Varför saknas vissa ord?', answer: 'Ordlösaren visar bara ord som finns i vår svenska ordlista, och högst 500 per sökning, de längsta först. Underkänns ett riktigt ord i en multiplayermatch kan du överklaga det, så granskar vi det.' },
      { question: 'Kan jag använda blanka brickor?', answer: 'Ja. Skriv ett frågetecken (?) för varje blank bricka, högst tre. ”kärl?k” ger till exempel 172 ord, bland annat kälkar och lärka.' },
      { question: 'Fungerar det för Wordfeud och Alfapet?', answer: 'Ja, skriv in brickorna du har på hand så ser du vilka ord de räcker till. Ordlistan är inte exakt samma som Wordfeuds, så ett ord kan ibland godkännas i det ena spelet men inte i det andra.' },
      { question: 'Vilka ord kan man bilda av dessa bokstäver?', answer: 'Skriv in bokstäverna så ser du alla ord som går att bilda, längst först. Med ”tavla” får du till exempel 20 ord, bland annat avtal, avlat, tala och valt.' },
      { question: 'Hur blir man bättre på att hitta ord?', answer: 'Öva regelbundet med tidsbegränsade ordspel som LexiClash. Leta efter vanliga prefix och suffix.' },
    ],
    tipsTitle: 'Tips för ordspel',
    tips: [
      { title: 'Börja med vokaler', body: 'Identifiera dina vokaler och högfrekventa konsonanter först. Dessa bildar grunden för de flesta ord. Prova att para varje vokal med omgivande konsonanter för att hitta korta ord först.' },
      { title: 'Leta efter vanliga mönster', body: 'Träna ögat att känna igen vanliga bokstavsmönster och ändelser. Om du ser dem bland dina bokstäver, arbeta bakåt för att hitta grundordet.' },
      { title: 'Använd prefix', body: 'Vanliga prefix kan förvandla ett ord till flera giltiga poster. Denna strategi kan fördubbla ditt ordantal i tävlingsspel.' },
      { title: 'Öva med dagliga pussel', body: 'Regelbunden träning är det snabbaste sättet att förbättra dina anagramlösningskunskaper. LexiClash erbjuder dagliga utmaningar.' },
      { title: 'Tänk i bokstavskombinationer', body: 'Istället för att försöka se hela ord, träna dig att upptäcka 2-3 bokstavskombinationer. Dessa byggstenar hjälper hjärnan att sätta ihop ord snabbare.' },
      { title: 'Glöm inte korta ord', body: 'I ordspel adderas korta 2-3 bokstavsord snabbt. I LexiClash räknas varje ord, så små ord kan göra skillnaden mellan vinst och förlust.' },
    ],
    toolsHub: {
      title: 'LexiClash-verktyg',
      description: 'Gratis ordspelsverktyg för att förbättra dina färdigheter',
      wordSolverCard: 'Ordlösare',
      wordSolverDesc: 'Hitta alla möjliga ord från dina bokstäver. Anagramlösare och ordavkodare.',
      comingSoon: 'Fler verktyg kommer snart!',
    },
  },
  ja: {
    title: 'ワードソルバー＆アナグラムファインダー',
    subtitle: '文字を入れるだけで、並べ替えて作れる単語をすべて表示します。日本語だけでなく、英語のアナグラム解析にも使えます。',
    description:
      '無料オンラインアナグラムソルバーとワードアンスクランブラー。文字を入力してすべての可能な単語を瞬時に見つけましょう。LexiClashに最適です。',
    metaDescription:
      '無料アナグラムソルバーとワードファインダー。文字を解読してすべての可能な単語を見つけましょう。今すぐお試しください！',
    inputPlaceholder: '文字を入力（例：さくらんぼ）',
    inputLabel: 'あなたの文字',
    languageLabel: '辞書の言語',
    solveButton: '単語を検索',
    searchingText: '検索中...',
    clearButton: 'クリア',
    resultsTitle: '見つかった単語',
    noResults: '単語が見つかりませんでした。別の文字を試してください！',
    wordsFound: '個の単語が見つかりました',
    showingFirst: '最初の',
    letterWords: '文字の単語',
    ctaTitle: 'もっと速く単語を見つける練習をしよう',
    ctaButton: 'LexiClashを無料でプレイ',
    ctaDescription: 'リアルタイムのワードバトルで友達に挑戦。脳を鍛えよう！',
    fullDictionaryNote: '長い単語から順に最大500語を表示。LexiClashのゲームと同じ辞書で判定しています。',
    howToTitle: 'アナグラム解析ツールの使い方',
    howToSteps: [
      '上の欄に文字を入れます。ひらがな・カタカナ・漢字のどれでもよく、わからない文字は「?」にします。',
      '「単語を検索」をクリックするかEnterキーを押して検索します。',
      '単語の長さ別にグループ化された結果を確認します。',
      '結果を使って、ゲームで見逃した単語を発見しましょう。',
      '「LexiClashをプレイ」をクリックして、制限時間内で単語探しの練習をしましょう！',
    ],
    tipsTitle: 'ワードゲームのコツ',
    faqTitle: 'よくある質問',
    faqs: [
      { question: 'アナグラムソルバーとは？', answer: 'LexiClashのアナグラムソルバーは、入力した文字を並べ替えて作れる日本語の単語をすべて表示する無料ツールです。ひらがな・カタカナ・漢字に対応し、約40万語の日本語辞書と照合します。例：「さくらんぼ」と入力すると「ぼんくら」「ぼくら」など20語が見つかります。最大20文字、登録不要。辞書は英語・スペイン語・スウェーデン語・ヘブライ語・ロシア語にも切り替えられます。' },
      { question: '英語のアナグラムも解析できますか？', answer: 'できます。上の「辞書の言語」を「English」にして、英字で入力してください。たとえば「listen」なら「silent」「enlist」「tinsel」など119語が見つかります。並び順は気にせず入れてかまいません。' },
      { question: '何文字あれば、いくつの言葉が作れますか？', answer: '文字の組み合わせでかなり変わります。「とうきょう」や「ちょこれーと」では14語、漢字の「会議室」では3語でした。「?」を1つ足すと候補が一気に増え、「ねこ?」だけで111語見つかります。' },
      { question: '謎解きや言葉遊びにも使えますか？', answer: '使えます。謎解きのアナグラム問題、文字の並べ替えクイズ、LexiClashのような文字盤のゲームで、手持ちの文字から作れる言葉を確かめるのに向いています。' },
      { question: 'なぜ一部の単語が結果にないのですか？', answer: 'LexiClashのゲーム辞書（日本語は約40万語）に載っていない語は表示されません。また、1回の検索で表示されるのは長い単語から順に最大500語です。' },
      { question: '単語探しが上手くなるには？', answer: 'LexiClashのような時間制限付きワードゲームで定期的に練習しましょう。一般的な接頭辞と接尾辞を探しましょう。' },
    ],
    tips: [
      { title: '母音と一般的な子音から始めよう', body: 'スクランブルされた文字をスキャンする際、まず母音と高頻度の子音を特定しましょう。これらはほとんどの単語の基盤となります。各母音を周囲の子音と組み合わせて、まず短い単語を見つけましょう。' },
      { title: '一般的なパターンを探そう', body: '頻出する文字パターンやよくある語尾を認識する目を養いましょう。利用可能な文字の中にそれらを見つけたら、逆算して元の単語を見つけましょう。' },
      { title: '接頭辞で単語を増やそう', body: '一般的な接頭辞は1つの単語を複数の有効なエントリに変換できます。この戦略は競争ゲームでの単語数を2倍、3倍にできます。' },
      { title: '毎日のパズルで練習しよう', body: '一貫した練習がアナグラム解読スキルを向上させる最速の方法です。LexiClashは制限時間内に単語を見つける能力を試すデイリーチャレンジを提供しています。' },
      { title: '文字の組み合わせで考えよう', body: '完全な単語を一度に見ようとする代わりに、2〜3文字の組み合わせを見つける訓練をしましょう。これらの構成要素がランダムな文字から単語をより速く組み立てるのに役立ちます。' },
      { title: '短い単語を見逃さないで', body: 'ワードゲームでは、短い2〜3文字の単語が素早く積み重なります。LexiClashではすべての単語がスコアにカウントされるので、小さな単語が勝敗を分けることがあります。' },
    ],
    toolsHub: {
      title: 'LexiClashツール',
      description: 'スキルを磨く無料ワードゲームツール',
      wordSolverCard: 'ワードソルバー',
      wordSolverDesc: '文字からすべての可能な単語を見つけます。アナグラムソルバーとワードアンスクランブラー。',
      comingSoon: 'その他のツールは近日公開！',
    },
  },
  es: {
    title: 'Buscador de Palabras con Letras Desordenadas',
    subtitle: 'Escribe las letras que tienes, aunque estén revueltas, y descubre todas las palabras y anagramas que se pueden formar con ellas',
    description:
      'Solucionador de anagramas y descifrador de palabras gratuito en línea. Ingresa tus letras y encuentra todas las palabras posibles al instante. Perfecto para Scrabble, Boggle y LexiClash.',
    metaDescription:
      'Solucionador de anagramas y buscador de palabras gratis. Descifra letras para encontrar todas las palabras posibles. ¡Prueba nuestro descifrador ahora!',
    inputPlaceholder: 'Ingresa tus letras (ej. AELRST)',
    inputLabel: 'Tus letras',
    languageLabel: 'Idioma del diccionario',
    solveButton: 'Buscar palabras',
    searchingText: 'Buscando...',
    clearButton: 'Limpiar',
    resultsTitle: 'Palabras encontradas',
    noResults: '¡No se encontraron palabras. Prueba con otras letras!',
    wordsFound: 'palabras encontradas',
    showingFirst: 'mostrando primeras',
    letterWords: ' letras',
    ctaTitle: 'Practica encontrar palabras más rápido',
    ctaButton: 'Juega LexiClash gratis',
    ctaDescription: '¡Desafía a amigos en batallas de palabras en tiempo real. Entrena tu cerebro!',
    fullDictionaryNote: 'Se muestran hasta 500 palabras, primero las más largas. Todas salen del diccionario del idioma que hayas elegido, el mismo que usa LexiClash en las partidas.',
    howToTitle: 'Cómo usar el buscador de palabras',
    howToSteps: [
      'Escribe o pega tus letras disponibles en el campo de entrada.',
      'Haz clic en "Buscar palabras" o presiona Enter.',
      'Explora los resultados agrupados por longitud de palabra.',
      'Usa los resultados para descubrir palabras que pudiste haber pasado por alto.',
      '¡Haz clic en "Jugar LexiClash" para practicar bajo presión de tiempo!',
    ],
    tipsTitle: 'Consejos para juegos de palabras',
    faqTitle: 'Preguntas frecuentes',
    faqs: [
      { question: '¿Cuántas palabras se pueden formar con estas letras?', answer: 'Depende mucho de las letras. Con «cartas» salen 66 palabras (castra, tascar, carta, casar…) y con «palabra», 45. Si pones un ? como comodín, el número se dispara: «cart?s» da 434.' },
      { question: '¿Qué es un solucionador de anagramas?', answer: 'Un solucionador de anagramas toma un conjunto de letras y encuentra todas las palabras válidas que se pueden formar con ellas.' },
      { question: '¿Puedo usarlo para Scrabble?', answer: '¡Sí! Este buscador de palabras funciona para todos los juegos de palabras incluyendo Scrabble, Boggle y LexiClash.' },
      { question: '¿Por qué faltan algunas palabras?', answer: 'El buscador solo muestra palabras del diccionario que tengas elegido (español, si no lo cambias), y como mucho 500 por búsqueda, empezando por las más largas. Si en una partida te rechaza una palabra que existe, puedes reclamarla y la revisamos.' },
      { question: '¿Puedo usar comodines?', answer: 'Sí. Escribe un signo de interrogación (?) por cada ficha en blanco, hasta tres. Con «form?r» verás palabras como formar, forma y forro.' },
      { question: '¿Cómo mejorar en encontrar palabras?', answer: 'Practica regularmente con juegos de palabras cronometrados como LexiClash. Busca prefijos y sufijos comunes.' },
    ],
    tips: [
      { title: 'Comienza con vocales y consonantes comunes', body: 'Al escanear letras desordenadas, primero identifica tus vocales y consonantes de alta frecuencia. Estas forman la base de la mayoría de las palabras. Intenta emparejar cada vocal con consonantes cercanas para encontrar palabras cortas primero.' },
      { title: 'Busca patrones comunes', body: 'Entrena tu ojo para reconocer patrones de letras frecuentes y terminaciones comunes. Si los ves entre tus letras disponibles, trabaja hacia atrás para encontrar la palabra raíz.' },
      { title: 'Usa prefijos para multiplicar palabras', body: 'Los prefijos comunes pueden transformar una sola palabra en múltiples entradas válidas. Esta estrategia puede duplicar o triplicar tu conteo de palabras en juegos competitivos.' },
      { title: 'Practica con puzzles diarios', body: 'La práctica constante es la forma más rápida de mejorar tus habilidades. LexiClash ofrece desafíos diarios que ponen a prueba tu capacidad para encontrar palabras bajo presión de tiempo.' },
      { title: 'Piensa en combinaciones de letras', body: 'En lugar de intentar ver palabras completas, entrénate para detectar combinaciones de 2-3 letras. Estos bloques de construcción te ayudan a ensamblar palabras más rápidamente.' },
      { title: 'No ignores las palabras cortas', body: 'En juegos de palabras, las palabras cortas de 2-3 letras se acumulan rápido. En LexiClash cada palabra cuenta para tu puntuación, así que las palabras pequeñas pueden marcar la diferencia.' },
    ],
    toolsHub: {
      title: 'Herramientas LexiClash',
      description: 'Herramientas gratuitas para mejorar tus habilidades',
      wordSolverCard: 'Buscador de Palabras',
      wordSolverDesc: 'Encuentra todas las palabras posibles con tus letras. Solucionador de anagramas.',
      comingSoon: '¡Más herramientas próximamente!',
    },
  },
  ru: {
    title: 'Решатель слов и искатель анаграмм',
    subtitle: 'Расшифруй буквы и найди все возможные слова',
    description: 'Бесплатный онлайн-решатель анаграмм. Введи свои буквы и мгновенно найди все возможные слова. Идеально для Scrabble, Boggle, Words With Friends и LexiClash.',
    metaDescription: 'Бесплатный решатель анаграмм и искатель слов. Расшифруй буквы, чтобы найти все возможные слова. Работает для Scrabble, Boggle, Words With Friends.',
    inputPlaceholder: 'Введи свои буквы (например АБВГДЕ)',
    inputLabel: 'Твои буквы',
    languageLabel: 'Язык словаря',
    solveButton: 'Найти слова',
    searchingText: 'Поиск...',
    clearButton: 'Очистить',
    resultsTitle: 'Найдены слова',
    noResults: 'Слова не найдены. Попробуй другие буквы!',
    wordsFound: 'слов найдено',
    showingFirst: 'показываем первые',
    letterWords: '-буквенные слова',
    ctaTitle: 'Практикуйся находить слова быстрее',
    ctaButton: 'Играй в LexiClash бесплатно',
    ctaDescription: 'Вызывай друзей на боевые слои в реальном времени. Тренируй свой мозг!',
    fullDictionaryNote: 'Показываем до 500 слов, сначала самые длинные. Слова проверяются по тому же русскому словарю, что и в LexiClash. В нём есть формы слов, редкие слова, имена и сокращения.',
    howToTitle: 'Как использовать решатель слов',
    howToSteps: [
      'Введи или вставь свои доступные буквы в поле ввода.',
      'Нажми "Найти слова" или нажми Enter.',
      'Просмотри результаты, отсортированные по длине слова.',
      'Используй результаты для открытия слов, которые ты мог пропустить.',
      'Нажми "Играй в LexiClash", чтобы практиковаться под давлением времени!',
    ],
    tipsTitle: 'Советы для словесных игр',
    faqTitle: 'Часто задаваемые вопросы',
    faqs: [
      { question: 'Сколько слов можно составить из 7 букв?', answer: 'Из 7 букв обычно получается от нескольких десятков до двухсот с лишним слов, считая формы слов. Всё зависит от самих букв.' },
      { question: 'Что такое решатель анаграмм?', answer: 'Решатель анаграмм берет набор букв и находит все действительные слова, которые можно составить из этих букв.' },
      { question: 'Подойдёт ли решатель для Балды и Эрудита?', answer: 'Да, чтобы быстро проверить, какие слова складываются из ваших букв. Учтите, что он не видит поле: не знает, как стоят буквы в Балде, и не считает очки Эрудита. Он просто находит все слова из введённого набора.' },
      { question: 'Почему отсутствуют некоторые слова?', answer: 'Решатель показывает только слова из нашего русского словаря и не больше 500 за один поиск, сначала самые длинные. Е и Ё считаются одной буквой.' },
      { question: 'Как улучшить навыки поиска слов?', answer: 'Занимайся регулярно с помощью словесных игр с таймером, таких как LexiClash. Ищи распространенные префиксы и суффиксы.' },
    ],
    tips: [
      { title: 'Начни с гласных и частых согласных', body: 'При сканировании перепутанных букв сначала найди свои гласные и согласные с высокой частотой. Они образуют основу большинства слов. Попробуй сначала найти короткие слова.' },
      { title: 'Ищи частые узоры', body: 'Тренируй свой взгляд распознавать частые узоры букв и общие окончания. Если ты видишь их среди доступных букв, ищи корневое слово.' },
      { title: 'Используй префиксы для увеличения количества слов', body: 'Распространенные префиксы могут превратить одно слово в несколько действительных записей. Эта стратегия может удвоить или утроить твое количество слов в соревновательных играх.' },
      { title: 'Практикуйся с ежедневными головоломками', body: 'Постоянная практика - самый быстрый способ улучшить свои навыки. LexiClash предлагает ежедневные вызовы, которые испытывают твою способность находить слова под давлением времени.' },
      { title: 'Думай о комбинациях букв', body: 'Вместо того чтобы пытаться увидеть полные слова, тренируй себя обнаруживать комбинации из 2-3 букв. Эти строительные блоки помогают быстрее составлять слова.' },
      { title: 'Не игнорируй короткие слова', body: 'В словесных играх короткие слова из 2-3 букв быстро накапливаются. В LexiClash каждое слово считается для твоего счета, поэтому маленькие слова могут иметь значение.' },
    ],
    toolsHub: {
      title: 'Инструменты LexiClash',
      description: 'Бесплатные инструменты для улучшения своих навыков',
      wordSolverCard: 'Решатель слов',
      wordSolverDesc: 'Найди все возможные слова из своих букв. Решатель анаграмм.',
      comingSoon: 'Скоро еще инструменты!',
    },
  },
};

export function getContent(locale: string): ToolContent {
  return content[(locale in content ? locale : 'en') as Locale];
}
