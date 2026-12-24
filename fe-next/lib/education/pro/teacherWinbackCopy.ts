import { TEACHER_PRO_TRIAL_DAYS as D } from '@/lib/education/pro/trialDays';
import { TRIAL_COPY_RTL, resultsTrialCopy, trialCopyBase } from '@/lib/education/pro/trialCtaCopy';

export type TeacherWinbackCopy = {
  title: string;
  body: string;
  cta: string;
  dismiss: string;
  /** Card + price disclosure, shared with every other trial CTA. */
  note: string;
  dir?: 'rtl';
};

const COPY: Record<string, Pick<TeacherWinbackCopy, 'cta' | 'dismiss'>> = {
  en: { cta: `Start ${D}-day free trial`, dismiss: 'Not now' },
  he: { cta: `התחילו ${D} ימים בחינם`, dismiss: 'לא עכשיו' },
  es: { cta: `Empieza ${D} días gratis`, dismiss: 'Ahora no' },
  sv: { cta: `Starta ${D} dagars gratis provperiod`, dismiss: 'Inte nu' },
  ja: { cta: `${D}日間の無料トライアルを開始`, dismiss: '今はしない' },
  ru: { cta: `Начать ${D} дней бесплатно`, dismiss: 'Не сейчас' },
};

export function teacherWinbackCopy(locale: string): TeacherWinbackCopy {
  const base = trialCopyBase(locale);
  const { title, body, trialNote } = resultsTrialCopy(locale);
  return { title, body, note: trialNote, ...(COPY[base] ?? COPY.en), dir: TRIAL_COPY_RTL.has(base) ? 'rtl' : undefined };
}
