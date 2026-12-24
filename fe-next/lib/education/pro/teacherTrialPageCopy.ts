/**
 * /teacher/trial: the page the day-before email opens. When the charge is, how much, one tap to
 * stop it, and an optional word on why. Self-contained per locale, like the other money-path copy.
 */
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TRIAL_COPY_RTL, trialCopyBase } from '@/lib/education/pro/trialCtaCopy';

type Raw = {
  trialTitle: string;
  paidTitle: string;
  chargeLabel: string;
  amountLabel: string;
  monthly: string;
  keepsLine: string;
  cancelTrial: string;
  cancelPaid: string;
  keep: string;
  cancelledTitle: string;
  cancelledBody: string;
  stamp: string;
  feedbackTitle: string;
  feedbackPlaceholder: string;
  feedbackSend: string;
  feedbackSent: string;
  error: string;
  signInTitle: string;
  signIn: string;
  noneTitle: string;
  noneBody: string;
  home: string;
};

export type TeacherTrialPageCopy = Raw & { dir: 'ltr' | 'rtl'; amount: string };

const COPY: Record<string, Raw> = {
  en: {
    trialTitle: 'Your free days end on {date}',
    paidTitle: 'Teacher Pro renews on {date}',
    chargeLabel: 'Charge date',
    amountLabel: 'Amount',
    monthly: 'Then the same amount every month until you cancel.',
    keepsLine: 'Cancel now and everything stays open until {date}.',
    cancelTrial: 'Cancel and pay nothing',
    cancelPaid: 'Cancel Teacher Pro',
    keep: 'Keep Teacher Pro',
    cancelledTitle: 'Cancelled. You will not be charged.',
    cancelledBody: 'Everything stays open until {date}. Your classes, students and reports are saved.',
    stamp: 'Cancelled',
    feedbackTitle: 'What should we do better?',
    feedbackPlaceholder: 'Tell us what was missing or did not work',
    feedbackSend: 'Send',
    feedbackSent: 'Thank you. We read every message.',
    error: 'That did not work. Please try again.',
    signInTitle: 'Sign in to manage your free days',
    signIn: 'Sign in',
    noneTitle: 'No charge is coming',
    noneBody: 'This account has no running trial or subscription.',
    home: 'Go to Teacher Home',
  },
  he: {
    trialTitle: 'הימים החינמיים מסתיימים ב־{date}',
    paidTitle: 'פרו למורים מתחדש ב־{date}',
    chargeLabel: 'מועד החיוב',
    amountLabel: 'סכום',
    monthly: 'אחר כך אותו סכום בכל חודש, עד שמבטלים.',
    keepsLine: 'אם תבטלו עכשיו, הכול יישאר פתוח עד {date}.',
    cancelTrial: 'לבטל ולא לשלם כלום',
    cancelPaid: 'לבטל את פרו למורים',
    keep: 'להישאר בפרו למורים',
    cancelledTitle: 'בוטל. לא תחויבו.',
    cancelledBody: 'הכול נשאר פתוח עד {date}. הכיתות, התלמידים והדוחות שמורים.',
    stamp: 'בוטל',
    feedbackTitle: 'מה כדאי לנו לשפר?',
    feedbackPlaceholder: 'ספרו לנו מה היה חסר או לא עבד',
    feedbackSend: 'שליחה',
    feedbackSent: 'תודה. אנחנו קוראים כל הודעה.',
    error: 'זה לא הצליח. נסו שוב.',
    signInTitle: 'היכנסו כדי לנהל את הימים החינמיים',
    signIn: 'כניסה',
    noneTitle: 'לא צפוי חיוב',
    noneBody: 'אין בחשבון הזה ניסיון פעיל או מנוי.',
    home: 'למסך הבית למורים',
  },
  es: {
    trialTitle: 'Tus días gratis terminan el {date}',
    paidTitle: 'Teacher Pro se renueva el {date}',
    chargeLabel: 'Fecha del cobro',
    amountLabel: 'Importe',
    monthly: 'Después, el mismo importe cada mes hasta que canceles.',
    keepsLine: 'Si cancelas ahora, todo sigue abierto hasta el {date}.',
    cancelTrial: 'Cancelar y no pagar nada',
    cancelPaid: 'Cancelar Teacher Pro',
    keep: 'Seguir con Teacher Pro',
    cancelledTitle: 'Cancelado. No se te cobrará nada.',
    cancelledBody: 'Todo sigue abierto hasta el {date}. Tus clases, alumnos e informes están guardados.',
    stamp: 'Cancelado',
    feedbackTitle: '¿Qué deberíamos mejorar?',
    feedbackPlaceholder: 'Cuéntanos qué faltó o qué no funcionó',
    feedbackSend: 'Enviar',
    feedbackSent: 'Gracias. Leemos todos los mensajes.',
    error: 'No funcionó. Inténtalo de nuevo.',
    signInTitle: 'Inicia sesión para gestionar tus días gratis',
    signIn: 'Iniciar sesión',
    noneTitle: 'No hay ningún cobro previsto',
    noneBody: 'Esta cuenta no tiene ninguna prueba ni suscripción activa.',
    home: 'Ir al inicio para docentes',
  },
  sv: {
    trialTitle: 'Dina gratisdagar slutar {date}',
    paidTitle: 'Teacher Pro förnyas {date}',
    chargeLabel: 'Betalningsdag',
    amountLabel: 'Belopp',
    monthly: 'Sedan samma belopp varje månad tills du avslutar.',
    keepsLine: 'Avslutar du nu är allt öppet till {date}.',
    cancelTrial: 'Avsluta och betala ingenting',
    cancelPaid: 'Avsluta Teacher Pro',
    keep: 'Behåll Teacher Pro',
    cancelledTitle: 'Avslutat. Inget dras.',
    cancelledBody: 'Allt är öppet till {date}. Klasser, elever och rapporter är sparade.',
    stamp: 'Avslutat',
    feedbackTitle: 'Vad borde vi göra bättre?',
    feedbackPlaceholder: 'Berätta vad som saknades eller inte fungerade',
    feedbackSend: 'Skicka',
    feedbackSent: 'Tack. Vi läser alla meddelanden.',
    error: 'Det gick inte. Försök igen.',
    signInTitle: 'Logga in för att hantera dina gratisdagar',
    signIn: 'Logga in',
    noneTitle: 'Ingen betalning är på väg',
    noneBody: 'Kontot har ingen aktiv provperiod eller prenumeration.',
    home: 'Till lärarens startsida',
  },
  ja: {
    trialTitle: '無料期間は{date}に終わります',
    paidTitle: 'Teacher Proは{date}に更新されます',
    chargeLabel: '請求日',
    amountLabel: '金額',
    monthly: 'その後は、解約するまで毎月同じ金額です。',
    keepsLine: '今解約しても、{date}まではすべて使えます。',
    cancelTrial: '解約して支払わない',
    cancelPaid: 'Teacher Proを解約する',
    keep: 'Teacher Proを続ける',
    cancelledTitle: '解約しました。請求はありません。',
    cancelledBody: '{date}まではすべて使えます。クラス、生徒、レポートは保存されています。',
    stamp: '解約済み',
    feedbackTitle: '改善してほしいことはありますか？',
    feedbackPlaceholder: '足りなかったことや、うまくいかなかったことを教えてください',
    feedbackSend: '送信',
    feedbackSent: 'ありがとうございます。すべて読んでいます。',
    error: 'うまくいきませんでした。もう一度お試しください。',
    signInTitle: 'ログインして無料期間を管理',
    signIn: 'ログイン',
    noneTitle: '請求の予定はありません',
    noneBody: 'このアカウントには、有効なトライアルもサブスクリプションもありません。',
    home: '先生のホームへ',
  },
  ru: {
    trialTitle: 'Бесплатные дни закончатся {date}',
    paidTitle: 'Teacher Pro продлится {date}',
    chargeLabel: 'Дата списания',
    amountLabel: 'Сумма',
    monthly: 'Затем та же сумма каждый месяц, пока вы не отмените.',
    keepsLine: 'Если отменить сейчас, всё останется открытым до {date}.',
    cancelTrial: 'Отменить и ничего не платить',
    cancelPaid: 'Отменить Teacher Pro',
    keep: 'Оставить Teacher Pro',
    cancelledTitle: 'Отменено. Ничего не спишется.',
    cancelledBody: 'Всё останется открытым до {date}. Классы, ученики и отчёты сохранены.',
    stamp: 'Отменено',
    feedbackTitle: 'Что нам улучшить?',
    feedbackPlaceholder: 'Расскажите, чего не хватило или что не сработало',
    feedbackSend: 'Отправить',
    feedbackSent: 'Спасибо. Мы читаем каждое сообщение.',
    error: 'Не получилось. Попробуйте ещё раз.',
    signInTitle: 'Войдите, чтобы управлять бесплатными днями',
    signIn: 'Войти',
    noneTitle: 'Списаний не будет',
    noneBody: 'На этом аккаунте нет пробного периода или подписки.',
    home: 'На главную для учителей',
  },
};

export function teacherTrialPageCopy(locale: string, date: string): TeacherTrialPageCopy {
  const l = trialCopyBase(locale);
  const raw = COPY[l] ?? COPY.en;
  const filled = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v.replace('{date}', date)])) as Raw;
  return { ...filled, dir: TRIAL_COPY_RTL.has(l) ? 'rtl' : 'ltr', amount: `$${TEACHER_PRO_PRICE_USD}` };
}

export type TrialPageState = 'trial' | 'paid' | 'cancelled' | 'none';

/** What the page is about. Only a provider plan can be charged, so a gift or a kept free plan is 'none'. */
export function trialPageState(pro: { hasPro: boolean; source: string; status: string; cancelAtPeriodEnd: boolean }): TrialPageState {
  if (!pro.hasPro || pro.source !== 'polar') return 'none';
  if (pro.cancelAtPeriodEnd) return 'cancelled';
  return pro.status === 'trialing' ? 'trial' : 'paid';
}
