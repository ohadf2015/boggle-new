import { beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const { shown, clicked, result } = vi.hoisted(() => ({ shown: vi.fn(), clicked: vi.fn(), result: vi.fn() }));
vi.mock('@/lib/education/classLinkTelemetry', () => ({ trackClassLinkShown: shown, trackClassLinkClicked: clicked, trackClassLinkResult: result }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'he', t: (k: string, p?: Record<string, string>) => (p ? `${k}:${JSON.stringify(p)}` : k) }),
}));

import { SendClassLinkCard } from '../SendClassLinkCard';

const fetchMock = vi.fn();
const respond = (status: number, body: unknown) => fetchMock.mockResolvedValueOnce({ ok: status < 400, status, json: async () => body });

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('fetch', fetchMock);
});

describe('SendClassLinkCard', () => {
  it('Given a class with no students, When the card shows, Then it counts one view for that class and screen', async () => {
    render(<SendClassLinkCard classroomId="c1" source="teacher_home" />);
    expect(screen.getByRole('button', { name: /eduShell.home.sendLink.cta/ })).toBeInTheDocument();
    await waitFor(() => expect(shown).toHaveBeenCalledWith({ classroomId: 'c1', source: 'teacher_home' }));
    expect(shown).toHaveBeenCalledTimes(1);
  });

  it('Given a tap, When the email goes, Then it posts the class in the page language and says where it went', async () => {
    respond(200, { ok: true, sentTo: 'ada@school.org' });
    render(<SendClassLinkCard classroomId="c1" source="class_setup" />);
    fireEvent.click(screen.getByRole('button', { name: /cta/ }));
    expect(clicked).toHaveBeenCalledWith({ classroomId: 'c1', source: 'class_setup' });
    expect(await screen.findByRole('status')).toHaveTextContent('eduShell.home.sendLink.sent:{"email":"ada@school.org"}');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ classroomId: 'c1', locale: 'he' });
    expect(fetchMock.mock.calls[0][0]).toBe('/api/education/class-link');
    expect(result).toHaveBeenCalledWith({ classroomId: 'c1', source: 'class_setup', result: 'sent' });
    expect(screen.queryByRole('button', { name: /cta/ })).toBeNull();
  });

  it('Given it already went today, When tapped, Then it points to the inbox instead of sending again', async () => {
    respond(200, { ok: true, already: true, sentTo: 'ada@school.org' });
    render(<SendClassLinkCard classroomId="c1" source="teacher_home" />);
    fireEvent.click(screen.getByRole('button', { name: /cta/ }));
    expect(await screen.findByRole('status')).toHaveTextContent('sendLink.already');
    expect(result).toHaveBeenCalledWith({ classroomId: 'c1', source: 'teacher_home', result: 'already' });
  });

  it('Given the send fails, When tapped, Then it says so and a retry sends again', async () => {
    respond(502, { error: 'send_failed' });
    respond(200, { ok: true, sentTo: 'ada@school.org' });
    render(<SendClassLinkCard classroomId="c1" source="teacher_home" />);
    fireEvent.click(screen.getByRole('button', { name: /cta/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('sendLink.error');
    expect(result).toHaveBeenCalledWith({ classroomId: 'c1', source: 'teacher_home', result: 'failed' });
    fireEvent.click(screen.getByRole('button', { name: /sendLink.retry/ }));
    expect(await screen.findByRole('status')).toHaveTextContent('sendLink.sent');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
