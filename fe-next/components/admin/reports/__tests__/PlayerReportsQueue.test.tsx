import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReportCase } from '@/lib/admin/reportCases';

const t = (key: string, params?: Record<string, string | number>) => (params ? `${key}|${Object.values(params).join(',')}` : key);
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t, language: 'he' }) }));
vi.mock('next/link', () => ({ default: ({ children, href, ...rest }: { children: React.ReactNode; href: string }) => <a href={href} {...rest}>{children}</a> }));
const fetchWithAuth = vi.fn();
vi.mock('@/utils/authFetch', () => ({ fetchWithAuth: (...a: unknown[]) => fetchWithAuth(...a) }));

import { PlayerReportsQueue } from '../PlayerReportsQueue';

const RUT = '11111111-1111-4111-8111-111111111111';
const EITAN = '22222222-2222-4222-8222-222222222222';
const person = (id: string, name: string, over = {}) => ({
  id, name, joinedAt: '2026-11-10T10:00:00Z', level: 4, games: 3, lastSeenAt: '2026-11-24T10:00:00Z',
  reportsMade: 0, reportsReceived: 2, distinctReporters: 1, pingsSent: 0, banned: false, actions: [], ...over,
});
const theCase = (over: Partial<ReportCase> = {}): ReportCase => ({
  key: `${RUT}|${EITAN}|harassment|pending`,
  reportIds: ['r1', 'r2'],
  status: 'pending',
  reason: 'harassment',
  targetType: 'user',
  context: 'rival_ping',
  gameCode: null,
  firstAt: '2026-12-14T17:44:59Z',
  lastAt: '2026-12-14T17:45:05Z',
  reporter: person(RUT, 'Rut', { reportsMade: 3, reportsReceived: 0, pingsSent: 6, level: 71 }),
  reported: person(EITAN, 'Eitan'),
  excerpt: null,
  between: { pingsToReporter: 0, pingsFromReporter: 1, messagesToReporter: 0, messagesFromReporter: 0, gamesTogether: 0, friendStatus: null, sameClass: false },
  timeline: [
    { kind: 'ping', at: '2026-12-14T17:44:53Z', from: 'reporter', pingId: 'beat_you' },
    { kind: 'report', at: '2026-12-14T17:44:59Z' },
  ],
  flags: { noContact: true, afterOwnPingSeconds: 6, reporterPattern: [{ name: 'Nachmi', at: '2026-12-09T20:04:40Z', seconds: 8 }] },
  ...over,
});
const ok = (body: unknown) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });

beforeEach(() => {
  fetchWithAuth.mockReset();
  fetchWithAuth.mockImplementation((url: string) => (url.startsWith('/api/admin/reports?') ? ok({ items: [theCase()], counts: { all: 2, pending: 2 } }) : ok({ ok: true, actionId: 'act-1' })));
});

