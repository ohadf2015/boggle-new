import { PRO_COPY_PARAMS as P } from '@/lib/education/proFeatures';

export interface ContactContent {
  heading: string;
  intro: string;
  topics: string[];
  faq: { question: string; answer: string }[];
}

const EMAIL = 'lexiclash.game@gmail.com';

export const CONTACT_CONTENT: Record<string, ContactContent> = {
  en: {
    heading: 'What to write to us about',
    intro: `LexiClash is made and run by Ohad Fisher, a sole proprietor based in Israel, so your message is read by the person who works on the game. Use the form above or write to ${EMAIL}. You can write in English, Hebrew, Swedish, Japanese, Spanish or Russian.`,
    topics: [
      'Bugs: tell us your device, your browser and what you did just before it happened',
      'Words: a real word the dictionary rejected, or one it should not accept',
      'Ideas for features and game modes',
      'Schools and classrooms: a school quote, or help with a long word list',
      'Billing and refunds: include your order details',
      'Privacy: a copy of your data, a correction or a deletion',
      'Partnerships: game portals, education platforms, language-learning apps and content creators',
      'Press: interviews, reviews, screenshots and brand assets',
    ],
    faq: [
      {
        question: 'How long does a reply take?',
        answer: 'Usually one or two days. Bugs that stop people from playing come first. If you have heard nothing after five working days, please send the message again, because it may have landed in spam.',
      },
      {
        question: 'What should a bug report include?',
        answer: 'What you were doing when it happened, your device, browser and operating system, the error message or a screenshot if you have one, and whether it happens every time. Steps we can repeat are the biggest help.',
      },
      {
        question: 'Can I suggest a feature or a game mode?',
        answer: 'Yes. Describe what you would like and why, and name a game that already does it well if you know one.',
      },
      {
        question: 'Can I help translate LexiClash into another language?',
        answer: 'If you are fluent in a language we do not have yet, write to us with the language and a few words about your background.',
      },
      {
        question: 'Can teachers, schools and libraries use LexiClash?',
        answer: `Yes. Students play free. Teachers get their own word lists, class games and reports: ${P.days} days free with a card, then Teacher Pro is ${P.price} a month and you can cancel anytime. For a school quote, send us the name of your school or program.`,
      },
      {
        question: 'How do I delete my account and my data?',
        answer: `Open Settings and choose Delete account. Deletion is immediate. Without the app, use lexiclash.live/en/account/delete. If neither works, email ${EMAIL} from the address on the account and we will delete it by hand.`,
      },
      {
        question: 'I am a parent. Can I see or delete my child’s information?',
        answer: `Yes. Email ${EMAIL} and we will help you review, correct or delete it.`,
      },
    ],
  },
  he: {
    heading: 'על מה אפשר לכתוב לנו',
    intro: `את LexiClash מפתח ומפעיל Ohad Fisher, עוסק יחיד מישראל, כך שאת ההודעה שלכם קורא מי שעובד על המשחק עצמו. אפשר למלא את הטופס למעלה או לכתוב ל-${EMAIL}. אפשר לכתוב בעברית, באנגלית, בשוודית, ביפנית, בספרדית או ברוסית.`,
    topics: [
      'תקלות: כתבו באיזה מכשיר ובאיזה דפדפן אתם משחקים, ומה עשיתם רגע לפני שזה קרה',
      'מילים: מילה אמיתית שהמילון דחה, או מילה שלא היה צריך לקבל',
      'רעיונות לתכונות ולמצבי משחק',
      'בתי ספר וכיתות: הצעת מחיר לבית ספר, או עזרה עם רשימת מילים ארוכה',
      'חיובים והחזרים: צרפו את פרטי ההזמנה',
      'פרטיות: עותק של המידע שלכם, תיקון או מחיקה',
      'שיתופי פעולה: אתרי משחקים, פלטפורמות חינוך, אפליקציות ללימוד שפות ויוצרי תוכן',
      'עיתונות: ראיונות, ביקורות, צילומי מסך וחומרי מותג',
    ],
    faq: [
      {
        question: 'תוך כמה זמן עונים?',
        answer: 'בדרך כלל תוך יום או יומיים. תקלות שלא מאפשרות לשחק מטופלות קודם. אם עברו חמישה ימי עבודה ולא קיבלתם תשובה, שלחו שוב, כי ייתכן שההודעה הגיעה לספאם.',
      },
      {
        question: 'מה כדאי לכתוב בדיווח על תקלה?',
        answer: 'מה עשיתם כשזה קרה, באיזה מכשיר, דפדפן ומערכת הפעלה, הודעת השגיאה או צילום מסך אם יש, והאם זה קורה בכל פעם. הכי עוזר לקבל שלבים שאפשר לחזור עליהם.',
      },
      {
        question: 'אפשר להציע תכונה או מצב משחק?',
        answer: 'כן. ספרו מה הייתם רוצים ולמה, ואם אתם מכירים משחק שכבר עושה את זה טוב, כתבו לנו איזה.',
      },
      {
        question: 'אפשר לעזור בתרגום LexiClash לשפה נוספת?',
        answer: 'אם אתם שולטים בשפה שעדיין אין אצלנו, כתבו לנו איזו שפה וכמה מילים על הרקע שלכם.',
      },
      {
        question: 'מורים, בתי ספר וספריות יכולים להשתמש ב-LexiClash?',
        answer: `כן. התלמידים משחקים בחינם. המורים מקבלים רשימות מילים משלהם, משחקי כיתה ודוחות: ${P.days} ימים חינם עם כרטיס אשראי, ואחר כך Teacher Pro עולה ${P.price} לחודש ואפשר לבטל בכל רגע. להצעת מחיר לבית ספר, שלחו לנו את שם בית הספר או התוכנית.`,
      },
      {
        question: 'איך מוחקים את החשבון ואת המידע שלי?',
        answer: `נכנסים להגדרות ובוחרים במחיקת החשבון. המחיקה מיידית. בלי האפליקציה אפשר להשתמש בעמוד lexiclash.live/he/account/delete. אם שתי הדרכים לא עובדות, כתבו ל-${EMAIL} מהכתובת שרשומה בחשבון ונמחק אותו ידנית.`,
      },
      {
        question: 'אני הורה. אפשר לראות או למחוק את המידע של הילד שלי?',
        answer: `כן. כתבו ל-${EMAIL} ונעזור לכם לעיין במידע, לתקן אותו או למחוק אותו.`,
      },
    ],
  },
  sv: {
    heading: 'Det här kan du skriva till oss om',
    intro: `LexiClash görs och drivs av Ohad Fisher, enskild näringsidkare i Israel, så ditt meddelande läses av den som arbetar med spelet. Använd formuläret ovan eller skriv till ${EMAIL}. Du kan skriva på svenska, engelska, hebreiska, japanska, spanska eller ryska.`,
    topics: [
      'Buggar: berätta vilken enhet och webbläsare du har och vad du gjorde precis innan',
      'Ord: ett riktigt ord som ordlistan sa nej till, eller ett som den inte borde godkänna',
      'Idéer till funktioner och spellägen',
      'Skolor och klassrum: en offert till skolan eller hjälp med en lång ordlista',
      'Betalning och återbetalning: skicka med dina orderuppgifter',
      'Integritet: en kopia av dina uppgifter, en rättelse eller en radering',
      'Samarbeten: spelportaler, utbildningsplattformar, språkappar och kreatörer',
      'Press: intervjuer, recensioner, skärmbilder och varumärkesmaterial',
    ],
    faq: [
      {
        question: 'Hur lång tid tar det att få svar?',
        answer: 'Oftast en eller två dagar. Buggar som gör att det inte går att spela tas först. Har du inte hört något efter fem arbetsdagar får du gärna skicka meddelandet igen, för det kan ha hamnat i skräpposten.',
      },
      {
        question: 'Vad ska en buggrapport innehålla?',
        answer: 'Vad du gjorde när det hände, vilken enhet, webbläsare och vilket operativsystem du har, felmeddelandet eller en skärmbild om du har en, och om det händer varje gång. Steg som vi kan upprepa hjälper mest.',
      },
      {
        question: 'Kan jag föreslå en funktion eller ett spelläge?',
        answer: 'Ja. Beskriv vad du vill ha och varför, och nämn gärna ett spel som redan gör det bra.',
      },
      {
        question: 'Kan jag hjälpa till att översätta LexiClash till ett annat språk?',
        answer: 'Om du behärskar ett språk som vi inte har än, skriv vilket språk det är och några ord om din bakgrund.',
      },
      {
        question: 'Kan lärare, skolor och bibliotek använda LexiClash?',
        answer: `Ja. Eleverna spelar gratis. Lärare får egna ordlistor, klasspel och rapporter: ${P.days} dagar gratis med kort, sedan kostar Teacher Pro ${P.price} i månaden och du kan säga upp när du vill. Vill du ha en offert till skolan, skicka namnet på skolan eller programmet.`,
      },
      {
        question: 'Hur raderar jag mitt konto och mina uppgifter?',
        answer: `Öppna inställningarna och välj att radera kontot. Raderingen sker direkt. Utan appen kan du använda lexiclash.live/sv/account/delete. Fungerar inget av det, mejla ${EMAIL} från kontots adress så raderar vi det för hand.`,
      },
      {
        question: 'Jag är förälder. Kan jag se eller radera mitt barns uppgifter?',
        answer: `Ja. Mejla ${EMAIL} så hjälper vi dig att granska, rätta eller radera dem.`,
      },
    ],
  },
  ja: {
    heading: 'お問い合わせいただける内容',
    intro: `LexiClashは、イスラエル在住の個人事業主 Ohad Fisher が開発・運営しています。いただいたメッセージは、ゲームを作っている本人が読みます。上のフォームか ${EMAIL} からご連絡ください。日本語、英語、ヘブライ語、スウェーデン語、スペイン語、ロシア語で書いていただけます。`,
    topics: [
      '不具合：お使いの端末とブラウザ、起きる直前にしていたことを教えてください',
      '単語：辞書が受け付けなかった実在の単語や、認めるべきでない単語',
      '機能やゲームモードのアイデア',
      '学校・教室：学校向けの見積もりや、長い単語リストのお手伝い',
      'お支払い・返金：ご注文の情報を添えてください',
      'プライバシー：データの写し、訂正、削除のご依頼',
      '提携：ゲームポータル、教育プラットフォーム、語学アプリ、クリエイターの方',
      '取材：インタビュー、レビュー、スクリーンショット、ブランド素材',
    ],
    faq: [
      {
        question: '返信までどのくらいかかりますか？',
        answer: '通常は1〜2日です。遊べなくなる不具合を優先して対応します。5営業日たっても返信がない場合は、迷惑メールに入った可能性があるため、もう一度お送りください。',
      },
      {
        question: '不具合の報告には何を書けばよいですか？',
        answer: '起きたときにしていたこと、端末・ブラウザ・OS、エラーメッセージやスクリーンショット（あれば）、毎回起きるかどうかをお書きください。同じ手順で再現できると、とても助かります。',
      },
      {
        question: '機能やゲームモードを提案できますか？',
        answer: 'はい。ほしい機能とその理由をお聞かせください。すでにうまく実現しているゲームをご存じなら、その名前も書いてください。',
      },
      {
        question: '別の言語への翻訳を手伝えますか？',
        answer: 'まだ対応していない言語に堪能な方は、その言語と簡単なご経歴を添えてご連絡ください。',
      },
      {
        question: '先生や学校、図書館でも使えますか？',
        answer: `はい。生徒は無料で遊べます。先生は自分の単語リスト、クラス向けゲーム、レポートを使えます。カード登録で${P.days}日間無料、その後のTeacher Proは月${P.price}で、いつでも解約できます。学校向けの見積もりをご希望の場合は、学校名またはプログラム名をお知らせください。`,
      },
      {
        question: 'アカウントとデータを削除するには？',
        answer: `設定を開き、アカウントの削除を選んでください。削除はすぐに行われます。アプリを使わない場合は lexiclash.live/ja/account/delete から手続きできます。どちらもうまくいかないときは、アカウントに登録したアドレスから ${EMAIL} へメールをお送りください。こちらで削除します。`,
      },
      {
        question: '保護者です。子どもの情報を確認したり削除したりできますか？',
        answer: `はい。${EMAIL} までメールをいただければ、確認、訂正、削除をお手伝いします。`,
      },
    ],
  },
  es: {
    heading: 'Sobre qué puedes escribirnos',
    intro: `LexiClash lo crea y lo gestiona Ohad Fisher, empresario individual con sede en Israel, así que tu mensaje lo lee quien trabaja en el juego. Usa el formulario de arriba o escribe a ${EMAIL}. Puedes escribir en español, inglés, hebreo, sueco, japonés o ruso.`,
    topics: [
      'Errores: dinos qué dispositivo y navegador usas y qué hiciste justo antes',
      'Palabras: una palabra real que el diccionario rechazó, o una que no debería aceptar',
      'Ideas de funciones y modos de juego',
      'Colegios y aulas: un presupuesto para tu centro o ayuda con una lista larga de palabras',
      'Pagos y reembolsos: incluye los datos de tu pedido',
      'Privacidad: una copia de tus datos, una corrección o su eliminación',
      'Colaboraciones: portales de juegos, plataformas educativas, apps de idiomas y creadores de contenido',
      'Prensa: entrevistas, reseñas, capturas de pantalla y material de marca',
    ],
    faq: [
      {
        question: '¿Cuánto tardáis en responder?',
        answer: 'Normalmente uno o dos días. Los errores que impiden jugar van primero. Si después de cinco días laborables no has recibido nada, vuelve a enviar el mensaje, porque puede haber acabado en spam.',
      },
      {
        question: '¿Qué debe incluir un aviso de error?',
        answer: 'Qué estabas haciendo cuando ocurrió, tu dispositivo, navegador y sistema operativo, el mensaje de error o una captura si la tienes, y si pasa siempre. Lo que más ayuda son unos pasos que podamos repetir.',
      },
      {
        question: '¿Puedo sugerir una función o un modo de juego?',
        answer: 'Sí. Cuéntanos qué te gustaría y por qué, y si conoces un juego que ya lo haga bien, dinos cuál.',
      },
      {
        question: '¿Puedo ayudar a traducir LexiClash a otro idioma?',
        answer: 'Si dominas un idioma que todavía no tenemos, escríbenos con el idioma y unas palabras sobre tu experiencia.',
      },
      {
        question: '¿Pueden usar LexiClash docentes, colegios y bibliotecas?',
        answer: `Sí. El alumnado juega gratis. Los docentes tienen sus propias listas de palabras, juegos de clase e informes: ${P.days} días gratis con tarjeta y después Teacher Pro cuesta ${P.price} al mes, y se puede cancelar en cualquier momento. Para un presupuesto, envíanos el nombre de tu centro o programa.`,
      },
      {
        question: '¿Cómo elimino mi cuenta y mis datos?',
        answer: `Abre los ajustes y elige eliminar la cuenta. La eliminación es inmediata. Sin la app, usa lexiclash.live/es/account/delete. Si nada de eso funciona, escribe a ${EMAIL} desde el correo de la cuenta y la eliminaremos a mano.`,
      },
      {
        question: 'Soy madre o padre. ¿Puedo ver o eliminar la información de mi hijo?',
        answer: `Sí. Escribe a ${EMAIL} y te ayudaremos a revisarla, corregirla o eliminarla.`,
      },
    ],
  },
  ru: {
    heading: 'О чём нам можно написать',
    intro: `LexiClash создаёт и ведёт Ohad Fisher, индивидуальный предприниматель из Израиля, поэтому ваше сообщение читает тот, кто работает над игрой. Заполните форму выше или напишите на ${EMAIL}. Можно писать на русском, английском, иврите, шведском, японском или испанском.`,
    topics: [
      'Ошибки: укажите устройство, браузер и что вы делали прямо перед этим',
      'Слова: настоящее слово, которое словарь не принял, или то, которое он принимать не должен',
      'Идеи функций и режимов игры',
      'Школы и классы: расчёт цены для школы или помощь с длинным списком слов',
      'Оплата и возвраты: приложите данные заказа',
      'Конфиденциальность: копия ваших данных, исправление или удаление',
      'Партнёрство: игровые порталы, образовательные платформы, приложения для изучения языков, авторы контента',
      'Пресса: интервью, обзоры, скриншоты и материалы бренда',
    ],
    faq: [
      {
        question: 'Как скоро вы отвечаете?',
        answer: 'Обычно за один-два дня. Сначала разбираем ошибки, из-за которых нельзя играть. Если через пять рабочих дней ответа нет, отправьте сообщение ещё раз: оно могло попасть в спам.',
      },
      {
        question: 'Что написать в сообщении об ошибке?',
        answer: 'Что вы делали, когда она появилась, какое у вас устройство, браузер и операционная система, текст ошибки или скриншот, если он есть, и повторяется ли она каждый раз. Больше всего помогают шаги, которые мы можем повторить.',
      },
      {
        question: 'Можно предложить функцию или режим игры?',
        answer: 'Да. Расскажите, чего вам не хватает и зачем это нужно. Если знаете игру, где это уже хорошо сделано, назовите её.',
      },
      {
        question: 'Можно помочь с переводом LexiClash на другой язык?',
        answer: 'Если вы свободно владеете языком, которого у нас ещё нет, напишите, какой это язык, и немного о себе.',
      },
      {
        question: 'Могут ли LexiClash использовать учителя, школы и библиотеки?',
        answer: `Да. Ученики играют бесплатно. Учителям доступны свои списки слов, игры с классом и отчёты: пробный период с картой (${P.days} дн.) бесплатный, затем Teacher Pro стоит ${P.price} в месяц, отменить можно в любой момент. Чтобы узнать цену для школы, пришлите название школы или программы.`,
      },
      {
        question: 'Как удалить аккаунт и мои данные?',
        answer: `Откройте настройки и выберите удаление аккаунта. Он удаляется сразу. Без приложения это можно сделать на странице lexiclash.live/ru/account/delete. Если не получается ни так, ни так, напишите на ${EMAIL} с адреса, указанного в аккаунте, и мы удалим его вручную.`,
      },
      {
        question: 'Я родитель. Можно посмотреть или удалить данные ребёнка?',
        answer: `Да. Напишите на ${EMAIL}, и мы поможем просмотреть, исправить или удалить их.`,
      },
    ],
  },
};
