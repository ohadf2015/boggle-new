import { beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const { shown, clicked, result } = vi.hoisted(() => ({ shown: vi.fn(), clicked: vi.fn(), result: vi.fn() }));
vi.mock('@/lib/education/classLinkTelemetry', () => ({ trackClassLinkShown: shown, trackClassLinkClicked: clicked, trackClassLinkResult: result }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ language: 'en', t: (k: string) => k }) }));

import { PracticeClassLinkStrip } from '../PracticeClassLinkStrip';

const t = (k: string, p?: Record<string, string | number>) => (p ? `${k}:${JSON.stringify(p)}` : k);
const fetchMock = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  vi.stubGlobal('fetch', fetchMock);
});

describe('PracticeClassLinkStrip', () => {
  it('Given a practice run, When it shows, Then it asks about the real class and counts one view from practice_run', async () => {
    render(<PracticeClassLinkStrip classroomId="c1" t={t} />);
    expect(screen.getByText('eduLiveRoom.practice.classLink.title')).toBeInTheDocument();
    await waitFor(() => expect(shown).toHaveBeenCalledWith({ classroomId: 'c1', source: 'practice_run' }));
  });

  it('Given the automatic email went today, When tapped, Then it says where it already went', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ok: true, already: true, sentTo: 'ada@school.org' }) });
    render(<PracticeClassLinkStrip classroomId="c1" t={t} />);
    fireEvent.click(screen.getByTestId('practice-class-link-send'));
    expect(await screen.findByRole('status')).toHaveTextContent('eduShell.home.sendLink.already:{"email":"ada@school.org"}');
    expect(result).toHaveBeenCalledWith({ classroomId: 'c1', source: 'practice_run', result: 'already' });
  });

  it('Given a failed send, When it fails, Then the button retries', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 502, json: async () => ({ error: 'send_failed' }) });
    render(<PracticeClassLinkStrip classroomId="c1" t={t} />);
    fireEvent.click(screen.getByTestId('practice-class-link-send'));
    expect(await screen.findByRole('alert')).toHaveTextContent('eduShell.home.sendLink.error');
    expect(screen.getByTestId('practice-class-link-send')).toHaveTextContent('eduShell.home.sendLink.retry');
  });

  it('Given the teacher hides it, When the practice opens again for that class, Then it stays hidden', () => {
    const { unmount } = render(<PracticeClassLinkStrip classroomId="c1" t={t} />);
    fireEvent.click(screen.getByTestId('practice-class-link-hide'));
    expect(screen.queryByTestId('practice-class-link')).toBeNull();
    unmount();
    render(<PracticeClassLinkStrip classroomId="c1" t={t} />);
    expect(screen.queryByTestId('practice-class-link')).toBeNull();
  });
});