describe('PlayerReportsQueue (case file)', () => {
  it('shows both players, what passed between them and why it looks mistaken', async () => {
    render(<PlayerReportsQueue />);
    const card = await screen.findByTestId('report-card');
    expect(within(card).getAllByTestId('report-person-link').map((a) => a.textContent)).toEqual(['Rut', 'Eitan']);
    expect(within(card).getByTestId('report-group-count').textContent).toBe('admin.playerReports.grouped|2');
    expect(within(card).getByTestId('report-timeline').textContent).toContain('admin.playerReports.evPing|Rut,Eitan,🏆 “rivalPings.ping.beat_you”');
    const flag = within(card).getByTestId('report-flag-no-contact').textContent ?? '';
    expect(flag).toContain('admin.playerReports.flagNoContact|Eitan,Rut');
    expect(flag).toContain('admin.playerReports.flagAfterPing|6,Rut,Eitan');
    expect(within(card).getByTestId('report-flag-pattern').textContent).toContain('Nachmi');
  });

  it('closes every report of the case in one call when there was no contact', async () => {
    render(<PlayerReportsQueue />);
    fireEvent.click(await screen.findByTestId('report-close-no-contact'));
    await waitFor(() => expect(fetchWithAuth).toHaveBeenCalledWith('/api/admin/reports', expect.objectContaining({ method: 'PATCH' })));
    const call = fetchWithAuth.mock.calls.find((c) => c[0] === '/api/admin/reports');
    expect(JSON.parse(call![1].body)).toEqual({ ids: ['r1', 'r2'], status: 'dismissed' });
  });

  it('mutes the reported player’s pings, then offers Undo', async () => {
    render(<PlayerReportsQueue />);
    fireEvent.click(await screen.findByRole('button', { name: 'admin.playerReports.actMute|Eitan' }));
    await waitFor(() => expect(fetchWithAuth).toHaveBeenCalledWith('/api/admin/reports/actions', expect.objectContaining({ method: 'POST' })));
    const call = fetchWithAuth.mock.calls.find((c) => c[0] === '/api/admin/reports/actions');
    expect(JSON.parse(call![1].body)).toEqual({ action: 'mute_pings', days: 7, targetId: EITAN, reportIds: ['r1', 'r2'] });

    fireEvent.click(await screen.findByRole('button', { name: 'admin.playerReports.undo' }));
    await waitFor(() => expect(fetchWithAuth).toHaveBeenCalledWith('/api/admin/reports/actions?id=act-1', { method: 'DELETE' }));
  });

  it('keeps the reported player away from the reporter', async () => {
    render(<PlayerReportsQueue />);
    fireEvent.click(await screen.findByRole('button', { name: 'admin.playerReports.actContactBlock|Eitan,Rut' }));
    await waitFor(() => expect(fetchWithAuth.mock.calls.some((c) => c[0] === '/api/admin/reports/actions')).toBe(true));
    const call = fetchWithAuth.mock.calls.find((c) => c[0] === '/api/admin/reports/actions');
    expect(JSON.parse(call![1].body)).toMatchObject({ action: 'contact_block', targetId: EITAN, otherId: RUT });
  });

  it('asks before a ban', async () => {
    render(<PlayerReportsQueue />);
    fireEvent.click(await screen.findByRole('button', { name: 'admin.playerReports.actMore' }));
    fireEvent.click(screen.getByRole('button', { name: 'admin.playerReports.actBan' }));
    expect(fetchWithAuth.mock.calls.some((c) => c[0] === '/api/admin/reports/actions')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'admin.playerReports.confirmBan' }));
    await waitFor(() => expect(fetchWithAuth.mock.calls.some((c) => c[0] === '/api/admin/reports/actions')).toBe(true));
  });

  it('shows an active step with its own Undo', async () => {
    fetchWithAuth.mockImplementation((url: string) =>
      url.startsWith('/api/admin/reports?')
        ? ok({ items: [theCase({ reported: person(EITAN, 'Eitan', { actions: [{ id: 'a9', type: 'mute_pings', createdAt: '2026-12-14T18:00:00Z', expiresAt: '2026-12-21T18:00:00Z', otherPlayerId: null, active: true }] }) })], counts: {} })
        : ok({ ok: true }),
    );
    render(<PlayerReportsQueue />);
    const steps = await screen.findByTestId('report-admin-steps');
    expect(steps.textContent).toContain('admin.playerReports.aMute');
    fireEvent.click(within(steps).getByRole('button', { name: 'admin.playerReports.undo' }));
    await waitFor(() => expect(fetchWithAuth).toHaveBeenCalledWith('/api/admin/reports/actions?id=a9', { method: 'DELETE' }));
  });

  it('shows the load error instead of an empty list', async () => {
    fetchWithAuth.mockImplementation(() => Promise.resolve({ ok: false, json: () => Promise.resolve({}) }));
    render(<PlayerReportsQueue />);
    expect(await screen.findByText('admin.playerReports.loadError')).toBeTruthy();
  });
});
