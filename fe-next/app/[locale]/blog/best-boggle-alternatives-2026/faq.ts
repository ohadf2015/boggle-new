// FAQ data for "Best Boggle Alternatives" blog post
// Targets high-intent search queries for SERP rich results (FAQPage schema)

export interface FaqItem {
  question: string;
  answer: string;
}

export const faqByLocale: Record<string, FaqItem[]> = {
  en: [
    {
      question: 'Is there a free online game like Boggle?',
      answer: 'Yes — LexiClash is a free online word game with real-time multiplayer on a letter grid, similar to Boggle. No download, no pay-to-win power-ups. Play instantly at lexiclash.live.',
    },
    {
      question: 'What happened to Boggle With Friends?',
      answer: 'Boggle With Friends is still available from Zynga. It is free to download, with in-app purchases. It used to be called Word Streak, and it includes power-ups that can stop the clock or highlight a word you have not found yet.',
    },
    {
      question: "What's the best word game without pay-to-win?",
      answer: 'LexiClash and Wordle are both free of pay-to-win mechanics. Wordle offers one puzzle per day. LexiClash offers real-time multiplayer, daily challenges, boss battles, and multiple game modes — all without power-ups that cost money.',
    },
    {
      question: 'Can you play Boggle online with friends?',
      answer: 'Yes. The official Boggle With Friends app lets you play online, and it includes power-ups. LexiClash is a free option in the browser: everyone plays the same grid at the same time, and no advantage is for sale during a live match.',
    },
    {
      question: 'What is the best Boggle alternative in 2026?',
      answer: 'It depends on what you want. Wordle is good for one puzzle a day, Word Blitz for quick matches, and LexiClash for live rounds on a shared grid with several game modes. The author of this article builds LexiClash, so compare them yourself.',
    },
    {
      question: 'Is there a Boggle game on Netflix?',
      answer: 'Yes. Boggle Party is in the Netflix games catalog and comes with a Netflix subscription. It plays on a TV or in a computer browser for one to eight players, with each player finding words on their own phone or tablet while the TV keeps score.',
    },
    {
      question: 'What is a good game like Boggle for a party?',
      answer: 'LexiClash works well for a group in one room. The host creates a room, everyone joins from their own phone with the 6-character code or the QR code, and up to 50 people play the same live grid. Nobody needs to download anything or make an account to join.',
    },
    {
      question: 'What is the best Boggle app?',
      answer: 'Boggle With Friends if you want the app with the Boggle name, made by Zynga with Hasbro. Word Blitz if you want quick matches against random opponents. Both are free with in-app purchases. LexiClash plays in a phone browser with no install and no pay-to-win power-ups.',
    },
  ],

  he: [
    {
      question: 'יש משחק מילים חינמי אונליין כמו באגל?',
      answer: 'כן — LexiClash הוא משחק מילים חינמי אונליין עם מולטיפלייר בזמן אמת על לוח אותיות, דומה לבאגל. בלי הורדה, בלי pay-to-win. שחקו מיד ב-lexiclash.live.',
    },
    {
      question: 'מה קרה ל-Boggle With Friends?',
      answer: 'Boggle With Friends עדיין זמין מבית Zynga. ההורדה חינמית ויש רכישות בתוך האפליקציה. בעבר הוא נקרא Word Streak, ויש בו פאוור-אפים שעוצרים את השעון או מסמנים מילה שעוד לא מצאתם.',
    },
    {
      question: 'מה משחק המילים הכי טוב בלי pay-to-win?',
      answer: 'LexiClash ו-Wordle שניהם חופשיים ממכניקת pay-to-win. Wordle מציע חידה אחת ביום. LexiClash מציע מולטיפלייר בזמן אמת, אתגרים יומיים, קרבות בוסים ומצבי משחק מרובים — הכל בלי פאוור-אפים בתשלום.',
    },
    {
      question: 'אפשר לשחק באגל אונליין עם חברים?',
      answer: 'כן. האפליקציה הרשמית Boggle With Friends מאפשרת משחק אונליין, ויש בה פאוור-אפים. LexiClash היא אפשרות חינמית בדפדפן: כולם משחקים על אותו לוח באותו זמן, ובמשחק חי לא נמכר שום יתרון.',
    },
    {
      question: 'מה החלופה הכי טובה לבאגל ב-2026?',
      answer: 'תלוי מה אתם מחפשים. Wordle טוב לחידה אחת ביום, Word Blitz למשחקים קצרים, ו-LexiClash לסיבובים חיים על לוח משותף עם כמה מצבי משחק. כותב המאמר בונה את LexiClash, אז כדאי להשוות בעצמכם.',
    },
  ],

  sv: [
    {
      question: 'Finns det ett gratis onlinespel som Boggle?',
      answer: 'Ja — LexiClash är ett gratis onlineordspel med realtidsmultiplayer på ett bokstavsrutnät, liknande Boggle. Ingen nedladdning, inga pay-to-win power-ups. Spela direkt på lexiclash.live.',
    },
    {
      question: 'Vad hände med Boggle With Friends?',
      answer: 'Boggle With Friends finns fortfarande och ges ut av Zynga. Det är gratis att ladda ner och har köp i appen. Tidigare hette det Word Streak, och det innehåller power-ups som kan stoppa klockan eller markera ett ord du inte har hittat.',
    },
    {
      question: 'Vilket ordspel är bäst utan pay-to-win?',
      answer: 'LexiClash och Wordle är båda fria från pay-to-win-mekanik. Wordle erbjuder ett pussel om dagen. LexiClash erbjuder realtidsmultiplayer, dagliga utmaningar, boss-strider och flera spellägen — allt utan power-ups som kostar pengar.',
    },
    {
      question: 'Kan man spela Boggle online med vänner?',
      answer: 'Ja. Den officiella appen Boggle With Friends låter dig spela online och innehåller power-ups. LexiClash är ett gratis alternativ i webbläsaren: alla spelar samma rutnät samtidigt, och inga fördelar säljs under en livematch.',
    },
    {
      question: 'Vad är det bästa Boggle-alternativet 2026?',
      answer: 'Det beror på vad du vill ha. Wordle passar för ett pussel om dagen, Word Blitz för snabba matcher och LexiClash för liverundor på ett gemensamt rutnät med flera spellägen. Artikelns författare bygger LexiClash, så jämför gärna själv.',
    },
  ],

  ja: [
    {
      question: 'Boggleに似た無料オンラインゲームはある？',
      answer: 'はい — LexiClashはBoggleに似た、文字グリッド上のリアルタイムマルチプレイヤー無料オンラインワードゲームです。ダウンロード不要、課金勝利パワーアップなし。lexiclash.liveですぐにプレイ可能。',
    },
    {
      question: 'Boggle With Friendsはどうなった？',
      answer: 'Boggle With Friendsは現在もZyngaから提供されています。ダウンロードは無料で、アプリ内購入があります。以前はWord Streakという名前でした。時計を止めたり、まだ見つけていない単語を示したりするパワーアップがあります。',
    },
    {
      question: '課金勝利なしの最高のワードゲームは？',
      answer: 'LexiClashとWordleは両方とも課金勝利メカニクスがありません。Wordleは1日1パズル。LexiClashはリアルタイムマルチプレイヤー、デイリーチャレンジ、ボスバトル、複数のゲームモードを提供 — すべてお金のかかるパワーアップなし。日本語にも対応。',
    },
    {
      question: 'オンラインで友達とBoggleをプレイできる？',
      answer: 'はい。公式のBoggle With Friendsアプリでオンライン対戦ができ、パワーアップもあります。LexiClashはブラウザで遊べる無料の選択肢で、全員が同じグリッドを同時にプレイし、ライブ対戦中に有利になるアイテムは販売していません。',
    },
    {
      question: '2026年のベストBoggle代替は？',
      answer: '何を求めるかによります。1日1問ならWordle、短い対戦ならWord Blitz、同じグリッドでのライブ対戦といろいろなモードならLexiClash。この記事の筆者はLexiClashの開発者なので、ご自身で比べてみてください。',
    },
  ],
};

// Labels for the FAQ section heading
export const faqHeadingByLocale: Record<string, string> = {
  en: 'Frequently Asked Questions',
  he: 'שאלות נפוצות',
  sv: 'Vanliga frågor',
  ja: 'よくある質問',
  es: 'Preguntas frecuentes',
};
