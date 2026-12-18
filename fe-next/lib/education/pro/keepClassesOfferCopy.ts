/**
 * Copy for the "two ways to keep your classes and lists" offer shown when a
 * teacher's free trial has ended, and on the cancel step before the Polar portal.
 *
 *   1. Teacher Pro at $9/mo (the existing checkout on trial-ended surfaces; on the
 *      cancel step the teacher already has Pro, so that choice just keeps the plan).
 *   2. "Get a school quote" -> the existing /education/for-schools quote page.
 *
 * The school CTA and price note reuse resultsTrialCopy (quoteCta / quoteNote), so
 * the school price never drifts from SCHOOL_PRICING. Self-contained per locale,
 * same pattern as trialEndingCardCopy.
 */
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TRIAL_COPY_RTL, trialCopyBase, resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';

export type KeepClassesOfferCopy = {
  /** Lead line above the two choices. */
  title: string;
  /** Trial ended: the $9/mo Teacher Pro choice (existing checkout). */
  proCta: string;
  /** Cancel step: keep the plan the teacher already has. */
  keepCta: string;
  schoolCta: string;
  schoolNote: string;
  dir?: 'rtl';
};

const LRI = '\u2066';
const PDI = '\u2069';

type Forms = { title: string; proCta: string; keepCta: string };

const COPY: Record<string, Forms> = {
  en: {
    title: 'Two ways to keep your classes and lists',
    proCta: 'Keep Teacher Pro: {price}/mo',
    keepCta: 'Keep Teacher Pro ({price}/mo)',
  },
  he: {
    title: 'שתי דרכים לשמור את הכיתות והרשימות שלכם',
    proCta: 'להמשיך עם פרו למורים ב-{price} לחודש',
    keepCta: 'להישאר עם פרו למורים ({price} לחודש)',
  },
  es: {
    title: 'Dos formas de conservar tus clases y listas',
    proCta: 'Seguir con Teacher Pro: {price}/mes',
    keepCta: 'Mantener Teacher Pro ({price}/mes)',
  },
  sv: {
    title: 'Två sätt att behålla dina klasser och listor',
    proCta: 'Behåll Teacher Pro: {price}/mån',
    keepCta: 'Behåll Teacher Pro ({price}/mån)',
  },
  ja: {
    title: 'クラスとリストを残す2つの方法',
    proCta: 'Teacher Proを続ける：月{price}',
    keepCta: 'Teacher Proを続ける（月{price}）',
  },
  ru: {
    title: 'Два способа сохранить ваши классы и списки',
    proCta: 'Продолжить с Teacher Pro: {price}/мес',
    keepCta: 'Оставить Teacher Pro ({price}/мес)',
  },
};

export function keepClassesOfferCopy(locale: string): KeepClassesOfferCopy {
  const l = trialCopyBase(locale);
  const forms = COPY[l] ?? COPY.en;
  const rtl = TRIAL_COPY_RTL.has(l);
  const raw = '$' + TEACHER_PRO_PRICE_USD;
  const price = rtl ? LRI + raw + PDI : raw;
  const fill = (s: string) => s.replace('{price}', price);
  const results = resultsTrialCopy(locale);
  return {
    title: forms.title,
    proCta: fill(forms.proCta),
    keepCta: fill(forms.keepCta),
    schoolCta: results.quoteCta,
    schoolNote: results.quoteNote,
    ...(rtl ? { dir: 'rtl' as const } : {}),
  };
}

export const KEEP_CLASSES_COPY_LOCALES = Object.keys(COPY);

/** Placements for the school-quote choice (impression + click). */
export const TRIAL_ENDED_SCHOOL_QUOTE_PLACEMENT = 'trial_ended_school_quote' as const;
export const DASHBOARD_TRIAL_ENDED_SCHOOL_QUOTE_PLACEMENT = 'dashboard_trial_ended_school_quote' as const;
export const CANCEL_STEP_SCHOOL_QUOTE_PLACEMENT = 'cancel_step_school_quote' as const;
/** Under the existing post-game Teacher Pro offer on the host's /education/live results. */
export const POST_GAME_SCHOOL_QUOTE_PLACEMENT = 'post_game_school_quote' as const;

export function schoolQuoteHrefFor(language: string, placement: string): string {
  return '/' + trialCopyBase(language) + '/education/for-schools?source=' + placement;
}
