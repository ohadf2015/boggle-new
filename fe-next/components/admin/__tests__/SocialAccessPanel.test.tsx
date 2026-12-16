import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const fetchWithAuth = vi.hoisted(() => vi.fn());
vi.mock('@/utils/authFetch', () => ({ fetchWithAuth }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));

import { SocialAccessPanel } from '../players/SocialAccessPanel';

const ok = (body: unknown) => ({ ok: true, json: async () => body });

describe('SocialAccessPanel', () => {
  beforeEach(() => fetchWithAuth.mockReset());

  it('blocks after a confirm, with no end date by default, then offers undo', async () => {
    fetchWithAuth.mockResolvedValue(ok({ ok: true, actionId: 'a1' }));
    render(<SocialAccessPanel playerId="p1" name="Dana" blocks={[]} />);
    await userEvent.click(screen.getByTestId('social-block-start'));
    expect(fetchWithAuth).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId('social-block-confirm'));
    const [url, init] = fetchWithAuth.mock.calls[0];
    expect(url).toBe('/api/admin/reports/actions');
    expect(JSON.parse(init.body)).toEqual({ action: 'suspend', targetId: 'p1', reportIds: [], days: null });
    await screen.findByTestId('social-block-undo');
  });

  it('shows a live block and lifts it', async () => {
    fetchWithAuth.mockResolvedValue(ok({ ok: true }));
    render(<SocialAccessPanel playerId="p1" name="Dana" blocks={[{ id: 'a9', expiresAt: null }]} />);
    await userEvent.click(screen.getByTestId('social-block-undo'));
    expect(fetchWithAuth).toHaveBeenCalledWith('/api/admin/reports/actions?id=a9', { method: 'DELETE' });
    await screen.findByTestId('social-block-start');
  });

  it('keeps the state and says so when the request fails', async () => {
    fetchWithAuth.mockResolvedValue({ ok: false, status: 500 });
    render(<SocialAccessPanel playerId="p1" name="Dana" blocks={[{ id: 'a9', expiresAt: null }]} />);
    await userEvent.click(screen.getByTestId('social-block-undo'));
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.getByTestId('social-block-undo')).toBeInTheDocument();
  });

  it('does not claim the player is unblocked when the state could not be read', () => {
    render(<SocialAccessPanel playerId="p1" name="Dana" blocks={undefined} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByTestId('social-block-start')).not.toBeInTheDocument();
  });
});
