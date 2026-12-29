/** Copy for a free teacher's report on the classroom round-results wall (FreeRoundReport). Self-contained per locale, like trialCtaCopy.ts. */
import { trialCopyBase } from '@/lib/education/pro/trialCtaCopy';

export type ClassReportTeaserCopy = {
  /** Line when some students found under half the words ({count}). */
  bodyStruggled: string;
  /** Same, exactly one student. */
  bodyStruggledOne: string;
  /** Line when nobody was under half. */
  bodyNone: string;
  /** Heading while the free access trial is live: the report is open right now. */
  trialOpenTitle: string;
};

const COPY: Record<string, ClassReportTeaserCopy> = {
  en: {
    bodyStruggled: '{count} students found under half the words this round. The report shows who, word by word.',
    bodyStruggledOne: '1 student found under half the words this round. The report shows who, word by word.',
    bodyNone: 'The report shows how every student did, word by word, and which words to reteach.',
    trialOpenTitle: 'Your class report is open during your free access',
  },
  he: {
    bodyStruggled: '{count} תלמידים מצאו פחות ממחצית המילים בסבב הזה. הדוח מראה מי, מילה אחר מילה.',
    bodyStruggledOne: 'תלמיד אחד מצא פחות ממחצית המילים בסבב הזה. הדוח מראה מי, מילה אחר מילה.',
    bodyNone: 'הדוח מראה איך כל תלמיד הצליח, מילה אחר מילה, ואילו מילים כדאי לתרגל שוב.',
    trialOpenTitle: 'דוח הכיתה פתוח לכם בתקופת הגישה החינמית',
  },
  es: {
    bodyStruggled: '{count} estudiantes encontraron menos de la mitad de las palabras en esta ronda. El informe muestra quiénes, palabra por palabra.',
    bodyStruggledOne: '1 estudiante encontró menos de la mitad de las palabras en esta ronda. El informe muestra quién, palabra por palabra.',
    bodyNone: 'El informe muestra cómo le fue a cada estudiante, palabra por palabra, y qué palabras repasar.',
    trialOpenTitle: 'El informe de tu clase está abierto durante tu acceso gratis',
  },
  sv: {
    bodyStruggled: '{count} elever hittade färre än hälften av orden den här rundan. Rapporten visar vilka, ord för ord.',
    bodyStruggledOne: '1 elev hittade färre än hälften av orden den här rundan. Rapporten visar vem, ord för ord.',
    bodyNone: 'Rapporten visar hur varje elev gick, ord för ord, och vilka ord ni bör öva igen.',
    trialOpenTitle: 'Klassrapporten är öppen under din kostnadsfria åtkomst',
  },
  ja: {
    bodyStruggled: 'このラウンドで単語の半分未満しか見つけられなかった生徒が{count}人います。レポートでは誰が、どの単語でつまずいたかが分かります。',
    bodyStruggledOne: 'このラウンドで単語の半分未満しか見つけられなかった生徒が1人います。レポートでは誰が、どの単語でつまずいたかが分かります。',
    bodyNone: 'レポートでは生徒一人ひとりの結果を単語ごとに確認でき、復習すべき単語も分かります。',
    trialOpenTitle: '無料アクセス中はクラスレポートを見られます',
  },
  ru: {
    bodyStruggled: 'Учеников, нашедших меньше половины слов в этом раунде: {count}. Отчёт покажет, кто именно и на каких словах.',
    bodyStruggledOne: 'Один ученик нашёл меньше половины слов в этом раунде. Отчёт покажет, кто именно и на каких словах.',
    bodyNone: 'Отчёт покажет результат каждого ученика по словам и какие слова стоит повторить.',
    trialOpenTitle: 'Во время бесплатного доступа отчёт по классу открыт',
  },
};

export const CLASS_REPORT_TEASER_LOCALES = Object.keys(COPY);

export function classReportTeaserCopy(locale: string): ClassReportTeaserCopy {
  return COPY[trialCopyBase(locale)] ?? COPY.en;
}

/** The teaser line for this round: how many students found under half the words. */
export function classReportTeaserBody(copy: ClassReportTeaserCopy, underHalf: number): string {
  if (underHalf <= 0) return copy.bodyNone;
  if (underHalf === 1) return copy.bodyStruggledOne;
  return copy.bodyStruggled.replace('{count}', String(underHalf));
}
