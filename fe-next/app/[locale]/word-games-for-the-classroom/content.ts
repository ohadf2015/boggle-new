export interface LocaleContent {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  twitterTitle: string;
  twitterDescription: string;
  heroTitle: string;
  intro: string;
  /** H2 for the extractable GEO answer block; body reuses `intro`. */
  geoQuestion: string;
  spellingListAnswer?: { question: string; paragraphs: string[] };
  ctaStart: string;
  ctaCduel: string;
  ctaMiddleSchool: string;
  fitsTitle: string;
  fits: Array<{ title: string; desc: string }>;
  stepsTitle: string;
  steps: Array<{ t: string; d: string }>;
  faqTitle: string;
  faqs: Array<{ q: string; a: string }>;
  moreTitle: string;
  moreCards: Array<{ title: string; sub: string }>;
  finalTitle: string;
  finalBody: string;
  finalCta: string;
}

const en: LocaleContent = {
  metaTitle: 'Word Games for the Classroom — Free for Students, No Login, No Download (2026) | LexiClash',
  metaDescription: 'Word games for the classroom, free for students, with no login and no download. Students join live multiplayer games with a 6-character code in seconds. Use your own word lists, 6 languages, works on any device. Zero prep for teachers.',
  ogTitle: 'Word Games for the Classroom — Free for Students, No Login',
  ogDescription: 'Live multiplayer word games students join with a code. No download, no signup. Any device. 7 days free.',
  twitterTitle: 'Word Games for the Classroom — Free for Students',
  twitterDescription: 'Live multiplayer word games. No login, no download. 7 days free.',
  heroTitle: 'Word games for the classroom — no login, no download, no prep.',
  intro: 'Many classroom games want student accounts, an app install, or both. LexiClash wants a 6-character code. Project it, students type it on any device, and the whole class is playing a live word game in seconds — browser-based, nothing to install. Word-formation gameplay (find and spell real words on Boggle-style grids, anagrams, and wheels) makes it perfect for vocabulary review, spelling, and brain breaks. Bring your own word list or use a built-in one for true zero prep. Students always play free. Teachers: 7 days free with a card, then $9 a month.',
  geoQuestion: 'How do teachers run word games for the classroom with no student login?',
  spellingListAnswer: {
    question: 'How do I turn this week\'s spelling list into a game the whole class plays together?',
    paragraphs: [
      'When you start a class game, paste this week\'s spelling list into a lesson list or upload it as a CSV. Put the six-character join code on the projector and students join from their own phones, tablets or Chromebooks, with no accounts to make.',
      'Three live modes play straight from your list. Vocab Quiz asks the class four-choice questions built from your words, and its Boss Battle version has the whole room wearing down one boss together. Crossword builds a puzzle from the list with each word\'s meaning as the clue. Wordcraft deals every student their own board from the list to race a bot, while the class leaderboard adds everyone up.',
      'When the round ends, the results screen lists the words the class missed, so you know which ones to go over again. You can also send the same list home as homework, where each student practises it alone with a spelling drill that says the word and has them type it.',
    ],
  },
  ctaStart: 'Try a Class Game',
  ctaCduel: 'Run a 1v1 Duel',
  ctaMiddleSchool: 'Middle School Games',
  fitsTitle: 'Built for real classrooms',
  fits: [
    {
      title: 'Play in under a minute',
      desc: 'No student signup and no app install. Generate a code, project it, students join and play instantly.'
    },
    {
      title: 'On any device',
      desc: 'Phones, tablets, laptops, or a mix in one room. It needs an internet connection: school network, hotspot, or home internet.'
    },
    {
      title: 'Build from your own words',
      desc: 'Upload a CSV, paste a list, or pick from our built-in collections. Same game, your curriculum.'
    },
    {
      title: 'Real-time feedback',
      desc: 'See every word as it lands. Review results together—kids love watching high scores and seeing who got the tricky ones.'
    },
    {
      title: 'All ages welcome',
      desc: 'Elementary (spelling practice), middle school (word roots, vocabulary), high school (anagrams and patterns), ESL. One mechanic, endless difficulty.'
    },
    {
      title: 'Works on old tech',
      desc: 'Nothing to install. It runs in an up-to-date browser, Chromebooks included.'
    }
  ],
  stepsTitle: 'Live in three steps',
  steps: [
    {
      t: 'Pick a list',
      d: 'Use a built-in word bank (6 languages, all ages) or upload your own CSV in seconds.'
    },
    {
      t: 'Project the code',
      d: 'You get a 6-character room code. Throw it on the board, screen, or say it aloud. Students type it in to join.'
    },
    {
      t: 'Play + review',
      d: 'Timer starts, kids race to find words. After the round, review the board live—everyone sees what was missed, what was found, what was tricky.'
    }
  ],
  faqTitle: 'Frequently asked questions',
  faqs: [
    {
      q: 'Do students need to create an account?',
      a: 'No. They just type the 6-character room code on the join screen. Zero friction, zero setup.'
    },
    {
      q: 'What if students don\'t have a device?',
      a: 'One device per pair or small group works fine. Multiplayer games (Boggle, Word Hunt) are cooperative or competitive by team, not individual.'
    },
    {
      q: 'Can I use my own word list?',
      a: 'Yes. Upload a CSV file or paste a list before you play. The game will use it for that session. Great for vocabulary units, spelling tests, or ESL themes.'
    },
    {
      q: 'What languages are supported?',
      a: 'English, Hebrew (RTL), Swedish, Japanese, Spanish, and Russian. All games, all word lists, full i18n.'
    },
    {
      q: 'How much does it cost?',
      a: 'Students always play free, and a regular multiplayer room for up to 50 players is free, with no account or card. Class tools (class games with your own lists, homework, reports) are free for 7 days with a card, then Teacher Pro is $9 a month until you cancel.'
    },
    {
      q: 'Will it work on our school WiFi?',
      a: 'That depends on your school\'s filter. It is a website, so open lexiclash.live on a school device before the lesson. If it is blocked, ask IT to allow it.'
    }
  ],
  moreTitle: 'More for teachers',
  moreCards: [
    {
      title: 'Substitute Teacher Games',
      sub: 'No-prep word games for any class in under 2 minutes. Works on any device.'
    },
    {
      title: 'Bell Ringer Word Games',
      sub: 'Quick daily word challenges—perfect for brain breaks and vocabulary drills.'
    },
    {
      title: 'Education Hub',
      sub: 'Word game guides, teaching strategies, and community lesson plans.'
    }
  ],
  finalTitle: 'Start one right now',
  finalBody: 'You can play a sample game before adding a card, and your first 7 days with the class are free. Then it is $9 a month until you cancel. Pick a word list, project the join code, and the room is playing in under a minute.',
  finalCta: 'Try a Class Game'
};

