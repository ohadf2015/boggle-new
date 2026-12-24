'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';
import { useUpsellImpression, type UpsellImpression } from '@/lib/education/useUpsellImpression';
import { trackTeacherProUpgradeClick, type TeacherProUpgradePlacement } from '@/lib/education/proFunnelTelemetry';
import { useCheckoutBlockedInApp } from '@/hooks/useCheckoutBlockedInApp';

/**
 * Hard Teacher Pro checkout CTA for SSR classroom traffic.
 *
 * EducationHero and ProFramingSection sit behind AuthContext's `loading: true`
 * SSR default, so crawlers and slow first paints never saw a money path — only
 * soft "$9/month" copy in SEO JSON-LD. This block needs no auth state, mirrors
 * NoAccountCta's self-contained locale copy, and always ships in HTML.
 *
 * Destination is the upgrade page (`/{locale}/teacher/upgrade`), which owns the checkout POST.
 */

export type TeacherProCheckoutCopy = {
  heading: string;
  body: string;
  cta: string;
  note: string;
};

export const TEACHER_PRO_CHECKOUT_PATH = '/teacher/upgrade';

const LRI = '⁦';
const PDI = '⁩';
/** Left-to-right isolate: keeps "$9" whole inside RTL sentences. */
const ltr = (s: string) => `${LRI}${s}${PDI}`;
const PRO_HE = 'פרו למורים';

// First-paint fallback only: the locale-root landing ships a partial catalogue without eg2Pro.*.
const UPGRADE_CTA: Record<string, string> = {
  en: 'Upgrade to Teacher Pro',
  he: `שדרגו ל${PRO_HE}`,
  es: 'Mejora a Teacher Pro',
  sv: 'Uppgradera till Teacher Pro',
  ja: 'Teacher Proにアップグレード',
  ru: 'Перейти на Teacher Pro',
};

export function teacherProUpgradeCtaLabel(locale: string): string {
  return UPGRADE_CTA[locale.toLowerCase().split('-')[0]] ?? UPGRADE_CTA.en;
}

const COPY: Record<string, TeacherProCheckoutCopy> = {
  en: {
    heading: 'Teacher Pro — {price}/mo',
    body: 'Unlimited classes, analytics, and printable reports. {days} days free, then {price} a month.',
    cta: 'Start Teacher Pro — {price}/mo',
    note: 'Card needed · Cancel anytime · Students always free',
  },
  he: {
    heading: `${PRO_HE} — {price} לחודש`,
    body: 'כיתות ללא הגבלה, אנליטיקה ודוחות להדפסה. {days} ימים חינם, ואחר כך {price} לחודש.',
    cta: `התחלת ${PRO_HE} — {price} לחודש`,
    note: 'נדרש כרטיס · ביטול בכל עת · לתלמידים תמיד חינם',
  },
  es: {
    heading: 'Teacher Pro — {price}/mes',
    body: 'Clases ilimitadas, analíticas e informes imprimibles. {days} días gratis y después {price} al mes.',
    cta: 'Empezar Teacher Pro — {price}/mes',
    note: 'Se pide tarjeta · Cancela cuando quieras · Gratis siempre para alumnos',
  },
  sv: {
    heading: 'Teacher Pro — {price}/mån',
    body: 'Obegränsade klasser, analys och utskrivbara rapporter. {days} dagar gratis, sedan {price} i månaden.',
    cta: 'Starta Teacher Pro — {price}/mån',
    note: 'Kort krävs · Avsluta när du vill · Alltid gratis för elever',
  },
  ja: {
    heading: 'Teacher Pro — 月{price}',
    body: 'クラス無制限、分析、印刷できるレポート。{days}日間無料、その後は月{price}です。',
    cta: 'Teacher Proを始める — 月{price}',
    note: 'カード登録が必要 · いつでも解約できます · 生徒は無料',
  },
  ru: {
    heading: 'Teacher Pro — {price}/мес',
    body: 'Безлимитные классы, аналитика и печатные отчёты. {days} дней бесплатно, затем {price} в месяц.',
    cta: 'Подключить Teacher Pro — {price}/мес',
    note: 'Нужна карта · Отмена в любой момент · Для учеников бесплатно',
  },
};

const RTL = new Set(['he']);

function ctaParams(locale: string): Record<string, string> {
  const price = `$${TEACHER_PRO_PRICE_USD}`;
  return {
    price: RTL.has(locale.toLowerCase().split('-')[0]) ? ltr(price) : price,
    days: String(TEACHER_PRO_TRIAL_DAYS),
  };
}

