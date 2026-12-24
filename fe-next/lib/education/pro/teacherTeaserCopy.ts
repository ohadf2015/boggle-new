/**
 * The page a teacher without a plan sees: a sample round, what the trial opens, and the
 * trial terms. Also the short "opening your classroom" wait after checkout.
 *
 * Self-contained per locale, same reason as the other money-path copy (trialCtaCopy): a
 * partial catalogue must never render a raw key next to a price or a charge date.
 */
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { formatTrialEnd } from '@/lib/education/pro/keepAfterTrialCopy';
import { TRIAL_COPY_RTL, trialCopyBase } from '@/lib/education/pro/trialCtaCopy';
import { TEASER_RAW, type TeaserRaw } from '@/lib/education/pro/teacherTeaserCopy.data';

const DAY_MS = 86_400_000;

export type TeacherTeaserCopy = TeaserRaw & {
  dir: 'ltr' | 'rtl';
  /** Day of the first charge if the trial starts now, already formatted. */
  chargeDate: string;
};

/** Every string filled for a trial that starts at `nowMs`. Per-round slots ({n}, {found}...) stay for `fillTeaser`. */
export function teacherTeaserCopy(locale: string, nowMs: number): TeacherTeaserCopy {
  const l = trialCopyBase(locale);
  const raw = TEASER_RAW[l] ?? TEASER_RAW.en;
  const rtl = TRIAL_COPY_RTL.has(l);
  const ltr = (s: string) => (rtl ? `\u2066${s}\u2069` : s);
  const day = (offset: number) => formatTrialEnd(new Date(nowMs + offset * DAY_MS).toISOString(), l);
  const chargeDate = day(TEACHER_PRO_TRIAL_DAYS);
  const params = {
    days: String(TEACHER_PRO_TRIAL_DAYS),
    price: ltr(`$${TEACHER_PRO_PRICE_USD}`),
    zero: ltr('$0'),
    date: chargeDate,
    remind: day(TEACHER_PRO_TRIAL_DAYS - 1),
  };
  const fill = <V>(v: V): V => {
    if (typeof v === 'string') return fillTeaser(v, params) as V;
    if (Array.isArray(v)) return v.map(fill) as V;
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)])) as V;
    return v;
  };
  return { ...fill(raw), dir: rtl ? 'rtl' : 'ltr', chargeDate };
}

export function fillTeaser(text: string, params: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (slot, key: string) => (key in params ? String(params[key]) : slot));
}
