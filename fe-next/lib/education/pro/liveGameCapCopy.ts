/**
 * The free plan's monthly class games: the lobby meter (from game LIVE_GAME_METER_FROM) and
 * the card that takes GO LIVE's place once they are used up.
 *
 * Self-contained per locale, same reason as the other money-path copy: a partial catalogue
 * must not render a raw key next to a price.
 */
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { formatTrialEnd } from '@/lib/education/pro/keepAfterTrialCopy';
import { TRIAL_COPY_RTL, trialCopyBase } from '@/lib/education/pro/trialCtaCopy';

export const LIVE_GAME_CAP_PLACEMENT = 'live_game_limit_card' as const;
/** School link: the plan page on the school tab, not an auto-opened checkout. */
export const LIVE_GAME_CAP_SCHOOL_SOURCE = 'live_game_limit_school' as const;

export type LiveGameCapCopy = {
  meter: string;
  title: string;
  body: string;
  ctaTrial: string;
  ctaPaid: string;
  trialNote: string;
  school: string;
  dir?: 'rtl';
};

type Raw = Omit<LiveGameCapCopy, 'dir'>;

const COPY: Record<string, Raw> = {
  en: {
    meter: '{used} of {limit} free class games this month',
    title: 'You used all {limit} free class games this month',
    body: 'Pro runs unlimited class games. Your free games come back on {date}.',
    ctaTrial: 'Try Pro free for {days} days',
    ctaPaid: 'Get Pro for {price} a month',
    trialNote: 'Card needed. Nothing is charged for {days} days, then {price} a month. Cancel anytime.',
    school: 'Ask your school to pay',
  },
  he: {
    meter: '{used} מתוך {limit} משחקי כיתה חינמיים החודש',
    title: 'השתמשת בכל {limit} משחקי הכיתה החינמיים החודש',
    body: 'עם פרו משחקי הכיתה ללא הגבלה. המשחקים החינמיים חוזרים ב־{date}.',
    ctaTrial: 'לנסות פרו בחינם ל־{days} ימים',
    ctaPaid: 'לקבל פרו ב־{price} לחודש',
    trialNote: 'צריך כרטיס. אין חיוב במשך {days} ימים, ואחר כך {price} לחודש. אפשר לבטל בכל עת.',
    school: 'לבקש מבית הספר לשלם',
  },
  es: {
    meter: '{used} de {limit} partidas de clase gratis este mes',
    title: 'Usaste las {limit} partidas de clase gratis de este mes',
    body: 'Con Pro las partidas de clase son ilimitadas. Tus partidas gratis vuelven el {date}.',
    ctaTrial: 'Prueba Pro gratis {days} días',
    ctaPaid: 'Pro por {price} al mes',
    trialNote: 'Se pide tarjeta. No se cobra nada durante {days} días y después son {price} al mes. Cancela cuando quieras.',
    school: 'Pide a tu escuela que lo pague',
  },
  sv: {
    meter: '{used} av {limit} gratis klassmatcher den här månaden',
    title: 'Du har använt alla {limit} gratis klassmatcher den här månaden',
    body: 'Med Pro är klassmatcherna obegränsade. Dina gratis matcher kommer tillbaka {date}.',
    ctaTrial: 'Testa Pro gratis i {days} dagar',
    ctaPaid: 'Skaffa Pro för {price} i månaden',
    trialNote: 'Kort krävs. Inget dras på {days} dagar, sedan {price} i månaden. Avsluta när du vill.',
    school: 'Be din skola att betala',
  },
  ja: {
    meter: '今月の無料クラスゲーム {used}/{limit}',
    title: '今月の無料クラスゲーム{limit}回を使い切りました',
    body: 'Proならクラスゲームは無制限です。無料ゲームは{date}に戻ります。',
    ctaTrial: 'Proを{days}日間無料で試す',
    ctaPaid: '月{price}でProにする',
    trialNote: 'カードが必要です。{days}日間は請求されず、その後は月{price}です。いつでも解約できます。',
    school: '学校に支払いを頼む',
  },
  ru: {
    meter: '{used} из {limit} бесплатных игр с классом в этом месяце',
    title: 'Все {limit} бесплатных игр с классом в этом месяце использованы',
    body: 'С Pro игры с классом без ограничений. Бесплатные игры вернутся {date}.',
    ctaTrial: 'Попробовать Pro бесплатно {days} дней',
    ctaPaid: 'Pro за {price} в месяц',
    trialNote: 'Нужна карта. {days} дней ничего не списывается, затем {price} в месяц. Отменить можно в любой момент.',
    school: 'Попросить школу оплатить',
  },
};

export const LIVE_GAME_CAP_COPY_LOCALES = Object.keys(COPY);

const LRI = '\u2066';
const PDI = '\u2069';

export function liveGameCapCopy(
  locale: string,
  args: { used: number; limit: number; resetsAt: string },
): LiveGameCapCopy {
  const l = trialCopyBase(locale);
  const known = Boolean(COPY[l]);
  const raw = COPY[l] ?? COPY.en;
  const rtl = TRIAL_COPY_RTL.has(l);
  const wrap = (s: string) => (rtl ? `${LRI}${s}${PDI}` : s);
  const params: Record<string, string> = {
    used: wrap(String(Math.min(args.used, args.limit))),
    limit: wrap(String(args.limit)),
    price: wrap(`$${TEACHER_PRO_PRICE_USD}`),
    days: wrap(String(TEACHER_PRO_TRIAL_DAYS)),
    date: wrap(formatTrialEnd(args.resetsAt, known ? l : 'en')),
  };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (m, k: string) => params[k] ?? m);
  const out = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, fill(v)])) as Raw;
  return { ...out, ...(rtl ? { dir: 'rtl' as const } : {}) };
}
