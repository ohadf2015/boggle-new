/**
 * Visible page text for /[locale]/lexiclash-vs-wooclap, in every locale.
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
    h1: "LexiClash vs Wooclap Starter: 5 active questions in 30 days",
    lede: "Wooclap Starter is free up to **5 active questions**; more than 5 active in **30 days** prompts an upgrade. Active = **3+ responses from unique participants**. The education pricing page lists **5 questions per month** and **Unlimited participants**. LexiClash has no free teacher plan: 7 days free with a card, then $9 a month, **without an active-question meter**. Cite [Wooclap Help (pricing, November 18, 2026)](https://docs.wooclap.com/en/articles/14402104-what-is-wooclap-s-pricing) and [wooclap.com pricing-education](https://www.wooclap.com/en/pricing/pricing-education/).",
    thCompetitor: "Wooclap Starter",
    rows: [
      ['Question / activity model', 'No active-question meter. 7 days free, then $9/mo', 'Starter: up to 5 active questions / 30 days'],
      ['What counts as “active”', '—', '3+ responses from unique participants in one event'],
      ['Pricing page Starter row', '—', '5 questions per month · Unlimited participants'],
      ['Participant cap', 'Up to 50 students per class game', 'Unlimited participants on every plan (Help)'],
      ['Miss → reteach Live', '✓ Miss-gap → Live deep-link', 'Session results (export gated on paid plans)'],
      ['No student signup', '✓ 6-character join code', 'Audience joins Wooclap events'],
      ['Game / lesson type', 'Word-formation (Boggle/Wheel/Anagram)', 'Interactive presentations / polls / quizzes'],
      [
        'Evidence',
        '—',
        'docs…/14402104 (November 18, 2026) + wooclap.com/…/pricing-education',
      ],
    ],
    footnote: '',
    faqs: [
      {
          q: "What is Wooclap Starter's free question limit?",
          a: 'Wooclap Help (docs.wooclap.com/en/articles/14402104, dated November 18, 2026, checked January 1, 2027): Starter is free and lets you present up to 5 active questions. A question becomes active when it receives 3 or more responses from unique participants in a single event. If you present more than 5 active questions in 30 days, you are prompted to upgrade. The education pricing page lists “5 questions per month” and “Unlimited participants” on Starter. On participants, Wooclap has the higher ceiling: Help says every plan can present to an unlimited number.',
      },
      {
          q: "How does LexiClash foil Wooclap Starter's 5 active / 30d meter?",
          a: 'LexiClash class games have no active-question meter, so nothing stops after 5 questions in 30 days. Wooclap takes more people at once: LexiClash seats up to 50 students in a class game. Distinct from Nearpod Silver 40-join, Blooket Starter, Gimkit Pro-Exclusive, Wayground, and Kahoot Go Free.',
      },
      {
          q: 'Is LexiClash a live-polling tool like Wooclap?',
          a: 'Different category. Wooclap is interactive presentations / polls / quizzes with a Starter active-question counter. LexiClash is word-formation (Boggle-style grids, anagrams, word wheels) for vocabulary practice, with the whole class in one game.',
      },
      {
          q: 'Do students need accounts on LexiClash?',
          a: 'No. Students join with a 6-character code. Students always play free. Teachers get 7 days free with their class, then Teacher Pro is $9 a month. A card is needed to start, and you can cancel anytime.',
      },
    ],
    ctaStart: "Start a classroom game",
    related: [
      { label: "vs Mentimeter" },
      { label: "vs Nearpod" },
      { label: "vs Kahoot" },
    ],
  },
  he: {
    eyebrow: 'השוואה כנה',
    h1: 'LexiClash מול Wooclap Starter — 5 שאלות פעילות ב-30 יום',
    lede: 'Wooclap Starter חינמי עד **5 שאלות פעילות**; יותר מ-5 שאלות פעילות ב-**30 יום** מביא להצעת שדרוג. שאלה פעילה היא כזו שקיבלה **3 תשובות ויותר ממשתתפים שונים**. בעמוד התמחור לחינוך מופיעות **5 שאלות בחודש** ו-**משתתפים ללא הגבלה**. ב-LexiClash אין תוכנית מורים חינמית: 7 ימים חינם עם כרטיס, ואז $9 לחודש, **בלי מונה שאלות פעילות**. מקורות: [מרכז העזרה של Wooclap (תמחור, 18 בנובמבר 2026)](https://docs.wooclap.com/en/articles/14402104-what-is-wooclap-s-pricing) ו-[wooclap.com pricing-education](https://www.wooclap.com/en/pricing/pricing-education/).',
    thCompetitor: 'Wooclap Starter',
    rows: [
      ['מודל שאלות / פעילויות', 'בלי מונה שאלות פעילות. 7 ימים חינם, ואז $9 לחודש', 'Starter: עד 5 שאלות פעילות ב-30 יום'],
      ['מה נחשב "פעילה"', '—', '3 תשובות ויותר ממשתתפים שונים באירוע אחד'],
      ['שורת Starter בעמוד התמחור', '—', '5 שאלות בחודש · משתתפים ללא הגבלה'],
      ['תקרת משתתפים', 'עד 50 תלמידים במשחק כיתתי', 'משתתפים ללא הגבלה בכל תוכנית (מרכז העזרה)'],
      ['מטעויות לחזרה חיה', '✓ מילים שהוחמצו מובילות בקישור ישיר למשחק חי', 'תוצאות מפגש (ייצוא רק בתוכניות בתשלום)'],
      ['בלי הרשמת תלמידים', '✓ קוד הצטרפות של 6 תווים', 'הקהל מצטרף לאירועי Wooclap'],
      ['סוג המשחק / השיעור', 'יצירת מילים (Boggle / גלגל / אנגרמות)', 'מצגות אינטראקטיביות / סקרים / חידונים'],
      ['מקור', '—', 'docs…/14402104 (18 בנובמבר 2026) + wooclap.com/…/pricing-education'],
    ],
    footnote: '',
    faqs: [
      { q: 'מהי מגבלת השאלות החינמית של Wooclap Starter?', a: 'מרכז העזרה של Wooclap (docs.wooclap.com/en/articles/14402104, מ-18 בנובמבר 2026, נבדק ב-1 בינואר 2027): Starter חינמי ומאפשר להציג עד 5 שאלות פעילות. שאלה הופכת לפעילה כשהיא מקבלת 3 תשובות ויותר ממשתתפים שונים באירוע אחד. אם מציגים יותר מ-5 שאלות פעילות ב-30 יום, מוצע שדרוג. בעמוד התמחור לחינוך מופיעות ב-Starter "5 שאלות בחודש" ו"משתתפים ללא הגבלה". במספר המשתתפים Wooclap גדול יותר: לפי מרכז העזרה, בכל תוכנית אפשר להציג למספר משתתפים לא מוגבל.' },
      { q: 'איך LexiClash מתמודד עם מונה 5 השאלות הפעילות ב-30 יום של Wooclap Starter?', a: 'במשחקי הכיתה של LexiClash אין מונה שאלות פעילות, כך ששום דבר לא נעצר אחרי 5 שאלות ב-30 יום. Wooclap מכיל יותר אנשים בבת אחת: ב-LexiClash יש מקום לעד 50 תלמידים במשחק כיתתי. שונה מ-Nearpod Silver (40 הצטרפויות), Blooket Starter, Gimkit במצבי Pro בלבד, Wayground ו-Kahoot Go Free.' },
      { q: 'האם LexiClash הוא כלי סקרים חיים כמו Wooclap?', a: 'זו קטגוריה אחרת. Wooclap הוא מצגות אינטראקטיביות, סקרים וחידונים, עם מונה שאלות פעילות ב-Starter. LexiClash הוא יצירת מילים (רשתות בסגנון Boggle, אנגרמות, גלגלי מילים) לתרגול אוצר מילים, עם כל הכיתה במשחק אחד.' },
      { q: 'האם תלמידים צריכים חשבון ב-LexiClash?', a: 'לא. התלמידים מצטרפים עם קוד של 6 תווים. תלמידים תמיד משחקים בחינם. מורים מקבלים 7 ימים חינם עם הכיתה, ואחר כך Teacher Pro עולה $9 לחודש. כדי להתחיל נדרש כרטיס, ואפשר לבטל בכל עת.' },
    ],
    ctaStart: 'התחילו משחק כיתתי',
    related: [{ label: 'מול Mentimeter' }, { label: 'מול Nearpod' }, { label: 'מול Kahoot' }],
  },

  es: {
    eyebrow: 'Comparativa honesta',
    h1: 'LexiClash vs Wooclap Starter: 5 preguntas activas en 30 días',
    lede: 'Wooclap Starter es gratis hasta **5 preguntas activas**; si presentas más de 5 preguntas activas en **30 días**, te piden mejorar el plan. Una pregunta está activa cuando recibe **3 o más respuestas de participantes distintos**. La página de precios para educación indica **5 preguntas al mes** y **participantes ilimitados**. LexiClash no tiene plan docente gratuito: 7 días gratis con tarjeta y después $9 al mes, **sin contador de preguntas activas**. Fuentes: [Ayuda de Wooclap (precios, 18 de noviembre de 2026)](https://docs.wooclap.com/en/articles/14402104-what-is-wooclap-s-pricing) y [wooclap.com pricing-education](https://www.wooclap.com/en/pricing/pricing-education/).',
    thCompetitor: 'Wooclap Starter',
    rows: [
      ['Modelo de preguntas / actividades', 'Sin contador de preguntas activas. 7 días gratis, después $9/mes', 'Starter: hasta 5 preguntas activas en 30 días'],
      ['Qué cuenta como «activa»', '—', '3 o más respuestas de participantes distintos en un mismo evento'],
      ['Fila Starter de la página de precios', '—', '5 preguntas al mes · participantes ilimitados'],
      ['Tope de participantes', 'Hasta 50 estudiantes por partida de clase', 'Participantes ilimitados en todos los planes (ayuda)'],
      ['De los fallos al repaso en vivo', '✓ Los fallos llevan directamente a una partida en vivo', 'Resultados de la sesión (exportación solo en planes de pago)'],
      ['Sin registro del alumnado', '✓ Código de acceso de 6 caracteres', 'El público se une a los eventos de Wooclap'],
      ['Tipo de juego / lección', 'Formación de palabras (Boggle/Rueda/Anagramas)', 'Presentaciones interactivas / encuestas / cuestionarios'],
      ['Fuente', '—', 'docs…/14402104 (18 de noviembre de 2026) + wooclap.com/…/pricing-education'],
    ],
    footnote: '',
    faqs: [
      { q: '¿Cuál es el límite gratuito de preguntas de Wooclap Starter?', a: 'Ayuda de Wooclap (docs.wooclap.com/en/articles/14402104, del 18 de noviembre de 2026, comprobada el 1 de enero de 2027): Starter es gratis y permite presentar hasta 5 preguntas activas. Una pregunta se vuelve activa cuando recibe 3 o más respuestas de participantes distintos en un mismo evento. Si presentas más de 5 preguntas activas en 30 días, te invitan a mejorar el plan. La página de precios para educación indica en Starter «5 preguntas al mes» y «participantes ilimitados». En participantes, Wooclap llega más lejos: según su ayuda, todos los planes admiten un número ilimitado.' },
      { q: '¿Cómo responde LexiClash al contador de 5 preguntas activas en 30 días de Wooclap Starter?', a: 'Las partidas de clase de LexiClash no tienen contador de preguntas activas, así que nada se detiene tras 5 preguntas en 30 días. Wooclap admite a más personas a la vez: en una partida de clase de LexiClash caben hasta 50 estudiantes. No es lo mismo que Nearpod Silver (40 accesos), Blooket Starter, Gimkit con modos solo Pro, Wayground ni Kahoot Go Free.' },
      { q: '¿Es LexiClash una herramienta de encuestas en vivo como Wooclap?', a: 'Es otra categoría. Wooclap son presentaciones interactivas, encuestas y cuestionarios, con un contador de preguntas activas en Starter. LexiClash es un juego de formar palabras (cuadrículas estilo Boggle, anagramas, ruedas de palabras) para practicar vocabulario, con toda la clase en una misma partida.' },
      { q: '¿Necesita el alumnado cuentas en LexiClash?', a: 'No. El alumnado se une con un código de 6 caracteres. El alumnado siempre juega gratis. Los docentes tienen 7 días gratis con su clase y después Teacher Pro cuesta $9 al mes. Se pide tarjeta para empezar y puedes cancelar cuando quieras.' },
    ],
    ctaStart: 'Empezar una partida de clase',
    related: [{ label: 'vs Mentimeter' }, { label: 'vs Nearpod' }, { label: 'vs Kahoot' }],
  },

  sv: {
    eyebrow: 'Ärlig jämförelse',
    h1: 'LexiClash vs Wooclap Starter — 5 aktiva frågor på 30 dagar',
    lede: 'Wooclap Starter är gratis upp till **5 aktiva frågor**; fler än 5 aktiva frågor på **30 dagar** leder till en uppmaning att uppgradera. En fråga är aktiv när den får **3 eller fler svar från olika deltagare**. Prissidan för utbildning anger **5 frågor per månad** och **obegränsat antal deltagare**. LexiClash har ingen gratis lärarplan: 7 dagar gratis med kort, sedan $9 i månaden, **utan räknare för aktiva frågor**. Källor: [Wooclaps hjälp (priser, 18 november 2026)](https://docs.wooclap.com/en/articles/14402104-what-is-wooclap-s-pricing) och [wooclap.com pricing-education](https://www.wooclap.com/en/pricing/pricing-education/).',
    thCompetitor: 'Wooclap Starter',
    rows: [
      ['Fråge- / aktivitetsmodell', 'Ingen räknare för aktiva frågor. 7 dagar gratis, sedan $9/mån', 'Starter: upp till 5 aktiva frågor på 30 dagar'],
      ['Vad som räknas som "aktiv"', '—', '3 eller fler svar från olika deltagare i ett och samma event'],
      ['Starter-raden på prissidan', '—', '5 frågor per månad · obegränsat antal deltagare'],
      ['Deltagartak', 'Upp till 50 elever per klasspel', 'Obegränsat antal deltagare i alla planer (hjälpen)'],
      ['Från miss till live-repetition', '✓ Missade ord leder direkt till ett live-spel', 'Sessionsresultat (export bara i betalplaner)'],
      ['Ingen elevregistrering', '✓ Anslutningskod med 6 tecken', 'Publiken går med i Wooclap-event'],
      ['Spel- / lektionstyp', 'Ordbildning (Boggle/Hjul/Anagram)', 'Interaktiva presentationer / enkäter / quiz'],
      ['Källa', '—', 'docs…/14402104 (18 november 2026) + wooclap.com/…/pricing-education'],
    ],
    footnote: '',
    faqs: [
      { q: 'Vilken gratisgräns för frågor har Wooclap Starter?', a: 'Wooclaps hjälp (docs.wooclap.com/en/articles/14402104, daterad 18 november 2026, kontrollerad 1 januari 2027): Starter är gratis och låter dig presentera upp till 5 aktiva frågor. En fråga blir aktiv när den får 3 eller fler svar från olika deltagare i ett och samma event. Presenterar du fler än 5 aktiva frågor på 30 dagar uppmanas du att uppgradera. Prissidan för utbildning anger för Starter "5 frågor per månad" och "obegränsat antal deltagare". I antal deltagare rymmer Wooclap fler: enligt hjälpen kan alla planer visa för ett obegränsat antal.' },
      { q: 'Hur svarar LexiClash på Wooclap Starters räknare på 5 aktiva frågor på 30 dagar?', a: 'LexiClash klasspel har ingen räknare för aktiva frågor, så inget tar stopp efter 5 frågor på 30 dagar. Wooclap rymmer fler personer samtidigt: ett klasspel i LexiClash tar upp till 50 elever. Skiljer sig från Nearpod Silver (40 anslutningar), Blooket Starter, Gimkit med enbart Pro-lägen, Wayground och Kahoot Go Free.' },
      { q: 'Är LexiClash ett verktyg för liveomröstningar som Wooclap?', a: 'Det är en annan kategori. Wooclap är interaktiva presentationer, enkäter och quiz, med en räknare för aktiva frågor i Starter. LexiClash är ordbildning (Boggle-liknande rutnät, anagram, ordhjul) för ordförrådsträning, med hela klassen i samma spel.' },
      { q: 'Behöver eleverna konton på LexiClash?', a: 'Nej. Eleverna går med med en kod på 6 tecken. Eleverna spelar alltid gratis. Lärare får 7 dagar gratis med sin klass, sedan kostar Teacher Pro $9 i månaden. Kort krävs för att börja och du kan avsluta när du vill.' },
    ],
    ctaStart: 'Starta ett klassrumsspel',
    related: [{ label: 'vs Mentimeter' }, { label: 'vs Nearpod' }, { label: 'vs Kahoot' }],
  },

  ja: {
    eyebrow: '正直な比較',
    h1: 'LexiClash vs Wooclap Starter — 30日でアクティブな質問5つまでの無料プランと比較',
    lede: 'Wooclap Starter は**アクティブな質問5つ**まで無料で、**30日間**に5つを超えるアクティブな質問を出すとアップグレードを促されます。アクティブとは、**別々の参加者から3件以上の回答**があることです。教育向けの料金ページには**月5問**と**参加者無制限**と書かれています。LexiClash に先生向けの無料プランはなく、カード登録で7日間無料、その後は月$9です。**アクティブ質問のカウンターはありません**。出典: [Wooclap ヘルプ(料金、2026年11月18日)](https://docs.wooclap.com/en/articles/14402104-what-is-wooclap-s-pricing)、[wooclap.com pricing-education](https://www.wooclap.com/en/pricing/pricing-education/)。',
    thCompetitor: 'Wooclap Starter',
    rows: [
      ['質問/アクティビティのモデル', 'アクティブ質問のカウンターなし。7日間無料、その後は月$9', 'Starter: 30日で最大5つのアクティブな質問'],
      ['「アクティブ」とみなされる条件', '—', '1回のイベントで別々の参加者から3件以上の回答'],
      ['料金ページの Starter 行', '—', '月5問 · 参加者無制限'],
      ['参加者数の上限', 'クラスゲーム1回につき最大50人', '全プランで参加者無制限(ヘルプ)'],
      ['ミスからライブ復習へ', '✓ ミスした単語からライブゲームへ直接リンク', 'セッション結果(エクスポートは有料プランのみ)'],
      ['生徒の登録不要', '✓ 6文字の参加コード', '参加者は Wooclap のイベントに参加'],
      ['ゲーム/授業のタイプ', '単語づくり(Boggle/ホイール/アナグラム)', 'インタラクティブなプレゼン / 投票 / クイズ'],
      ['出典', '—', 'docs…/14402104(2026年11月18日)+ wooclap.com/…/pricing-education'],
    ],
    footnote: '',
    faqs: [
      { q: 'Wooclap Starter の無料の質問数の上限は?', a: 'Wooclap ヘルプ(docs.wooclap.com/en/articles/14402104、2026年11月18日付、2027年1月1日確認)では、Starter は無料で、アクティブな質問を最大5つまで出せます。1回のイベントで別々の参加者から3件以上の回答を受けた質問がアクティブになります。30日間に5つを超えるアクティブな質問を出すと、アップグレードを促されます。教育向けの料金ページでは、Starter は「月5問」「参加者無制限」とされています。参加できる人数は Wooclap のほうが多く、ヘルプによると全プランで無制限です。' },
      { q: 'LexiClash は Wooclap Starter の「30日で5問」のカウンターにどう対応しますか?', a: 'LexiClash のクラスゲームにはアクティブ質問のカウンターがないので、30日に5問で止まることはありません。一度に参加できる人数は Wooclap のほうが多く、LexiClash のクラスゲームは最大50人です。Nearpod Silver(参加40)、Blooket Starter、Gimkit の Pro 限定モード、Wayground、Kahoot Go Free とは別の仕組みです。' },
      { q: 'LexiClash は Wooclap のようなライブ投票ツールですか?', a: 'カテゴリが異なります。Wooclap はインタラクティブなプレゼン、投票、クイズのツールで、Starter にはアクティブ質問のカウンターがあります。LexiClash は語彙練習のための単語づくりゲーム(Boggle 風のグリッド、アナグラム、ワードホイール)で、クラス全員が1つのゲームで遊べます。' },
      { q: '生徒は LexiClash のアカウントが必要ですか?', a: '不要です。生徒は6文字のコードで参加します。生徒はいつでも無料で遊べます。先生はクラスで7日間無料、その後はTeacher Proが月$9です。開始にはカード登録が必要で、いつでも解約できます。' },
    ],
    ctaStart: 'クラスゲームを始める',
    related: [{ label: 'vs Mentimeter' }, { label: 'vs Nearpod' }, { label: 'vs Kahoot' }],
  },

  ru: {
    eyebrow: 'Честное сравнение',
    h1: 'LexiClash vs Wooclap Starter — 5 активных вопросов за 30 дней',
    lede: 'Wooclap Starter бесплатен до **5 активных вопросов**; больше 5 активных вопросов за **30 дней** — повод предложить обновить тариф. Вопрос считается активным, если на него пришло **3 и более ответа от разных участников**. На странице цен для образования указаны **5 вопросов в месяц** и **неограниченное число участников**. У LexiClash нет бесплатного плана для учителя: 7 дней бесплатно с картой, затем $9 в месяц, **без счётчика активных вопросов**. Источники: [справка Wooclap (цены, 18 ноября 2026)](https://docs.wooclap.com/en/articles/14402104-what-is-wooclap-s-pricing) и [wooclap.com pricing-education](https://www.wooclap.com/en/pricing/pricing-education/).',
    thCompetitor: 'Wooclap Starter',
    rows: [
      ['Модель вопросов / заданий', 'Без счётчика активных вопросов. 7 дней бесплатно, затем $9/мес.', 'Starter: до 5 активных вопросов за 30 дней'],
      ['Что считается «активным»', '—', '3 и более ответа от разных участников в одном событии'],
      ['Строка Starter на странице цен', '—', '5 вопросов в месяц · неограниченное число участников'],
      ['Потолок участников', 'До 50 учеников в игре с классом', 'Неограниченное число участников на всех тарифах (справка)'],
      ['От ошибки к живому повторению', '✓ Пропущенные слова ведут прямой ссылкой в живую игру', 'Результаты сессии (экспорт только на платных тарифах)'],
      ['Без регистрации учеников', '✓ Код входа из 6 символов', 'Аудитория входит в события Wooclap'],
      ['Тип игры / урока', 'Составление слов (Boggle/Колесо/Анаграммы)', 'Интерактивные презентации / опросы / викторины'],
      ['Источник', '—', 'docs…/14402104 (18 ноября 2026) + wooclap.com/…/pricing-education'],
    ],
    footnote: '',
    faqs: [
      { q: 'Каков бесплатный лимит вопросов у Wooclap Starter?', a: 'Справка Wooclap (docs.wooclap.com/en/articles/14402104, от 18 ноября 2026 года, проверено 1 января 2027 года): Starter бесплатен и позволяет показать до 5 активных вопросов. Вопрос становится активным, когда получает 3 и более ответа от разных участников в одном событии. Если за 30 дней показать больше 5 активных вопросов, предложат обновить тариф. На странице цен для образования у Starter указаны «5 вопросов в месяц» и «неограниченное число участников». По числу участников Wooclap вмещает больше: согласно справке, на любом тарифе оно не ограничено.' },
      { q: 'Как LexiClash отвечает на счётчик Wooclap Starter — 5 активных вопросов за 30 дней?', a: 'В играх LexiClash для класса нет счётчика активных вопросов, поэтому ничего не останавливается после 5 вопросов за 30 дней. Wooclap вмещает больше людей сразу: в игре LexiClash с классом — до 50 учеников. Это отличается от Nearpod Silver (40 подключений), Blooket Starter, Gimkit с режимами только для Pro, Wayground и Kahoot Go Free.' },
      { q: 'LexiClash — это инструмент живых опросов, как Wooclap?', a: 'Это другая категория. Wooclap — интерактивные презентации, опросы и викторины, со счётчиком активных вопросов в Starter. LexiClash же игра в составление слов (сетки в стиле Boggle, анаграммы, колёса слов) для тренировки лексики, где весь класс играет вместе.' },
      { q: 'Нужны ли ученикам аккаунты в LexiClash?', a: 'Нет. Ученики входят по коду из 6 символов. Ученики всегда играют бесплатно. Учитель получает 7 бесплатных дней с классом, затем Teacher Pro стоит $9 в месяц. Для начала нужна карта, отменить можно в любой момент.' },
    ],
    ctaStart: 'Начать игру для класса',
    related: [{ label: 'vs Mentimeter' }, { label: 'vs Nearpod' }, { label: 'vs Kahoot' }],
  },
};

export const copies: Record<Locale, VsFoilCopy> = Object.fromEntries(
  (Object.keys(pageCopy) as Locale[]).map((l) => [l, { ...common[l], ...pageCopy[l] }]),
) as Record<Locale, VsFoilCopy>;

export { resolveVsLocale };