// Swedish - native translation
const sv: LocaleContent = {
  metaTitle: 'Ordspel för klassrummet — Gratis för elever, ingen inloggning, ingen nedladdning | LexiClash',
  metaDescription: 'Ordspel för klassrummet, gratis för eleverna, utan inloggning och nedladdning. Eleverna går med i ett livespel med en kod på sex tecken. Använd egna ordlistor, 6 språk och vilken enhet som helst. Ingen förberedelse för läraren.',
  ogTitle: 'Ordspel för klassrummet — Gratis för elever, ingen inloggning',
  ogDescription: 'Ordspel i realtid som eleverna går med i med en kod. Ingen nedladdning, ingen registrering, vilken enhet som helst. 7 dagar gratis.',
  twitterTitle: 'Ordspel för klassrummet — Gratis för elever',
  twitterDescription: 'Ordspel i realtid. Ingen inloggning, ingen nedladdning. 7 dagar gratis.',
  heroTitle: 'Ordspel för klassrummet — ingen inloggning, ingen nedladdning, ingen förberedelse.',
  intro: 'Många klassrumsspel kräver elevkonton, en app eller både och. LexiClash behöver bara en kod på sex tecken. Visa den på projektorn, eleverna skriver in den på sin enhet och hela klassen spelar samma ordspel inom en minut, i webbläsaren och utan installation. Eleverna hittar och stavar riktiga ord på bokstavsbräden, i anagram och på bokstavshjul, så spelet passar för ordförråd, stavning och korta pauser. Använd en egen ordlista eller en av de inbyggda. Eleverna spelar alltid gratis. Lärare: 7 dagar gratis med kort, sedan $9 i månaden.',
  geoQuestion: 'Hur kör lärare ordspel i klassrummet utan elevinloggning?',
  ctaStart: 'Prova ett klasspel',
  ctaCduel: 'Kör en duell 1 mot 1',
  ctaMiddleSchool: 'Spel för högstadiet',
  fitsTitle: 'Byggt för riktiga klassrum',
  fits: [
    {
      title: 'Igång på under en minut',
      desc: 'Inga elevkonton och ingen app att installera. Skapa en kod, visa den, och eleverna går med direkt.'
    },
    {
      title: 'På vilken enhet som helst',
      desc: 'Telefoner, surfplattor, Chromebooks eller en blandning i samma rum. Det fungerar på skolans nätverk, via mobilt internet eller hemifrån.'
    },
    {
      title: 'Bygg från dina egna ord',
      desc: 'Ladda upp en CSV-fil, klistra in en lista eller välj bland de inbyggda samlingarna. Samma spel, din läroplan.'
    },
    {
      title: 'Resultat i realtid',
      desc: 'Du ser varje ord när det kommer in. Gå igenom resultatet tillsammans efteråt och se vilka ord som var svåra.'
    },
    {
      title: 'För alla åldrar',
      desc: 'Lågstadiet övar stavning, mellanstadiet ordstammar och ordförråd, gymnasiet anagram och mönster, och det fungerar lika bra för sfi och engelska som andraspråk.'
    },
    {
      title: 'Fungerar på äldre datorer',
      desc: 'Inget att installera. Spelet körs i en uppdaterad webbläsare, även på Chromebooks.'
    }
  ],
  stepsTitle: 'Igång i tre steg',
  steps: [
    {
      t: 'Välj en lista',
      d: 'Använd en inbyggd ordbank (6 språk, alla åldrar) eller ladda upp en egen CSV-fil.'
    },
    {
      t: 'Visa koden',
      d: 'Du får en rumskod på sex tecken. Visa den på tavlan eller läs upp den, så skriver eleverna in den för att gå med.'
    },
    {
      t: 'Spela och gå igenom',
      d: 'Klockan startar och eleverna letar ord. Efter omgången går ni igenom brädet tillsammans och ser vad som hittades och vad som missades.'
    }
  ],
  faqTitle: 'Vanliga frågor',
  faqs: [
    {
      q: 'Behöver eleverna skapa ett konto?',
      a: 'Nej. De skriver bara in rumskoden på sex tecken. Inget konto och ingen installation.'
    },
    {
      q: 'Vad gör jag om alla elever inte har en enhet?',
      a: 'Låt eleverna dela en enhet i par eller små grupper. Då spelar varje grupp som ett lag.'
    },
    {
      q: 'Kan jag använda min egen ordlista?',
      a: 'Ja. Ladda upp en CSV-fil eller klistra in en lista innan ni spelar, så används den under lektionen. Det passar bra för veckans glosor, stavningsprov eller ett tema.'
    },
    {
      q: 'Vilka språk finns?',
      a: 'Engelska, hebreiska (från höger till vänster), svenska, japanska, spanska och ryska, var och en med sin egen ordlista.'
    },
    {
      q: 'Vad kostar det?',
      a: 'Eleverna spelar alltid gratis, och ett vanligt flerspelarrum för upp till 50 spelare är gratis, utan konto och utan kort. Klassverktygen (klasspel med egna listor, läxor, rapporter) är gratis i 7 dagar med kort, sedan kostar Teacher Pro $9 i månaden tills du avslutar.'
    },
    {
      q: 'Fungerar det på skolans wifi?',
      a: 'Det beror på skolans filter. Det är en vanlig webbplats, så öppna lexiclash.live på en skolenhet före lektionen. Är den blockerad, be IT att tillåta den.'
    }
  ],
  moreTitle: 'Mer för lärare',
  moreCards: [
    {
      title: 'Ordspel för vikarier',
      sub: 'Ordspel utan förberedelse som fungerar i vilken klass som helst på under 2 minuter.'
    },
    {
      title: 'Ordspel för lektionsstart',
      sub: 'Korta dagliga ordutmaningar för att komma igång eller öva glosor.'
    },
    {
      title: 'Lärarsidan',
      sub: 'Guider till ordspel, undervisningsidéer och lektionsupplägg.'
    }
  ],
  finalTitle: 'Starta ett spel nu',
  finalBody: 'Du kan spela ett provspel innan du lägger till ett kort, och de första 7 dagarna med klassen är gratis. Sedan kostar det $9 i månaden tills du avslutar. Välj en ordlista, visa rumskoden, så spelar klassen inom en minut.',
  finalCta: 'Prova ett klasspel'
};

