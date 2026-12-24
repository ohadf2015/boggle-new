/**
 * Shared Teacher Pro checkout strip for public classroom compare pages.
 *
 * Server component on purpose. Mentimeter honesty strips are client components
 * and throw during compare boot if the language provider is missing. This strip
 * takes `locale` and does not call that hook, so mounting it cannot crash boot.
 *
 * Price and trial length come from the shared constants, as in
 * TeacherProCheckoutCta. Schools ($49/teacher/year) stay lead-capture
 * (educationPackages.ts). This strip only links /teacher/upgrade.
 */
import { Check, Crown } from 'lucide-react';
import { PRO_BANNER_CTA, ProShine } from '@/components/teacher/pro/ProBanner';
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { PLAN_TABLE_ROWS, type PlanCell } from '@/lib/education/proFeatures';
import { TeacherProUpgradeLink } from '@/components/education/TeacherProUpgradeLink';
import { LandingProPill } from '@/components/education/LandingProPill';

export const TEACHER_PRO_COMPARE_CHECKOUT_PATH = '/teacher/upgrade' as const;

type Copy = { eyebrow: string; heading: string; body: string; cta: string; note: string };

/** What Teacher Pro includes, limits first. Values come from PLAN_TABLE_ROWS. */
const TABLE_ROWS = ['classes', 'students', 'assignments', 'analytics', 'reports'] as const;
type TableRowId = (typeof TABLE_ROWS)[number];
type TableCopy = { pill: string; unlimited: string; included: string; notIncluded: string; rows: Record<TableRowId, string> };

const TABLE: Record<string, TableCopy> = {
  en: { pill: 'Pro', unlimited: 'Unlimited', included: 'Included', notIncluded: 'Not included', rows: { classes: 'Classes', students: 'Students per class', assignments: 'Assignments per class', analytics: 'Per-student analytics', reports: 'Printable class reports' } },
  he: { pill: 'פרו', unlimited: 'ללא הגבלה', included: 'כלול', notIncluded: 'לא כלול', rows: { classes: 'כיתות', students: 'תלמידים בכל כיתה', assignments: 'מטלות בכל כיתה', analytics: 'מעקב התקדמות לכל תלמיד', reports: 'דוחות כיתה להדפסה' } },
  es: { pill: 'Pro', unlimited: 'Ilimitado', included: 'Incluido', notIncluded: 'No incluido', rows: { classes: 'Clases', students: 'Estudiantes por clase', assignments: 'Tareas por clase', analytics: 'Analíticas por estudiante', reports: 'Informes de clase imprimibles' } },
  sv: { pill: 'Pro', unlimited: 'Obegränsat', included: 'Ingår', notIncluded: 'Ingår inte', rows: { classes: 'Klasser', students: 'Elever per klass', assignments: 'Uppgifter per klass', analytics: 'Statistik per elev', reports: 'Utskrivbara klassrapporter' } },
  ja: { pill: 'Pro', unlimited: '無制限', included: '含む', notIncluded: '含まない', rows: { classes: 'クラス数', students: '1クラスの生徒数', assignments: '1クラスの課題数', analytics: '生徒ごとの分析', reports: '印刷できるクラスレポート' } },
  ru: { pill: 'Pro', unlimited: 'Без ограничений', included: 'Включено', notIncluded: 'Не включено', rows: { classes: 'Классы', students: 'Учеников в классе', assignments: 'Заданий на класс', analytics: 'Аналитика по ученикам', reports: 'Отчёты по классу для печати' } },
};

const LRI = '⁦';
const PDI = '⁩';
const ltr = (s: string) => `${LRI}${s}${PDI}`;
const PRO_HE = 'פרו למורים';

const COPY: Record<string, Copy> = {
  en: {
    eyebrow: 'Teacher Pro',
    heading: 'Teacher Pro — {price}/mo',
    body: 'Unlimited classes, analytics, and printable reports. {days} days free, then {price} a month.',
    cta: 'Try Teacher Pro free for {days} days',
    note: 'Card needed · Cancel anytime · Students always free',
  },
  he: {
    eyebrow: PRO_HE,
    heading: `${PRO_HE} — {price} לחודש`,
    body: 'כיתות ללא הגבלה, אנליטיקה ודוחות להדפסה. {days} ימים חינם, ואחר כך {price} לחודש.',
    cta: `לנסות את ${PRO_HE} בחינם ל־{days} ימים`,
    note: 'נדרש כרטיס · ביטול בכל עת · לתלמידים תמיד חינם',
  },
  es: {
    eyebrow: 'Teacher Pro',
    heading: 'Teacher Pro — {price}/mes',
    body: 'Clases ilimitadas, analíticas e informes imprimibles. {days} días gratis y después {price} al mes.',
    cta: 'Probar Teacher Pro gratis {days} días',
    note: 'Se pide tarjeta · Cancela cuando quieras · Gratis siempre para alumnos',
  },
  sv: {
    eyebrow: 'Teacher Pro',
    heading: 'Teacher Pro — {price}/mån',
    body: 'Obegränsade klasser, analys och utskrivbara rapporter. {days} dagar gratis, sedan {price} i månaden.',
    cta: 'Testa Teacher Pro gratis i {days} dagar',
    note: 'Kort krävs · Avsluta när du vill · Alltid gratis för elever',
  },
  ja: {
    eyebrow: 'Teacher Pro',
    heading: 'Teacher Pro — 月{price}',
    body: 'クラス無制限、分析、印刷できるレポート。{days}日間無料、その後は月{price}です。',
    cta: 'Teacher Proを{days}日間無料で試す',
    note: 'カード登録が必要 · いつでも解約できます · 生徒は無料',
  },
  ru: {
    eyebrow: 'Teacher Pro',
    heading: 'Teacher Pro — {price}/мес',
    body: 'Безлимитные классы, аналитика и печатные отчёты. {days} дней бесплатно, затем {price} в месяц.',
    cta: 'Попробовать Teacher Pro бесплатно {days} дней',
    note: 'Нужна карта · Отмена в любой момент · Для учеников бесплатно',
  },
};

