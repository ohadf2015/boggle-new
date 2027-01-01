/**
 * Visible page text for /[locale]/lexiclash-vs-classpoint, in every locale.
 * Metadata (title, description, OG) is deliberately NOT here: it stays English
 * with a noindex on non-English locales (see page.tsx) and is SEO-frozen.
 */
import type { Locale } from '@/i18n/config';
import { resolveVsLocale } from '@/lib/seo/vsCommonCopy';
import type { VsFoilCopy } from '@/lib/seo/vsFoilCopy';

const common: Record<Locale, Pick<VsFoilCopy, 'sideHeading' | 'thFeature' | 'faqHeading'>> = {
  en: { sideHeading: 'Side-by-side', thFeature: 'Feature', faqHeading: 'FAQ' },
  he: { sideHeading: 'זה מול זה', thFeature: 'תכונה', faqHeading: 'שאלות נפוצות' },
  es: { sideHeading: 'Cara a cara', thFeature: 'Característica', faqHeading: 'Preguntas frecuentes' },
  sv: { sideHeading: 'Sida vid sida', thFeature: 'Funktion', faqHeading: 'Vanliga frågor' },
  ja: { sideHeading: '並べて比較', thFeature: '項目', faqHeading: 'よくある質問' },
  ru: { sideHeading: 'Сравнение', thFeature: 'Возможность', faqHeading: 'Частые вопросы' },
};