// Japanese - native translation
const ja: LocaleContent = {
  metaTitle: 'クラスルーム向けワードゲーム — 生徒は無料、ログイン不要、ダウンロード不要 | LexiClash',
  metaDescription: '教室向けのワードゲーム。生徒は無料、ログインなし、ダウンロードなし。学生は6文字のコードで数秒でライブマルチプレイヤーゲームに参加できます。独自の単語リストを使用、6言語対応、すべてのデバイスで動作。教師向けゼロ準備。',
  ogTitle: 'クラスルーム向けワードゲーム — 生徒は無料、ログイン不要',
  ogDescription: 'コードで参加するライブマルチプレイヤーワードゲーム。ダウンロード不要、サインアップ不要。どのデバイスでも。7日間無料。',
  twitterTitle: 'クラスルーム向けワードゲーム — 生徒は無料',
  twitterDescription: 'ライブマルチプレイヤーワードゲーム。ログイン不要、ダウンロード不要。7日間無料。',
  heroTitle: 'クラスルーム向けワードゲーム — ログイン不要、ダウンロード不要、準備不要。',
  intro: '多くの教室ゲームには学生アカウント、アプリのインストール、またはその両方が必要です。LexiClashが必要なのは6文字のコードだけです。それを投影し、学生がどのデバイスからでも入力すると、クラス全体が数秒でライブワードゲームをプレイしています — ブラウザベース、何もインストールする必要がありません。単語形成ゲームプレイ（ボグル風グリッド、アナグラム、ホイール上の実在する単語を見つけて綴る）は、語彙復習、綴り、そして脳トレに最適です。独自の単語リストを持参するか、組み込みのリストを使用して真のゼロ準備を実現できます。生徒はいつでも無料。先生はカード登録で7日間無料、その後は月$9。',
  geoQuestion: '生徒アカウントなしで教室向けワードゲームを始めるには？',
  ctaStart: 'クラスゲームを試す',
  ctaCduel: '1対1デュエルを実行',
  ctaMiddleSchool: '中学校ゲーム',
  fitsTitle: '実際の教室向けに設計',
  fits: [
    {
      title: '1分以内でプレイ',
      desc: '生徒のアカウント登録も、アプリのインストールも不要。コードを生成し、投影し、学生は即座に参加してプレイします。'
    },
    {
      title: 'どのデバイスでも',
      desc: '1つの部屋でスマートフォン、タブレット、ノートパソコン、または混合。インターネット接続が必要です（学校のネットワーク、テザリング、自宅の回線）。'
    },
    {
      title: '独自の単語から構築',
      desc: 'CSVをアップロード、リストを貼り付け、または組み込みコレクションから選択します。同じゲーム、あなたのカリキュラム。'
    },
    {
      title: 'リアルタイムフィードバック',
      desc: '各単語が到着するとすぐに確認します。一緒に結果を確認 — 子どもたちはハイスコアを見たり、誰が難しいものをゲットしたかを見たりするのが大好きです。'
    },
    {
      title: 'すべての年齢を歓迎',
      desc: '小学校（綴り練習）、中学校（単語の根、語彙）、高校（アナグラムとパターン）、ESL。1つのメカニク、無限の難度。'
    },
    {
      title: '古いテクノロジーで動作',
      desc: 'インストール不要。Chromebookを含め、最新のブラウザで動きます。'
    }
  ],
  stepsTitle: '3つのステップでライブ',
  steps: [
    {
      t: 'リストを選択',
      d: '組み込み単語銀行（6言語、全年齢）を使用するか、数秒で独自のCSVをアップロードします。'
    },
    {
      t: 'コードを投影',
      d: '6文字のルームコードを取得します。それを板、画面に投げるか、大声で言ってください。学生がそれを入力して参加します。'
    },
    {
      t: 'プレイ +レビュー',
      d: 'タイマーが開始され、子どもたちは単語を見つけるために競い合います。ラウンド後、ボードをライブで確認 — 誰もが何が逃されたか、何が見つかったか、何が難しかったかを見ます。'
    }
  ],
  faqTitle: 'よくある質問',
  faqs: [
    {
      q: '学生がアカウントを作成する必要はありますか？',
      a: 'いいえ。参加画面に6文字のルームコードを入力するだけです。摩擦ゼロ、設定ゼロ。'
    },
    {
      q: '学生がデバイスを持っていない場合はどうしますか？',
      a: '1つのデバイスを2人以上のグループと共有することができます。マルチプレイヤーゲーム（ボグル、ワードハント）はチームごとに協力的または競争的であり、個別ではありません。'
    },
    {
      q: '独自の単語リストを使用できますか？',
      a: 'はい。プレイ前にCSVファイルをアップロードまたはリストを貼り付けます。ゲームはそのセッションでそれを使用します。語彙ユニット、綴りテスト、またはESLテーマに最適です。'
    },
    {
      q: 'どの言語がサポートされていますか？',
      a: '英語、ヘブライ語（RTL）、スウェーデン語、日本語、スペイン語、ロシア語。すべてのゲーム、すべての単語リスト、完全なi18n。'
    },
    {
      q: 'それはいくらですか？',
      a: '生徒はいつでも無料で遊べ、通常のマルチプレイルーム（最大50人）もアカウントやカードなしで無料です。クラス向けの機能（自分の単語リストでのクラスゲーム、宿題、レポート）はカード登録で7日間無料、その後は解約するまでTeacher Proが月$9です。'
    },
    {
      q: '学校のWiFiで動作しますか？',
      a: '学校のフィルターによります。普通のウェブサイトなので、授業の前に学校の端末で lexiclash.live を開いて確認してください。ブロックされていたら、IT担当に許可を依頼してください。'
    }
  ],
  moreTitle: '教師向けの詳細',
  moreCards: [
    {
      title: '代わりの教師ゲーム',
      sub: '2分以内のどのクラスにも準備なしのワードゲーム。どのデバイスでも動作。'
    },
    {
      title: 'ベルリンガーワードゲーム',
      sub: '毎日の高速単語チャレンジ — 脳トレと語彙ドリルに最適。'
    },
    {
      title: '教育ハブ',
      sub: 'ワードゲームガイド、教授戦略、コミュニティレッスンプラン。'
    }
  ],
  finalTitle: '今すぐ開始しましょう',
  finalBody: 'カードを登録する前にサンプルゲームを遊べ、クラスでの最初の7日間は無料です。その後は解約するまで月$9です。単語リストを選択し、ルームコードを投影すると、ルームは1分以内でプレイしています。',
  finalCta: 'クラスゲームを試す'
};