function fill(text: string, params: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => params[k] ?? m);
}

function rawCopy(locale: string): TeacherProCheckoutCopy {
  return COPY[locale.toLowerCase().split('-')[0]] ?? COPY.en;
}

export function teacherProCheckoutCopy(locale: string): TeacherProCheckoutCopy {
  const raw = rawCopy(locale);
  const p = ctaParams(locale);
  return { heading: fill(raw.heading, p), body: fill(raw.body, p), cta: fill(raw.cta, p), note: fill(raw.note, p) };
}

/** Short label for compact CTAs (homepage hero, secondary buttons). */
export function teacherProCheckoutCtaLabel(locale: string): string {
  return teacherProCheckoutCopy(locale).cta;
}

export function TeacherProCheckoutCta({
  locale,
  className = '',
  copy,
  variant = 'card',
  trial = false,
  impression,
}: {
  locale: string;
  className?: string;
  copy?: TeacherProCheckoutCopy;
  /** `inline` is just the button and note, for a Pro card that already says the rest. */
  variant?: 'card' | 'inline';
  /** Lead with the card trial ("Start your 7-day Teacher Pro trial", then $9/mo). */
  trial?: boolean;
  /** When set, fires education_upsell_impression on view and teacher_pro_upgrade_click on tap. */
  impression?: UpsellImpression & { placement: TeacherProUpgradePlacement };
}): React.JSX.Element {
  const { t } = useLanguage();
  const rootRef = React.useRef<HTMLDivElement>(null);
  useUpsellImpression(rootRef, impression, { locale });
  const blockedInApp = useCheckoutBlockedInApp();
  const onClick = impression
    ? () => {
        try {
          trackTeacherProUpgradeClick({
            page: typeof window !== 'undefined' ? window.location.pathname : `/${locale}`,
            locale,
            placement: impression.placement,
          });
        } catch {
          /* analytics must never block */
        }
      }
    : undefined;
  const raw = rawCopy(locale);
  const p = ctaParams(locale);
  const tr = (field: keyof TeacherProCheckoutCopy) => {
    const key = `eg2Pro.checkoutCta.${field}`;
    const value = t(key, raw[field], p);
    return value && value !== key ? value : fill(raw[field], p);
  };
  const c = copy ? { ...copy } : { heading: tr('heading'), body: tr('body'), cta: tr('cta'), note: tr('note') };
  if (trial && !copy) {
    const tc = resultsTrialCopy(locale);
    c.cta = tc.trialCta;
    c.note = tc.trialNote;
  }
  if (blockedInApp) return <></>;
  if (variant === 'inline') {
    return (
      <div ref={rootRef} data-testid="teacher-pro-checkout-cta" className={className}>
        <Link
          href={`/${locale}${TEACHER_PRO_CHECKOUT_PATH}`}
          onClick={onClick}
          data-testid="teacher-pro-checkout-link"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-neo border-3 border-neo-black bg-neo-yellow px-4 text-center font-neo-display text-base font-black text-neo-navy shadow-hard-sm transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
        >
          {c.cta}
        </Link>
        <p className="mt-2 text-center text-xs font-bold text-edu-ink/70">{c.note}</p>
      </div>
    );
  }
  return (
    <div
      ref={rootRef}
      data-testid="teacher-pro-checkout-cta"
      className={`max-w-xl rounded-neo border-2 border-s-4 border-edu-line border-s-neo-pink bg-edu-surface p-4 text-edu-ink sm:p-5 ${className}`}
    >
      <p className="font-neo-display text-base font-bold leading-snug text-edu-pink-ink sm:text-lg">
        {c.heading}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-edu-ink/80">{c.body}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link
          href={`/${locale}${TEACHER_PRO_CHECKOUT_PATH}`}
          onClick={onClick}
          data-testid="teacher-pro-checkout-link"
          className="inline-flex min-h-11 items-center rounded-neo border-2 border-neo-black bg-neo-pink px-5 font-neo-display text-sm font-black uppercase tracking-wide text-neo-navy shadow-hard transition-transform active:translate-y-px active:shadow-hard-pressed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-black"
        >
          {c.cta}
        </Link>
        <p className="text-xs font-semibold text-edu-ink/65">{c.note}</p>
      </div>
    </div>
  );
}
