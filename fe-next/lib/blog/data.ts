// Centralized blog post manifest + localized content.
// Single source of truth for both the blog index (/[locale]/blog) and the
// homepage's "Latest from the Blog" section. Consumers sort/slice as needed.

import { blogPosts, type BlogPost } from './manifest';

export { blogPosts, type BlogPost };

export interface LocalizedPostContent {
  title: string;
  excerpt: string;
  readTime: string;
  category: string;
}

export interface PageContent {
  pageTitle: string;
  pageSubtitle: string;
  footerText: string;
  posts: Record<string, LocalizedPostContent>;
}


export const blogPostsContent: Record<string, PageContent> = {
  en: {
    pageTitle: 'Blog & Resources',
    pageSubtitle: 'Tips, strategies, and insights for word game enthusiasts',
    footerText: 'Join thousands of word game enthusiasts improving their skills with LexiClash. Play solo, compete with friends, or challenge daily puzzles in Hebrew, English, Swedish, and Japanese.',
    posts: {
      'ai-vs-word-games-language-learning': {
        title: 'AI Language Apps vs. Word Games: What Each Is Good For',
        excerpt: 'Language apps and word games train different skills. What the research supports, where it runs out, and how to use the two together.',
        readTime: '9 min read',
        category: 'Language Learning',
      },
      'spelling-bee-science-vocabulary': {
        title: 'Why Spelling Bees Work: The Memory Science Behind Elite Vocabulary',
        excerpt: 'A 12-year-old won $50,000 in 2024 by spelling words most adults never use. What memory research says about learning words that well.',
        readTime: '7 min read',
        category: 'Education',
      },
      'death-of-turn-based-word-games': {
        title: 'Why Waiting for Your Turn Can Kill a Word Game',
        excerpt: 'Turn-based word games taught a whole generation that playing with friends means waiting for friends. Real-time word games are correcting that mistake.',
        readTime: '9 min read',
        category: 'Opinion',
      },
      'multiplayer-strategy-guide': {
        title: 'The Multiplayer Strategy Guide: How to Actually Win Word Battles',
        excerpt: 'Multiplayer is a different sport from solo play. Pacing, combo management, room-size tactics, fire rounds, and the mental game — the full playbook.',
        readTime: '10 min read',
        category: 'Strategy',
      },
      'leaderboard-elo-explained': {
        title: 'How the LexiClash Leaderboard Actually Works: ELO, Tiers, and Seasons Explained',
        excerpt: 'The real rating mechanics from the actual code: ELO for 1v1, Weng-Lin for multiplayer, K-factor calibration, and every tier threshold from Bronze to Grandmaster.',
        readTime: '9 min read',
        category: 'Guide',
      },
      '10-surprising-benefits-word-games': {
        title: 'Is It Worth Playing Word Games Every Day? What the Studies Say',
        excerpt: 'What studies of crosswords, Scrabble players and learning games found, how far you can trust each one, and where the marketing starts.',
        readTime: '5 min read',
        category: 'Research',
      },
      'science-behind-word-games': {
        title: 'The Science Behind Word Games and Brain Health',
        excerpt: 'What brain research says about language, memory and word puzzles, what was tested, and what wasn\'t.',
        readTime: '6 min read',
        category: 'Research',
      },
      'daily-challenge-strategies': {
        title: 'Daily Challenge Strategies: What Actually Matters',
        excerpt: 'Look before you act, start with short words, and know when to leave a corner. Simple habits for today\'s board.',
        readTime: '7 min read',
        category: 'Strategy',
      },
      'multilingual-word-learning': {
        title: 'Playing Word Games in More Than One Language',
        excerpt: 'Code-switching, false friends, and what research found when it looked for a bilingual advantage.',
        readTime: '8 min read',
        category: 'Language Learning',
      },
      'top-player-secrets': {
        title: 'How Top Scrabble Players Think, and What You Can Borrow',
        excerpt: 'What research on Scrabble experts found, how tournament players plan a turn, and which habits are worth borrowing.',
        readTime: '9 min read',
        category: 'Insider Secrets',
      },
      'improve-word-game-skills': {
        title: 'How to Get Better at Word Games: Practice That Makes Sense',
        excerpt: 'Letter clusters, short drills and reading backward: practice ideas for finding more words, with the research behind them.',
        readTime: '8 min read',
        category: 'Strategy',
      },
      'why-word-games-are-addictive': {
        title: 'Why You Can\'t Stop Playing Word Games: What the Research Says',
        excerpt: 'Dopamine, flow, leaderboards and the pull of "just one more round": what research says, and which famous explanation falls apart.',
        readTime: '11 min read',
        category: 'Psychology',
      },
      'best-boggle-alternatives-2026': {
        title: 'Six Boggle Alternatives, and Who Each One Suits',
        excerpt: 'Boggle alternatives compared for 2026: how each one plays, what it costs, and who it suits. LexiClash is ours, and it\'s on the list.',
        readTime: '10 min read',
        category: 'Reviews',
      },
      'word-games-for-brain-training': {
        title: 'Are Word Games Good Brain Training? What the Studies Found',
        excerpt: 'What the big studies on brain training and word puzzles found, and where they stop. It\'s more modest than the headlines.',
        readTime: '12 min read',
        category: 'Brain Health',
      },
      'word-game-history': {
        title: 'From Ancient Tiles to Digital Grids: The Wild History of Word Games',
        excerpt: 'Old riddles, crossword mania, a tray of lettered dice, and one five-letter word a day.',
        readTime: '10 min read',
        category: 'History',
      },
      'word-games-for-kids-education': {
        title: 'Why Every Teacher Should Have a Word Game in Their Toolkit',
        excerpt: 'What research on games and vocabulary supports, where it runs thin, and how to run a five-minute round in class.',
        readTime: '11 min read',
        category: 'Education',
      },
      'word-games-and-mental-health': {
        title: 'Can a Word Game Help You Unwind? What the Research Says',
        excerpt: 'Flow, racing thoughts, and the thin line between a break and avoidance. What the studies say, and what they don\'t.',
        readTime: '10 min read',
        category: 'Mental Health',
      },
      'hebrew-word-games-guide': {
        title: 'Playing Word Games in Hebrew: The Beautiful Chaos of Right-to-Left',
        excerpt: 'Root systems, missing vowels, and why designing a word game for Hebrew is like solving a puzzle inside a puzzle.',
        readTime: '9 min read',
        category: 'Language',
      },
      'multiplayer-word-games-social': {
        title: 'Why Playing Word Games With Friends Feels Different',
        excerpt: 'Shared boards, friendly trash talk, and why a word game feels different with other people around.',
        readTime: '10 min read',
        category: 'Social Science',
      },
      'vocabulary-building-strategies': {
        title: 'A 30-Day Plan for Learning New Words',
        excerpt: 'Spaced repetition, active recall, morphology hacks, and the daily routines that actually stick.',
        readTime: '11 min read',
        category: 'Learning',
      },
      'boggle-vs-wordle': {
        title: 'Boggle vs Wordle: One Grid, Two Completely Different Brain Workouts',
        excerpt: 'Pattern recognition versus deductive logic. Unlimited rounds versus one a day. Which word game actually fits your brain?',
        readTime: '9 min read',
        category: 'Comparison',
      },
      'boggle-vs-scrabble': {
        title: 'Boggle vs Scrabble: Speed Demon or Strategic Mastermind?',
        excerpt: 'One gives you 3 minutes and chaos. The other lets you stare at tiles for 20. Which classic word game is actually better?',
        readTime: '10 min read',
        category: 'Comparison',
      },
      'boggle-vs-words-with-friends': {
        title: 'Boggle vs Words With Friends: Real-Time Rush or Async Chess Match?',
        excerpt: 'Grid scanning at 100mph versus carefully placing tiles over three days. Plus: one of them charges you for power-ups.',
        readTime: '9 min read',
        category: 'Comparison',
      },
      'netflix-word-game-2026-rise': {
        title: 'Netflix Added a Word Game. Here\'s Why I Think It Did.',
        excerpt: 'Streaming giants, daily-puzzle obsession, brain-training boom and a TikTok-shaped social loop. Why every screen you own suddenly wants you spelling things.',
        readTime: '9 min read',
        category: 'Trends',
      },
      'most-popular-word-games-2026': {
        title: 'Popular Online Word Games of 2026, and Why They Took Off',
        excerpt: 'A field guide to the word games everyone is actually playing in 2026 — Wordle, Connections, Strands, Words With Friends, Netflix Scattergories — and the four forces behind the boom.',
        readTime: '10 min read',
        category: 'Trends',
      },
      'free-word-games-online': {
        title: 'Free Word Games Online: The Honest Guide (No Pay-to-Win)',
        excerpt: 'A field guide to free word games that respect your time and wallet. Five-question red-flag checklist + the daily puzzle and PWA patterns that actually work in 2026.',
        readTime: '11 min read',
        category: 'Guide',
      },
    },
  },
  he: {
    pageTitle: 'בלוג ומשאבים',
    pageSubtitle: 'טיפים, אסטרטגיות ותובנות לחובבי משחקי מילים',
    footerText: 'הצטרפו לאלפי חובבי משחקי מילים שמשפרים את הכישורים שלהם עם LexiClash. שחקו לבד, התחרו עם חברים, או התמודדו עם אתגרים יומיים בעברית, אנגלית, שוודית ויפנית.',
    posts: {
      'ai-vs-word-games-language-learning': {
        title: 'אפליקציות שפה מול משחקי מילים: במה כל אחד טוב',
        excerpt: 'אפליקציות שפה ומשחקי מילים מאמנים דברים שונים. מה המחקר תומך בו, איפה הוא נגמר, ואיך משלבים בין השניים.',
        readTime: '9 דקות קריאה',
        category: 'לימוד שפות',
      },
      'spelling-bee-science-vocabulary': {
        title: 'למה חידוני איות עובדים: מדע הזיכרון מאחורי אוצר מילים ברמה עילית',
        excerpt: 'ילד בן 12 זכה ב-2024 ב-50,000 דולר על איות מילים שרוב המבוגרים לא משתמשים בהן. מה מחקרי הזיכרון אומרים על למידה כזאת?',
        readTime: '7 דקות קריאה',
        category: 'חינוך',
      },
      'death-of-turn-based-word-games': {
        title: 'למה ההמתנה לתור הורגת משחקי מילים',
        excerpt: 'משחקי מילים מבוססי תורות לימדו דור שלם שלשחק עם חברים זה לחכות לחברים. מה משתנה כשכולם משחקים באותו זמן.',
        readTime: '9 דקות קריאה',
        category: 'דעה',
      },
      '10-surprising-benefits-word-games': {
        title: 'שווה לשחק משחקי מילים כל יום? מה המחקרים אומרים',
        excerpt: 'מה מחקרים על תשבצים, שחקני סקראבל ומשחקי למידה מצאו, כמה אפשר לסמוך על כל אחד מהם, ואיפה מתחיל השיווק.',
        readTime: '5 דקות קריאה',
        category: 'מחקר',
      },
      'science-behind-word-games': {
        title: 'המדע מאחורי משחקי מילים ובריאות המוח',
        excerpt: 'מה חקר המוח אומר על שפה, זיכרון וחידות מילים, מה נבדק ומה לא.',
        readTime: '6 דקות קריאה',
        category: 'מחקר',
      },
      'daily-challenge-strategies': {
        title: 'אסטרטגיות לאתגר היומי: מה שבאמת חשוב',
        excerpt: 'להסתכל לפני שמתחילים, לפתוח במילים קצרות ולדעת מתי לעזוב פינה. הרגלים פשוטים ללוח של היום.',
        readTime: '7 דקות קריאה',
        category: 'אסטרטגיה',
      },
      'multilingual-word-learning': {
        title: 'לשחק משחקי מילים ביותר משפה אחת',
        excerpt: 'ערבוב שפות, מילים מטעות, ומה מצאו החוקרים כשחיפשו יתרון דו-לשוני.',
        readTime: '8 דקות קריאה',
        category: 'לימוד שפות',
      },
      'top-player-secrets': {
        title: 'איך חושבים שחקני סקרבל חזקים, ומה אפשר ללמוד מהם',
        excerpt: 'מה גילו מחקרים על שחקני סקרבל מומחים, איך מתכננים תור בטורניר, ואילו הרגלים כדאי לאמץ.',
        readTime: '9 דקות קריאה',
        category: 'סודות פנימיים',
      },
      'improve-word-game-skills': {
        title: 'איך להשתפר במשחקי מילים: תרגול שיש בו היגיון',
        excerpt: 'צירופי אותיות, תרגילים קצרים וקריאה לאחור: רעיונות לתרגול שעוזרים למצוא יותר מילים, והמחקר שמאחוריהם.',
        readTime: '8 דקות קריאה',
        category: 'אסטרטגיה',
      },
      'why-word-games-are-addictive': {
        title: 'למה אתם לא מצליחים להפסיק לשחק משחקי מילים: מה המחקר אומר',
        excerpt: 'דופמין, זרימה, טבלאות מובילים ו"עוד סיבוב אחד": מה המחקר אומר, ואיזה הסבר מפורסם לא מחזיק.',
        readTime: '11 דקות קריאה',
        category: 'פסיכולוגיה',
      },
      'best-boggle-alternatives-2026': {
        title: 'שש חלופות לבוגל, ולמי כל אחת מתאימה',
        excerpt: 'השוואה של חלופות לבוגל ב-2026: איך כל אחת משוחקת, כמה היא עולה ולמי היא מתאימה. LexiClash היא שלנו, וגם היא ברשימה.',
        readTime: '10 דקות קריאה',
        category: 'ביקורות',
      },
      'word-games-for-brain-training': {
        title: 'האם משחקי מילים הם אימון טוב למוח? מה המחקרים מצאו',
        excerpt: 'מה מצאו המחקרים הגדולים על אימון מוח וחידות מילים, ואיפה הם נעצרים. זה צנוע יותר מהכותרות.',
        readTime: '12 דקות קריאה',
        category: 'בריאות המוח',
      },
      'word-game-history': {
        title: 'מאריחים עתיקים ללוחות דיגיטליים: ההיסטוריה המטורפת של משחקי מילים',
        excerpt: 'חידות על לוחות חימר, טירוף תשבצים, מגש של קוביות אותיות, ומילה אחת בת חמש אותיות ביום.',
        readTime: '10 דקות קריאה',
        category: 'היסטוריה',
      },
      'word-games-for-kids-education': {
        title: 'למה כל מורה צריך משחק מילים בארגז הכלים',
        excerpt: 'במה תומך המחקר על משחקים ואוצר מילים, איפה הוא דל, ואיך מריצים סיבוב של חמש דקות בכיתה.',
        readTime: '11 דקות קריאה',
        category: 'חינוך',
      },
      'word-games-and-mental-health': {
        title: 'האם משחק מילים יכול לעזור להירגע? מה המחקר אומר',
        excerpt: 'זרימה, מחשבות שרצות בלופ, והקו הדק בין הפסקה לבריחה. מה המחקרים אומרים, ומה הם לא אומרים.',
        readTime: '10 דקות קריאה',
        category: 'בריאות נפשית',
      },
      'hebrew-word-games-guide': {
        title: 'לשחק משחקי מילים בעברית: הכאוס היפה של ימין-לשמאל',
        excerpt: 'שורשים, ניקוד חסר, ולמה לעצב משחק מילים בעברית זה כמו לפתור חידה בתוך חידה.',
        readTime: '9 דקות קריאה',
        category: 'שפה',
      },
      'multiplayer-word-games-social': {
        title: 'למה משחקי מילים עם חברים מרגישים אחרת',
        excerpt: 'לוח משותף, קצת עקיצות ידידותיות, ולמה משחק מילים מרגיש אחרת כשיש עוד אנשים.',
        readTime: '10 דקות קריאה',
        category: 'מדע חברתי',
      },
      'vocabulary-building-strategies': {
        title: 'תוכנית של 30 יום ללימוד מילים חדשות',
        excerpt: 'חזרה מרווחת, זכירה אקטיבית, טריקים מורפולוגיים, ושגרות יומיות שבאמת נתקעות.',
        readTime: '11 דקות קריאה',
        category: 'למידה',
      },
      'boggle-vs-wordle': {
        title: 'בוגל מול וורדל: שני משחקי מילים, שני מוחות שונים לגמרי',
        excerpt: 'זיהוי דפוסים מול היגיון דדוקטיבי. סיבובים אינסופיים מול פעם ביום. איזה משחק מילים באמת מתאים לכם?',
        readTime: '9 דקות קריאה',
        category: 'השוואה',
      },
      'boggle-vs-scrabble': {
        title: 'בוגל מול סקרבל: מהירות או אסטרטגיה?',
        excerpt: 'אחד נותן לכם 3 דקות וכאוס. השני נותן לכם לבהות באריחים 20 דקות. איזה קלאסיקה באמת יותר טובה?',
        readTime: '10 דקות קריאה',
        category: 'השוואה',
      },
      'boggle-vs-words-with-friends': {
        title: 'בוגל מול Words With Friends: מרוץ בזמן אמת או שחמט איטי?',
        excerpt: 'סריקת לוח ב-100 קמ״ש מול הנחת אריחים לאורך שלושה ימים. ואחד מהם גובה כסף על פאוור-אפס.',
        readTime: '9 דקות קריאה',
        category: 'השוואה',
      },
      'netflix-word-game-2026-rise': {
        title: 'נטפליקס הוסיפה משחק מילים. הנה למה, לדעתי.',
        excerpt: 'סטרימינג ענק, התמכרות לפאזל היומי, גל אימון מוחי וטיק־טוק שהפך פתרון לספורט צפייה. למה כל מסך פתאום רוצה שתאייתו.',
        readTime: '9 דקות קריאה',
        category: 'טרנדים',
      },
      'most-popular-word-games-2026': {
        title: 'משחקי מילים פופולריים אונליין ב-2026, ולמה הם הצליחו',
        excerpt: 'מדריך שטח למשחקי המילים שכולם באמת משחקים ב-2026 — Wordle, Connections, Strands, Words With Friends, Scattergories של נטפליקס — וארבעת הכוחות מאחורי הפריצה שלהם.',
        readTime: '10 דקות קריאה',
        category: 'טרנדים',
      },
      'milat-hayom-habit': {
        title: 'מילת היום: איך חידה קצרה הופכת להרגל',
        excerpt: 'למה מילה אחת ביום קלה להתמדה, מה מיוחד בגרסה העברית, ואיך להפוך את זה להרגל יומי.',
        readTime: '9 דקות קריאה',
        category: 'הרגלים',
      },
      'mishachke-milim-chinuch': {
        title: 'משחקי מילים בכיתה: שלוש דרכים לנסות בשיעור עברית',
        excerpt: 'שלושה מודלים של משחקי מילים בכיתת עברית: דואלים, תחרות כיתתית וגשר בין הבית לבית הספר.',
        readTime: '10 דקות קריאה',
        category: 'חינוך',
      },
    },
  },
  sv: {
    pageTitle: 'Blogg & Resurser',
    pageSubtitle: 'Tips, strategier och insikter för ordspelsentusiaster',
    footerText: 'Gå med tusentals ordspelsentusiaster som förbättrar sina färdigheter med LexiClash. Spela solo, tävla med vänner eller utmana dagliga pussel på hebreiska, engelska, svenska och japanska.',
    posts: {
      'ai-vs-word-games-language-learning': {
        title: 'AI-språkappar och ordspel: vad är de bra på?',
        excerpt: 'Språkappar och ordspel tränar olika saker. Vad forskningen har stöd för, vad vi inte vet och hur du kombinerar dem.',
        readTime: '9 min läsning',
        category: 'Språkinlärning',
      },
      'spelling-bee-science-vocabulary': {
        title: 'Varför stavningstävlingar fungerar: Minnesforskning om ordförråd på elitnivå',
        excerpt: 'En 12-åring vann 50 000 dollar 2024 på att stava ord som de flesta vuxna aldrig använder. Vad säger minnesforskningen om att lära sig ord så väl?',
        readTime: '7 min läsning',
        category: 'Utbildning',
      },
      'death-of-turn-based-word-games': {
        title: 'När väntan på nästa drag dödar ordspelet',
        excerpt: 'Turbaserade ordspel lärde en hel generation att spela med vänner är att vänta på vänner. Det här ändras när alla spelar samtidigt.',
        readTime: '9 min läsning',
        category: 'Krönika',
      },
      '10-surprising-benefits-word-games': {
        title: 'Är det värt att spela ordspel varje dag? Vad studierna säger',
        excerpt: 'Vad studier av korsord, Scrabble-spelare och inlärningsspel fann, hur mycket man kan lita på dem och var marknadsföringen tar vid.',
        readTime: '5 min läsning',
        category: 'Forskning',
      },
      'science-behind-word-games': {
        title: 'Vetenskapen bakom ordspel och hjärnhälsa',
        excerpt: 'Vad hjärnforskningen säger om språk, minne och ordpussel, vad som har testats och vad som inte har det.',
        readTime: '6 min läsning',
        category: 'Forskning',
      },
      'daily-challenge-strategies': {
        title: 'Strategier för dagliga utmaningen: vad som faktiskt spelar roll',
        excerpt: 'Titta först, börja med korta ord och vet när du ska lämna ett hörn. Enkla vanor för dagens bräde.',
        readTime: '7 min läsning',
        category: 'Strategi',
      },
      'multilingual-word-learning': {
        title: 'Att spela ordspel på mer än ett språk',
        excerpt: 'Kodväxling, falska vänner och vad forskarna fann när de letade efter en tvåspråkig fördel.',
        readTime: '8 min läsning',
        category: 'Språkinlärning',
      },
      'top-player-secrets': {
        title: 'Så tänker skickliga Scrabble-spelare, och det här kan du låna av dem',
        excerpt: 'Vad forskning om Scrabble-experter har visat, hur tävlingsspelare planerar ett drag och vilka vanor som är värda att låna.',
        readTime: '9 min läsning',
        category: 'Insiderhemligheter',
      },
      'improve-word-game-skills': {
        title: 'Så blir du bättre på ordspel: övning som är värd tiden',
        excerpt: 'Bokstavskombinationer, korta övningar och att läsa baklänges: övningsidéer för att hitta fler ord, och forskningen bakom.',
        readTime: '8 min läsning',
        category: 'Strategi',
      },
      'why-word-games-are-addictive': {
        title: 'Varför du inte kan sluta spela ordspel: vad forskningen säger',
        excerpt: 'Dopamin, flow, topplistor och "bara en runda till": vad forskningen säger, och vilken berömd förklaring som inte håller.',
        readTime: '11 min läsning',
        category: 'Psykologi',
      },
      'best-boggle-alternatives-2026': {
        title: 'Sex alternativ till Boggle, och vem de passar',
        excerpt: 'Alternativ till Boggle 2026: hur de spelas, vad de kostar och vem de passar. LexiClash är vårt eget och finns med på listan.',
        readTime: '10 min läsning',
        category: 'Recensioner',
      },
      'word-games-for-brain-training': {
        title: 'Är ordspel bra hjärnträning? Det här fann studierna',
        excerpt: 'Vad de stora studierna om hjärnträning och ordpussel fann, och var de tar slut. Det är blygsammare än rubrikerna.',
        readTime: '12 min läsning',
        category: 'Hjärnhälsa',
      },
      'word-game-history': {
        title: 'Från antika brickor till digitala rutnät: Ordspelens vilda historia',
        excerpt: 'Gåtor på lertavlor, korsordsfeber, en bricka med bokstavstärningar och ett ord med fem bokstäver om dagen.',
        readTime: '10 min läsning',
        category: 'Historia',
      },
      'word-games-for-kids-education': {
        title: 'Varför varje lärare bör ha ett ordspel i verktygslådan',
        excerpt: 'Vad forskningen om spel och ordförråd ger stöd för, var den är tunn och hur du kör en femminutersrunda i klassen.',
        readTime: '11 min läsning',
        category: 'Utbildning',
      },
      'word-games-and-mental-health': {
        title: 'Kan ett ordspel hjälpa dig att varva ner? Vad forskningen säger',
        excerpt: 'Flow, tankar som går runt och den tunna linjen mellan paus och undvikande. Vad studierna säger, och vad de inte säger.',
        readTime: '10 min läsning',
        category: 'Mental hälsa',
      },
      'hebrew-word-games-guide': {
        title: 'Att spela ordspel på hebreiska: Det vackra kaoset med höger-till-vänster',
        excerpt: 'Rotsystem, saknade vokaler och varför det är som att lösa ett pussel inuti ett pussel.',
        readTime: '9 min läsning',
        category: 'Språk',
      },
      'multiplayer-word-games-social': {
        title: 'Varför ordspel känns annorlunda tillsammans med andra',
        excerpt: 'Gemensamma bräden, vänskapliga pikar och varför ordspel känns annorlunda tillsammans med andra.',
        readTime: '10 min läsning',
        category: 'Samhällsvetenskap',
      },
      'vocabulary-building-strategies': {
        title: 'En 30-dagarsplan för att lära sig nya ord',
        excerpt: 'Repetition med intervall, aktiv återkallning, morfologiknep och dagliga rutiner som faktiskt fastnar.',
        readTime: '11 min läsning',
        category: 'Lärande',
      },
      'boggle-vs-wordle': {
        title: 'Boggle vs Wordle: Två ordspel, två helt olika hjärnträningar',
        excerpt: 'Mönsterigenkänning mot deduktiv logik. Obegränsade rundor mot en om dagen. Vilket ordspel passar din hjärna?',
        readTime: '9 min läsning',
        category: 'Jämförelse',
      },
      'boggle-vs-scrabble': {
        title: 'Boggle vs Scrabble: Fartdemon eller strategiskt geni?',
        excerpt: 'Det ena ger dig 3 minuter och kaos. Det andra låter dig stirra på brickor i 20. Vilken klassiker är bäst?',
        readTime: '10 min läsning',
        category: 'Jämförelse',
      },
      'boggle-vs-words-with-friends': {
        title: 'Boggle vs Words With Friends: Realtidsrush eller asynkront schack?',
        excerpt: 'Rutnätsskanning i 100 km/h mot att lägga brickor under tre dagar. Plus: ett av dem tar betalt för power-ups.',
        readTime: '9 min läsning',
        category: 'Jämförelse',
      },
      'netflix-word-game-2026-rise': {
        title: 'Netflix har lagt till ett ordspel. Så här tror jag att de tänkte.',
        excerpt: 'Streamingjättar, daglig pusselbesatthet, hjärnträningsboom och en TikTok-driven social loop. Varför varenda skärm plötsligt vill att du stavar.',
        readTime: '9 min läsning',
        category: 'Trender',
      },
      'most-popular-word-games-2026': {
        title: 'Populära ordspel online 2026, och varför de slog igenom',
        excerpt: 'En fältguide till ordspelen alla faktiskt spelar 2026 — Wordle, Connections, Strands, Words With Friends, Netflix Scattergories — och de fyra krafterna bakom uppgången.',
        readTime: '10 min läsning',
        category: 'Trender',
      },
      'ordspel-familjer': {
        title: 'Ordspel för familjen: så spelar ni tillsammans i alla åldrar',
        excerpt: 'Ordspel för hela familjen: hur man spelar tillsammans i olika åldrar, vad som brukar fungera och vad man bör undvika.',
        readTime: '9 minuters läsning',
        category: 'Familj',
      },
    },
  },
  ja: {
    pageTitle: 'ブログ＆リソース',
    pageSubtitle: 'ワードゲーム愛好家のためのヒント、戦略、洞察',
    footerText: 'LexiClashでスキルを向上させている何千人ものワードゲーム愛好家に参加しましょう。ソロプレイ、友達との対戦、ヘブライ語、英語、スウェーデン語、日本語でのデイリーチャレンジに挑戦しましょう。',
    posts: {
      'ai-vs-word-games-language-learning': {
        title: 'AI語学アプリと単語ゲーム：それぞれの得意分野',
        excerpt: '語学アプリと単語ゲームでは、鍛えられる力が違います。研究で分かっていること、分からないこと、二つの組み合わせ方。',
        readTime: '9分で読める',
        category: '語学学習',
      },
      'spelling-bee-science-vocabulary': {
        title: 'スペリングビーはなぜ効果的か：エリート語彙力の背後にある記憶科学',
        excerpt: '2024年、12歳の少年が、大人でもまず使わない単語を綴って5万ドルを獲得しました。記憶の研究は、この学び方について何を教えてくれるのでしょうか。',
        readTime: '7分で読める',
        category: '教育',
      },
      'death-of-turn-based-word-games': {
        title: '順番待ちで言葉ゲームが止まってしまう理由',
        excerpt: 'ターン制の言葉ゲームでは、「友達と遊ぶ」は「友達を待つ」ことでした。全員が同時に遊ぶと、何が変わるのでしょうか。',
        readTime: '9分で読める',
        category: 'コラム',
      },
      '10-surprising-benefits-word-games': {
        title: 'ワードゲームを毎日遊ぶ価値はある？研究が示していること',
        excerpt: 'クロスワード、スクラブル、学習ゲームの研究で何がわかったのか。どこまで信じてよく、どこからが宣伝なのかを整理します。',
        readTime: '5分で読める',
        category: '研究',
      },
      'science-behind-word-games': {
        title: 'ワードゲームと脳の健康の背後にある科学',
        excerpt: '言語、記憶、ワードパズルについて脳の研究が示すこと。何が調べられ、何がまだ調べられていないのか。',
        readTime: '6分で読める',
        category: '研究',
      },
      'daily-challenge-strategies': {
        title: 'デイリーチャレンジ戦略：本当に重要なこと',
        excerpt: 'まず全体を見る。短い単語から始める。行き詰まったら場所を変える。今日の盤面で試せるシンプルな習慣。',
        readTime: '7分で読める',
        category: '戦略',
      },
      'multilingual-word-learning': {
        title: '複数の言語でワードゲームを遊ぶ',
        excerpt: '言語の切り替え、「偽の友」、そして研究者がバイリンガルの優位性を探して見つけたこと。',
        readTime: '8分で読める',
        category: '言語学習',
      },
      'top-player-secrets': {
        title: '強いスクラブルプレイヤーの考え方と、真似できる習慣',
        excerpt: 'スクラブル上級者の研究でわかったこと、競技プレイヤーのターンの組み立て方、そして真似したい習慣。',
        readTime: '9分で読める',
        category: 'インサイダー',
      },
      'improve-word-game-skills': {
        title: 'ワードゲームが上達する練習法：何を、どう練習するか',
        excerpt: '文字のかたまり、短いドリル、逆から読むコツ。もっと単語を見つけるための練習アイデアと、その背景にある研究。',
        readTime: '8分で読める',
        category: '戦略',
      },
      'why-word-games-are-addictive': {
        title: 'ワードゲームがやめられない理由：研究からわかること',
        excerpt: 'ドーパミン、フロー、ランキング、そして「あと1ラウンドだけ」。研究が示すことと、崩れてしまった有名な説明。',
        readTime: '11分で読める',
        category: '心理学',
      },
      'best-boggle-alternatives-2026': {
        title: 'Boggle系ゲーム6本、それぞれどんな人に合うか',
        excerpt: '2026年のBoggle系ゲームを比較。遊び方、料金、どんな人に向いているか。LexiClashは私たちのゲームで、このリストにも入っています。',
        readTime: '10分で読める',
        category: 'レビュー',
      },
      'word-games-for-brain-training': {
        title: 'ワードゲームは脳トレになる？研究でわかったこと',
        excerpt: '脳トレとワードパズルの大規模な研究でわかったことと、その限界。見出しよりもずっと控えめな話です。',
        readTime: '12分で読める',
        category: '脳の健康',
      },
      'word-game-history': {
        title: '古代のタイルからデジタルグリッドへ：ワードゲームの波乱万丈な歴史',
        excerpt: '粘土板のなぞなぞ、クロスワードの大流行、文字ダイスのトレイ、そして1日1つの5文字の単語。',
        readTime: '10分で読める',
        category: '歴史',
      },
      'word-games-for-kids-education': {
        title: 'すべての教師がワードゲームを持つべき理由',
        excerpt: 'ゲームと語彙の研究が裏付けること、まだ頼りないこと、そして教室で5分のラウンドを行う方法。',
        readTime: '11分で読める',
        category: '教育',
      },
      'word-games-and-mental-health': {
        title: 'ワードゲームは気分転換になる？研究からわかること',
        excerpt: 'フロー、ぐるぐる回る考え、休憩と回避の細い境界線。研究が言っていることと、言っていないこと。',
        readTime: '10分で読める',
        category: 'メンタルヘルス',
      },
      'hebrew-word-games-guide': {
        title: 'ヘブライ語でワードゲーム：右から左の美しいカオス',
        excerpt: '語根システム、母音なし、ヘブライ語のワードゲーム設計がパズルの中のパズルである理由。',
        readTime: '9分で読める',
        category: '言語',
      },
      'multiplayer-word-games-social': {
        title: '誰かと遊ぶワードゲームは、なぜ一人のときと違うのか',
        excerpt: '同じ盤面、気軽な言い合い、そして誰かと一緒だとワードゲームの感じ方が変わる理由。',
        readTime: '10分で読める',
        category: '社会科学',
      },
      'boggle-vs-wordle': {
        title: 'Boggle vs Wordle：同じ「言葉」でも全く違う脳トレ',
        excerpt: 'パターン認識 vs 演繹的推理。無制限ラウンド vs 1日1回。あなたの脳に合うワードゲームはどっち？',
        readTime: '9分で読める',
        category: '比較',
      },
      'boggle-vs-scrabble': {
        title: 'Boggle vs Scrabble：スピード狂か戦略の達人か？',
        excerpt: '一方は3分間のカオス。もう一方は20分間タイルを見つめる。どっちのクラシックが本当に優れてる？',
        readTime: '10分で読める',
        category: '比較',
      },
      'boggle-vs-words-with-friends': {
        title: 'Boggle vs Words With Friends：リアルタイムの疾走 vs 非同期チェス',
        excerpt: 'グリッドを時速100kmでスキャン vs 3日かけてタイルを配置。しかも片方はパワーアップに課金。',
        readTime: '9分で読める',
        category: '比較',
      },
      'vocabulary-building-strategies': {
        title: '新しい単語を覚える30日計画',
        excerpt: '間隔反復、能動的想起、形態学ハック、実際に定着する日課。',
        readTime: '11分で読める',
        category: '学習',
      },
      'netflix-word-game-2026-rise': {
        title: 'Netflixがワードゲームを追加。その理由を考えてみた。',
        excerpt: 'ストリーミング大手、デイリーパズル中毒、脳トレブーム、TikTok型ソーシャルループ。なぜあなたの全画面が突然「綴れ」と言ってくるのか。',
        readTime: '9分で読める',
        category: 'トレンド',
      },
      'most-popular-word-games-2026': {
        title: '2026年に人気のオンラインワードゲームと、広まった理由',
        excerpt: '2026年にみんなが実際に遊んでいるワードゲームへのフィールドガイド — Wordle、Connections、Strands、Words With Friends、Netflix Scattergories — そしてブームを支える4つの力。',
        readTime: '10分で読めます',
        category: 'トレンド',
      },
    },
  },
  es: {
    pageTitle: 'Blog y Recursos',
    pageSubtitle: 'Consejos, estrategias e ideas para entusiastas de juegos de palabras',
    footerText: 'Únete a miles de entusiastas de juegos de palabras que mejoran sus habilidades con LexiClash. Juega solo, compite con amigos o desafía puzzles diarios en hebreo, inglés, sueco, japonés y español.',
    posts: {
      'ai-vs-word-games-language-learning': {
        title: 'Apps de idiomas con IA y juegos de palabras: para qué sirve cada uno',
        excerpt: 'Las apps de idiomas y los juegos de palabras entrenan cosas distintas. Qué respalda la investigación, hasta dónde llega y cómo combinarlos.',
        readTime: '9 min de lectura',
        category: 'Aprendizaje de idiomas',
      },
      'spelling-bee-science-vocabulary': {
        title: 'Por Qué Funcionan los Concursos de Ortografía: La Ciencia del Vocabulario de Élite',
        excerpt: 'En 2024, un niño de 12 años ganó 50.000 dólares deletreando palabras que la mayoría de los adultos nunca usa. ¿Qué dice la investigación sobre aprender palabras así?',
        readTime: '7 min de lectura',
        category: 'Educación',
      },
      'death-of-turn-based-word-games': {
        title: 'Cuando esperar tu turno apaga la partida',
        excerpt: 'Los juegos de palabras por turnos le enseñaron a toda una generación que jugar con amigos es esperar a los amigos. Qué cambia cuando todos juegan a la vez.',
        readTime: '9 min de lectura',
        category: 'Opinión',
      },
      '10-surprising-benefits-word-games': {
        title: '¿Vale la pena jugar a juegos de palabras cada día? Lo que dicen los estudios',
        excerpt: 'Qué encontraron los estudios sobre crucigramas, jugadores de Scrabble y juegos para aprender, cuánto fiarse y dónde empieza el marketing.',
        readTime: '5 min de lectura',
        category: 'Investigación',
      },
      'science-behind-word-games': {
        title: 'La Ciencia Detrás de los Juegos de Palabras y la Salud Cerebral',
        excerpt: 'Qué dice la investigación sobre el cerebro, el lenguaje, la memoria y los juegos de palabras, qué se ha probado y qué no.',
        readTime: '6 min de lectura',
        category: 'Investigación',
      },
      'daily-challenge-strategies': {
        title: 'Estrategias para el desafío diario: lo que realmente importa',
        excerpt: 'Mira antes de empezar, busca primero palabras cortas y aprende cuándo dejar una esquina. Hábitos sencillos para el tablero de hoy.',
        readTime: '7 min de lectura',
        category: 'Estrategia',
      },
      'multilingual-word-learning': {
        title: 'Jugar a juegos de palabras en más de un idioma',
        excerpt: 'Cambio de idioma, falsos amigos y lo que encontraron los investigadores al buscar una ventaja bilingüe.',
        readTime: '8 min de lectura',
        category: 'Aprendizaje',
      },
      'top-player-secrets': {
        title: 'Cómo piensan los mejores jugadores de Scrabble y qué puedes copiarles',
        excerpt: 'Qué descubrieron los estudios sobre expertos en Scrabble, cómo planean un turno en los torneos y qué hábitos vale la pena copiar.',
        readTime: '9 min de lectura',
        category: 'Secretos',
      },
      'improve-word-game-skills': {
        title: 'Cómo mejorar en los juegos de palabras: práctica que tiene sentido',
        excerpt: 'Grupos de letras, ejercicios cortos y leer al revés: ideas para practicar y encontrar más palabras, con la investigación detrás.',
        readTime: '8 min de lectura',
        category: 'Estrategia',
      },
      'why-word-games-are-addictive': {
        title: 'Por qué cuesta tanto dejar de jugar: qué dice la investigación',
        excerpt: 'Dopamina, flujo, clasificaciones y "una ronda más": qué dice la investigación y qué explicación famosa no se sostiene.',
        readTime: '11 min de lectura',
        category: 'Psicología',
      },
      'best-boggle-alternatives-2026': {
        title: 'Seis alternativas a Boggle y para quién es cada una',
        excerpt: 'Alternativas a Boggle en 2026: cómo se juega cada una, cuánto cuesta y a quién le va bien. LexiClash es nuestra y también está en la lista.',
        readTime: '10 min de lectura',
        category: 'Reseñas',
      },
      'word-games-for-brain-training': {
        title: '¿Entrenan el cerebro los juegos de palabras? Qué encontraron los estudios',
        excerpt: 'Qué encontraron los grandes estudios sobre entrenamiento cerebral y juegos de palabras, y hasta dónde llegan. Es más modesto que los titulares.',
        readTime: '12 min de lectura',
        category: 'Salud Cerebral',
      },
      'word-game-history': {
        title: 'De Fichas Antiguas a Grillas Digitales: La Loca Historia de los Juegos de Palabras',
        excerpt: 'Acertijos en tablillas de arcilla, fiebre de crucigramas, una bandeja de dados con letras y una palabra de cinco letras al día.',
        readTime: '10 min de lectura',
        category: 'Historia',
      },
      'word-games-for-kids-education': {
        title: 'Por Qué Todo Profesor Debería Tener un Juego de Palabras',
        excerpt: 'Qué respalda la investigación sobre juegos y vocabulario, dónde se queda corta y cómo hacer una ronda de cinco minutos en clase.',
        readTime: '11 min de lectura',
        category: 'Educación',
      },
      'word-games-and-mental-health': {
        title: '¿Puede un juego de palabras ayudarte a desconectar? Qué dice la investigación',
        excerpt: 'Flujo, pensamientos en bucle y la línea delgada entre un descanso y una evasión. Qué dicen los estudios y qué no dicen.',
        readTime: '10 min de lectura',
        category: 'Salud Mental',
      },
      'hebrew-word-games-guide': {
        title: 'Jugar Juegos de Palabras en Hebreo: El Hermoso Caos de Derecha a Izquierda',
        excerpt: 'Sistemas de raíces, vocales ausentes y por qué diseñar un juego de palabras en hebreo es un rompecabezas dentro de otro.',
        readTime: '9 min de lectura',
        category: 'Idioma',
      },
      'multiplayer-word-games-social': {
        title: 'Por qué los juegos de palabras se sienten distintos con amigos',
        excerpt: 'Tableros compartidos, piques amistosos y por qué un juego de palabras se siente distinto con otras personas.',
        readTime: '10 min de lectura',
        category: 'Ciencia Social',
      },
      'vocabulary-building-strategies': {
        title: 'Un plan de 30 días para aprender palabras nuevas',
        excerpt: 'Repetición espaciada, recuerdo activo, trucos morfológicos y rutinas diarias que realmente se quedan.',
        readTime: '11 min de lectura',
        category: 'Aprendizaje',
      },
      'boggle-vs-wordle': {
        title: 'Boggle vs Wordle: Dos Juegos de Palabras, Dos Cerebros Distintos',
        excerpt: 'Reconocimiento de patrones vs lógica deductiva. Rondas ilimitadas vs una al día. ¿Cuál le va mejor a tu cerebro?',
        readTime: '9 min de lectura',
        category: 'Comparación',
      },
      'boggle-vs-scrabble': {
        title: 'Boggle vs Scrabble: ¿Velocidad o Estrategia?',
        excerpt: 'Uno te da 3 minutos de caos. El otro te deja mirar fichas 20 minutos. ¿Cuál clásico es realmente mejor?',
        readTime: '10 min de lectura',
        category: 'Comparación',
      },
      'boggle-vs-words-with-friends': {
        title: 'Boggle vs Words With Friends: Adrenalina en Tiempo Real o Partida Eterna',
        excerpt: 'Escanear grillas a toda velocidad vs colocar fichas durante tres días. Y uno de ellos cobra por power-ups.',
        readTime: '9 min de lectura',
        category: 'Comparación',
      },
      'netflix-word-game-2026-rise': {
        title: 'Netflix añadió un juego de palabras. Por qué creo que lo hizo.',
        excerpt: 'Gigantes del streaming, obsesión por el puzzle diario, boom del entrenamiento cerebral y un bucle social al estilo TikTok. Por qué cada pantalla quiere que deletrees.',
        readTime: '9 min de lectura',
        category: 'Tendencias',
      },
      'most-popular-word-games-2026': {
        title: 'Juegos de palabras online populares en 2026, y por qué triunfaron',
        excerpt: 'Una guía de campo de los juegos de palabras que todos juegan de verdad en 2026 — Wordle, Connections, Strands, Words With Friends, Netflix Scattergories — y las cuatro fuerzas detrás del boom.',
        readTime: '10 min de lectura',
        category: 'Tendencias',
      },
      'alternativas-a-scrabble': {
        title: 'Alternativas a Scrabble: 4 Juegos de Palabras que Realmente Valen la Pena (2026)',
        excerpt: 'Cuatro alternativas modernas al clásico juego de letras en tablero: velocidad pura, caza objetivo, duelos online y agrupación tipo Connections.',
        readTime: '11 min de lectura',
        category: 'Comparativa',
      },
      'juegos-palabras-gratis': {
        title: 'Juegos de palabras gratis: cómo detectar las trampas',
        excerpt: 'Cinco señales de alerta para identificar juegos "gratis" que en realidad son trampas de pago. Guía honesta para hispanohablantes con acentos, eñe y RAE.',
        readTime: '10 min de lectura',
        category: 'Guía',
      },
    },
  },
  ru: {
    pageTitle: 'Блог и ресурсы',
    pageSubtitle: 'Советы, стратегии и инсайты для любителей словесных игр',
    footerText: 'Присоединяйтесь к тысячам любителей словесных игр, которые совершенствуют свои навыки с LexiClash. Играйте соло, соревнуйтесь с друзьями или решайте ежедневные головоломки на иврите, английском, шведском, японском и русском языках.',
    posts: {
      '10-surprising-benefits-word-games': {
        title: 'Стоит ли играть в словесные игры каждый день? Что говорят исследования',
        excerpt: 'Что показали исследования кроссвордов, игроков в Скрэббл и обучающих игр, насколько им можно верить и где начинается маркетинг.',
        readTime: '5 мин чтения',
        category: 'Исследования',
      },
      'science-behind-word-games': {
        title: 'Наука о словесных играх: что на самом деле происходит в твоём мозге',
        excerpt: 'Что исследования мозга говорят о языке, памяти и словесных головоломках, что проверяли, а что нет.',
        readTime: '6 мин чтения',
        category: 'Исследования',
      },
      'daily-challenge-strategies': {
        title: 'Стратегии ежедневного челленджа: что на самом деле помогает',
        excerpt: 'Сначала осмотреться, начать с коротких слов и вовремя уйти из угла. Простые привычки для сегодняшней доски.',
        readTime: '7 мин чтения',
        category: 'Стратегия',
      },
      'multilingual-word-learning': {
        title: 'Словесные игры на нескольких языках',
        excerpt: 'Переключение между языками, ложные друзья переводчика и что нашли учёные, когда искали преимущество билингвов.',
        readTime: '8 мин чтения',
        category: 'Изучение языков',
      },
      'top-player-secrets': {
        title: 'Как думают сильные игроки в Скрэббл и чему у них можно научиться',
        excerpt: 'Что показали исследования экспертов по Скрэбблу, как турнирные игроки планируют ход и какие привычки стоит перенять.',
        readTime: '9 мин чтения',
        category: 'Секреты',
      },
      'improve-word-game-skills': {
        title: 'Как лучше играть в словесные игры: практика, в которой есть смысл',
        excerpt: 'Сочетания букв, короткие упражнения и чтение задом наперёд: идеи для практики и исследования, которые за ними стоят.',
        readTime: '9 мин чтения',
        category: 'Стратегия',
      },
      'why-word-games-are-addictive': {
        title: 'Почему так трудно перестать играть в слова: что говорят исследования',
        excerpt: 'Дофамин, поток, таблицы лидеров и «ещё один раунд»: что говорят исследования и какое знаменитое объяснение не выдержало проверки.',
        readTime: '11 мин чтения',
        category: 'Психология',
      },
      'best-boggle-alternatives-2026': {
        title: 'Шесть альтернатив Boggle: кому какая подойдёт',
        excerpt: 'Сравниваем альтернативы Boggle в 2026 году: как в них играют, сколько они стоят и кому подойдут. LexiClash делаем мы, и она тоже в списке.',
        readTime: '10 мин чтения',
        category: 'Отзывы',
      },
      'word-games-for-brain-training': {
        title: 'Тренируют ли словесные игры мозг? Что нашли исследования',
        excerpt: 'Что нашли крупные исследования о тренировке мозга и словесных головоломках и где они останавливаются. Всё скромнее, чем в заголовках.',
        readTime: '10 мин чтения',
        category: 'Здоровье мозга',
      },
      'word-game-history': {
        title: 'От древних плиток к цифровым сеткам: дикая история словесных игр',
        excerpt: 'Загадки на глиняных табличках, кроссвордная лихорадка, поднос с буквенными кубиками и одно слово из пяти букв в день.',
        readTime: '10 мин чтения',
        category: 'История',
      },
      'word-games-for-kids-education': {
        title: 'Почему каждому учителю нужна словесная игра в своем арсенале',
        excerpt: 'Что подтверждают исследования об играх и словарном запасе, где данных мало и как провести пятиминутный раунд на уроке.',
        readTime: '11 мин чтения',
        category: 'Образование',
      },
      'word-games-and-mental-health': {
        title: 'Может ли игра в слова помочь отдохнуть? Что говорят исследования',
        excerpt: 'Поток, мысли по кругу и тонкая грань между отдыхом и бегством. Что говорят исследования и чего они не говорят.',
        readTime: '10 мин чтения',
        category: 'Психическое здоровье',
      },
      'hebrew-word-games-guide': {
        title: 'Играть в словесные игры на иврите: прекрасный хаос справа налево',
        excerpt: 'Корневые системы, отсутствующие гласные и почему проектировать словесную игру на иврите — это как решать головоломку внутри головоломки.',
        readTime: '9 мин чтения',
        category: 'Язык',
      },
      'multiplayer-word-games-social': {
        title: 'Почему играть в слова с друзьями совсем не то же самое, что одному',
        excerpt: 'Общая доска, дружеские подколки и почему словесная игра ощущается иначе в компании.',
        readTime: '10 мин чтения',
        category: 'Социальная наука',
      },
      'vocabulary-building-strategies': {
        title: 'План на 30 дней: как учить новые слова',
        excerpt: 'Интервальное повторение, активное припоминание, морфологические трюки и ежедневные привычки, которые действительно работают.',
        readTime: '14 мин чтения',
        category: 'Обучение',
      },
      'boggle-vs-wordle': {
        title: 'Boggle vs Wordle: одна сетка, два совершенно разных мозговых тренинга',
        excerpt: 'Распознавание паттернов против дедуктивной логики. Неограниченные раунды против одного в день. Какая словесная игра действительно подходит вашему мозгу?',
        readTime: '9 мин чтения',
        category: 'Сравнение',
      },
      'boggle-vs-scrabble': {
        title: 'Boggle vs Scrabble: демон скорости или стратегический гений?',
        excerpt: 'Одна даёт вам 3 минуты и хаос. Другая позволяет вам смотреть на плитки 20 минут. Какой классик на самом деле лучше?',
        readTime: '10 мин чтения',
        category: 'Сравнение',
      },
      'boggle-vs-words-with-friends': {
        title: 'Boggle vs Words With Friends: реал-тайм спешка или асинхронные шахматы?',
        excerpt: 'Сканирование сетки на скорости 100 км/ч против размещения плиток в течение трёх дней. И один из них берёт деньги за power-ups.',
        readTime: '9 мин чтения',
        category: 'Сравнение',
      },
      'netflix-word-game-2026-rise': {
        title: 'Netflix добавил игру в слова. Вот почему, на мой взгляд',
        excerpt: 'Гиганты потокового вещания, одержимость ежедневными головоломками, бум мозговых тренировок и социальный цикл в стиле TikTok. Почему каждый экран вас заставляет писать слова.',
        readTime: '9 мин чтения',
        category: 'Тренды',
      },
      'most-popular-word-games-2026': {
        title: 'Популярные онлайн-игры в слова в 2026 году и почему они так разошлись',
        excerpt: 'Путеводитель по словесным играм, в которые все реально играют в 2026 — Wordle, Connections, Strands, Words With Friends, Netflix Scattergories — и четыре силы, стоящие за этим бумом.',
        readTime: '10 мин чтения',
        category: 'Тренды',
      },
      'free-word-games-online': {
        title: 'Бесплатные словесные игры онлайн: честный гайд (без pay-to-win)',
        excerpt: 'Путеводитель по словесным играм, которые уважают твоё время, кошелёк и внимание. Пять красных флагов плюс дневные и прогрессивные веб-приложения, которые действительно работают в 2026.',
        readTime: '11 мин чтения',
        category: 'Гайд',
      },
    },
  },
};

/**
 * Returns posts sorted by date descending (newest first).
 * Ties broken by slug for stable order across renders.
 */
export function getSortedBlogPosts(): BlogPost[] {
  return [...blogPosts].sort((a, b) => {
    if (a.date === b.date) return a.slug.localeCompare(b.slug);
    return b.date.localeCompare(a.date);
  });
}

/**
 * Returns the n most recent posts that have localized content for the given locale.
 * Locale-targeted posts (e.g. Spanish-only `alternativas-a-scrabble`) are skipped
 * for other locales so the homepage teaser never renders an empty card.
 */
export function getRecentBlogPostsForLocale(locale: string, n: number): BlogPost[] {
  const localeContent = blogPostsContent[locale] || blogPostsContent.en;
  return getSortedBlogPosts()
    .filter((p) => p.slug in localeContent.posts)
    .slice(0, n);
}