// Spanish - native translation
const es: LocaleContent = {
  metaTitle: 'Juegos de palabras para el aula — Gratis para alumnos, Sin inicio de sesión, Sin descargas | LexiClash',
  metaDescription: 'Juegos de palabras para el aula, gratis para los estudiantes, sin inicio de sesión y sin descargas. Los estudiantes se unen a juegos multijugador en vivo con un código de 6 caracteres en segundos. Usa tus propias listas de palabras, 6 idiomas, funciona en cualquier dispositivo. Cero preparación para los maestros.',
  ogTitle: 'Juegos de palabras para el aula — Gratis para alumnos, Sin inicio de sesión',
  ogDescription: 'Juegos de palabras multijugador en vivo a los que se unen con un código. Sin descarga, sin registro. Cualquier dispositivo. 7 días gratis.',
  twitterTitle: 'Juegos de palabras para el aula — Gratis para alumnos',
  twitterDescription: 'Juegos de palabras multijugador en vivo. Sin inicio de sesión, sin descargas. 7 días gratis.',
  heroTitle: 'Juegos de palabras para el aula — sin inicio de sesión, sin descargas, sin preparación.',
  intro: 'Muchos juegos de aula requieren cuentas de estudiantes, una instalación de aplicación, o ambos. LexiClash solo necesita un código de 6 caracteres. Proyéctalo, los estudiantes lo escriben en cualquier dispositivo, y toda la clase está jugando un juego de palabras en vivo en segundos — basado en navegador, nada que instalar. La mecánica de juego de formación de palabras (encontrar y deletrear palabras reales en cuadrículas estilo Boggle, anagramas y ruedas) lo hace perfecto para repaso de vocabulario, ortografía y descansos cerebrales. Trae tu propia lista de palabras o usa una integrada para preparación realmente cero. El alumnado siempre juega gratis. Docentes: 7 días gratis con tarjeta y después $9 al mes.',
  geoQuestion: '¿Cómo se juegan juegos de palabras en el aula sin cuentas de estudiantes?',
  ctaStart: 'Prueba una partida de clase',
  ctaCduel: 'Ejecutar un duelo 1v1',
  ctaMiddleSchool: 'Juegos de escuela secundaria',
  fitsTitle: 'Diseñado para aulas reales',
  fits: [
    {
      title: 'Juega en menos de un minuto',
      desc: 'Sin cuentas de alumnos y sin instalar ninguna aplicación. Genera un código, proyéctalo, los estudiantes se unen e inmediatamente juegan.'
    },
    {
      title: 'En cualquier dispositivo',
      desc: 'Teléfonos, tabletas, laptops o una mezcla en una sala. Necesita conexión a internet: red escolar, punto de acceso o internet en casa.'
    },
    {
      title: 'Construye con tus propias palabras',
      desc: 'Carga un CSV, pega una lista, o elige de nuestras colecciones integradas. Mismo juego, tu plan de estudios.'
    },
    {
      title: 'Retroalimentación en tiempo real',
      desc: 'Ve cada palabra a medida que llega. Revisa los resultados juntos — a los niños les encanta ver las puntuaciones más altas y ver quién obtuvo las palabras difíciles.'
    },
    {
      title: 'Todas las edades bienvenidas',
      desc: 'Primaria (práctica de ortografía), secundaria (raíces de palabras, vocabulario), preparatoria (anagramas y patrones), ESL. Una sola mecánica y varios niveles de dificultad.'
    },
    {
      title: 'Funciona en tecnología antigua',
      desc: 'No hay nada que instalar. Funciona en un navegador actualizado, también en Chromebooks.'
    }
  ],
  stepsTitle: 'En vivo en tres pasos',
  steps: [
    {
      t: 'Elige una lista',
      d: 'Usa un banco de palabras integrado (6 idiomas, todas las edades) o carga tu propio CSV en segundos.'
    },
    {
      t: 'Proyecta el código',
      d: 'Obtiene un código de sala de 6 caracteres. Lánzalo en la pizarra, pantalla, o díctalo en voz alta. Los estudiantes lo escriben para unirse.'
    },
    {
      t: 'Juega + revisa',
      d: 'El temporizador comienza, los niños compiten para encontrar palabras. Después de la ronda, revisa el tablero en vivo — todos ven lo que se perdió, lo que se encontró, lo que fue difícil.'
    }
  ],
  faqTitle: 'Preguntas frecuentes',
  faqs: [
    {
      q: '¿Necesitan los estudiantes crear una cuenta?',
      a: 'No. Solo escriben el código de sala de 6 caracteres en la pantalla de unión. Cero fricción, cero configuración.'
    },
    {
      q: '¿Qué pasa si los estudiantes no tienen un dispositivo?',
      a: 'Un dispositivo por pareja o grupo pequeño funciona bien. Los juegos multijugador (Boggle, Word Hunt) son cooperativos o competitivos por equipo, no individuales.'
    },
    {
      q: '¿Puedo usar mi propia lista de palabras?',
      a: 'Sí. Carga un archivo CSV o pega una lista antes de jugar. El juego la usará para esa sesión. Excelente para unidades de vocabulario, pruebas de ortografía, o temas de ESL.'
    },
    {
      q: '¿Qué idiomas son compatibles?',
      a: 'Inglés, hebreo (RTL), sueco, japonés, español y ruso. Todos los juegos, todas las listas de palabras, i18n completo.'
    },
    {
      q: '¿Cuánto cuesta?',
      a: 'El alumnado siempre juega gratis, y una sala multijugador normal para hasta 50 jugadores es gratis, sin cuenta ni tarjeta. Las herramientas de clase (partidas con tus propias listas, tareas e informes) son gratis 7 días con tarjeta y después Teacher Pro cuesta $9 al mes hasta que canceles.'
    },
    {
      q: '¿Funcionará en nuestro WiFi escolar?',
      a: 'Depende del filtro del centro. Es un sitio web, así que abre lexiclash.live en un dispositivo escolar antes de la clase. Si está bloqueado, pide a TI que lo permita.'
    }
  ],
  moreTitle: 'Más para maestros',
  moreCards: [
    {
      title: 'Juegos de maestro sustituto',
      sub: 'Juegos de palabras sin preparación para cualquier clase en menos de 2 minutos. Funciona en cualquier dispositivo.'
    },
    {
      title: 'Juegos de palabras para empezar la clase',
      sub: 'Desafíos de palabras diarios rápidos — perfecto para descansos cerebrales y ejercicios de vocabulario.'
    },
    {
      title: 'Centro de educación',
      sub: 'Guías de juegos de palabras, estrategias de enseñanza, y planes de lecciones comunitarias.'
    }
  ],
  finalTitle: 'Comienza uno ahora',
  finalBody: 'Puedes jugar una partida de muestra antes de añadir una tarjeta, y los primeros 7 días con tu clase son gratis. Después cuesta $9 al mes hasta que canceles. Elige una lista de palabras, proyecta el código de sala, y la sala está jugando en menos de un minuto.',
  finalCta: 'Prueba una partida de clase'
};

