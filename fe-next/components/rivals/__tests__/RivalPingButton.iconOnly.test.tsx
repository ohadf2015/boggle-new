import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const t = (key: string, params?: Record<string, string | number>) =>
  params ? `${key}|${Object.values(params).join(',')}` : key;
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t, language: 'en' }) }));
const auth = vi.hoisted(() => ({ value: { user: { id: 'me' }, loading: false, isAuthenticated: true } as Record<string, unknown> }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth.value }));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn() } }));
vi.mock('@/lib/rivals/pingClient', async (orig) => ({
  ...(await orig<typeof import('@/lib/rivals/pingClient')>()),
  sendRivalPing: vi.fn(async () => ({ ok: true })),
  reportRival: vi.fn(async () => true),
}));
vi.mock('@/utils/friends', () => ({ blockUser: vi.fn(async () => ({ success: true })) }));
vi.mock('next/dynamic', () => ({ default: () => (p: { isOpen: boolean }) => (p.isOpen ? <div data-testid="auth-modal" /> : null) }));

import { RivalPingButton } from '../RivalPingButton';
import { sendRivalPing, reportRival } from '@/lib/rivals/pingClient';
import { blockUser } from '@/utils/friends';

const props = { targetUserId: 'them', targetName: 'Noam', context: 'single' as const, iconOnly: true };

beforeEach(() => {
  vi.clearAllMocks();
  auth.value = { user: { id: 'me' }, loading: false, isAuthenticated: true };
});

describe('RivalPingButton iconOnly (league rival rows)', () => {
  it('renders one icon and no separate ... menu button', () => {
    render(<RivalPingButton {...props} />);
    expect(screen.getByTestId('rival-ping-icon')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'rivalPings.more' })).toBeNull();
    expect(screen.queryByText('rivalPings.button')).toBeNull();
  });

  it('opens the ping choices with Block and Report in the same sheet', () => {
    render(<RivalPingButton {...props} />);
    fireEvent.click(screen.getByTestId('rival-ping-icon'));
    const sheet = screen.getByTestId('rival-ping-sheet');
    expect(sheet).toContainElement(screen.getByTestId('rival-ping-icon-block'));
    expect(sheet).toContainElement(screen.getByTestId('rival-ping-icon-report'));
  });

  it('blocks from the icon sheet', async () => {
    render(<RivalPingButton {...props} />);
    fireEvent.click(screen.getByTestId('rival-ping-icon'));
    fireEvent.click(screen.getByTestId('rival-ping-icon-block'));
    await waitFor(() => expect(blockUser).toHaveBeenCalledWith('them'));
  });

  it('reports from the icon sheet after asking what happened', async () => {
    render(<RivalPingButton {...props} />);
    fireEvent.click(screen.getByTestId('rival-ping-icon'));
    fireEvent.click(screen.getByTestId('rival-ping-icon-report'));
    expect(screen.queryByTestId('rival-ping-sheet')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'rivalPings.reportSheet.spam' }));
    await waitFor(() => expect(reportRival).toHaveBeenCalledWith('them', 'spam'));
  });

  it('still offers Block and Report after a ping was sent', async () => {
    render(<RivalPingButton {...props} />);
    fireEvent.click(screen.getByTestId('rival-ping-icon'));
    fireEvent.click(screen.getAllByRole('button').find((b) => b.textContent?.includes('rivalPings.ping'))!);
    await waitFor(() => expect(sendRivalPing).toHaveBeenCalled());
    fireEvent.click(screen.getByTestId('rival-ping-icon'));
    expect(screen.getByTestId('rival-ping-icon-block')).toBeTruthy();
    expect(screen.getByTestId('rival-ping-icon-report')).toBeTruthy();
  });

  it('guests get the ping choices but no Block or Report, as before', () => {
    auth.value = { user: null, loading: false, isAuthenticated: false };
    render(<RivalPingButton {...props} />);
    fireEvent.click(screen.getByTestId('rival-ping-icon'));
    expect(screen.getByTestId('rival-ping-sheet')).toBeTruthy();
    expect(screen.queryByTestId('rival-ping-icon-block')).toBeNull();
  });
});
