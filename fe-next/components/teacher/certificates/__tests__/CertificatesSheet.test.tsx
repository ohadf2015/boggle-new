import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';

const track = vi.fn();
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => track(...a) }));
vi.mock('@/components/teacher/pro/ProInsightLink', () => ({
  ProInsightLink: ({ placement, label }: { placement: string; label: string }) => <a data-testid={`pro-insight-link-${placement}`}>{label}</a>,
}));

import { CertificatesSheet, type CertificatesSheetProps } from '../CertificatesSheet';
import { certificateView } from '@/lib/education/certificates/certificateView';
import { ROUND_FIXTURE } from '@/components/teacher/rounds/roundFixture';
import type { Certificate } from '@/lib/education/certificates/classCertificates';

const t = (key: string, params?: Record<string, string | number>) => (params ? `${key}:${Object.values(params).join(',')}` : key);
const free = certificateView({ players: [...ROUND_FIXTURE.players, { studentId: 's4', name: 'Leo', score: 40, lessonWordsFound: [], lessonWordsMissed: ['brave'], accuracyPct: 0 }], fallbackName: 'Student', entitlement: { hasPro: false, known: true, loading: false }, proSet: { status: 'idle' } });
const classCerts: Certificate[] = [
  ...free.podium,
  { studentId: 's9', name: 'Leo', award: 'rareWord', stat: { kind: 'word', value: 'owl' } },
];

function sheet(over: Partial<CertificatesSheetProps> = {}) {
  return render(
    <CertificatesSheet
      view={free}
      className="7A"
      mode="classic"
      playedAt="2026-10-22T09:40:00Z"
      teacherName="Ms. Levi"
      language="en"
      backHref="/en/teacher"
      onRetry={vi.fn()}
      t={t}
      {...over}
    />,
  );
}

describe('CertificatesSheet', () => {
  beforeEach(() => {
    track.mockClear();
    window.print = vi.fn();
  });

  it('given a free teacher, when the sheet opens, then it shows the three podium certificates with name, award, class, mode and date', () => {
    sheet();
    const pages = screen.getAllByTestId('certificate');
    expect(pages).toHaveLength(3);
    const first = within(pages[0]);
    expect(first.getByText('Maya')).toBeInTheDocument();
    expect(first.getByText('teacher.certificates.award.champion')).toBeInTheDocument();
    expect(first.getByTestId('certificate-context').textContent).toContain('7A');
    expect(first.getByTestId('certificate-context').textContent).toContain('teacher.lastGame.mode.classic');
    expect(first.getByTestId('certificate-teacher').textContent).toContain('Ms. Levi');
    expect(track).toHaveBeenCalledWith('certificates_opened', { surface: 'certificates_sheet', mode: 'classic', students: 4 });
  });

  it('given a free teacher, when the sheet opens, then the whole-class option is locked behind the certificates checkout entry', () => {
    sheet();
    expect(screen.getByTestId('pro-insight-link-certificates_full_class')).toBeInTheDocument();
    expect(screen.getByTestId('certificates-set-class')).toBeDisabled();
    expect(track).toHaveBeenCalledWith('certificates_pro_locked_shown', { surface: 'certificates_sheet', mode: 'classic', students: 4 });
  });

  it('given the entitlement could not be read, when the sheet opens, then no lock and no upsell show', () => {
    sheet({ view: { ...free, locked: false } });
    expect(screen.queryByTestId('pro-insight-link-certificates_full_class')).toBeNull();
    expect(track).not.toHaveBeenCalledWith('certificates_pro_locked_shown', expect.anything());
  });

  it('given a Pro teacher, when they pick the whole class and print, then every student prints and the set is counted', async () => {
    sheet({ view: { ...free, locked: false, classSet: classCerts } });
    fireEvent.click(screen.getByTestId('certificates-set-class'));
    expect(screen.getAllByTestId('certificate')).toHaveLength(4);
    fireEvent.click(screen.getByTestId('certificates-print'));
    await waitFor(() => expect(window.print).toHaveBeenCalled());
    expect(track).toHaveBeenCalledWith('certificates_printed', { surface: 'certificates_sheet', mode: 'classic', set: 'class', count: 4 });
    expect(screen.queryByTestId('pro-insight-link-certificates_full_class')).toBeNull();
  });

  it('given the whole-class read failed, when the sheet opens, then the podium stays and a retry is offered', () => {
    const onRetry = vi.fn();
    sheet({ view: { ...free, locked: false, classFailed: true }, onRetry });
    fireEvent.click(screen.getByTestId('certificates-retry'));
    expect(onRetry).toHaveBeenCalled();
    expect(screen.getAllByTestId('certificate')).toHaveLength(3);
  });

  it('given nobody scored, when the sheet opens, then it says so instead of printing blank pages', () => {
    sheet({ view: { ...free, podium: [] } });
    expect(screen.queryAllByTestId('certificate')).toHaveLength(0);
    expect(screen.getByTestId('certificates-empty')).toBeInTheDocument();
    expect(screen.getByTestId('certificates-print')).toBeDisabled();
  });

  it('given the sheet, then print CSS keeps the list in flow and hides chrome with display none, one landscape page per certificate', () => {
    sheet();
    const css = document.querySelector('style')?.textContent ?? '';
    expect(css).not.toContain('position:absolute');
    expect(css).not.toContain('visibility');
    expect(css).toContain('display:none!important');
    expect(css).toContain('position:static');
    expect(css).toContain(':has([data-cert-list])');
    expect(css).toContain('size:landscape');
    expect(css).toContain('break-after:page');
  });
});
