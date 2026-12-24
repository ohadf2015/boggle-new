/**
 * "Send this to your principal": the link a teacher shares, and the words around it.
 *
 * The principal-facing page lives at /education/for-principals and is written in the
 * locales listed in BODY_LOCALES (lib/seo/bodyLocales.ts). A teacher in any other locale
 * shares the localized for-schools page instead, so the principal never lands on copy
 * in a language the teacher did not write in.
 *
 * Share links carry `src` (which surface the teacher shared from) plus utm tags, so the
 * `principal_page_viewed` event can say where principal traffic comes from. The optional
 * `for` name reuses the sanitiser of the existing "ask your school" flow, because it is
 * printed on our page from a URL anyone can craft.
 */
import { PRO_COPY_PARAMS as P } from './proFeatures';
import { sanitizeRequesterName } from './pro/askSchool';
import type { PrincipalShareSurface } from './proFunnelTelemetry';

export const PRINCIPAL_PAGE_PATH = '/education/for-principals';
export const FOR_SCHOOLS_PATH = '/education/for-schools';
export const PRINCIPAL_PAGE_LOCALES: readonly string[] = ['en', 'he'];
export const CANONICAL_ORIGIN = 'https://www.lexiclash.live';

export function hasPrincipalPage(locale: string): boolean {
  return PRINCIPAL_PAGE_LOCALES.includes(locale);
}

/** Link a teacher shares from `surface`; null when the locale has no principal page. */
export function buildPrincipalPageLink({
  origin,
  locale,
  surface,
  name,
}: {
  origin: string;
  locale: string;
  surface: PrincipalShareSurface;
  name?: string;
}): string | null {
  if (!hasPrincipalPage(locale)) return null;
  const url = new URL(`/${locale}${PRINCIPAL_PAGE_PATH}`, origin || CANONICAL_ORIGIN);
  url.searchParams.set('src', surface);
  url.searchParams.set('utm_source', 'teacher_share');
  url.searchParams.set('utm_medium', 'link');
  url.searchParams.set('utm_campaign', 'send_to_principal');
  const clean = sanitizeRequesterName(name);
  if (clean) url.searchParams.set('for', clean);
  return url.toString();
}

/** Link to share: the principal page where it exists, else the localized for-schools page. */
export function buildShareLink(args: {
  origin: string;
  locale: string;
  surface: PrincipalShareSurface;
  name?: string;
}): string {
  const principal = buildPrincipalPageLink(args);
  if (principal) return principal;
  const url = new URL(`/${args.locale}${FOR_SCHOOLS_PATH}`, args.origin || CANONICAL_ORIGIN);
  url.searchParams.set('src', args.surface);
  url.searchParams.set('utm_source', 'teacher_share');
  url.searchParams.set('utm_medium', 'link');
  url.searchParams.set('utm_campaign', 'send_to_principal');
  return url.toString();
}

export interface PrincipalShareCopy {
  title: string;
  lead: string;
  copy: string;
  copied: string;
  copyFailed: string;
  email: string;
  subject: string;
  /** `{link}` is replaced with the share link. */
  body: string;
}

const PRICE = `${P.schoolPrice}`;
const MIN = P.schoolMin;

