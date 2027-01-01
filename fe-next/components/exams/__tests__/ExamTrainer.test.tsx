import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ExamView, Overview } from '@/lib/exams/server/service';
import { ExamRunner } from '../ExamRunner';
import { ExamTrainer } from '../ExamTrainer';
import { AccuracyView } from '../AccuracyView';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'he', t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k) }),
}));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

const fetchMock = vi.fn();
const reply = (body: unknown, ok = true) => ({ ok, json: async () => body });
const sent = () => fetchMock.mock.calls.filter(([, o]) => o?.body).map(([url, o]) => ({ url, body: JSON.parse(o.body) }));

const home: Overview = {
  source: 'full', questions: 900, open: null, fixedTaken: false, practice: { answered: 0, skills: [], due: 0 }, scores: [],
  results: [{ id: 'r1', kind: 'adaptive', at: '2027-01-02T10:00:00Z', point: 112, low: 98, high: 126, baseline: null, correct: 15, total: 23 }],
};
const open: ExamView = {
  id: 'e1', kind: 'adaptive', opened: true, result: null,
  section: { index: 0, total: 6, type: 'sc', seconds: 240, secondsLeft: 5, passage: null, items: [{ id: 'q1', type: 'sc', stem: 'The ____ sat.', options: ['cat', 'sky', 'two', 'run'] }] },
};

describe('exam trainer', () => {
  beforeEach(() => { vi.stubGlobal('fetch', fetchMock); vi.stubGlobal('scrollTo', vi.fn()); sessionStorage.clear(); fetchMock.mockReset(); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('home shows a range marked as not proven, right to left', async () => {
    fetchMock.mockResolvedValue(reply(home));
    render(<ExamTrainer />);
    expect(await screen.findByText('98–126')).toBeTruthy();
    expect(screen.getByText('examTrainer.notProven')).toBeTruthy();
    expect(screen.getByRole('main').getAttribute('dir')).toBe('rtl');
  });

  it('says so when the tables are missing', async () => {
    fetchMock.mockResolvedValue(reply({ error: 'storage_missing' }, false));
    render(<ExamTrainer />);
    expect((await screen.findByRole('alert')).textContent).toContain('examTrainer.errors.storage_missing');
  });

  it('hands the section in by itself, once, with what was marked, when time runs out', async () => {
    vi.useFakeTimers();
    fetchMock.mockResolvedValue(reply({ ...open, opened: false, section: { ...open.section!, index: 1, items: [] } }));
    render(<ExamRunner initial={open} onDone={vi.fn()} onLeave={vi.fn()} />);
    fireEvent.click(screen.getByLabelText('cat'));
    await act(async () => { await vi.advanceTimersByTimeAsync(8000); });
    expect(sent()).toEqual([{ url: '/api/exams/sessions/e1', body: { action: 'submit', section: 0, answers: { q1: 0 } } }]);
    expect(screen.getByText('examTrainer.startSection')).toBeTruthy();
  });

  it('can still hand in after the connection drops as time runs out', async () => {
    vi.useFakeTimers();
    fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    render(<ExamRunner initial={open} onDone={vi.fn()} onLeave={vi.fn()} />);
    fireEvent.click(screen.getByLabelText('cat'));
    await act(async () => { await vi.advanceTimersByTimeAsync(6000); });
    expect(screen.getByRole('alert').textContent).toContain('examTrainer.errors.offline');
    fetchMock.mockResolvedValue(reply({ ...open, opened: false, section: { ...open.section!, index: 1, items: [] } }));
    await act(async () => { fireEvent.click(screen.getByText('examTrainer.nextSection')); });
    expect(sent().map((s) => s.body.answers)).toEqual([{ q1: 0 }, { q1: 0 }]);
    expect(screen.getByText('examTrainer.startSection')).toBeTruthy();
  });

  it('keeps the marks over a reload', () => {
    const first = render(<ExamRunner initial={open} onDone={vi.fn()} onLeave={vi.fn()} />);
    fireEvent.click(screen.getByLabelText('sky'));
    first.unmount();
    render(<ExamRunner initial={open} onDone={vi.fn()} onLeave={vi.fn()} />);
    expect((screen.getByLabelText('sky') as HTMLInputElement).checked).toBe(true);
  });

  it('the accuracy page says no scores yet and shows no number', async () => {
    fetchMock.mockResolvedValue(reply({ reported: 0, all: null, lockedAway: null, comparison: null, needed: 100, modelVersion: 'v' }));
    render(<AccuracyView />);
    await waitFor(() => screen.getByText('examTrainer.accuracy.none'));
    expect(screen.queryByText('examTrainer.accuracy.averageError')).toBeNull();
  });
});
