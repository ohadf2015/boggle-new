import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const auth = vi.hoisted(() => ({ user: { id: 'teacher-1' } as { id: string } | null, loading: false, isTeacher: true }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string, p?: Record<string, string>) => (p?.name ? `${k}:${p.name}` : k), language: 'en', dir: 'ltr' }) }));
const pdf = vi.hoisted(() => ({ downloadReportPdf: vi.fn(async () => {}) }));
vi.mock('@/components/teacher/reports/downloadReportPdf', () => pdf);

import { ReportPdfExportButton } from '../ReportPdfExportButton';
import { reportPdfButtonCopy, REPORT_PDF_BUTTON_LOCALES } from '@/lib/education/pro/reportPdfButtonCopy';

const summary = {
  teacherName: 'Ms Dana',
  lessonNames: ['Animals'],
  totalWords: 10,
  classFoundCount: 7,
  masteryByPlayer: { Noa: { found: 8, total: 10 }, Ido: { found: 2, total: 10 }, 'Ms Dana': { found: 10, total: 10 } },
};
const players = [
  { username: 'Noa', score: 40 },
  { username: 'Ido', score: 10 },
];

describe('ReportPdfExportButton', () => {
  beforeEach(() => {
    Object.assign(auth, { user: { id: 'teacher-1' }, loading: false, isTeacher: true });
    vi.clearAllMocks();
  });

  it.each([
    ['a student', { user: { id: 's1' }, loading: false, isTeacher: false }],
    ['an anonymous guest', { user: null, loading: false, isTeacher: false }],
    ['a viewer whose role is still loading', { user: { id: 't1' }, loading: true, isTeacher: false }],
  ])('Given %s, Then no export renders', (_label, viewer) => {
    Object.assign(auth, viewer);
    const { container } = render(<ReportPdfExportButton language="en" summary={summary} players={players} />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each(['en', 'he', 'es', 'sv', 'ja', 'ru'])('is translated in %s', (language) => {
    expect(REPORT_PDF_BUTTON_LOCALES).toContain(language);
    const copy = reportPdfButtonCopy(language);
    if (language !== 'en') expect(copy.button).not.toBe(reportPdfButtonCopy('en').button);
    render(<ReportPdfExportButton language={language} summary={summary} players={players} />);
    expect(screen.getByTestId('report-pdf-export')).toHaveTextContent(copy.button);
  });

  it('When pressed, Then this round downloads as the class-report PDF, without the teacher in the rankings', async () => {
    render(<ReportPdfExportButton language="en" summary={summary} players={players} />);
    fireEvent.click(screen.getByTestId('report-pdf-export'));
    await waitFor(() => expect(pdf.downloadReportPdf).toHaveBeenCalledTimes(1));
    const arg = (pdf.downloadReportPdf.mock.calls[0] as unknown as [{ data: { type: string; classroomName: string; studentRankings: unknown[] }; fileName: string }])[0];
    expect(arg.data.type).toBe('class');
    expect(arg.data.classroomName).toBe('Animals');
    expect(arg.data.studentRankings).toHaveLength(2);
    expect(arg.fileName).toBe('teacher.reports.export.fileClass:Animals');
    await waitFor(() => expect(screen.getByTestId('report-pdf-export')).toBeEnabled());
  });

  it('When the PDF cannot be built, Then the button says so and can be pressed again', async () => {
    pdf.downloadReportPdf.mockRejectedValueOnce(new Error('no memory'));
    render(<ReportPdfExportButton language="en" summary={summary} players={players} />);
    fireEvent.click(screen.getByTestId('report-pdf-export'));
    expect(await screen.findByRole('alert')).toHaveTextContent(reportPdfButtonCopy('en').failed);
    expect(screen.getByTestId('report-pdf-export')).toBeEnabled();
  });
});