const COPY: Record<string, PrincipalShareCopy> = {
  en: {
    title: 'Send this to your principal',
    lead: 'One page with the price, how invoice and PO payment works, and a quote form.',
    copy: 'Copy link',
    copied: 'Link copied. Paste it into an email or chat.',
    copyFailed: "Couldn't copy. Try the email button instead.",
    email: 'Email it',
    subject: `LexiClash for our school: from ${PRICE} per teacher / year`,
    body: `Hi,\n\nI use LexiClash for vocabulary games in class, and I'd like us to look at the school plan.\n\nCost: from ${PRICE} per teacher per year for ${MIN}+ teachers, paid by invoice or PO.\nWhat I get: live class games and a report of the words my students missed.\nStudent data: students join with a code and a display name, no email or password. The page links to details of what is stored and how to delete it, for whoever checks privacy.\n\n{link}\n\nCould we talk about it this week?\n\nThank you`,
  },
  he: {
    title: 'שלחו את זה למנהל/ת בית הספר',
    lead: 'עמוד אחד עם המחיר, איך עובד תשלום בחשבונית או בהזמנת רכש, וטופס להצעת מחיר.',
    copy: 'העתקת קישור',
    copied: 'הקישור הועתק. הדביקו אותו במייל או בצ׳אט.',
    copyFailed: 'לא הצלחנו להעתיק. נסו את כפתור המייל.',
    email: 'שליחה במייל',
    subject: `LexiClash לבית הספר שלנו: החל מ-${PRICE} למורה לשנה`,
    body: `שלום,\n\nאני משתמש/ת ב-LexiClash למשחקי אוצר מילים בכיתה, ואשמח שנבדוק את המסלול לבתי ספר.\n\nמחיר: החל מ-${PRICE} למורה לשנה, מ-${MIN} מורים ומעלה, בחשבונית או בהזמנת רכש.\nמה זה נותן לי: משחקים חיים לכל הכיתה ודוח על המילים שהתלמידים פספסו.\nנתוני תלמידים: מצטרפים עם קוד ושם תצוגה, בלי אימייל ובלי סיסמה. בעמוד יש קישור לפירוט של מה שנשמר ואיך מוחקים, למי שבודק פרטיות.\n\n{link}\n\nאפשר לדבר על זה השבוע?\n\nתודה`,
  },
  sv: {
    title: 'Skicka till din rektor',
    lead: 'En sida med priset, hur betalning mot faktura eller inköpsorder fungerar och ett offertformulär.',
    copy: 'Kopiera länk',
    copied: 'Länken kopierades. Klistra in den i ett mejl eller en chatt.',
    copyFailed: 'Kunde inte kopiera. Prova mejlknappen i stället.',
    email: 'Mejla den',
    subject: `LexiClash för vår skola: från ${PRICE} per lärare och år`,
    body: `Hej,\n\nJag använder LexiClash för ordförrådsspel i klassrummet. Den här sidan beskriver skolplanen (från ${PRICE} per lärare och år för ${MIN}+ lärare, betalning mot faktura eller inköpsorder) och har ett offertformulär:\n\n{link}\n\nTack`,
  },
  ja: {
    title: '校長先生に送る',
    lead: '料金、請求書・発注書での支払い方法、見積もりフォームをまとめた1ページです。',
    copy: 'リンクをコピー',
    copied: 'リンクをコピーしました。メールやチャットに貼り付けてください。',
    copyFailed: 'コピーできませんでした。メールのボタンをお試しください。',
    email: 'メールで送る',
    subject: `LexiClashを学校で:教員1人あたり年${PRICE}から`,
    body: `お疲れさまです。\n\n授業でLexiClashの語彙ゲームを使っています。学校向けプラン(教員${MIN}名以上、1人あたり年${PRICE}から、請求書または発注書でお支払い)の説明と見積もりフォームがこちらのページにあります。\n\n{link}\n\nよろしくお願いします。`,
  },
  es: {
    title: 'Envíaselo a tu director/a',
    lead: 'Una página con el precio, cómo funcionan el pago por factura u orden de compra y un formulario de presupuesto.',
    copy: 'Copiar enlace',
    copied: 'Enlace copiado. Pégalo en un correo o en un chat.',
    copyFailed: 'No se pudo copiar. Prueba el botón de correo.',
    email: 'Enviar por correo',
    subject: `LexiClash para nuestro centro: desde ${PRICE} por docente al año`,
    body: `Hola,\n\nUso LexiClash para juegos de vocabulario en clase. Esta página explica el plan para centros (desde ${PRICE} por docente al año, a partir de ${MIN} docentes, pago por factura u orden de compra) y tiene un formulario de presupuesto:\n\n{link}\n\nGracias`,
  },
  ru: {
    title: 'Отправьте директору',
    lead: 'Одна страница с ценой, оплатой по счёту или заказу на закупку и формой запроса предложения.',
    copy: 'Скопировать ссылку',
    copied: 'Ссылка скопирована. Вставьте её в письмо или чат.',
    copyFailed: 'Не удалось скопировать. Попробуйте кнопку письма.',
    email: 'Отправить письмом',
    subject: `LexiClash для нашей школы: от ${PRICE} за учителя в год`,
    body: `Здравствуйте!\n\nЯ использую LexiClash для словарных игр на уроках. На этой странице описан тариф для школ (от ${PRICE} за учителя в год, от ${MIN} учителей, оплата по счёту или заказу на закупку) и есть форма запроса предложения:\n\n{link}\n\nСпасибо`,
  },
};

export function getPrincipalShareCopy(locale: string): PrincipalShareCopy {
  return COPY[locale] ?? COPY.en;
}

export function buildMailto(subject: string, body: string): string {
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
