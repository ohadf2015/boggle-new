import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

const FREE = { hasPro: false, loading: false, known: true, trialUsed: false, accessTrialExpires: null as string | null, accessTrialEnded: false };
const pro = vi.hoisted(() => ({ state: {} as Record<string, unknown> }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro.state }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }) }));

import { FreeRoundReport, reportBars } from '../FreeRoundReport';
import type { RoundWordGridInput } from '../roundWordGrid';

const DAY = 24 * 60 * 60 * 1000;
const SUMMARY = {
  teacherName: 'Ms Dana',
  masteryByPlayer: { Noa: { found: 1, total: 2 }, Ido: { found: 0, total: 2 }, 'ms dana': { found: 2, total: 2 } },
};
const ROUND: RoundWordGridInput = {
  gameMode: 'classic',
  coverage: [
    { word: 'castle', foundBy: ['Noa'] },
    { word: 'bridge', foundBy: [] },
  ],
  masteryByPlayer: SUMMARY.masteryByPlayer,
  hostName: SUMMARY.teacherName,
};

const show = (props: Partial<Parameters<typeof FreeRoundReport>[0]> = {}) =>
  render(<FreeRoundReport language="en" summary={SUMMARY} underHalf={2} round={ROUND} {...props} />);

describe('FreeRoundReport (round results, free teacher)', () => {
  beforeEach(() => { pro.state = { ...FREE }; });

  it('Given a free teacher, When the round ends, Then the wall shows a free report with a count and no names', () => {
    show();
    const report = screen.getByTestId('class-report-teaser');
    expect(report).toHaveTextContent('eduProResults.freeTitle');
    expect(report).toHaveTextContent('2 students found under half the words this round');
    expect(report).not.toHaveTextContent(/Noa|Ido/);
  });

  it('Given the class is still in the room, Then nothing here sells: no link and no Pro marker, in the report or its grid', () => {
    const { container } = show();
    fireEvent.click(screen.getByTestId('class-report-open-grid'));
    expect(container.querySelector('a')).toBeNull();
    expect(screen.queryByTestId('pro-pill')).toBeNull();
  });

  it('Given this round\'s data, When the teacher opens the grid, Then every student and word shows, hardest word first', () => {
    show();
    expect(screen.queryByTestId('round-grid-dialog')).toBeNull();
    fireEvent.click(screen.getByTestId('class-report-open-grid'));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Noa');
    expect(dialog).toHaveTextContent('Ido');
    expect(screen.getAllByTestId('report-row').map((r) => r.getAttribute('data-word'))).toEqual(['bridge', 'castle']);
    fireEvent.click(screen.getByTestId('round-grid-close'));
    expect(screen.queryByTestId('round-grid-dialog')).toBeNull();
  });

  it('Given no round data (an older summary), Then there is no grid button rather than an empty grid', () => {
    show({ round: { ...ROUND, coverage: [] } });
    expect(screen.queryByTestId('class-report-open-grid')).toBeNull();
  });

  it('Given the dialog opened from its button, When it closes, Then focus returns to that button', () => {
    show();
    const opener = screen.getByTestId('class-report-open-grid');
    opener.focus();
    fireEvent.click(opener);
    expect(screen.getByTestId('round-grid-close')).toHaveFocus();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('round-grid-dialog')).toBeNull();
    expect(opener).toHaveFocus();
  });

  it('Given the dialog is open, When Tab leaves the last control or Shift+Tab the first, Then focus wraps inside the dialog', () => {
    show();
    fireEvent.click(screen.getByTestId('class-report-open-grid'));
    const controls = screen.getByRole('dialog').querySelectorAll<HTMLElement>('button, a[href], [tabindex="0"]');
    const first = controls[0];
    const last = controls[controls.length - 1];
    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
  });

  it('Given the free access window is open, Then the heading says the report is open now', () => {
    pro.state = { ...FREE, accessTrialExpires: new Date(Date.now() + 5 * DAY).toISOString() };
    show();
    expect(screen.getByTestId('class-report-teaser')).toHaveTextContent('Your class report is open during your free access');
  });

  it('Given Hebrew, Then the report reads right to left', () => {
    const { container } = show({ language: 'he' });
    expect(container.firstElementChild).toHaveAttribute('dir', 'rtl');
  });
});

describe('reportBars', () => {
  it('lists each student\'s found share, lowest first, without the teacher', () => {
    expect(reportBars(SUMMARY)).toEqual([0, 50]);
  });
});