// Hebrew - native translation
const he: LocaleContent = {
  metaTitle: 'משחקי מילים לכיתה — חינם לתלמידים, ללא התחברות, ללא הורדה | LexiClash',
  metaDescription: 'משחקי מילים לכיתה, חינם לתלמידים, ללא התחברות וללא הורדה. תלמידים מצטרפים למשחקים מולטיפלייר בחיים עם קוד בן 6 תווים בשניות. השתמש ברשימות מילים שלך, 6 שפות, עובד בכל מכשיר. אפס הכנה למורים.',
  ogTitle: 'משחקי מילים לכיתה — חינם לתלמידים, ללא התחברות',
  ogDescription: 'משחקי מילים מולטיפלייר בחיים שתלמידים מצטרפים אליהם עם קוד. ללא הורדה, ללא הרשמה. כל מכשיר. 7 ימים חינם, ואז $9 לחודש.',
  twitterTitle: 'משחקי מילים לכיתה — חינם לתלמידים',
  twitterDescription: 'משחקי מילים מולטיפלייר בחיים. ללא התחברות, ללא הורדה. 7 ימים חינם.',
  heroTitle: 'משחקי מילים לכיתה — ללא התחברות, ללא הורדה, ללא הכנה.',
  intro: 'הרבה משחקי כיתה דורשים חשבונות תלמידים, התקנת אפליקציה, או שניהם. LexiClash צריך רק קוד בן 6 תווים. הקרן אותו, תלמידים מקלידים אותו בכל מכשיר, וכל הכיתה משחקת משחק מילים חי בשניות — מבוסס דפדפן, אין צורך להתקין. מכניקת משחק יצירת מילים (מצא ואיית מילים אמיתיות ברשתות בסגנון בוגל, אנגרמות וגלגלים) הופכת אותו למושלם לחזרה על אוצר מילים, איות והפסקות למוח. הביא את רשימת המילים שלך או השתמש באחת מובנית לאפס הכנה אמיתי. תלמידים תמיד משחקים בחינם. מורים: 7 ימים חינם עם כרטיס, ואז $9 לחודש.',
  geoQuestion: 'איך מריצים משחקי מילים בכיתה בלי חשבונות לתלמידים?',
  ctaStart: 'נסו משחק כיתתי',
  ctaCduel: 'הפעל דו-קרב 1 על 1',
  ctaMiddleSchool: 'משחקי חטיבת ביניים',
  fitsTitle: 'בנוי לכיתות אמיתיות',
  fits: [
    {
      title: 'שחק בפחות מדקה',
      desc: 'ללא הרשמה לתלמידים וללא התקנת אפליקציה. צור קוד, הקרן אותו, תלמידים מצטרפים ומשחקים מיד.'
    },
    {
      title: 'בכל מכשיר',
      desc: 'טלפונים, טאבלטים, למטופים או תערובת בחדר אחד. צריך חיבור לאינטרנט: רשת בית הספר, נקודה חמה או אינטרנט ביתי.'
    },
    {
      title: 'בנה מהמילים שלך',
      desc: 'העלה קובץ CSV, הדבק רשימה, או בחר מהאוספים המובנים שלנו. משחק זהה, הקורס שלך.'
    },
    {
      title: 'משוב בזמן אמת',
      desc: 'ראה כל מילה כשהיא מגיעה. בדוק תוצאות ביחד — ילדים אוהבים לראות ניקוד גבוה ולראות מי קיבל את הקשות.'
    },
    {
      title: 'כל הגילאים מוזמנים',
      desc: 'יסודי (תרגול איות), חטיבת ביניים (שורשי מילים, אוצר מילים), תיכון (אנגרמות ודפוסים), ESL. מכניקה אחת, קושי אינסופי.'
    },
    {
      title: 'עובד בטכנולוגיה ישנה',
      desc: 'אין מה להתקין. רץ בדפדפן מעודכן, גם ב-Chromebook.'
    }
  ],
  stepsTitle: 'חי בשלושה שלבים',
  steps: [
    {
      t: 'בחר רשימה',
      d: 'השתמש בבנק מילים מובנה (6 שפות, כל גיל) או העלה את ה-CSV שלך בשניות.'
    },
    {
      t: 'הקרן את הקוד',
      d: 'אתה מקבל קוד חדר בן 6 תווים. זרוק אותו על הלוח, המסך, או אמור אותו בקול רם. תלמידים מקלידים אותו כדי להצטרף.'
    },
    {
      t: 'שחק + בדוק',
      d: 'הטיימר מתחיל, ילדים מתחרים למצוא מילים. לאחר הסיבוב, בדוק את הלוח בחיים — כולם רואים מה נפסל, מה נמצא, מה היה קשה.'
    }
  ],
  faqTitle: 'שאלות נפוצות',
  faqs: [
    {
      q: 'תלמידים צריכים ליצור חשבון?',
      a: 'לא. הם פשוט מקלידים את קוד החדר 6 תווים במסך ההצטרפות. אפס חיכוך, אפס הגדרה.'
    },
    {
      q: 'מה אם לתלמידים אין מכשיר?',
      a: 'מכשיר אחד לזוג או קבוצה קטנה עובד בסדר. משחקי מולטיפלייר (בוגל, חיפוש מילים) הם שיתופיים או תחרותיים לפי צוות, לא פרטניים.'
    },
    {
      q: 'האם אני יכול להשתמש ברשימת המילים שלי?',
      a: 'כן. העלה קובץ CSV או הדבק רשימה לפני שתשחק. המשחק ישתמש בו לאותה הסדרה. מעולה ליחידות אוצר מילים, בדיקות איות, או נושאי ESL.'
    },
    {
      q: 'אילו שפות נתמכות?',
      a: 'אנגלית, עברית (RTL), שוודית, יפנית, ספרדית ורוסית. כל משחקים, כל רשימות מילים, i18n מלא.'
    },
    {
      q: 'כמה זה עולה?',
      a: 'תלמידים תמיד משחקים בחינם, וחדר מרובה משתתפים רגיל לעד 50 שחקנים פתוח בחינם, בלי חשבון ובלי כרטיס. כלי הכיתה (משחקי כיתה עם רשימות משלכם, שיעורי בית ודוחות) חינם ל-7 ימים עם כרטיס, ואחר כך Teacher Pro עולה $9 לחודש עד שמבטלים.'
    },
    {
      q: 'האם זה יעבוד ב-WiFi של בית הספר שלנו?',
      a: 'זה תלוי בסינון של בית הספר. זה אתר רגיל, אז כדאי לפתוח את lexiclash.live במכשיר של בית הספר לפני השיעור. אם הוא חסום, בקשו מצוות המחשוב לאשר אותו.'
    }
  ],
  moreTitle: 'עוד למורים',
  moreCards: [
    {
      title: 'משחקי מורה חלופי',
      sub: 'משחקי מילים ללא הכנה לכל כיתה בפחות מ-2 דקות. עובד בכל מכשיר.'
    },
    {
      title: 'משחקי מילים של פעמון',
      sub: 'אתגרי מילים יומיים מהיר — מושלם להפסקות מוח ותרגילי אוצר מילים.'
    },
    {
      title: 'מרכז חינוך',
      sub: 'מדריכים למשחקי מילים, אסטרטגיות הוראה, ותכניות שיעור קהילתיות.'
    }
  ],
  finalTitle: 'התחל אחד עכשיו',
  finalBody: 'אפשר לשחק משחק לדוגמה עוד לפני שמוסיפים כרטיס, ו-7 הימים הראשונים עם הכיתה חינם. אחר כך $9 לחודש עד שמבטלים. בחר רשימת מילים, הקרן את קוד החדר, וחדר משחק בפחות מדקה.',
  finalCta: 'נסו משחק כיתתי'
};