const pageCopy: Record<Locale, Omit<VsFoilCopy, 'sideHeading' | 'thFeature' | 'faqHeading'>> = {
  en: {
    eyebrow: "Compare · honesty foil",
    h1: "LexiClash vs ClassPoint Basic Free: 25 students, 5 activities per presentation",
    lede: "ClassPoint Basic Free lists **25 students per class**, **5 activities per presentation**, **5 activity types** and **3 saved classes** on the pricing page. Draggable objects are unlimited on every plan. Distinct from Socrative Free **5 Quizzes / 1 Room / 50**. LexiClash has no free teacher plan: 7 days free with a card, then $9 a month, for up to 50 students in a class game with miss→reteach Live — no ceiling of 25 students or 5 activities per presentation. Cite [classpoint.io/pricing](https://www.classpoint.io/pricing) and [ClassPoint schools & districts](https://www.classpoint.io/schools-districts).",
    thCompetitor: "ClassPoint Basic Free",
    rows: [
      ['Class / seat size', '✓ Up to 50 students per class game', 'Basic Free: 25 students per class'],
      ['Questions / activities', 'No cap on activities. 7 days free, then $9/mo', 'Basic Free: 5 activities per presentation'],
      ['Question / activity types', '✓ Word-formation modes (Boggle/Wheel/Anagram)', 'Basic Free: 5 activity types'],
      ['Saved classes / library', '✓ Unlimited classes + Live', 'Basic Free: 3 saved classes'],
      ['Draggable / interactive objects', '—', 'Unlimited draggable objects per slide, Basic included'],
      ['Vs Socrative Free foil', '—', 'Distinct from Socrative Free 5 Quizzes / 1 Room / 50'],
      ['Miss → reteach Live', '✓ Miss-gap → Live deep-link', 'In-PowerPoint questions; class reports on every plan'],
      ['No student signup', '✓ 6-character join code', 'Students join ClassPoint sessions'],
      ['Game / lesson type', 'Word-formation (Boggle/Wheel/Anagram)', 'PowerPoint interactive questions / gamification'],
      [
        'Evidence',
        '—',
        'classpoint.io/pricing (Basic: 25 students · 5 activities · 5 types · 3 classes)',
      ],
    ],
    footnote: '',
    faqs: [
      {
          q: "What is ClassPoint Basic Free's published cap?",
          a: 'ClassPoint pricing (classpoint.io/pricing, checked January 1, 2027) lists Basic Free with 25 students per class, 5 activities per presentation, 5 activity types and up to 3 saved classes, plus gamification with stars, levels, badges and a leaderboard. Draggable objects and the AI quiz generator are listed as unlimited on Basic. Distinct from Socrative Free 5 Quizzes / 1 Room / 50.',
      },
      {
          q: "How does LexiClash foil ClassPoint Basic Free's 25-student / 5-activity cap?",
          a: 'LexiClash runs a whole class (up to 50 students) with miss-gap → reteach Live: 7 days free with a card, then $9 a month, with no ceiling of 25 students or 5 activities per presentation. Distinct from Socrative Free 5/1/50, Wayground Basic 20 max, Wooclap Starter 5 active, Nearpod Silver 40-join, Blooket Starter ≤60, and Gimkit Pro-Exclusive 5.',
      },
      {
          q: 'Is LexiClash a PowerPoint add-in like ClassPoint?',
          a: 'Different category. ClassPoint is interactive questions / gamification inside PowerPoint with a free-plan ceiling on class size and activities per presentation. LexiClash is word-formation (Boggle-style grids, anagrams, word wheels) for vocabulary practice, with the whole class in one game, no PowerPoint install required.',
      },
      {
          q: 'Do students need accounts on LexiClash?',
          a: 'No. Students join with a 6-character code. Students always play free. Teachers get 7 days free with their class, then Teacher Pro is $9 a month. A card is needed to start, and you can cancel anytime.',
      },
    ],
    ctaStart: "Start a classroom game",
    related: [
      { label: "vs Socrative" },
      { label: "vs Wayground" },
      { label: "vs Kahoot" },
    ],
  },
  he: {
    eyebrow: 'השוואה כנה',
    h1: 'LexiClash מול ClassPoint Basic Free — 25 תלמידים ו-5 פעילויות במצגת',
    lede: 'בעמוד התמחור של ClassPoint מופיעים ב-Basic Free **25 תלמידים בכיתה**, **5 פעילויות במצגת**, **5 סוגי פעילויות** ו-**3 כיתות שמורות**. אובייקטים לגרירה הם ללא הגבלה בכל התוכניות. שונה מ-Socrative Free עם **5 חידונים / חדר אחד / 50**. ב-LexiClash אין תוכנית מורים חינמית: 7 ימים חינם עם כרטיס, ואז $9 לחודש, עם עד 50 תלמידים במשחק כיתתי וחזרה חיה על הטעויות — בלי תקרה של 25 תלמידים או 5 פעילויות במצגת. מקורות: [classpoint.io/pricing](https://www.classpoint.io/pricing) ו-[ClassPoint לבתי ספר ומחוזות](https://www.classpoint.io/schools-districts).',
    thCompetitor: 'ClassPoint Basic Free',
    rows: [
      ['גודל כיתה / מקומות', '✓ עד 50 תלמידים במשחק כיתתי', 'Basic Free: 25 תלמידים בכיתה'],
      ['שאלות / פעילויות', 'בלי תקרה על מספר הפעילויות. 7 ימים חינם, ואז $9 לחודש', 'Basic Free: 5 פעילויות במצגת'],
      ['סוגי שאלות / פעילויות', '✓ מצבי יצירת מילים (Boggle / גלגל / אנגרמות)', 'Basic Free: 5 סוגי פעילויות'],
      ['כיתות שמורות / ספרייה', '✓ כיתות ללא הגבלה + משחק חי', 'Basic Free: 3 כיתות שמורות'],
      ['אובייקטים הניתנים לגרירה / אינטראקטיביים', '—', 'אובייקטים לגרירה ללא הגבלה בכל שקופית, גם ב-Basic'],
      ['הבדל מ-Socrative Free', '—', 'שונה מ-Socrative Free עם 5 חידונים / חדר אחד / 50'],
      ['מטעויות לחזרה חיה', '✓ מילים שהוחמצו מובילות בקישור ישיר למשחק חי', 'שאלות בתוך PowerPoint; דוחות כיתה בכל תוכנית'],
      ['בלי הרשמת תלמידים', '✓ קוד הצטרפות של 6 תווים', 'התלמידים מצטרפים למפגשי ClassPoint'],
      ['סוג המשחק / השיעור', 'יצירת מילים (Boggle / גלגל / אנגרמות)', 'שאלות אינטראקטיביות / משחוק בתוך PowerPoint'],
      ['מקור', '—', 'classpoint.io/pricing (Basic: 25 תלמידים · 5 פעילויות · 5 סוגים · 3 כיתות)'],
    ],
    footnote: '',
    faqs: [
      { q: 'מהי המגבלה שמפרסם ClassPoint Basic Free?', a: 'בעמוד התמחור של ClassPoint (classpoint.io/pricing, נבדק ב-1 בינואר 2027) מופיעים ב-Basic Free: 25 תלמידים בכיתה, 5 פעילויות במצגת, 5 סוגי פעילויות ועד 3 כיתות שמורות, וגם משחוק עם כוכבים, רמות, תגים וטבלת מובילים. אובייקטים לגרירה ומחולל חידוני ה-AI מופיעים ב-Basic ללא הגבלה. שונה מ-Socrative Free עם 5 חידונים / חדר אחד / 50.' },
      { q: 'איך LexiClash מתמודד עם המגבלה של 25 תלמידים / 5 פעילויות ב-ClassPoint Basic Free?', a: 'LexiClash מפעיל כיתה שלמה (עד 50 תלמידים) עם חזרה חיה על הטעויות: 7 ימים חינם עם כרטיס, ואז $9 לחודש, בלי תקרה של 25 תלמידים או 5 פעילויות במצגת. שונה מ-Socrative Free (5 / 1 / 50), Wayground Basic (20 מקסימום), Wooclap Starter (5 פעילים), Nearpod Silver (40 הצטרפויות), Blooket Starter (עד 60) ו-Gimkit במצבי Pro בלבד (5).' },
      { q: 'האם LexiClash הוא תוסף ל-PowerPoint כמו ClassPoint?', a: 'זו קטגוריה אחרת. ClassPoint הוא שאלות אינטראקטיביות ומשחוק בתוך PowerPoint, עם תקרה חינמית של גודל כיתה ושל פעילויות במצגת. LexiClash הוא יצירת מילים (רשתות בסגנון Boggle, אנגרמות, גלגלי מילים) לתרגול אוצר מילים, עם כל הכיתה במשחק אחד, בלי להתקין PowerPoint.' },
      { q: 'האם תלמידים צריכים חשבון ב-LexiClash?', a: 'לא. התלמידים מצטרפים עם קוד של 6 תווים. תלמידים תמיד משחקים בחינם. מורים מקבלים 7 ימים חינם עם הכיתה, ואחר כך Teacher Pro עולה $9 לחודש. כדי להתחיל נדרש כרטיס, ואפשר לבטל בכל עת.' },
    ],
    ctaStart: 'התחילו משחק כיתתי',
    related: [{ label: 'מול Socrative' }, { label: 'מול Wayground' }, { label: 'מול Kahoot' }],
  },

  es: {
    eyebrow: 'Comparativa honesta',
    h1: 'LexiClash vs ClassPoint Basic Free: 25 estudiantes y 5 actividades por presentación',
    lede: 'La página de precios de ClassPoint indica para Basic Free **25 estudiantes por clase**, **5 actividades por presentación**, **5 tipos de actividad** y **3 clases guardadas**. Los objetos arrastrables son ilimitados en todos los planes. No es lo mismo que Socrative Free, con **5 cuestionarios / 1 sala / 50**. LexiClash no tiene plan docente gratuito: 7 días gratis con tarjeta y después $9 al mes, con hasta 50 estudiantes en una partida de clase y repaso en vivo de los fallos, sin el techo de 25 estudiantes ni de 5 actividades por presentación. Fuentes: [classpoint.io/pricing](https://www.classpoint.io/pricing) y [ClassPoint para escuelas y distritos](https://www.classpoint.io/schools-districts).',
    thCompetitor: 'ClassPoint Basic Free',
    rows: [
      ['Tamaño de clase / plazas', '✓ Hasta 50 estudiantes por partida de clase', 'Basic Free: 25 estudiantes por clase'],
      ['Preguntas / actividades', 'Sin límite de actividades. 7 días gratis, después $9/mes', 'Basic Free: 5 actividades por presentación'],
      ['Tipos de pregunta / actividad', '✓ Modos de formar palabras (Boggle/Rueda/Anagramas)', 'Basic Free: 5 tipos de actividad'],
      ['Clases guardadas / biblioteca', '✓ Clases ilimitadas + partida en vivo', 'Basic Free: 3 clases guardadas'],
      ['Objetos arrastrables / interactivos', '—', 'Objetos arrastrables ilimitados por diapositiva, también en Basic'],
      ['Diferencia con Socrative Free', '—', 'No es lo mismo que Socrative Free: 5 cuestionarios / 1 sala / 50'],
      ['De los fallos al repaso en vivo', '✓ Los fallos llevan directamente a una partida en vivo', 'Preguntas dentro de PowerPoint; informes de clase en todos los planes'],
      ['Sin registro del alumnado', '✓ Código de acceso de 6 caracteres', 'El alumnado se une a las sesiones de ClassPoint'],
      ['Tipo de juego / lección', 'Formación de palabras (Boggle/Rueda/Anagramas)', 'Preguntas interactivas / gamificación dentro de PowerPoint'],
      ['Fuente', '—', 'classpoint.io/pricing (Basic: 25 estudiantes · 5 actividades · 5 tipos · 3 clases)'],
    ],
    footnote: '',
    faqs: [
      { q: '¿Cuál es el límite que publica ClassPoint Basic Free?', a: 'La página de precios de ClassPoint (classpoint.io/pricing, comprobada el 1 de enero de 2027) indica para Basic Free: 25 estudiantes por clase, 5 actividades por presentación, 5 tipos de actividad y hasta 3 clases guardadas, además de gamificación con estrellas, niveles, insignias y clasificación. Los objetos arrastrables y el generador de cuestionarios con IA figuran como ilimitados en Basic. No es lo mismo que Socrative Free, con 5 cuestionarios / 1 sala / 50.' },
      { q: '¿Cómo responde LexiClash al límite de 25 estudiantes / 5 actividades de ClassPoint Basic Free?', a: 'LexiClash reúne a una clase entera (hasta 50 estudiantes) con repaso en vivo de los fallos: 7 días gratis con tarjeta y después $9 al mes, sin un techo de 25 estudiantes ni de 5 actividades por presentación. No es lo mismo que Socrative Free (5 / 1 / 50), Wayground Basic (20 como máximo), Wooclap Starter (5 activos), Nearpod Silver (40 accesos), Blooket Starter (hasta 60) o Gimkit con modos solo Pro (5).' },
      { q: '¿Es LexiClash un complemento de PowerPoint como ClassPoint?', a: 'Es otra categoría. ClassPoint es preguntas interactivas y gamificación dentro de PowerPoint, con un techo gratuito de tamaño de clase y de actividades por presentación. LexiClash es un juego de formar palabras (cuadrículas estilo Boggle, anagramas, ruedas de palabras) para practicar vocabulario, con toda la clase en una misma partida, sin instalar PowerPoint.' },
      { q: '¿Necesita el alumnado cuentas en LexiClash?', a: 'No. El alumnado se une con un código de 6 caracteres. El alumnado siempre juega gratis. Los docentes tienen 7 días gratis con su clase y después Teacher Pro cuesta $9 al mes. Se pide tarjeta para empezar y puedes cancelar cuando quieras.' },
    ],
    ctaStart: 'Empezar una partida de clase',
    related: [{ label: 'vs Socrative' }, { label: 'vs Wayground' }, { label: 'vs Kahoot' }],
  },

  sv: {
    eyebrow: 'Ärlig jämförelse',
    h1: 'LexiClash vs ClassPoint Basic Free — 25 elever och 5 aktiviteter per presentation',
    lede: 'ClassPoints prissida anger för Basic Free **25 elever per klass**, **5 aktiviteter per presentation**, **5 aktivitetstyper** och **3 sparade klasser**. Dragbara objekt är obegränsade i alla planer. Skiljer sig från Socrative Free med **5 quiz / 1 rum / 50**. LexiClash har ingen gratis lärarplan: 7 dagar gratis med kort, sedan $9 i månaden, med upp till 50 elever i ett klasspel och live-repetition av missar — inget tak på 25 elever eller 5 aktiviteter per presentation. Källor: [classpoint.io/pricing](https://www.classpoint.io/pricing) och [ClassPoint för skolor och distrikt](https://www.classpoint.io/schools-districts).',
    thCompetitor: 'ClassPoint Basic Free',
    rows: [
      ['Klassstorlek / platser', '✓ Upp till 50 elever per klasspel', 'Basic Free: 25 elever per klass'],
      ['Frågor / aktiviteter', 'Inget tak på antalet aktiviteter. 7 dagar gratis, sedan $9/mån', 'Basic Free: 5 aktiviteter per presentation'],
      ['Fråge- / aktivitetstyper', '✓ Ordbildningslägen (Boggle/Hjul/Anagram)', 'Basic Free: 5 aktivitetstyper'],
      ['Sparade klasser / bibliotek', '✓ Obegränsat antal klasser + liveläge', 'Basic Free: 3 sparade klasser'],
      ['Dragbara / interaktiva objekt', '—', 'Obegränsat antal dragbara objekt per bild, även i Basic'],
      ['Skillnad mot Socrative Free', '—', 'Skiljer sig från Socrative Free med 5 quiz / 1 rum / 50'],
      ['Från missar till live-repetition', '✓ Missar leder direkt till ett liveläge', 'Frågor i PowerPoint; klassrapporter i alla planer'],
      ['Ingen elevregistrering', '✓ Anslutningskod med 6 tecken', 'Eleverna går med i ClassPoint-sessioner'],
      ['Speltyp / lektionstyp', 'Ordbildning (Boggle/Hjul/Anagram)', 'Interaktiva frågor / spelifiering i PowerPoint'],
      ['Källa', '—', 'classpoint.io/pricing (Basic: 25 elever · 5 aktiviteter · 5 typer · 3 klasser)'],
    ],
    footnote: '',
    faqs: [
      { q: 'Vilken gräns publicerar ClassPoint Basic Free?', a: 'ClassPoints prissida (classpoint.io/pricing, kontrollerad 1 januari 2027) anger för Basic Free: 25 elever per klass, 5 aktiviteter per presentation, 5 aktivitetstyper och upp till 3 sparade klasser, plus spelifiering med stjärnor, nivåer, märken och topplista. Dragbara objekt och AI-quizgeneratorn anges som obegränsade i Basic. Skiljer sig från Socrative Free med 5 quiz / 1 rum / 50.' },
      { q: 'Hur svarar LexiClash på gränsen på 25 elever / 5 aktiviteter i ClassPoint Basic Free?', a: 'LexiClash kör en hel klass (upp till 50 elever) med live-repetition av missar: 7 dagar gratis med kort, sedan $9 i månaden, utan ett tak på 25 elever eller 5 aktiviteter per presentation. Skiljer sig från Socrative Free (5 / 1 / 50), Wayground Basic (högst 20), Wooclap Starter (5 aktiva), Nearpod Silver (40 anslutningar), Blooket Starter (upp till 60) och Gimkit med lägen enbart för Pro (5).' },
      { q: 'Är LexiClash ett PowerPoint-tillägg som ClassPoint?', a: 'Det är en annan kategori. ClassPoint är interaktiva frågor och spelifiering i PowerPoint, med ett gratistak för klasstorlek och aktiviteter per presentation. LexiClash är ordbildning (rutnät i Boggle-stil, anagram, ordhjul) för ordförrådsträning, med hela klassen i samma spel, utan PowerPoint-installation.' },
      { q: 'Behöver eleverna konton i LexiClash?', a: 'Nej. Eleverna går med med en kod på 6 tecken. Eleverna spelar alltid gratis. Lärare får 7 dagar gratis med sin klass, sedan kostar Teacher Pro $9 i månaden. Kort krävs för att börja och du kan avsluta när du vill.' },
    ],
    ctaStart: 'Starta ett klassrumsspel',
    related: [{ label: 'vs Socrative' }, { label: 'vs Wayground' }, { label: 'vs Kahoot' }],
  },

  ja: {
    eyebrow: '正直な比較',
    h1: 'LexiClash と ClassPoint Basic Free の比較：1クラス25人、1プレゼン5アクティビティの上限',
    lede: 'ClassPointの料金ページでは、Basic Freeは**1クラス25人**、**1プレゼンにつき5アクティビティ**、**5種類のアクティビティ**、**保存できるクラス3つ**とされています。ドラッグできるオブジェクトは全プランで無制限です。**5クイズ／1ルーム／50人**のSocrative Freeとは異なります。LexiClashに先生向けの無料プランはありません。カード登録で7日間無料、その後は月$9で、クラスゲームに最大50人が参加でき、ミスをそのままライブ復習につなげます。1クラス25人、1プレゼン5アクティビティという上限はありません。出典：[classpoint.io/pricing](https://www.classpoint.io/pricing)、[学校・学区向けClassPoint](https://www.classpoint.io/schools-districts)',
    thCompetitor: 'ClassPoint Basic Free',
    rows: [
      ['クラス人数', '✓ クラスゲーム1回につき最大50人', 'Basic Free：1クラス25人'],
      ['問題数・活動数', 'アクティビティ数の上限なし。7日間無料、その後は月$9', 'Basic Free：1プレゼンにつき5アクティビティ'],
      ['問題・活動の種類', '✓ 単語づくりモード（Boggle／ホイール／アナグラム）', 'Basic Free：アクティビティ5種類'],
      ['保存できるクラス・ライブラリ', '✓ クラス数無制限＋ライブ対戦', 'Basic Free：保存できるクラス3つ'],
      ['ドラッグできる・インタラクティブなオブジェクト', '—', 'ドラッグできるオブジェクトはBasicでもスライドごとに無制限'],
      ['Socrative Freeとの違い', '—', '5クイズ／1ルーム／50人のSocrative Freeとは異なる'],
      ['ミスからライブ復習へ', '✓ ミスから直接ライブ対戦へ', 'PowerPoint内の問題。クラスレポートは全プランで利用可'],
      ['生徒の登録不要', '✓ 6文字の参加コード', '生徒はClassPointのセッションに参加'],
      ['ゲーム・授業の種類', '単語づくり（Boggle／ホイール／アナグラム）', 'PowerPoint内のインタラクティブな問題・ゲーム要素'],
      ['出典', '—', 'classpoint.io/pricing（Basic：25人・5アクティビティ・5種類・3クラス）'],
    ],
    footnote: '',
    faqs: [
      { q: 'ClassPoint Basic Freeが公表している上限は何ですか？', a: 'ClassPointの料金ページ（classpoint.io/pricing、2027年1月1日確認）では、Basic Freeは1クラス25人、1プレゼンにつき5アクティビティ、アクティビティ5種類、保存できるクラスは3つまでで、スター、レベル、バッジ、ランキングのゲーム要素も使えます。ドラッグできるオブジェクトとAIクイズ作成は、Basicでも無制限と書かれています。5クイズ／1ルーム／50人のSocrative Freeとは異なります。' },
      { q: 'ClassPoint Basic Freeの25人・5アクティビティの上限に、LexiClashはどう対応しますか？', a: 'LexiClashは、クラス全体（最大50人）をミスのライブ復習つきで動かします。カード登録で7日間無料、その後は月$9で、1クラス25人、1プレゼン5アクティビティという上限はありません。Socrative Free（5／1／50）、Wayground Basic（最大20）、Wooclap Starter（有効5つ）、Nearpod Silver（40人まで参加）、Blooket Starter（60人まで）、Pro限定モードのGimkit（5）とは異なります。' },
      { q: 'LexiClashは、ClassPointのようなPowerPointのアドインですか？', a: '種類が違います。ClassPointはPowerPoint内のインタラクティブな問題とゲーム要素で、無料プランではクラス人数とプレゼンごとのアクティビティ数に上限があります。LexiClashは語彙練習のための単語づくりゲーム（Boggle風のマス目、アナグラム、ワードホイール）で、クラス全員が1つのゲームに参加でき、PowerPointのインストールも不要です。' },
      { q: 'LexiClashで生徒はアカウントが必要ですか？', a: 'いいえ。生徒は6文字のコードで参加します。生徒はいつでも無料で遊べます。先生はクラスで7日間無料、その後はTeacher Proが月$9です。開始にはカード登録が必要で、いつでも解約できます。' },
    ],
    ctaStart: 'クラス用ゲームを始める',
    related: [{ label: 'Socrativeとの比較' }, { label: 'Waygroundとの比較' }, { label: 'Kahootとの比較' }],
  },

  ru: {
    eyebrow: 'Честное сравнение',
    h1: 'LexiClash и ClassPoint Basic Free: 25 учеников и 5 активностей на презентацию',
    lede: 'На странице цен ClassPoint для Basic Free указаны **25 учеников в классе**, **5 активностей на презентацию**, **5 типов активностей** и **3 сохранённых класса**. Перетаскиваемые объекты не ограничены ни на одном тарифе. Это не то же самое, что Socrative Free: **5 викторин / 1 комната / 50**. У LexiClash нет бесплатного плана для учителя: 7 дней бесплатно с картой, затем $9 в месяц. До 50 учеников в игре с классом, живое повторение ошибок и никакого потолка в 25 учеников или 5 активностей на презентацию. Источники: [classpoint.io/pricing](https://www.classpoint.io/pricing) и [ClassPoint для школ и округов](https://www.classpoint.io/schools-districts).',
    thCompetitor: 'ClassPoint Basic Free',
    rows: [
      ['Размер класса / места', '✓ До 50 учеников в игре с классом', 'Basic Free: 25 учеников в классе'],
      ['Вопросы / активности', 'Без лимита на число активностей. 7 дней бесплатно, затем $9/мес.', 'Basic Free: 5 активностей на презентацию'],
      ['Типы вопросов / активностей', '✓ Режимы составления слов (Boggle / колесо / анаграммы)', 'Basic Free: 5 типов активностей'],
      ['Сохранённые классы / библиотека', '✓ Неограниченное число классов + живая игра', 'Basic Free: 3 сохранённых класса'],
      ['Перетаскиваемые / интерактивные объекты', '—', 'Перетаскиваемые объекты без ограничений на каждом слайде, в том числе в Basic'],
      ['Отличие от Socrative Free', '—', 'Не то же самое, что Socrative Free: 5 викторин / 1 комната / 50'],
      ['От ошибок к живому повторению', '✓ Ошибки напрямую ведут в живую игру', 'Вопросы внутри PowerPoint; отчёты по классу на всех тарифах'],
      ['Без регистрации учеников', '✓ Код входа из 6 символов', 'Ученики присоединяются к сессиям ClassPoint'],
      ['Тип игры / урока', 'Составление слов (Boggle / колесо / анаграммы)', 'Интерактивные вопросы / геймификация внутри PowerPoint'],
      ['Источник', '—', 'classpoint.io/pricing (Basic: 25 учеников · 5 активностей · 5 типов · 3 класса)'],
    ],
    footnote: '',
    faqs: [
      { q: 'Какой лимит заявляет ClassPoint Basic Free?', a: 'На странице цен ClassPoint (classpoint.io/pricing, проверено 1 января 2027 года) для Basic Free указано: 25 учеников в классе, 5 активностей на презентацию, 5 типов активностей и до 3 сохранённых классов, а также геймификация со звёздами, уровнями, значками и таблицей лидеров. Перетаскиваемые объекты и генератор викторин на ИИ в Basic указаны как безлимитные. Это не то же самое, что Socrative Free: 5 викторин / 1 комната / 50.' },
      { q: 'Как LexiClash отвечает на лимит в 25 учеников / 5 активностей в ClassPoint Basic Free?', a: 'LexiClash запускает целый класс (до 50 учеников) с живым повторением ошибок: 7 дней бесплатно с картой, затем $9 в месяц, без потолка в 25 учеников и 5 активностей на презентацию. Это не то же самое, что Socrative Free (5 / 1 / 50), Wayground Basic (максимум 20), Wooclap Starter (5 активных), Nearpod Silver (40 подключений), Blooket Starter (до 60) и Gimkit с режимами только для Pro (5).' },
      { q: 'Является ли LexiClash дополнением к PowerPoint, как ClassPoint?', a: 'Это другая категория. ClassPoint — интерактивные вопросы и геймификация внутри PowerPoint, с бесплатным потолком по размеру класса и числу активностей на презентацию. LexiClash же игра на составление слов (сетки в стиле Boggle, анаграммы, колёса слов) для практики словарного запаса, где весь класс играет вместе, без установки PowerPoint.' },
      { q: 'Нужны ли ученикам аккаунты в LexiClash?', a: 'Нет. Ученики подключаются по коду из 6 символов. Ученики всегда играют бесплатно. Учитель получает 7 бесплатных дней с классом, затем Teacher Pro стоит $9 в месяц. Для начала нужна карта, отменить можно в любой момент.' },
    ],
    ctaStart: 'Начать игру для класса',
    related: [{ label: 'и Socrative' }, { label: 'и Wayground' }, { label: 'и Kahoot' }],
  },
};

export const copies: Record<Locale, VsFoilCopy> = Object.fromEntries(
  (Object.keys(pageCopy) as Locale[]).map((l) => [l, { ...common[l], ...pageCopy[l] }]),
) as Record<Locale, VsFoilCopy>;

export { resolveVsLocale };