const RTL = new Set(['he']);

function fill(text: string, params: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => params[k] ?? m);
}

function langOf(locale: string): string {
  return locale.toLowerCase().split('-')[0] || 'en';
}

export function teacherProCompareTable(locale: string) {
  const copy = TABLE[langOf(locale)] ?? TABLE.en;
  return {
    copy,
    rows: TABLE_ROWS.map((id) => {
      const row = PLAN_TABLE_ROWS.find((r) => r.id === id)!;
      return { id, label: copy.rows[id], pro: row.pro };
    }),
  };
}

export function teacherProCompareCheckoutCopy(locale: string): Copy {
  const lang = langOf(locale);
  const raw = COPY[lang] ?? COPY.en;
  const price = `$${TEACHER_PRO_PRICE_USD}`;
  const params = {
    price: RTL.has(lang) ? ltr(price) : price,
    days: String(TEACHER_PRO_TRIAL_DAYS),
  };
  return {
    eyebrow: raw.eyebrow,
    heading: fill(raw.heading, params),
    body: fill(raw.body, params),
    cta: fill(raw.cta, params),
    note: fill(raw.note, params),
  };
}

export function TeacherProCompareCheckoutStrip({
  locale,
  className = '',
}: {
  locale: string;
  className?: string;
}) {
  const c = teacherProCompareCheckoutCopy(locale);
  return (
    <aside
      dir={langOf(locale) === 'he' ? 'rtl' : 'ltr'}
      data-testid="teacher-pro-compare-checkout-strip"
      className={`relative mb-12 mt-3 rounded-neo-xl border-[3px] border-neo-cream/50 edu-sky:border-edu-line bg-neo-navy-light edu-sky:bg-edu-surface p-5 pt-7 shadow-hard-xl sm:p-6 sm:pt-8 ${className}`}
    >
      <span aria-hidden="true" className="edu-stripes pointer-events-none absolute inset-x-0 top-0 h-2 rounded-t-[13px] bg-neo-yellow" />
      <p className="absolute -top-3.5 start-4 inline-flex -rotate-2 items-center gap-1 rounded-neo border-[3px] border-neo-black bg-neo-yellow px-2 py-0.5 font-neo-display text-xs font-black uppercase text-neo-black shadow-hard">
        <Crown className="size-3.5" aria-hidden="true" />
        {c.eyebrow}
      </p>
      <h2 className="mb-2 font-neo-display text-2xl font-black text-neo-cream edu-sky:text-edu-ink">{c.heading}</h2>
      <p className="mb-4 font-neo-body text-sm font-semibold leading-relaxed text-neo-cream/80 edu-sky:text-edu-ink/80 sm:text-base">{c.body}</p>
      <PlanMiniTable locale={locale} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <TeacherProUpgradeLink
          href={`/${locale}${TEACHER_PRO_COMPARE_CHECKOUT_PATH}`}
          locale={locale}
          placement="education_compare_strip"
          testId="teacher-pro-compare-checkout-link"
          className={PRO_BANNER_CTA}
        >
          <ProShine />
          {c.cta}
        </TeacherProUpgradeLink>
        <p className="text-xs font-semibold text-neo-white/70 edu-sky:text-edu-ink/70">{c.note}</p>
      </div>
    </aside>
  );
}

function MiniCell({ value, copy }: { value: PlanCell; copy: TableCopy }) {
  if (value === null) return <span className="font-black text-neo-yellow edu-sky:text-edu-yellow-ink">{copy.unlimited}</span>;
  if (typeof value === 'number') return <bdi dir="ltr" className="font-black tabular-nums">{value}</bdi>;
  if (value) {
    return (
      <>
        <Check className="mx-auto size-5 text-neo-yellow edu-sky:text-edu-yellow-ink" strokeWidth={3} aria-hidden="true" />
        <span className="sr-only">{copy.included}</span>
      </>
    );
  }
  return (
    <>
      <span aria-hidden="true" className="font-black text-neo-white/60 edu-sky:text-edu-ink/60">—</span>
      <span className="sr-only">{copy.notIncluded}</span>
    </>
  );
}

function PlanMiniTable({ locale }: { locale: string }) {
  const { copy, rows } = teacherProCompareTable(locale);
  return (
    <div className="mb-5 w-full max-w-lg overflow-x-auto">
      <table data-testid="teacher-pro-compare-table" className="w-full min-w-[18rem] table-fixed border-collapse text-sm text-neo-white edu-sky:text-edu-ink">
        <colgroup>
          <col />
          <col className="w-32" />
        </colgroup>
        <thead>
          <tr className="border-b-2 border-neo-cream/40 edu-sky:border-edu-line">
            <th scope="col" className="pb-2" />
            <th scope="col" className="bg-neo-yellow/10 pb-2 pt-1 text-center">
              <LandingProPill label={copy.pill} />
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-neo-cream/15 edu-sky:border-edu-line/15 last:border-b-0">
              <th scope="row" className="py-1.5 pe-2 text-start font-bold leading-snug">{row.label}</th>
              <td className="bg-neo-yellow/10 py-1.5 text-center"><MiniCell value={row.pro} copy={copy} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
