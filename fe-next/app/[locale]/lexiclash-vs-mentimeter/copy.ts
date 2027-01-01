/**
 * Visible page text for /[locale]/lexiclash-vs-mentimeter, in every locale.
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
    h1: "LexiClash vs Mentimeter Free: 50 participants a month, or limited results",
    lede: "What Mentimeter Free gives you depends on when the account was created. Accounts from before 4 November 2026 get **50 participants per month**; the counter resets on the account-creation date, with an 8-hour grace for one over-50 presentation. Newer accounts have no participant limit, but they can view only a limited number of results after a session. The pricing table still lists **Participants per month: 50**. LexiClash has no free teacher plan: 7 days free with a card, then $9 a month, for up to 50 students in a class game with miss→reteach Live. Cite [Mentimeter Help (Free account)](https://help.mentimeter.com/en/articles/1258367-what-is-included-in-the-free-account) and [mentimeter.com/plans](https://www.mentimeter.com/plans?view=standard).",
    thCompetitor: "Mentimeter Free",
    rows: [
      ['Participant / seat model', '✓ Up to 50 students per class game', 'Accounts from before 4 Nov 2026: 50 participants per month. Newer accounts: no limit, but limited results'],
      ['Reset / grace rule', '—', 'Older accounts: resets on account-creation date; 8-hour grace for one over-50 presentation'],
      ['Pricing table Free row', '—', 'Participants per month: 50'],
      ['Free plan bullets on the pricing page', '—', '“50 participants per month” and “Unlimited participants once per month”'],
      ['Miss → reteach Live', '✓ Miss-gap → Live deep-link', 'Session results; Excel or PDF export on paid plans'],
      ['No student signup', '✓ 6-character join code', 'Audience joins Mentimeter presentations'],
      ['Game / lesson type', 'Word-formation (Boggle/Wheel/Anagram)', 'Interactive presentations / polls / quizzes'],
      [
        'Evidence',
        '—',
        'help…/1258367 + mentimeter.com/plans?view=standard (Free: 50/month)',
      ],
    ],
    footnote: '',
    faqs: [
      {
          q: 'What is Mentimeter Free’s participant cap?',
          a: 'It depends on the account. Mentimeter Help (help.mentimeter.com/en/articles/1258367, dated November 13, 2026, checked January 1, 2027) describes two free plans. Accounts created before 4 November 2026: up to 50 participants per month, reset every month on the date you created your account; once a month you may go over 50, and that session can keep running for 8 hours. Accounts created after 4 November 2026: no participant limit, but only a limited number of results can be viewed after a session. The pricing table (mentimeter.com/plans?view=standard) lists Free “Participants per month: 50”.',
      },
      {
          q: 'How does LexiClash foil Mentimeter Free’s 50 participants/month cap?',
          a: 'LexiClash runs a whole class (up to 50 students) with miss-gap → reteach Live: 7 days free with a card, then $9 a month, and no monthly participant counter that resets on the account-creation date. Distinct from Nearpod Silver 40-join, Blooket Starter ≤60, Gimkit Pro-Exclusive 5, Wayground, and Kahoot Go Free.',
      },
      {
          q: 'Is LexiClash a live-polling tool like Mentimeter?',
          a: 'Different category. Mentimeter is interactive presentations / polls / quizzes with limits on participants or on results in its free plan. LexiClash is word-formation (Boggle-style grids, anagrams, word wheels) for vocabulary practice, with the whole class in one game.',
      },
      {
          q: 'Do students need accounts on LexiClash?',
          a: 'No. Students join with a 6-character code. Students always play free. Teachers get 7 days free with their class, then Teacher Pro is $9 a month. A card is needed to start, and you can cancel anytime.',
      },
    ],
    ctaStart: "Start a classroom game",
    related: [
      { label: "vs Nearpod" },
      { label: "vs Blooket" },
      { label: "vs Kahoot" },
    ],
  },
  he: {
    eyebrow: 'השוואה כנה',
    h1: 'LexiClash מול Mentimeter Free: 50 משתתפים בחודש, או תוצאות מוגבלות',
    lede: 'מה שמקבלים ב-Mentimeter Free תלוי במועד פתיחת החשבון. חשבונות שנפתחו לפני 4 בנובמבר 2026 מקבלים **50 משתתפים בחודש**; המונה מתאפס בתאריך פתיחת החשבון, ויש 8 שעות חסד למצגת אחת שחורגת מ-50. בחשבונות חדשים יותר אין תקרת משתתפים, אבל אחרי המפגש אפשר לראות רק חלק מהתוצאות. בטבלת התמחור עדיין כתוב **משתתפים בחודש: 50**. ב-LexiClash אין תוכנית מורים חינמית: 7 ימים חינם עם כרטיס, ואז $9 לחודש, עם עד 50 תלמידים במשחק כיתתי וחזרה חיה על הטעויות. מקורות: [מרכז העזרה של Mentimeter (חשבון Free)](https://help.mentimeter.com/en/articles/1258367-what-is-included-in-the-free-account) ו-[mentimeter.com/plans](https://www.mentimeter.com/plans?view=standard).',
    thCompetitor: 'Mentimeter Free',
    rows: [
      ['מודל משתתפים / מקומות', '✓ עד 50 תלמידים במשחק כיתתי', 'חשבונות מלפני 4 בנובמבר 2026: 50 משתתפים בחודש. חשבונות חדשים: בלי תקרה, אבל עם תוצאות מוגבלות'],
      ['איפוס / כלל החסד', '—', 'חשבונות ישנים: מתאפס בתאריך פתיחת החשבון; 8 שעות חסד למצגת אחת מעל 50'],
      ['שורת Free בטבלת התמחור', '—', 'משתתפים בחודש: 50'],
      ['מה כתוב על Free בעמוד התמחור', '—', '"50 משתתפים בחודש" וגם "משתתפים ללא הגבלה פעם בחודש"'],
      ['מטעויות לחזרה חיה', '✓ מילים שהוחמצו מובילות בקישור ישיר למשחק חי', 'תוצאות המפגש; ייצוא ל-Excel או ל-PDF בתוכניות בתשלום'],
      ['בלי הרשמת תלמידים', '✓ קוד הצטרפות של 6 תווים', 'הקהל מצטרף למצגות של Mentimeter'],
      ['סוג המשחק / השיעור', 'יצירת מילים (Boggle / גלגל / אנגרמות)', 'מצגות אינטראקטיביות / סקרים / חידונים'],
      ['מקור', '—', 'מרכז העזרה (1258367) + mentimeter.com/plans?view=standard (Free: 50 בחודש)'],
    ],
    footnote: '',
    faqs: [
      { q: 'מהי תקרת המשתתפים של Mentimeter Free?', a: 'תלוי בחשבון. מרכז העזרה של Mentimeter (help.mentimeter.com/en/articles/1258367, מ-13 בנובמבר 2026, נבדק ב-1 בינואר 2027) מתאר שתי תוכניות חינמיות. חשבונות שנפתחו לפני 4 בנובמבר 2026: עד 50 משתתפים בחודש, עם איפוס בכל חודש בתאריך פתיחת החשבון; פעם בחודש מותר לחרוג מ-50, והמפגש הזה יכול להימשך עוד 8 שעות. חשבונות שנפתחו אחרי 4 בנובמבר 2026: בלי תקרת משתתפים, אבל אחרי המפגש רואים רק חלק מהתוצאות. בטבלת התמחור (mentimeter.com/plans?view=standard) כתוב ב-Free "משתתפים בחודש: 50".' },
      { q: 'איך LexiClash מתמודד עם תקרת 50 המשתתפים בחודש של Mentimeter Free?', a: 'LexiClash מפעיל כיתה שלמה (עד 50 תלמידים) עם חזרה חיה על הטעויות: 7 ימים חינם עם כרטיס, ואז $9 לחודש, בלי מונה משתתפים חודשי שמתאפס בתאריך פתיחת החשבון. שונה מ-Nearpod Silver (40 הצטרפויות), Blooket Starter (עד 60), Gimkit במצבי Pro בלבד (5), Wayground ו-Kahoot Go Free.' },
      { q: 'האם LexiClash הוא כלי סקרים חיים כמו Mentimeter?', a: 'זו קטגוריה אחרת. Mentimeter הוא מצגות אינטראקטיביות, סקרים וחידונים, עם מגבלה על המשתתפים או על התוצאות בתוכנית החינמית. LexiClash הוא יצירת מילים (רשתות בסגנון Boggle, אנגרמות, גלגלי מילים) לתרגול אוצר מילים, עם כל הכיתה במשחק אחד.' },
      { q: 'האם תלמידים צריכים חשבון ב-LexiClash?', a: 'לא. התלמידים מצטרפים עם קוד של 6 תווים. תלמידים תמיד משחקים בחינם. מורים מקבלים 7 ימים חינם עם הכיתה, ואחר כך Teacher Pro עולה $9 לחודש. כדי להתחיל נדרש כרטיס, ואפשר לבטל בכל עת.' },
    ],
    ctaStart: 'התחילו משחק כיתתי',
    related: [{ label: 'מול Nearpod' }, { label: 'מול Blooket' }, { label: 'מול Kahoot' }],
  },

  es: {
    eyebrow: 'Comparativa honesta',
    h1: 'LexiClash vs Mentimeter Free: 50 participantes al mes o resultados limitados',
    lede: 'Lo que ofrece Mentimeter Free depende de cuándo se creó la cuenta. Las cuentas anteriores al 4 de noviembre de 2026 tienen **50 participantes al mes**; el contador se reinicia en la fecha de creación de la cuenta, con 8 horas de cortesía para una presentación que supere los 50. Las cuentas más nuevas no tienen límite de participantes, pero después de la sesión solo muestran una parte de los resultados. La tabla de precios sigue indicando **Participantes al mes: 50**. LexiClash no tiene plan docente gratuito: 7 días gratis con tarjeta y después $9 al mes, con hasta 50 estudiantes en una partida de clase y repaso en vivo de los fallos. Fuentes: [Ayuda de Mentimeter (cuenta Free)](https://help.mentimeter.com/en/articles/1258367-what-is-included-in-the-free-account) y [mentimeter.com/plans](https://www.mentimeter.com/plans?view=standard).',
    thCompetitor: 'Mentimeter Free',
    rows: [
      ['Modelo de participantes / plazas', '✓ Hasta 50 estudiantes por partida de clase', 'Cuentas anteriores al 4 nov 2026: 50 participantes al mes. Cuentas nuevas: sin límite, pero con resultados limitados'],
      ['Reinicio / regla de cortesía', '—', 'Cuentas antiguas: se reinicia en la fecha de creación de la cuenta; 8 horas de cortesía para una presentación con más de 50'],
      ['Fila Free de la tabla de precios', '—', 'Participantes al mes: 50'],
      ['Lo que dice la página de precios sobre Free', '—', '«50 participantes al mes» y «participantes ilimitados una vez al mes»'],
      ['De los fallos al repaso en vivo', '✓ Los fallos llevan directamente a una partida en vivo', 'Resultados de la sesión; exportación a Excel o PDF en los planes de pago'],
      ['Sin registro del alumnado', '✓ Código de acceso de 6 caracteres', 'El público se une a las presentaciones de Mentimeter'],
      ['Tipo de juego / lección', 'Formación de palabras (Boggle/Rueda/Anagramas)', 'Presentaciones interactivas / encuestas / cuestionarios'],
      ['Fuente', '—', 'Ayuda (1258367) + mentimeter.com/plans?view=standard (Free: 50 al mes)'],
    ],
    footnote: '',
    faqs: [
      { q: '¿Cuál es el límite de participantes de Mentimeter Free?', a: 'Depende de la cuenta. La ayuda de Mentimeter (help.mentimeter.com/en/articles/1258367, del 13 de noviembre de 2026, comprobada el 1 de enero de 2027) describe dos planes gratuitos. Cuentas creadas antes del 4 de noviembre de 2026: hasta 50 participantes al mes, con reinicio mensual en la fecha de creación de la cuenta; una vez al mes se puede pasar de 50 y esa sesión puede seguir 8 horas. Cuentas creadas después del 4 de noviembre de 2026: sin límite de participantes, pero al terminar solo se ve un número limitado de resultados. La tabla de precios (mentimeter.com/plans?view=standard) indica para Free «Participantes al mes: 50».' },
      { q: '¿Cómo responde LexiClash al límite de 50 participantes al mes de Mentimeter Free?', a: 'LexiClash reúne a una clase entera (hasta 50 estudiantes) con repaso en vivo de los fallos: 7 días gratis con tarjeta y después $9 al mes, sin un contador mensual de participantes que se reinicia en la fecha de creación de la cuenta. No es lo mismo que Nearpod Silver (40 accesos), Blooket Starter (hasta 60), Gimkit con modos solo Pro (5), Wayground ni Kahoot Go Free.' },
      { q: '¿Es LexiClash una herramienta de encuestas en vivo como Mentimeter?', a: 'Es otra categoría. Mentimeter son presentaciones interactivas, encuestas y cuestionarios, con límites de participantes o de resultados en el plan gratuito. LexiClash es un juego de formar palabras (cuadrículas estilo Boggle, anagramas, ruedas de palabras) para practicar vocabulario, con toda la clase en una misma partida.' },
      { q: '¿Necesita el alumnado cuentas en LexiClash?', a: 'No. El alumnado se une con un código de 6 caracteres. El alumnado siempre juega gratis. Los docentes tienen 7 días gratis con su clase y después Teacher Pro cuesta $9 al mes. Se pide tarjeta para empezar y puedes cancelar cuando quieras.' },
    ],
    ctaStart: 'Empezar una partida de clase',
    related: [{ label: 'vs Nearpod' }, { label: 'vs Blooket' }, { label: 'vs Kahoot' }],
  },

  sv: {
    eyebrow: 'Ärlig jämförelse',
    h1: 'LexiClash vs Mentimeter Free: 50 deltagare i månaden eller begränsade resultat',
    lede: 'Vad Mentimeter Free ger beror på när kontot skapades. Konton från före 4 november 2026 får **50 deltagare per månad**; räknaren nollställs på datumet då kontot skapades, med 8 timmars respit för en presentation över 50. Nyare konton har inget deltagartak, men visar bara en del av resultaten efter en session. Pristabellen anger fortfarande **Deltagare per månad: 50**. LexiClash har ingen gratis lärarplan: 7 dagar gratis med kort, sedan $9 i månaden, med upp till 50 elever i ett klasspel och live-repetition av missar. Källor: [Mentimeters hjälp (Free-konto)](https://help.mentimeter.com/en/articles/1258367-what-is-included-in-the-free-account) och [mentimeter.com/plans](https://www.mentimeter.com/plans?view=standard).',
    thCompetitor: 'Mentimeter Free',
    rows: [
      ['Deltagar- / platsmodell', '✓ Upp till 50 elever per klasspel', 'Konton från före 4 nov 2026: 50 deltagare per månad. Nyare konton: inget tak, men begränsade resultat'],
      ['Nollställning / respitregel', '—', 'Äldre konton: nollställs på datumet då kontot skapades; 8 timmars respit för en presentation över 50'],
      ['Free-raden i pristabellen', '—', 'Deltagare per månad: 50'],
      ['Vad prissidan säger om Free', '—', '"50 deltagare per månad" och "obegränsat antal deltagare en gång i månaden"'],
      ['Från miss till live-repetition', '✓ Missade ord leder direkt till ett live-spel', 'Sessionsresultat; export till Excel eller PDF i betalplanerna'],
      ['Ingen elevregistrering', '✓ Anslutningskod med 6 tecken', 'Publiken går med i Mentimeter-presentationer'],
      ['Spel- / lektionstyp', 'Ordbildning (Boggle/Hjul/Anagram)', 'Interaktiva presentationer / enkäter / quiz'],
      ['Källa', '—', 'Hjälpen (1258367) + mentimeter.com/plans?view=standard (Free: 50 per månad)'],
    ],
    footnote: '',
    faqs: [
      { q: 'Vilket deltagartak har Mentimeter Free?', a: 'Det beror på kontot. Mentimeters hjälp (help.mentimeter.com/en/articles/1258367, daterad 13 november 2026, kontrollerad 1 januari 2027) beskriver två gratisplaner. Konton skapade före 4 november 2026: upp till 50 deltagare per månad, med nollställning varje månad på datumet då kontot skapades; en gång i månaden får man gå över 50, och den sessionen kan fortsätta i 8 timmar. Konton skapade efter 4 november 2026: inget deltagartak, men bara ett begränsat antal resultat kan visas efter sessionen. Pristabellen (mentimeter.com/plans?view=standard) anger för Free "Deltagare per månad: 50".' },
      { q: 'Hur svarar LexiClash på Mentimeter Frees tak på 50 deltagare i månaden?', a: 'LexiClash kör en hel klass (upp till 50 elever) med live-repetition av missar: 7 dagar gratis med kort, sedan $9 i månaden, utan en månatlig deltagarräknare som nollställs på kontots skapandedatum. Skiljer sig från Nearpod Silver (40 anslutningar), Blooket Starter (upp till 60), Gimkit med enbart Pro-lägen (5), Wayground och Kahoot Go Free.' },
      { q: 'Är LexiClash ett verktyg för liveomröstningar som Mentimeter?', a: 'Det är en annan kategori. Mentimeter är interaktiva presentationer, enkäter och quiz, med gränser för deltagare eller resultat i gratisplanen. LexiClash är ordbildning (Boggle-liknande rutnät, anagram, ordhjul) för ordförrådsträning, med hela klassen i samma spel.' },
      { q: 'Behöver eleverna konton på LexiClash?', a: 'Nej. Eleverna går med med en kod på 6 tecken. Eleverna spelar alltid gratis. Lärare får 7 dagar gratis med sin klass, sedan kostar Teacher Pro $9 i månaden. Kort krävs för att börja och du kan avsluta när du vill.' },
    ],
    ctaStart: 'Starta ett klassrumsspel',
    related: [{ label: 'vs Nearpod' }, { label: 'vs Blooket' }, { label: 'vs Kahoot' }],
  },

  ja: {
    eyebrow: '正直な比較',
    h1: 'LexiClash vs Mentimeter Free — 月50人の上限、または結果表示の制限',
    lede: 'Mentimeter Free でできることは、アカウントの作成時期で変わります。2026年11月4日より前に作成したアカウントは**月50人の参加者**までで、カウンターはアカウント作成日にリセットされ、50人を超える発表1回には8時間の猶予があります。それより新しいアカウントは参加者数の上限がない代わりに、終了後に見られる結果の数が限られます。料金表の記載は今も**Participants per month: 50**です。LexiClash に先生向けの無料プランはありません。カード登録で7日間無料、その後は月$9で、クラスゲームに最大50人が参加でき、ミスの単語をライブで復習できます。出典: [Mentimeter ヘルプ(Free アカウント)](https://help.mentimeter.com/en/articles/1258367-what-is-included-in-the-free-account)、[mentimeter.com/plans](https://www.mentimeter.com/plans?view=standard)。',
    thCompetitor: 'Mentimeter Free',
    rows: [
      ['参加者/席モデル', '✓ クラスゲーム1回につき最大50人', '2026年11月4日より前のアカウント: 月50人の参加者。新しいアカウント: 人数は無制限、結果の表示に制限'],
      ['リセット/猶予ルール', '—', '以前のアカウント: アカウント作成日にリセット。50人を超える発表1回に8時間の猶予'],
      ['料金表の Free 行', '—', '月あたりの参加者数: 50'],
      ['料金ページの Free の記載', '—', '「月50人の参加者」と「月に一度、参加者無制限」'],
      ['ミスからライブ復習へ', '✓ ミスした単語からライブゲームへ直接リンク', 'セッションの結果。Excel・PDF への書き出しは有料プラン'],
      ['生徒の登録不要', '✓ 6文字の参加コード', '参加者は Mentimeter のプレゼンに参加'],
      ['ゲーム/授業のタイプ', '単語づくり(Boggle/ホイール/アナグラム)', 'インタラクティブなプレゼン / 投票 / クイズ'],
      ['出典', '—', 'ヘルプ(1258367)+ mentimeter.com/plans?view=standard(Free: 月50人)'],
    ],
    footnote: '',
    faqs: [
      { q: 'Mentimeter Free の参加者数の上限は?', a: 'アカウントによって違います。Mentimeter ヘルプ(help.mentimeter.com/en/articles/1258367、2026年11月13日付、2027年1月1日確認)には、2種類の無料プランが書かれています。2026年11月4日より前に作成したアカウントは月50人までで、毎月アカウント作成日にリセットされます。月に一度は50人を超えられ、そのセッションは8時間続けられます。2026年11月4日より後に作成したアカウントは参加者数の上限がありませんが、終了後に見られる結果の数が限られます。料金表(mentimeter.com/plans?view=standard)の Free は「Participants per month: 50」です。' },
      { q: 'LexiClash は Mentimeter Free の「月50人」の上限にどう対応しますか?', a: 'LexiClash の教室向け語彙ゲームは、クラス全体(最大50人)で遊べ、ミスした単語をライブで復習できます。カード登録で7日間無料、その後は月$9で、アカウント作成日にリセットされる月間の参加者カウンターはありません。Nearpod Silver(参加40)、Blooket Starter(最大60)、Gimkit の Pro 限定モード(5)、Wayground、Kahoot Go Free とは別の仕組みです。' },
      { q: 'LexiClash は Mentimeter のようなライブ投票ツールですか?', a: 'カテゴリが異なります。Mentimeter はインタラクティブなプレゼン、投票、クイズのツールで、無料プランには参加者数または結果表示の制限があります。LexiClash は語彙練習のための単語づくりゲーム(Boggle 風のグリッド、アナグラム、ワードホイール)で、クラス全員が1つのゲームに参加できます。' },
      { q: '生徒は LexiClash のアカウントが必要ですか?', a: '不要です。生徒は6文字のコードで参加します。生徒はいつでも無料で遊べます。先生はクラスで7日間無料、その後はTeacher Proが月$9です。開始にはカード登録が必要で、いつでも解約できます。' },
    ],
    ctaStart: 'クラスゲームを始める',
    related: [{ label: 'vs Nearpod' }, { label: 'vs Blooket' }, { label: 'vs Kahoot' }],
  },

  ru: {
    eyebrow: 'Честное сравнение',
    h1: 'LexiClash vs Mentimeter Free: 50 участников в месяц или неполные результаты',
    lede: 'Что даёт Mentimeter Free, зависит от даты создания аккаунта. У аккаунтов, созданных до 4 ноября 2026 года, лимит — **50 участников в месяц**; счётчик обнуляется в день создания аккаунта, а для одной презентации свыше 50 есть 8 часов льготы. У более новых аккаунтов лимита участников нет, но после сессии видна только часть результатов. В таблице цен по-прежнему указано **Participants per month: 50**. У LexiClash нет бесплатного плана для учителя: 7 дней бесплатно с картой, затем $9 в месяц, до 50 учеников в игре с классом и живое повторение ошибок. Источники: [справка Mentimeter (аккаунт Free)](https://help.mentimeter.com/en/articles/1258367-what-is-included-in-the-free-account) и [mentimeter.com/plans](https://www.mentimeter.com/plans?view=standard).',
    thCompetitor: 'Mentimeter Free',
    rows: [
      ['Места для участников', '✓ До 50 учеников в игре с классом', 'Аккаунты до 4 ноября 2026: 50 участников в месяц. Новые: без лимита, но видна только часть результатов'],
      ['Обнуление / льготное правило', '—', 'Старые аккаунты: обнуляется в день создания аккаунта; 8 часов льготы для одной презентации свыше 50'],
      ['Строка Free в таблице цен', '—', 'Участников в месяц: 50'],
      ['Что написано о Free на странице цен', '—', '«50 участников в месяц» и «неограниченное число участников раз в месяц»'],
      ['От ошибки к живому повторению', '✓ Пропущенные слова ведут прямой ссылкой в живую игру', 'Результаты сессии; выгрузка в Excel или PDF на платных тарифах'],
      ['Без регистрации учеников', '✓ Код входа из 6 символов', 'Аудитория входит в презентации Mentimeter'],
      ['Тип игры / урока', 'Составление слов (Boggle/Колесо/Анаграммы)', 'Интерактивные презентации / опросы / викторины'],
      ['Источник', '—', 'Справка (1258367) + mentimeter.com/plans?view=standard (Free: 50 в месяц)'],
    ],
    footnote: '',
    faqs: [
      { q: 'Какой лимит участников у Mentimeter Free?', a: 'Зависит от аккаунта. В справке Mentimeter (help.mentimeter.com/en/articles/1258367, от 13 ноября 2026 года, проверено 1 января 2027 года) описаны два бесплатных плана. Аккаунты, созданные до 4 ноября 2026 года: до 50 участников в месяц, счётчик обнуляется каждый месяц в день создания аккаунта; раз в месяц можно превысить 50, и такая сессия может идти ещё 8 часов. Аккаунты, созданные после 4 ноября 2026 года: лимита участников нет, но после сессии можно посмотреть только ограниченное число результатов. В таблице цен (mentimeter.com/plans?view=standard) у Free указано «Participants per month: 50».' },
      { q: 'Как LexiClash отвечает на лимит Mentimeter Free — 50 участников в месяц?', a: 'Классная игра LexiClash по лексике вмещает весь класс (до 50 учеников) и повторяет ошибки вживую: 7 дней бесплатно с картой, затем $9 в месяц, без ежемесячного счётчика участников, который обнуляется в день создания аккаунта. Это отличается от Nearpod Silver (40 подключений), Blooket Starter (до 60), Gimkit с режимами только для Pro (5), Wayground и Kahoot Go Free.' },
      { q: 'LexiClash — это инструмент живых опросов, как Mentimeter?', a: 'Это другая категория. Mentimeter — интерактивные презентации, опросы и викторины, с ограничением по участникам или по результатам в бесплатном тарифе. LexiClash же игра в составление слов (сетки в стиле Boggle, анаграммы, колёса слов) для тренировки лексики, где весь класс играет вместе.' },
      { q: 'Нужны ли ученикам аккаунты в LexiClash?', a: 'Нет. Ученики входят по коду из 6 символов. Ученики всегда играют бесплатно. Учитель получает 7 бесплатных дней с классом, затем Teacher Pro стоит $9 в месяц. Для начала нужна карта, отменить можно в любой момент.' },
    ],
    ctaStart: 'Начать игру для класса',
    related: [{ label: 'vs Nearpod' }, { label: 'vs Blooket' }, { label: 'vs Kahoot' }],
  },
};

export const copies: Record<Locale, VsFoilCopy> = Object.fromEntries(
  (Object.keys(pageCopy) as Locale[]).map((l) => [l, { ...common[l], ...pageCopy[l] }]),
) as Record<Locale, VsFoilCopy>;

export { resolveVsLocale };
