// Article content — "Ohad Fisher" persona
// Each language is culturally adapted, NOT translated

export type LocaleContent = {
  title: string;
  heading?: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  sections: Array<{
    title?: string;
    content: string;
  }>;
  backToBlog: string;
  tryDaily: string;
  practice: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'AI Language Apps vs. Word Games: What Science (and Reddit) Actually Say',
    heading: 'AI Language Apps vs. Word Games: What Each Is Good For',
    subtitle: 'Language apps and word games train different skills. Here is what the research supports, where it runs out, and how to use the two together.',
    category: 'Language Learning',
    readTime: '9 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `People who want to learn a language on their phone usually end up choosing between two kinds of app. One is the structured course: Duolingo, Babbel and the newer AI tutors. The other is a game where you make words out of letters, in a language you are still learning.

I build a word game, so I have an obvious favorite. That is a good reason to lean on the research instead of on my opinion, and to link to it so you can check.

The short answer is that both help, in different ways. An app is good at explaining how a language works. A word game makes you find the words yourself. Used together they cover more ground than either does alone.`,
      },
      {
        title: 'What language forums can and cannot tell you',
        content: `Read any language-learning forum for a while, r/languagelearning on Reddit included, and you will meet two kinds of post. In one, somebody has kept up with an app for ages and still freezes in a real conversation. In the other, somebody says things clicked once they began using the language with other people, in a game, a chat or a shared kitchen.

These are anecdotes. The people who write them chose to post, they remember the parts that felt important, and nobody checked what else they were doing that month. You can't use them to decide which method works better.

They do point at a question worth asking. Why can you know a rule, or recognize a word, and still not be able to produce it when you need it? Memory research has something to say about that.`,
      },
      {
        title: 'The forgetting curve and spaced review',
        content: `In 1885 Hermann Ebbinghaus published the results of memorizing nonsense syllables and testing himself later. In 2015 [researchers repeated the experiment](https://doi.org/10.1371/journal.pone.0120644) with one person and got a similar curve: forgetting is fast at first, then slows down. Nonsense syllables are harder to hold on to than real words, so don't read exact percentages into it.

The usual answer is spaced repetition, which means coming back to material after a gap. [A review of 317 experiments](https://doi.org/10.1037/0033-2909.132.3.354) on spaced practice found that the best gap between reviews grows with how long you want to remember something.

Many apps, Duolingo included, do bring old words back for review. What they can't schedule is the word you met in a song or a book yesterday. That part is up to you.

The second idea is retrieval. [In a study with foreign vocabulary](https://doi.org/10.1126/science.1152408), repeated testing greatly improved later recall, while going on studying a word after it was learned did not. Searching a letter grid for words in your second language is also a form of retrieval, since no list is there to help you. The study didn't test word games, so that last step is my reasoning.`,
      },
      {
        title: 'What AI language apps are genuinely good at',
        content: `Language apps are good at several things that a word game can't do at all.

Pronunciation practice. An app can listen to you say the same sentence twenty times and never get bored. Its feedback isn't perfect, but for getting over the fear of speaking out loud it is useful.

Grammar. Verb aspect in Russian or particles in Japanese need a proper explanation and plenty of examples. An AI tutor will explain the same point again in different words for as long as you like. It can also be wrong with great confidence, so check anything that sounds odd.

Conversation practice. You can rehearse ordering food or a job interview with a chatbot before you try it on a person, and nobody hears your mistakes.

There is research on results too. [A 2024 study of 48 people taking Duolingo's Spanish course](https://doi.org/10.64152/10125/73595) found improvement in reading, writing, listening, speaking, vocabulary and grammar after about 27 hours of study. It looked at one app over three months and says nothing about how it compares with games.

Where apps feel weaker to me is speed. Knowing a word means more than knowing its translation. You also need its spelling, its sound, the words it usually goes with and the situations it fits. Tapping the right answer out of four gives you part of that. Producing the word yourself asks for more.`,
      },
      {
        title: 'The 8,000 word problem',
        content: `How many words do you need? Paul Nation [estimated in 2006](https://doi.org/10.3138/cmlr.63.1.59) that understanding 98 percent of the words in written English takes about 8,000 to 9,000 word families, and about 6,000 to 7,000 for spoken English. A word family is a base word plus its relatives, such as "help," "helpful" and "helpless."

No single course or game will take you that far. Most of those words come from reading, listening and talking, over years.

What a game can do is bring back words you half know. You see the letters, something feels familiar, and you have to decide whether the word exists and how it is spelled. Do that often enough and common words should start to come faster.

Research on games and vocabulary is encouraging but general. [A scoping review of 50 studies](https://doi.org/10.1016/j.compedu.2018.07.001) on digital game-based language learning reported positive learning outcomes overall. [A review of 17 papers](https://doi.org/10.17507/tpls.1102.01) on games and foreign-language vocabulary points to motivation, repetition and feedback as some of the reasons games can help. Both cover many kinds of games, and neither is about letter grids in particular.`,
      },
      {
        title: 'A practical way to combine the two',
        content: `Here is a simple way to combine the two:

Use an app for grammar and pronunciation. Both need explanation and correction, and a word game gives you neither. Nobody should try to learn Japanese pitch accent from a letter grid.

Use a word game for recall. Once you know some basic vocabulary, play in the language you are learning for ten or fifteen minutes. You will find the words you really know, and notice the ones you only recognize. LexiClash lets you play in several languages, which makes it handy for this.

Join the two on purpose. Learn a handful of new words in the app, then play later the same day and watch for them. Afterward, write down two or three words you missed and look them up.

Come back to those words after a few days, and again after a few weeks. A notebook is enough.

Judge the routine by what you can do with it. If words come to you faster in conversation after a month, keep going. If they don't, change the mix.`,
      },
      {
        title: 'Where AI tutors fit in 2026',
        content: `AI tutors are improving quickly, and it is fair to ask whether anything else is still needed. For explanations, drills and patient practice, they are already very useful.

Language is still something people do with each other, though. A chatbot doesn't mind whether you come back tomorrow. A friend who just beat your score by three points will remind you about it, and that is a decent reason to learn a few more words.

Motivation matters because all of this takes a long time. The best method on paper does nothing if you drop it after two weeks. If a game is what makes you open the language again on a tired evening, it has done its job.

So use the app to understand how the language works, and use games, books and people to keep it in use. You don't have to pick a winner.`,
      },
    ],
    backToBlog: '← Back to Blog',
    tryDaily: 'Try the Daily Challenge',
    practice: 'Practice Vocabulary',
  },
  he: {
    title: 'אפליקציות שפה מול משחקי מילים: מה אומר המחקר (ורדיט) באמת',
    heading: 'אפליקציות שפה מול משחקי מילים: במה כל אחד טוב',
    subtitle: 'אפליקציות שפה ומשחקי מילים מאמנים דברים שונים. במה המחקר תומך, איפה הוא נגמר, ואיך משלבים בין השניים.',
    category: 'לימוד שפות',
    readTime: '9 דקות קריאה',
    authorName: 'אוהד פישר',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `מי שרוצה ללמוד שפה בטלפון מתלבט בדרך כלל בין שני סוגי אפליקציות: קורס מסודר, כמו דואולינגו, באבל או מורה AI, או משחק שבו מרכיבים מילים מאותיות בשפה שעדיין לומדים.

אני בונה משחק מילים, אז ברור מה אני מעדיף. לכן עדיף להישען על מחקרים ולא על הדעה שלי, ולקשר אליהם כדי שתוכלו לבדוק.

בקצרה: שתי הדרכים עוזרות, כל אחת בדבר אחר. אפליקציה יודעת להסביר איך השפה עובדת. משחק מילים מכריח אתכם למצוא את המילים בעצמכם.`,
      },
      {
        title: 'מה אפשר ללמוד מפורומים ומה לא',
        content: `בכל פורום של לומדי שפות, כולל r/languagelearning ברדיט, תפגשו שני סוגים של פוסטים. באחד, מישהו מתמיד באפליקציה כבר הרבה זמן ועדיין קופא בשיחה אמיתית. בשני, מישהו מספר שמשהו נפתח כשהתחיל להשתמש בשפה עם אנשים.

אלה סיפורים אישיים. מי שכתב אותם בחר לכתוב, ואף אחד לא בדק מה עוד הוא עשה באותו חודש. אי אפשר להסיק מהם איזו שיטה טובה יותר.

הם כן מעלים שאלה טובה: איך ייתכן שמכירים מילה ובכל זאת לא מצליחים לשלוף אותה כשצריך? על זה למחקרי הזיכרון יש מה לומר.`,
      },
      {
        title: 'עקומת השכחה וחזרה מרווחת',
        content: `ב-1885 פרסם הרמן אבינגהאוס את תוצאות הניסוי שבו שינן הברות חסרות משמעות ובחן את עצמו. ב-2015 [חוקרים חזרו על הניסוי](https://doi.org/10.1371/journal.pone.0120644) עם אדם אחד וקיבלו עקומה דומה: השכחה מהירה בהתחלה ואז מאטה. הברות כאלה קשות לזכירה יותר ממילים אמיתיות, ולכן לא כדאי להסיק מזה אחוזים מדויקים.

הפתרון המקובל הוא חזרה מרווחת. [סקירה של 317 ניסויים](https://doi.org/10.1037/0033-2909.132.3.354) מצאה שהמרווח הטוב ביותר בין חזרות גדל ככל שרוצים לזכור לזמן ארוך יותר. אפליקציות רבות, ובהן דואולינגו, מחזירות מילים ישנות. הן רק לא יודעות איזו מילה פגשתם אתמול בשיר.

הרעיון השני הוא שליפה. [במחקר על מילים בשפה זרה](https://doi.org/10.1126/science.1152408) מבחנים חוזרים שיפרו מאוד את הזכירה, והמשך לימוד של מילה שכבר נלמדה לא. גם חיפוש מילים על לוח אותיות הוא סוג של שליפה. המחקר לא בדק משחקי מילים, כך שהחיבור הזה הוא שלי.`,
      },
      {
        title: 'במה אפליקציות AI באמת טובות',
        content: `הגייה: אפליקציה יכולה להקשיב לאותו משפט עשרים פעם בלי להשתעמם. המשוב לא מושלם, אבל הוא עוזר להתגבר על הפחד לדבר.

דקדוק: מורה AI יסביר את אותה נקודה שוב ושוב במילים אחרות. הוא גם יכול לטעות בביטחון מלא, אז כדאי לבדוק דברים שנשמעים מוזר.

שיחה: אפשר לתרגל הזמנה במסעדה או ראיון עבודה לפני שמנסים על אדם אמיתי.

יש גם מחקר על תוצאות. [מחקר מ-2024 על 48 לומדים בקורס הספרדית של דואולינגו](https://doi.org/10.64152/10125/73595) מצא שיפור בקריאה, בכתיבה, בהאזנה, בדיבור, באוצר המילים ובדקדוק אחרי כ-27 שעות לימוד. הוא לא השווה בין האפליקציה לבין משחקים.

לטעמי החולשה היא במהירות. להכיר מילה זה יותר מלדעת את התרגום: צריך גם את האיות, את הצליל ואת המילים שהיא באה איתן. בחירה בתשובה הנכונה מתוך ארבע נותנת רק חלק מזה.`,
      },
      {
        title: 'בעיית 8,000 המילים',
        content: `כמה מילים צריך? פול ניישן [העריך ב-2006](https://doi.org/10.3138/cmlr.63.1.59) שכדי להבין 98 אחוז מהמילים בטקסט כתוב באנגלית דרושות בערך 8,000 עד 9,000 משפחות מילים, ובאנגלית מדוברת בערך 6,000 עד 7,000. אף קורס או משחק לא יביא אתכם לשם לבד. רוב המילים מגיעות מקריאה, מהאזנה ומשיחות, לאורך שנים.

משחק יכול להחזיר אליכם מילים שאתם מכירים למחצה: רואים את האותיות, משהו נראה מוכר, וצריך להחליט אם המילה קיימת ואיך כותבים אותה.

המחקר מעודד אבל כללי. [סקירה של 50 מחקרים](https://doi.org/10.1016/j.compedu.2018.07.001) על לימוד שפה במשחקים דיגיטליים דיווחה על תוצאות למידה חיוביות, ו[סקירה של 17 מאמרים](https://doi.org/10.17507/tpls.1102.01) על משחקים ואוצר מילים בשפה זרה מונה בין הסיבות מוטיבציה, חזרה ומשוב. מדובר בסוגים רבים של משחקים, ולא דווקא בלוח אותיות.`,
      },
      {
        title: 'דרך מעשית לשלב בין השניים',
        content: `השתמשו באפליקציה לדקדוק ולהגייה. שם צריך הסבר ותיקון, ומשחק מילים לא נותן אותם.

השתמשו במשחק מילים לשליפה. שחקו עשר או חמש עשרה דקות בשפה שאתם לומדים, ותגלו אילו מילים אתם באמת יודעים ואילו רק נראות מוכרות. ב-LexiClash אפשר לשחק בכמה שפות, וזה נוח למטרה הזאת.

חברו בין השניים: למדו כמה מילים חדשות באפליקציה, שחקו באותו יום וחפשו אותן. אחר כך רשמו שתיים או שלוש מילים שפספסתם, וחזרו אליהן אחרי כמה ימים ושוב אחרי כמה שבועות.`,
      },
      {
        title: 'המקום של מורי AI ב-2026',
        content: `מורי ה-AI משתפרים מהר, ולהסברים ולתרגול סבלני הם כבר שימושיים מאוד. אבל שפה היא עדיין דבר שאנשים עושים זה עם זה. לצ'אטבוט לא אכפת אם תחזרו מחר. חבר שניצח אתכם הרגע בשלוש נקודות ידאג להזכיר לכם.

זה חשוב כי לימוד שפה לוקח הרבה זמן, והשיטה הטובה ביותר לא עוזרת אם נוטשים אותה אחרי שבועיים. לכן כדאי להיעזר באפליקציה כדי להבין איך השפה עובדת, ובמשחקים, בספרים ובאנשים כדי להמשיך להשתמש בה.`,
      },
    ],
    backToBlog: '← חזרה לבלוג',
    tryDaily: 'נסו את האתגר היומי',
    practice: 'תרגלו אוצר מילים',
  },
  sv: {
    title: 'AI-språkappar vs. Ordspel: Vad Forskningen (och Reddit) Faktiskt Säger',
    heading: 'AI-språkappar och ordspel: vad är de bra på?',
    subtitle: 'Språkappar och ordspel tränar olika saker. Det här har stöd i forskningen, det här vet vi inte, och så kan du kombinera dem.',
    category: 'Språkinlärning',
    readTime: '9 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `Den som vill lära sig ett språk i mobilen står ofta och väljer mellan två sorters appar. Den ena är en ordnad kurs: Duolingo, Babbel eller någon av de nyare AI-lärarna. Den andra är ett spel där du bildar ord av bokstäver på ett språk du fortfarande håller på att lära dig.

Jag bygger ett ordspel, så det är ingen hemlighet vad jag gillar. Därför är det bättre att luta sig mot forskningen än mot min åsikt, och att länka till den så att du kan kontrollera själv.

Kort sagt hjälper båda, på olika sätt. Appen är bra på att förklara hur språket fungerar. Ordspelet tvingar dig att hitta orden själv.`,
      },
      {
        title: 'Vad språkforum kan och inte kan visa',
        content: `I vilket språkforum som helst, r/languagelearning på Reddit inräknat, dyker två sorters inlägg upp. I det ena har någon hållit i gång en app länge och låser sig ändå i ett riktigt samtal. I det andra berättar någon att det lossnade när språket började användas med andra människor.

Det är enskilda berättelser. De som skriver har valt att göra det, och ingen har kollat vad de annars gjorde den månaden. Det går inte att avgöra vilken metod som är bäst utifrån dem.

Däremot väcker de en bra fråga. Hur kan man känna igen ett ord och ändå inte få fram det när det behövs? Där har minnesforskningen något att säga.`,
      },
      {
        title: 'Glömskekurvan och utspridd repetition',
        content: `1885 publicerade Hermann Ebbinghaus resultaten av att ha memorerat meningslösa stavelser och testat sig själv. 2015 [upprepade forskare experimentet](https://doi.org/10.1371/journal.pone.0120644) med en person och fick en liknande kurva: man glömmer fort i början och sedan allt långsammare. Sådana stavelser är svårare att minnas än riktiga ord, så dra inga exakta procentsatser av det.

Det vanliga svaret är utspridd repetition. [En genomgång av 317 experiment](https://doi.org/10.1037/0033-2909.132.3.354) fann att det bästa mellanrummet mellan repetitionerna växer ju längre du vill minnas något. Många appar, även Duolingo, tar upp gamla ord igen. De vet bara inte vilket ord du hörde i en låt i går.

Den andra idén är att plocka fram ord ur minnet. [I en studie med ord på ett främmande språk](https://doi.org/10.1126/science.1152408) förbättrade upprepade test minnet kraftigt, medan fortsatt pluggande av redan inlärda ord inte gjorde det. Att leta ord i ett bokstavsrutnät är också ett sätt att plocka fram dem. Studien testade inte ordspel, så den kopplingen är min egen.`,
      },
      {
        title: 'Vad AI-språkappar faktiskt är bra på',
        content: `Uttal: en app kan lyssna på samma mening tjugo gånger utan att tröttna. Återkopplingen är inte perfekt, men den hjälper dig att våga prata.

Grammatik: en AI-lärare förklarar gärna samma sak igen med andra ord. Den kan också ha fel med stor självsäkerhet, så kontrollera sådant som låter konstigt.

Samtal: du kan öva på att beställa mat eller gå på anställningsintervju innan du provar med en riktig människa.

Det finns också forskning om resultat. [En studie från 2024 av 48 personer som läste Duolingos spanskkurs](https://doi.org/10.64152/10125/73595) fann förbättringar i läsning, skrivande, hörförståelse, tal, ordförråd och grammatik efter ungefär 27 timmars studier. Den jämförde inte appen med spel.

Svagheten, tycker jag, är snabbheten. Att kunna ett ord är mer än att kunna översättningen. Du behöver stavningen, ljudet och orden det brukar stå ihop med. Att välja rätt svar av fyra ger bara en del av det.`,
      },
      {
        title: '8 000-ordsproblemet',
        content: `Hur många ord behövs? Paul Nation [uppskattade 2006](https://doi.org/10.3138/cmlr.63.1.59) att det krävs ungefär 8 000 till 9 000 ordfamiljer för att förstå 98 procent av orden i skriven engelska, och ungefär 6 000 till 7 000 för talad. Ingen enskild kurs och inget enskilt spel tar dig hela vägen. De flesta orden kommer från läsning, lyssnande och samtal under många år.

Ett spel kan däremot väcka ord du kan till hälften. Du ser bokstäverna, något känns bekant, och du måste avgöra om ordet finns och hur det stavas.

Forskningen är uppmuntrande men allmän. [En översikt av 50 studier](https://doi.org/10.1016/j.compedu.2018.07.001) om språkinlärning med digitala spel rapporterade positiva resultat, och [en genomgång av 17 artiklar](https://doi.org/10.17507/tpls.1102.01) om spel och ordförråd i främmande språk nämner motivation, repetition och återkoppling bland förklaringarna. Det gällde många sorters spel, inte just bokstavsrutnät.`,
      },
      {
        title: 'Ett praktiskt sätt att kombinera dem',
        content: `Använd appen till grammatik och uttal. Där behövs förklaringar och rättning, och det får du inte av ett ordspel.

Använd ordspelet till att plocka fram ord. Spela tio eller femton minuter på språket du lär dig, så märker du vilka ord du verkligen kan och vilka du bara känner igen. I LexiClash kan du spela på flera språk, vilket passar bra för det här.

Koppla ihop dem. Lär dig några nya ord i appen, spela senare samma dag och håll utkik efter dem. Skriv sedan upp två eller tre ord du missade, och gå tillbaka till dem efter några dagar och igen efter några veckor.`,
      },
      {
        title: 'AI-lärarnas plats 2026',
        content: `AI-lärarna blir snabbt bättre, och för förklaringar och tålmodig övning är de redan mycket användbara. Men språk är fortfarande något människor gör tillsammans. En chattbot bryr sig inte om ifall du kommer tillbaka i morgon. En kompis som just slog dig med tre poäng kommer att påminna dig.

Det spelar roll eftersom språk tar lång tid att lära sig, och den bästa metoden hjälper inte om du lägger av efter två veckor. Använd appen för att förstå hur språket fungerar, och spel, böcker och människor för att hålla det i gång.`,
      },
    ],
    backToBlog: '← Tillbaka till bloggen',
    tryDaily: 'Prova den dagliga utmaningen',
    practice: 'Öva ordförråd',
  },
  ja: {
    title: 'AI語学アプリ vs 単語ゲーム：科学とRedditが本当に語ること',
    heading: 'AI語学アプリと単語ゲーム：それぞれの得意分野',
    subtitle: '語学アプリと単語ゲームでは、鍛えられる力が違います。研究で分かっていること、まだ分からないこと、そして二つの組み合わせ方をまとめました。',
    category: '語学学習',
    readTime: '9分で読める',
    authorName: 'オハド・フィッシャー',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `スマホで外国語を学ぼうとすると、たいてい二種類のアプリで迷います。一つはDuolingoやBabbel、新しいAI講師のような、順序立てて学べるコース。もう一つは、学習中の言語で文字から単語を作るゲームです。

私は単語ゲームを作っている側なので、ひいきがあるのは明らかです。だからこそ自分の意見ではなく研究を頼りにし、確かめられるようにリンクを付けました。

先に結論を言うと、どちらも役に立ちますが、得意分野が違います。アプリは言語の仕組みを説明するのが上手です。単語ゲームでは、自分で単語を見つけなければなりません。`,
      },
      {
        title: '語学フォーラムから分かること、分からないこと',
        content: `Redditのr/languagelearningを含め、語学学習の掲示板をしばらく読んでいると、二種類の投稿に出会います。アプリを長く続けているのに、実際の会話では固まってしまうという人。そして、ほかの人とその言語を使い始めたら急に楽になったという人です。

どちらも個人の体験談です。書いた人は自分から投稿した人たちで、その時期にほかに何をしていたかは誰も確かめていません。どの方法が優れているかを、ここから判断することはできません。

ただ、良い疑問は投げかけてくれます。見れば分かる単語が、必要なときに出てこないのはなぜでしょうか。これについては記憶の研究が参考になります。`,
      },
      {
        title: '忘却曲線と間隔反復',
        content: `1885年、ヘルマン・エビングハウスは無意味な音節を暗記して自分をテストした結果を発表しました。2015年には[研究者が一人の参加者で実験を再現し](https://doi.org/10.1371/journal.pone.0120644)、似た曲線を得ています。忘れるのは最初が速く、その後はゆるやかになります。無意味な音節は本物の単語より覚えにくいので、細かい割合まで当てはめるのは禁物です。

よく使われる対策が間隔反復です。[317件の実験をまとめたレビュー](https://doi.org/10.1037/0033-2909.132.3.354)によると、長く覚えていたいほど、最適な復習の間隔も長くなります。Duolingoをはじめ多くのアプリは古い単語をまた出してくれます。ただ、昨日あなたが歌で聞いた単語までは知りません。

もう一つは「思い出す」ことです。[外国語の単語を使った研究](https://doi.org/10.1126/science.1152408)では、繰り返しテストすると後の記憶が大きく伸び、覚えた単語を勉強し続けても伸びませんでした。文字盤から単語を探すのも、思い出す作業の一つです。この研究は単語ゲームを調べたものではないので、ここは私の推測です。`,
      },
      {
        title: 'AI語学アプリが本当に得意なこと',
        content: `発音：アプリは同じ文を20回聞いても飽きません。判定は完璧ではありませんが、声に出すことへの怖さは減らせます。

文法：AI講師は同じ点を言い方を変えて何度でも説明してくれます。自信満々に間違えることもあるので、変だと思ったら確かめましょう。

会話：レストランの注文や面接を、本番の前に練習できます。

成果を調べた研究もあります。[Duolingoのスペイン語コースで学ぶ48人を対象にした2024年の研究](https://doi.org/10.64152/10125/73595)では、約27時間の学習後、読む・書く・聞く・話す力と語彙、文法が伸びていました。一つのアプリを3か月間調べたもので、ゲームとの比較はしていません。

弱いと感じるのは速さです。単語を知っているというのは、訳が分かるだけのことではありません。綴りや音、よく一緒に使われる言葉も知っている必要があります。四択で正解を選ぶだけでは、その一部しか身につきません。`,
      },
      {
        title: '8,000語問題',
        content: `単語はいくつ必要なのでしょうか。Paul Nationは[2006年の論文](https://doi.org/10.3138/cmlr.63.1.59)で、英語の書き言葉に出てくる単語の98%を理解するには約8,000〜9,000のワードファミリー（基本語とその派生語のまとまり）、話し言葉なら約6,000〜7,000が必要だと見積もりました。一つのコースやゲームだけでたどり着ける数ではありません。大半は、何年もかけて読み、聞き、話す中で身につきます。

ゲームにできるのは、うろ覚えの単語を呼び戻すことです。文字を見て、どこかで見た気がする。その単語が本当にあるのか、どう綴るのかを自分で決めることになります。

研究の結果は明るいものの、大まかです。デジタルゲームによる語学学習についての[50件の研究のレビュー](https://doi.org/10.1016/j.compedu.2018.07.001)は、全体として良い学習成果を報告しています。ゲームと外国語の語彙に関する[17本の論文のレビュー](https://doi.org/10.17507/tpls.1102.01)は、動機づけ、反復、フィードバックなどを理由に挙げています。対象はさまざまな種類のゲームで、文字盤のゲームに限った話ではありません。`,
      },
      {
        title: '二つを組み合わせる実践的な方法',
        content: `文法と発音にはアプリを使いましょう。説明と訂正が必要な分野で、単語ゲームでは補えません。

思い出す練習には単語ゲームを使いましょう。学習中の言語で10分か15分遊ぶと、本当に知っている単語と、見覚えがあるだけの単語の違いが分かります。LexiClashは複数の言語で遊べるので、この目的に向いています。

二つをつなげるのがコツです。アプリで新しい単語をいくつか覚え、同じ日のうちにゲームで探してみます。見逃した単語を二つか三つ書き留め、数日後、そして数週間後にもう一度見直しましょう。`,
      },
      {
        title: '2026年のAI講師の役割',
        content: `AI講師は急速に良くなっていて、説明や根気のいる練習にはすでにとても便利です。それでも、言葉は人と人の間で使うものです。あなたが明日戻ってこなくても、チャットボットは気にしません。3点差で勝った友達なら、きっとその話を持ち出してきます。

語学には長い時間がかかるので、この違いは大切です。どんなに良い方法でも、2週間でやめてしまえば役に立ちません。仕組みを理解するにはアプリを、使い続けるにはゲームや本や人を頼りにしてください。`,
      },
    ],
    backToBlog: '← ブログに戻る',
    tryDaily: 'デイリーチャレンジを試す',
    practice: '語彙を練習する',
  },
  es: {
    title: 'Apps de Idiomas con IA vs Juegos de Palabras: Lo que la Ciencia (y Reddit) Realmente Dicen',
    heading: 'Apps de idiomas con IA y juegos de palabras: para qué sirve cada uno',
    subtitle: 'Las apps de idiomas y los juegos de palabras entrenan cosas distintas. Qué respalda la investigación, hasta dónde llega y cómo combinar las dos cosas.',
    category: 'Aprendizaje de idiomas',
    readTime: '9 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
    sections: [
      {
        content: `Quien quiere aprender un idioma con el móvil suele dudar entre dos tipos de app. Una es el curso ordenado: Duolingo, Babbel o los nuevos tutores con IA. La otra es un juego en el que formas palabras con letras, en un idioma que todavía estás aprendiendo.

Yo hago un juego de palabras, así que ya sabes de qué lado estoy. Por eso es mejor apoyarse en la investigación que en mi opinión, y enlazarla para que puedas comprobarla.

En resumen, las dos ayudan, cada una a su manera. La app explica bien cómo funciona el idioma. El juego te obliga a encontrar las palabras por tu cuenta.`,
      },
      {
        title: 'Lo que los foros de idiomas pueden decirte y lo que no',
        content: `En cualquier foro de idiomas, incluido r/languagelearning en Reddit, verás dos tipos de mensajes. En uno, alguien lleva mucho tiempo con una app y se sigue quedando en blanco en una conversación real. En el otro, alguien cuenta que todo empezó a encajar cuando usó el idioma con otras personas.

Son anécdotas. Quien las escribe decidió publicarlas, y nadie comprobó qué más hacía ese mes. No sirven para decidir qué método es mejor.

Sí plantean una buena pregunta. ¿Cómo puedes reconocer una palabra y no lograr decirla cuando la necesitas? Sobre eso, la investigación de la memoria tiene algo que aportar.`,
      },
      {
        title: 'La curva del olvido y el repaso espaciado',
        content: `En 1885, Hermann Ebbinghaus publicó lo que ocurrió cuando memorizó sílabas sin sentido y se puso a prueba. En 2015, [unos investigadores repitieron el experimento](https://doi.org/10.1371/journal.pone.0120644) con una persona y obtuvieron una curva parecida: se olvida rápido al principio y luego más despacio. Esas sílabas cuestan más de recordar que las palabras reales, así que no conviene sacar porcentajes exactos.

La respuesta habitual es la repetición espaciada. [Una revisión de 317 experimentos](https://doi.org/10.1037/0033-2909.132.3.354) encontró que el mejor intervalo entre repasos crece cuanto más tiempo quieres recordar algo. Muchas apps, también Duolingo, vuelven a mostrarte palabras antiguas. Lo que no saben es qué palabra oíste ayer en una canción.

La segunda idea es recuperar las palabras de la memoria. [En un estudio con vocabulario extranjero](https://doi.org/10.1126/science.1152408), examinarse varias veces mejoró mucho el recuerdo posterior, y seguir estudiando palabras ya aprendidas no. Buscar palabras en una cuadrícula de letras también es una forma de recuperarlas. El estudio no analizó juegos de palabras, así que esa conexión la pongo yo.`,
      },
      {
        title: 'En qué son realmente buenas las apps de idiomas con IA',
        content: `Pronunciación: una app puede escuchar la misma frase veinte veces sin aburrirse. Su corrección no es perfecta, pero ayuda a perder el miedo a hablar.

Gramática: un tutor de IA te explica lo mismo con otras palabras tantas veces como quieras. También puede equivocarse con total seguridad, así que comprueba lo que te suene raro.

Conversación: puedes ensayar cómo pedir en un restaurante o una entrevista de trabajo antes de probar con una persona.

También hay investigación sobre resultados. [Un estudio de 2024 con 48 personas que seguían el curso de español de Duolingo](https://doi.org/10.64152/10125/73595) encontró mejoras en lectura, escritura, comprensión oral, habla, vocabulario y gramática tras unas 27 horas de estudio. No comparó la app con juegos.

Donde las veo más flojas es en la rapidez. Conocer una palabra es más que saber su traducción: hacen falta la ortografía, el sonido y las palabras que suelen acompañarla. Elegir la respuesta correcta entre cuatro solo te da una parte.`,
      },
      {
        title: 'El problema de las 8.000 palabras',
        content: `¿Cuántas palabras hacen falta? Paul Nation [calculó en 2006](https://doi.org/10.3138/cmlr.63.1.59) que para entender el 98 % de las palabras del inglés escrito se necesitan unas 8.000 o 9.000 familias de palabras, y unas 6.000 o 7.000 para el hablado. Ningún curso ni juego te lleva hasta ahí por sí solo. La mayoría de esas palabras llegan leyendo, escuchando y hablando durante años.

Lo que sí puede hacer un juego es devolverte palabras que conoces a medias. Ves las letras, algo te suena, y tienes que decidir si la palabra existe y cómo se escribe.

La investigación es alentadora, pero general. [Una revisión de 50 estudios](https://doi.org/10.1016/j.compedu.2018.07.001) sobre aprendizaje de idiomas con juegos digitales informó de resultados positivos, y [una revisión de 17 artículos](https://doi.org/10.17507/tpls.1102.01) sobre juegos y vocabulario en lengua extranjera señala entre las razones la motivación, la repetición y la retroalimentación. Abarcan muchos tipos de juegos, no las cuadrículas de letras en particular.`,
      },
      {
        title: 'Una forma práctica de combinar las dos cosas',
        content: `Usa la app para la gramática y la pronunciación. Ahí hacen falta explicaciones y correcciones, y un juego de palabras no las da.

Usa el juego para recordar. Juega diez o quince minutos en el idioma que estás aprendiendo y verás qué palabras sabes de verdad y cuáles solo te suenan. En LexiClash puedes jugar en varios idiomas, lo que viene bien para esto.

Une las dos cosas. Aprende unas pocas palabras nuevas en la app, juega ese mismo día e intenta encontrarlas. Después apunta dos o tres que se te escaparon y vuelve a ellas al cabo de unos días, y otra vez a las pocas semanas.`,
      },
      {
        title: 'El lugar de los tutores de IA en 2026',
        content: `Los tutores de IA mejoran deprisa, y para explicar y practicar con paciencia ya son muy útiles. Pero el idioma sigue siendo algo que las personas hacen juntas. A un chatbot le da igual si vuelves mañana. Un amigo que acaba de ganarte por tres puntos te lo va a recordar.

Eso importa porque aprender un idioma lleva mucho tiempo, y el mejor método no sirve de nada si lo dejas a las dos semanas. Usa la app para entender cómo funciona el idioma, y los juegos, los libros y la gente para seguir usándolo.`,
      },
    ],
    backToBlog: '← Volver al blog',
    tryDaily: 'Prueba el desafío diario',
    practice: 'Practica vocabulario',
  },
};
