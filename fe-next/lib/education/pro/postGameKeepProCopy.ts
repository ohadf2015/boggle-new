/**
 * The slim "keep Pro" strip on the host results, shown after a real class game while the
 * teacher is still inside the free access window. Billing starts the day the window ends
 * (the checkout's Polar trial is the days left, polarTrialPlan), so the copy names that day.
 *
 * Self-contained per locale, same reason as the other money-path copy: a partial catalogue
 * must not render a raw key next to a price.
 */
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { formatTrialEnd } from '@/lib/education/pro/keepAfterTrialCopy';
import { TRIAL_COPY_RTL, trialCopyBase } from '@/lib/education/pro/trialCtaCopy';

export const POST_GAME_KEEP_PRO_PLACEMENT = 'post_game_keep_pro' as const;
/** Year link: the plan page, not an auto-opened checkout (not a PRO_OFFER_PLACEMENTS entry). */
export const POST_GAME_KEEP_PRO_YEAR_SOURCE = 'post_game_keep_pro_year' as const;

export type PostGameKeepProCopy = { title: string; body: string; cta: string; year: string; dir?: 'rtl' };

const COPY: Record<string, Omit<PostGameKeepProCopy, 'dir'>> = {
  en: { title: 'Free Pro until {date}', body: 'Keep it: {price} a month from {date}, nothing today.', cta: 'Keep Pro', year: 'Or pay once for a year' },
  he: { title: 'פרו בחינם עד {date}', body: 'להשאיר: {price} לחודש מ־{date}, בלי חיוב היום.', cta: 'להשאיר פרו', year: 'או תשלום אחד לשנה' },
  es: { title: 'Pro gratis hasta el {date}', body: 'Consérvalo: {price} al mes desde el {date}, nada hoy.', cta: 'Seguir con Pro', year: 'O un solo pago por un año' },
  sv: { title: 'Gratis Pro till {date}', body: 'Behåll det: {price} i månaden från {date}, inget i dag.', cta: 'Behåll Pro', year: 'Eller betala en gång för ett år' },
  ja: { title: '{date}までProは無料', body: '続けるなら{date}から月{price}。今日の請求はありません。', cta: 'Proを続ける', year: '1年分をまとめて支払う' },
  ru: { title: 'Pro бесплатно до {date}', body: 'Оставить: {price} в месяц с {date}, сегодня ничего.', cta: 'Оставить Pro', year: 'Или один платёж за год' },
};

const LRI = '\u2066';
const PDI = '\u2069';

export function postGameKeepProCopy(locale: string, accessTrialEndsAt: string): PostGameKeepProCopy {
  const l = trialCopyBase(locale);
  const known = Boolean(COPY[l]);
  const raw = COPY[l] ?? COPY.en;
  const rtl = TRIAL_COPY_RTL.has(l);
  const wrap = (s: string) => (rtl ? `${LRI}${s}${PDI}` : s);
  const params: Record<string, string> = {
    price: wrap(`$${TEACHER_PRO_PRICE_USD}`),
    date: wrap(formatTrialEnd(accessTrialEndsAt, known ? l : 'en')),
  };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (m, k: string) => params[k] ?? m);
  return {
    title: fill(raw.title),
    body: fill(raw.body),
    cta: raw.cta,
    year: raw.year,
    ...(rtl ? { dir: 'rtl' as const } : {}),
  };
}

/**
 * Show the strip only to a free teacher inside a live access window, who has not used a
 * Polar trial yet (a used one means the checkout would charge today, which the copy denies),
 * after a round with at least `minStudents` real students.
 */
export function showPostGameKeepPro(args: {
  known: boolean;
  hasPro: boolean;
  trialUsed: boolean;
  accessTrialExpires: string | null;
  students: number;
  minStudents: number;
  practice: boolean;
  nowMs: number;
}): boolean {
  if (!args.known || args.hasPro || args.trialUsed || args.practice) return false;
  if (args.students < args.minStudents) return false;
  const end = args.accessTrialExpires ? Date.parse(args.accessTrialExpires) : Number.NaN;
  return Number.isFinite(end) && end > args.nowMs;
}
