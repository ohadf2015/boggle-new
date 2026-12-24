import { TEACHER_PRO_TRIAL_DAYS as D } from '@/lib/education/pro/trialDays';
import { TEACHER_PRO_PRICE_USD as P } from '@/lib/education/freeTierLimits';
import type { TeacherLocale } from '@/lib/education/types';

export const TEACHER_EMAIL_SITE = 'https://www.lexiclash.live';
/** Replies to trial emails go to Ohad, who reads them. */
export const TEACHER_EMAIL_REPLY_TO = 'lexiclash.game@gmail.com';

/** Every teacher-page link in an email goes through here, so the visit it brings is attributed to that email. */
export function teacherEmailUrl(locale: string, path: string, campaign: string, params: Record<string, string> = {}): string {
  const url = new URL(`${TEACHER_EMAIL_SITE}/${locale}${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set('utm_source', 'email');
  url.searchParams.set('utm_medium', 'lifecycle');
  url.searchParams.set('utm_campaign', campaign);
  return url.toString().replace(/\+/g, '%20');
}

const NEW_TEACHER_TERMS: Record<TeacherLocale, string> = {
  en: `New teacher accounts open a class with ${D} free days of Teacher Pro: you add a card, nothing is charged before they end, then it's $${P} a month until you cancel. We email you the day before.`,
  he: `בחשבונות מורים חדשים פותחים כיתה עם ${D} ימים חינם של Teacher Pro: מוסיפים כרטיס, אין חיוב לפני שהם נגמרים, ואחר כך ${P}$ לחודש עד שמבטלים. יום לפני החיוב נשלח מייל.`,
  sv: `Nya lärarkonton öppnar en klass med ${D} gratisdagar av Teacher Pro: du lägger till ett kort, inget dras innan de är slut och sedan kostar det $${P} i månaden tills du avslutar. Vi mejlar dig dagen innan.`,
  ja: `新しい教師アカウントでは、Teacher Proの${D}日間無料トライアルでクラスを作成します。カードの登録が必要ですが、期間が終わるまで請求はなく、その後は解約するまで月$${P}です。請求の前日にメールでお知らせします。`,
  es: `Las cuentas docentes nuevas abren su clase con ${D} días gratis de Teacher Pro: añades una tarjeta, no se cobra nada antes de que terminen y después son $${P} al mes hasta que canceles. Te avisamos por correo el día antes.`,
  ru: `В новых аккаунтах учителя класс открывается с ${D} бесплатными днями Teacher Pro: вы привязываете карту, до их окончания ничего не списывается, затем $${P} в месяц, пока вы не отмените. За день до списания мы пришлём письмо.`,
};

/**
 * What opening a first class takes, for an email that reaches teachers from before the card trial
 * and new ones alike: it speaks of new accounts, so it is true for both.
 */
export function newTeacherTerms(locale: TeacherLocale): string {
  return NEW_TEACHER_TERMS[locale] ?? NEW_TEACHER_TERMS.en;
}

/** "lenita" -> "Lenita", "Lino Bossio" -> "Lino". Empty stays empty so copy can fall back. */
export function firstName(fullName: string | null | undefined): string {
  const first = (fullName ?? '').trim().split(/\s+/)[0] ?? '';
  return first ? first.charAt(0).toLocaleUpperCase() + first.slice(1) : '';
}