// Russian - native translation
const ru: LocaleContent = {
  metaTitle: 'Словесные игры для класса — Бесплатно для учеников, без входа, без загрузки | LexiClash',
  metaDescription: 'Словесные игры для класса: бесплатно для учеников, без входа и загрузки. Ученики присоединяются к живым многопользовательским играм с кодом из 6 символов за считанные секунды. Используйте собственные списки слов, 6 языков, работает на любом устройстве. Нулевая подготовка для учителей.',
  ogTitle: 'Словесные игры для класса — Бесплатно для учеников, без входа',
  ogDescription: 'Живые многопользовательские словесные игры, к которым присоединяются по коду. Без загрузки, без регистрации. Любое устройство. 7 дней бесплатно.',
  twitterTitle: 'Словесные игры для класса — Бесплатно для учеников',
  twitterDescription: 'Живые многопользовательские словесные игры. Без входа, без загрузки. 7 дней бесплатно.',
  heroTitle: 'Словесные игры для класса — без входа, без загрузки, без подготовки.',
  intro: 'Многие классные игры требуют учетные записи учеников, установку приложения или оба варианта. LexiClash требует только код из 6 символов. Проецируйте его, ученики вводят его на любом устройстве, и весь класс играет в живую словесную игру за считанные секунды — в браузере, ничего не надо устанавливать. Механика словообразования (ищите и пишите реальные слова на сетках в стиле Богла, анаграммы и колеса) идеальны для повторения словарного запаса, орфографии и пауз в мозгу. Принесите свой собственный список слов или используйте встроенный для истинной нулевой подготовки. Ученики всегда играют бесплатно. Учителю: 7 дней бесплатно с картой, затем $9 в месяц.',
  geoQuestion: 'Как провести словесные игры в классе без аккаунтов учеников?',
  ctaStart: 'Попробовать игру для класса',
  ctaCduel: 'Запустить поединок 1v1',
  ctaMiddleSchool: 'Игры для средней школы',
  fitsTitle: 'Разработано для реальных классов',
  fits: [
    {
      title: 'Играйте менее чем за минуту',
      desc: 'Без аккаунтов для учеников и без установки приложения. Создайте код, проецируйте его, ученики присоединяются и сразу же играют.'
    },
    {
      title: 'На любом устройстве',
      desc: 'Телефоны, планшеты, ноутбуки или микс в одном помещении. Нужен интернет: школьная сеть, точка доступа с телефона или домашний интернет.'
    },
    {
      title: 'Создавайте из своих слов',
      desc: 'Загрузите CSV, вставьте список или выберите из наших встроенных коллекций. Та же игра, ваша учебная программа.'
    },
    {
      title: 'Обратная связь в реальном времени',
      desc: 'Видите каждое слово по мере его появления. Просмотрите результаты вместе — дети любят видеть высокие баллы и узнавать, кто понял сложные слова.'
    },
    {
      title: 'Добро пожаловать всем возрастам',
      desc: 'Начальная школа (орфография), средняя школа (словообразование, словарный запас), старшая школа (анаграммы и паттерны), ESL. Одна механика, бесконечная сложность.'
    },
    {
      title: 'Работает на старых технологиях',
      desc: 'Ничего не нужно устанавливать. Работает в обновлённом браузере, в том числе на Chromebook.'
    }
  ],
  stepsTitle: 'В прямом эфире за три этапа',
  steps: [
    {
      t: 'Выберите список',
      d: 'Используйте встроенный словарь (6 языков, все возрасты) или загрузите свой CSV за считанные секунды.'
    },
    {
      t: 'Проецируйте код',
      d: 'Вы получите код из 6 символов комнаты. Бросьте его на доску, экран или произнесите вслух. Ученики вводят его, чтобы присоединиться.'
    },
    {
      t: 'Играйте + просмотрите',
      d: 'Таймер запускается, дети гонятся в поиске слов. После раунда просмотрите доску в прямом эфире — все видят, что было пропущено, что было найдено, что было сложно.'
    }
  ],
  faqTitle: 'Часто задаваемые вопросы',
  faqs: [
    {
      q: 'Должны ли ученики создавать учетную запись?',
      a: 'Нет. Они просто вводят код из 6 символов комнаты на экране присоединения. Нулевое трение, нулевая установка.'
    },
    {
      q: 'Что, если у учеников нет устройства?',
      a: 'Одно устройство на пару или небольшую группу работает отлично. Многопользовательские игры (Boggle, Word Hunt) являются кооперативными или конкурентными по командам, а не индивидуально.'
    },
    {
      q: 'Могу ли я использовать свой собственный список слов?',
      a: 'Да. Загрузите CSV-файл или вставьте список перед игрой. Игра будет использовать его для этой сессии. Отлично подходит для модулей словарного запаса, тестов на орфографию или тем ESL.'
    },
    {
      q: 'Какие языки поддерживаются?',
      a: 'Английский, иврит (RTL), шведский, японский, испанский и русский. Все игры, все списки слов, полный i18n.'
    },
    {
      q: 'Сколько это стоит?',
      a: 'Ученики всегда играют бесплатно, и обычная многопользовательская комната до 50 игроков тоже бесплатна: без аккаунта и без карты. Инструменты для класса (игры со своими списками, домашние задания, отчёты) бесплатны 7 дней с картой, затем Teacher Pro стоит $9 в месяц, пока вы его не отмените.'
    },
    {
      q: 'Будет ли работать на школьном WiFi?',
      a: 'Это зависит от школьного фильтра. Это обычный сайт, поэтому откройте lexiclash.live на школьном устройстве до урока. Если он заблокирован, попросите IT-отдел его разрешить.'
    }
  ],
  moreTitle: 'Больше для учителей',
  moreCards: [
    {
      title: 'Игры учителя-заместителя',
      sub: 'Игры со словами без подготовки для любого класса менее чем за 2 минуты. Работает на любом устройстве.'
    },
    {
      title: 'Игры со словами на звонок',
      sub: 'Быстрые ежедневные словесные вызовы — идеально для пауз в мозгу и упражнений на словарный запас.'
    },
    {
      title: 'Образовательный центр',
      sub: 'Руководства по играм со словами, стратегии обучения и планы уроков сообщества.'
    }
  ],
  finalTitle: 'Начните прямо сейчас',
  finalBody: 'Пробную игру можно сыграть до добавления карты, а первые 7 дней с классом бесплатны. Затем $9 в месяц, пока вы не отмените. Выберите список слов, проецируйте код комнаты, и комната играет менее чем за минуту.',
  finalCta: 'Попробовать игру для класса'
};

export const contentMap: Record<string, LocaleContent> = {
  en,
  sv,
  ja,
  es,
  he,
  ru
};

export function getClassroomContent(locale: string): LocaleContent {
  return contentMap[locale] || contentMap.en;
}
