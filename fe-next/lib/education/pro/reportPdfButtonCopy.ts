/** Copy for the "Export class report (PDF)" button on the classroom round-results wall (ReportPdfExportButton). Self-contained per locale. */
import { trialCopyBase } from '@/lib/education/pro/trialCtaCopy';

export type ReportPdfButtonCopy = {
  button: string;
  /** While the PDF is being built. */
  preparing: string;
  /** When the PDF could not be built. */
  failed: string;
  /** The PDF's subject when the round has no lesson name. */
  fallbackName: string;
};

const COPY: Record<string, ReportPdfButtonCopy> = {
  en: {
    button: 'Export class report (PDF)',
    preparing: 'Preparing the PDF…',
    failed: "The PDF didn't download. Try again.",
    fallbackName: 'Classroom round',
  },
  he: {
    button: 'ייצוא דוח כיתה (PDF)',
    preparing: 'מכינים את ה־PDF…',
    failed: 'ה־PDF לא ירד. נסו שוב.',
    fallbackName: 'סבב כיתתי',
  },
  es: {
    button: 'Exportar informe de la clase (PDF)',
    preparing: 'Preparando el PDF…',
    failed: 'El PDF no se descargó. Inténtalo de nuevo.',
    fallbackName: 'Ronda de clase',
  },
  sv: {
    button: 'Exportera klassrapport (PDF)',
    preparing: 'Förbereder PDF:en…',
    failed: 'PDF:en laddades inte ner. Försök igen.',
    fallbackName: 'Klassrunda',
  },
  ja: {
    button: 'クラスレポートを書き出す（PDF）',
    preparing: 'PDF を準備しています…',
    failed: 'PDF をダウンロードできませんでした。もう一度お試しください。',
    fallbackName: 'クラスのラウンド',
  },
  ru: {
    button: 'Экспорт отчёта по классу (PDF)',
    preparing: 'Готовим PDF…',
    failed: 'PDF не скачался. Попробуйте ещё раз.',
    fallbackName: 'Раунд в классе',
  },
};

export const REPORT_PDF_BUTTON_LOCALES = Object.keys(COPY);

export function reportPdfButtonCopy(language: string): ReportPdfButtonCopy {
  return COPY[trialCopyBase(language)] ?? COPY.en;
}
