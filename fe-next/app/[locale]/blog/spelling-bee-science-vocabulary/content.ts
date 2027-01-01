// Blog: "Why Spelling Bees Work: The Memory Science Behind Elite Vocabulary"
// Culturally adapted per locale — NOT a literal translation
// HE/SV/JA/ES: needs native review

export type LocaleContent = {
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  sections: Array<{ title?: string; content: string }>;
  backToBlog: string;
  tryDaily: string;
  practice: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'Why Spelling Bees Work: The Memory Science Behind Elite Vocabulary',
    subtitle: 'A 12-year-old won $50,000 in 2024 by spelling words most adults never use. Here is what memory research says about learning words that well, and how you can borrow it.',
    category: 'Education',
    readTime: '4 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games and vocabulary, and would probably misspell "chrysanthemum" on national television.',
    sections: [
      {
        content: `Bruhat Soma was 12 when he [won the 2024 Scripps National Spelling Bee](https://www.npr.org/2024/05/31/g-s1-2050/scripps-national-spelling-bee-winner). It came down to a spell-off, where he got 29 of 30 words right in 90 seconds, and his winning word was "abseil." The prize was $50,000. It was his third year at the national bee.

The stage is the part everyone sees. The work behind it looks much less exciting: [a study of National Spelling Bee competitors](https://doi.org/10.1177/1948550610385872) found that studying and memorizing words alone predicted results better than being quizzed by other people or reading for pleasure. So what makes that solitary work stick, and which parts of it are worth borrowing if you just want a bigger vocabulary?`,
      },
      {
        title: 'Orthographic mapping: how words stick',
        content: `Reading researcher Linnea Ehri uses the term [orthographic mapping](https://doi.org/10.1080/10888438.2013.819356) for the connections between letters and sounds that bond a word's spelling, pronunciation and meaning together in memory. Her work describes how children learn to read and spell, but the idea will make sense to anyone who has wrestled with a hard word.

Take "chrysanthemum." As a string of thirteen letters it is miserable. Split it into sounds and it gets easier. Add that it comes from the Greek words for "gold" and "flower," and the odd spelling stops looking random. You now have several ways back to the same word.

Serious spellers care about word origins for this reason, since the origin tells you which letters to expect. A word from Greek is likely to spell its F sound "ph," and one from French may end in letters nobody says. Word parts help ordinary pupils too: [a review of 22 studies](https://doi.org/10.3102/0034654309359353), from preschool to grade 8, found that teaching prefixes, suffixes and roots helps literacy, more so when it is combined with other reading instruction.

Flashcards are fine, as long as they carry more than a bare string of letters. Put the origin, the meaning and a sentence on the card, and you have more to hold on to.`,
      },
      {
        title: 'Why testing yourself helps',
        content: `Being tested on something can help you remember it better than studying it again. Psychologists call this the testing effect, or retrieval practice.

[Roediger and Karpicke (2006)](https://doi.org/10.1111/j.1467-9280.2006.01693.x) had students either reread a text or take memory tests on it. A week later, the students who had been tested remembered much more. It depends on timing, though: when the final test came after five minutes, rereading was ahead. Testing pays off when you want to remember something for longer. [A later study with foreign vocabulary](https://doi.org/10.1126/science.1152408) found the same pattern: repeated testing greatly improved later recall, while going on studying a word after it was learned did not.

A spelling bee is built on that act of remembering. Nobody shows you "chrysanthemum" and asks you to look at it again. You hear the word and have to produce it.

Word games ask for something similar. On a letter grid you pull words out of your own memory instead of reading them off a list. These studies didn't test word games, so take the comparison as a good reason to try one, and don't treat it as proof.`,
      },
      {
        title: 'The pressure paradox',
        content: `Competitive spelling seems almost deliberately cruel. You stand at a microphone in front of hundreds of strangers and have to spell "Ursprache" correctly, or sit down in public. The stakes feel absurd for a word game.

Pressure affects people differently. One child enjoys the stage and studies harder because of it. Another dreads the whole week. That is a good argument for keeping classroom versions small and friendly.

The part worth keeping is the moment when you commit to a spelling without being sure. [Kornell, Hays and Bjork (2009)](https://doi.org/10.1037/a0015729) found that trying to answer, getting it wrong and then seeing the correct answer helped learning more than reading the question and the answer together. A miss is worth something, as long as the right spelling follows.

You don't need an audience for that. Cover the word, write it down, then check.`,
      },
      {
        title: 'What this means if you\'ll never be on a stage',
        content: `Most people reading this are not preparing for a national spelling competition. The same habits work at a kitchen table.

If you want words you can actually use, and not only words you've "seen before," learn the sound, the spelling and the meaning together. Test yourself instead of only rereading. And check the answer right away, so a wrong guess gets corrected.

Word games cover the testing part well, and they tell you at once whether a word counts. What they usually leave out is the meaning. When you find a word by luck, look it up and say it in a sentence.

A suggestion for teachers: try a short timed word game before the Friday vocabulary quiz, and ask each student to define two of the words they found. If it doesn't suit your class, it has cost you five minutes.`,
      },
    ],
    backToBlog: '← Back to Blog',
    tryDaily: 'Try the Daily Challenge',
    practice: 'Spelling Practice for Students',
  },
  he: {
    title: 'למה חידוני איות עובדים: מדע הזיכרון מאחורי אוצר מילים ברמה עילית',
    subtitle: 'ילד בן 12 זכה ב-2024 ב-50,000 דולר על איות מילים שרוב המבוגרים לא משתמשים בהן. מה מחקרי הזיכרון אומרים על למידה כזאת, ומה אפשר לאמץ ממנה?',
    category: 'חינוך',
    readTime: '2 דקות קריאה',
    authorName: 'אוהד פישר',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים ועל אוצר מילים, וכנראה היה טועה באיות של "כריזנטמה" בשידור חי.',
    sections: [
      {
        content: `ברוהאט סומה היה בן 12 כש[זכה בתחרות האיות הארצית Scripps לשנת 2024](https://www.npr.org/2024/05/31/g-s1-2050/scripps-national-spelling-bee-winner) בארצות הברית. ההכרעה נפלה בסיבוב מהיר שבו איית נכון 29 מתוך 30 מילים ב-90 שניות, והפרס היה 50,000 דולר.

העבודה שמאחורי הבמה מרגשת הרבה פחות. [מחקר על משתתפי התחרות](https://doi.org/10.1177/1948550610385872) מצא שלימוד ושינון מילים לבד ניבאו הצלחה טוב יותר מאשר להיבחן על ידי אחרים או לקרוא להנאה.`,
      },
      {
        title: 'מיפוי אורתוגרפי: איך מילים נשמרות בזיכרון',
        content: `חוקרת הקריאה לינאה אהרי משתמשת במונח [מיפוי אורתוגרפי](https://doi.org/10.1080/10888438.2013.819356) כדי לתאר את הקשרים בין אותיות לצלילים, שמחברים בזיכרון את האיות, ההגייה והמשמעות של מילה. המחקר שלה עוסק בילדים שלומדים לקרוא ולאיית, אבל הרעיון מוכר לכל מי שנאבק פעם במילה קשה.

גם חלקי המילה עוזרים. [סקירה של 22 מחקרים](https://doi.org/10.3102/0034654309359353), מגן הילדים ועד כיתה ח', מצאה שהוראת תחיליות, סיומות ושורשים תורמת לקריאה ולכתיבה, ובמיוחד כשהיא משולבת בהוראת קריאה אחרת.

כרטיסיות הן כלי טוב, כל עוד יש בהן יותר מרצף אותיות. הוסיפו את המקור, את המשמעות ומשפט לדוגמה, ויהיה לכם במה להיאחז.`,
      },
      {
        title: 'למה כדאי לבחון את עצמכם',
        content: `ב[מחקר של רודיגר וקרפיקה (2006)](https://doi.org/10.1111/j.1467-9280.2006.01693.x) סטודנטים קראו טקסט שוב או נבחנו עליו. כעבור שבוע, מי שנבחנו זכרו הרבה יותר. התזמון חשוב: כשהמבחן הסופי נערך אחרי חמש דקות, דווקא הקריאה החוזרת הובילה. גם [במחקר על מילים בשפה זרה](https://doi.org/10.1126/science.1152408) מבחנים חוזרים שיפרו מאוד את הזכירה, והמשך לימוד של מילה שכבר נלמדה לא שיפר אותה.

טעות מועילה גם היא. [קורנל, הייס וביורק (2009)](https://doi.org/10.1037/a0015729) מצאו שניסיון לענות, טעות ואז חשיפה לתשובה הנכונה עזרו ללמידה יותר מקריאה של השאלה והתשובה יחד.

משחקי מילים מבקשים משהו דומה: לשלוף מילים מהזיכרון במקום לקרוא אותן מרשימה. המחקרים האלה לא בדקו משחקי מילים, ולכן זו סיבה טובה לנסות ולא הוכחה.`,
      },
      {
        title: 'מה זה אומר לכולנו',
        content: `לא חייבים לעמוד על במה. למדו את הצליל, האיות והמשמעות יחד, בחנו את עצמכם במקום רק לקרוא שוב, ובדקו את התשובה מיד. משחקי מילים מכסים היטב את חלק השליפה, אבל בדרך כלל משאירים בחוץ את המשמעות. מצאתם מילה במקרה? חפשו אותה במילון ואמרו אותה במשפט.

הצעה למורים: נסו משחק מילים קצר על זמן לפני בוחן אוצר המילים של יום שישי, ובקשו מכל תלמיד להגדיר שתי מילים שמצא. אם זה לא מתאים לכיתה, הפסדתם חמש דקות.`,
      },
    ],
    backToBlog: '← חזרה לבלוג',
    tryDaily: 'נסו את האתגר היומי',
    practice: 'תרגול איות לתלמידים',
  },
  sv: {
    title: 'Varför stavningstävlingar fungerar: Minnesforskning om ordförråd på elitnivå',
    subtitle: 'En 12-åring vann 50 000 dollar 2024 på att stava ord som de flesta vuxna aldrig använder. Vad säger minnesforskningen om att lära sig ord så väl, och vad kan vi andra låna?',
    category: 'Utbildning',
    readTime: '3 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel och ordförråd och skulle förmodligen stava fel på "krysantemum" i direktsänd tv.',
    sections: [
      {
        content: `Bruhat Soma var 12 år när han [vann Scripps National Spelling Bee 2024](https://www.npr.org/2024/05/31/g-s1-2050/scripps-national-spelling-bee-winner) i USA. Det avgjordes i en snabbrunda där han stavade 29 av 30 ord rätt på 90 sekunder, och priset var 50 000 dollar.

Arbetet bakom scenen är betydligt mindre spännande. [En studie av deltagare i tävlingen](https://doi.org/10.1177/1948550610385872) visade att det var ensamt pluggande och memorerande av ord som bäst förutsade resultatet, bättre än att bli förhörd av andra eller att läsa för nöjes skull.`,
      },
      {
        title: 'Ortografisk kartläggning: varför ord sitter kvar',
        content: `Läsforskaren Linnea Ehri använder begreppet [ortografisk kartläggning](https://doi.org/10.1080/10888438.2013.819356) för kopplingarna mellan bokstäver och ljud som binder ihop ett ords stavning, uttal och betydelse i minnet. Hennes forskning handlar om hur barn lär sig läsa och stava, men tanken känns igen av alla som har brottats med ett svårt ord.

Orddelar hjälper också. [En genomgång av 22 studier](https://doi.org/10.3102/0034654309359353), från förskolan till årskurs 8, fann att undervisning om prefix, suffix och rötter stärker läs- och skrivförmågan, särskilt ihop med annan läsundervisning.

Flashcards fungerar utmärkt så länge de innehåller mer än en rad bokstäver. Skriv till ursprung, betydelse och en exempelmening, så har du mer att hålla fast vid.`,
      },
      {
        title: 'Därför hjälper det att testa sig själv',
        content: `[Roediger och Karpicke (2006)](https://doi.org/10.1111/j.1467-9280.2006.01693.x) lät studenter antingen läsa om en text eller testas på den. En vecka senare mindes de som hade testats mycket mer. Tidpunkten spelar ändå roll: när sluttestet kom efter fem minuter låg omläsningen före. [En studie med ord på ett främmande språk](https://doi.org/10.1126/science.1152408) visade samma sak på sikt: upprepade test förbättrade minnet kraftigt, medan fortsatt pluggande av ord man redan kunde inte gjorde det.

Även fel svar kan vara till nytta. [Kornell, Hays och Bjork (2009)](https://doi.org/10.1037/a0015729) fann att den som försökte svara, hade fel och sedan fick se rätt svar lärde sig mer än den som bara läste fråga och svar tillsammans.

Ordspel bygger på något liknande: du hämtar ord ur minnet i stället för att läsa dem från en lista. Studierna undersökte inte ordspel, så se det som ett gott skäl att prova och inte som ett bevis.`,
      },
      {
        title: 'Vad det innebär för alla andra',
        content: `Du behöver ingen scen. Lär dig ljud, stavning och betydelse tillsammans, testa dig själv i stället för att bara läsa om, och kontrollera svaret direkt. Ordspel tränar framplockandet bra men hoppar oftast över betydelsen. Hittade du ett ord av en slump? Slå upp det och använd det i en mening.

Tips till lärare: prova ett kort ordspel på tid före fredagens glosförhör och be varje elev förklara två av orden de hittade. Passar det inte klassen har det kostat fem minuter.`,
      },
    ],
    backToBlog: '← Tillbaka till bloggen',
    tryDaily: 'Prova den dagliga utmaningen',
    practice: 'Stavningsövning för elever',
  },
  ja: {
    title: 'スペリングビーはなぜ効果的か：エリート語彙力の背後にある記憶科学',
    subtitle: '2024年、12歳の少年が、大人でもまず使わない単語を綴って5万ドルを獲得しました。ここまで単語を身につける方法について、記憶の研究は何を教えてくれるのでしょうか。',
    category: '教育',
    readTime: '3分で読める',
    authorName: 'Ohad Fisher',
    authorBio: 'LexiClashの創設者。ワードゲームと語彙について執筆。全国放送で「chrysanthemum（キク）」を綴れと言われたら、たぶん間違えます。',
    sections: [
      {
        content: `ブルハット・ソマさんは12歳のとき、[2024年のスクリップス全米スペリング大会で優勝しました](https://www.npr.org/2024/05/31/g-s1-2050/scripps-national-spelling-bee-winner)。決着は早綴り対決で、90秒間に30語中29語を正しく綴り、賞金5万ドルを手にしています。

舞台裏の練習はもっと地味です。[大会出場者を対象にした研究](https://doi.org/10.1177/1948550610385872)では、一人で単語を勉強して覚えることのほうが、人に出題してもらうことや楽しみのための読書よりも、大会での好成績と強く結びついていました。`,
      },
      {
        title: '正書法マッピング：単語が記憶に定着する仕組み',
        content: `読みの研究者リネア・エーリは、文字と音のつながりによって単語の綴り・発音・意味が記憶の中で結びつくことを[「正書法マッピング」](https://doi.org/10.1080/10888438.2013.819356)と呼んでいます。子どもが読み書きを覚える過程についての研究ですが、難しい単語に苦戦したことのある人なら納得できる考え方でしょう。

単語の部品を知ることも役立ちます。就学前から8年生（日本の中学2年生）までを対象にした[22件の研究のレビュー](https://doi.org/10.3102/0034654309359353)では、接頭辞・接尾辞・語根を教えると読み書きの力が伸び、ほかの読みの指導と組み合わせるとさらに効果がありました。

フラッシュカードも、文字の並びだけで終わらせなければ十分使えます。語源、意味、例文を書き足すと、思い出す手がかりが増えます。`,
      },
      {
        title: '自分をテストすると役に立つ理由',
        content: `[RoedigerとKarpicke（2006年）](https://doi.org/10.1111/j.1467-9280.2006.01693.x)の実験では、学生が文章を読み返すか、その内容についてテストを受けるかに分かれました。1週間後、テストを受けた学生のほうがずっと多く覚えていました。ただし時期によって違いがあります。5分後のテストでは、読み返した学生のほうが上でした。[外国語の単語を使った研究](https://doi.org/10.1126/science.1152408)でも、繰り返しテストすると後の記憶が大きく伸び、覚えた後に勉強し続けても伸びませんでした。

間違えることにも意味があります。[Kornell、Hays、Bjork（2009年）](https://doi.org/10.1037/a0015729)によると、答えようとして間違え、そのあと正解を見るほうが、問題と答えを一緒に読むだけより学習に役立ちました。

ワードゲームでも、リストを読む代わりに自分の記憶から単語を引き出します。これらの研究はワードゲームを調べたものではないので、証明ではなく、試してみる理由と考えてください。`,
      },
      {
        title: '私たちへの応用',
        content: `舞台に立つ必要はありません。音と綴りと意味をまとめて覚える。読み返すだけでなく自分をテストする。答えはすぐに確認する。ワードゲームは「思い出す」練習には向いていますが、意味までは教えてくれないことが多いものです。偶然見つけた単語は、辞書で調べて文の中で使ってみましょう。

先生方への提案です。金曜日の単語テストの前に、短い時間制限つきのワードゲームを入れ、見つけた単語のうち2つを説明してもらってはどうでしょう。クラスに合わなければ、失うのは5分だけです。`,
      },
    ],
    backToBlog: '← ブログに戻る',
    tryDaily: 'デイリーチャレンジを試す',
    practice: '生徒向けスペリング練習',
  },
  es: {
    title: 'Por Qué Funcionan los Concursos de Ortografía: La Ciencia del Vocabulario de Élite',
    subtitle: 'En 2024, un niño de 12 años ganó 50.000 dólares deletreando palabras que la mayoría de los adultos nunca usa. ¿Qué dice la investigación sobre cómo se memorizan palabras así, y qué podemos copiar?',
    category: 'Educación',
    readTime: '3 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras y vocabulario, y seguramente se equivocaría al deletrear "crisantemo" en la televisión nacional.',
    sections: [
      {
        content: `Bruhat Soma tenía 12 años cuando [ganó el Scripps National Spelling Bee de 2024](https://www.npr.org/2024/05/31/g-s1-2050/scripps-national-spelling-bee-winner), el concurso nacional de ortografía de Estados Unidos. Se decidió en un desempate rápido en el que deletreó bien 29 de 30 palabras en 90 segundos, y el premio fue de 50.000 dólares.

El trabajo que hay detrás es mucho menos vistoso. [Un estudio con participantes del concurso](https://doi.org/10.1177/1948550610385872) encontró que estudiar y memorizar palabras a solas predecía mejor los resultados que practicar con alguien que te pregunta o leer por placer.`,
      },
      {
        title: 'Mapeo ortográfico: cómo se fijan las palabras',
        content: `La investigadora de la lectura Linnea Ehri llama [mapeo ortográfico](https://doi.org/10.1080/10888438.2013.819356) a las conexiones entre letras y sonidos que unen en la memoria la escritura, la pronunciación y el significado de una palabra. Su trabajo describe cómo aprenden los niños a leer y escribir, pero la idea le sonará a cualquiera que se haya peleado con una palabra difícil.

Las partes de la palabra también ayudan. [Una revisión de 22 estudios](https://doi.org/10.3102/0034654309359353), desde preescolar hasta octavo grado, encontró que enseñar prefijos, sufijos y raíces favorece la lectura y la escritura, sobre todo cuando se combina con otra enseñanza de lectura.

Las tarjetas de vocabulario sirven, siempre que lleven algo más que una fila de letras. Añade el origen, el significado y una frase, y tendrás más de donde agarrarte.`,
      },
      {
        title: 'Por qué ayuda ponerse a prueba',
        content: `[Roediger y Karpicke (2006)](https://doi.org/10.1111/j.1467-9280.2006.01693.x) pidieron a unos estudiantes que releyeran un texto y a otros que hicieran pruebas de memoria sobre él. Una semana después, los que se habían examinado recordaban mucho más. Pero depende del momento: cuando la prueba final llegaba a los cinco minutos, releer iba por delante. [Un estudio con vocabulario extranjero](https://doi.org/10.1126/science.1152408) apuntó en la misma dirección: examinarse varias veces mejoró mucho el recuerdo posterior, y seguir estudiando una palabra ya aprendida no.

Equivocarse también sirve. [Kornell, Hays y Bjork (2009)](https://doi.org/10.1037/a0015729) encontraron que intentar responder, fallar y ver después la respuesta correcta ayudaba más que leer juntas la pregunta y la respuesta.

Los juegos de palabras piden algo parecido: sacar palabras de la memoria en lugar de leerlas en una lista. Estos estudios no analizaron juegos de palabras, así que tómalo como una buena razón para intentarlo, no como una demostración.`,
      },
      {
        title: 'Qué significa para el resto de nosotros',
        content: `No hace falta un escenario. Aprende a la vez el sonido, la escritura y el significado, ponte a prueba en lugar de solo releer y comprueba la respuesta enseguida. Los juegos de palabras trabajan bien la parte de recordar, pero suelen dejar fuera el significado. ¿Encontraste una palabra de casualidad? Búscala en el diccionario y úsala en una frase.

Sugerencia para docentes: prueba un juego de palabras corto y cronometrado antes del examen de vocabulario del viernes, y pide a cada alumno que defina dos de las palabras que encontró. Si no encaja con tu clase, habrás perdido cinco minutos.`,
      },
    ],
    backToBlog: '← Volver al blog',
    tryDaily: 'Prueba el desafío diario',
    practice: 'Práctica de ortografía para estudiantes',
  },
};
