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
  en: { cta: 'Start 14-day free trial', dismiss: 'Not now' },
  he: { cta: 'התחילו 14 יום בחינם', dismiss: 'לא עכשיו' },
  es: { cta: 'Empieza 14 días gratis', dismiss: 'Ahora no' },
  sv: { cta: 'Starta 14 dagars gratis provperiod', dismiss: 'Inte nu' },
  ja: { cta: '14日間の無料トライアルを開始', dismiss: '今はしない' },
  ru: { cta: 'Начать 14 дней бесплатно', dismiss: 'Не сейчас' },
};

export function teacherWinbackCopy(locale: string): TeacherWinbackCopy {
  const base = trialCopyBase(locale);
  const { title, body, trialNote } = resultsTrialCopy(locale);
  return { title, body, note: trialNote, ...(COPY[base] ?? COPY.en), dir: TRIAL_COPY_RTL.has(base) ? 'rtl' : undefined };
}
