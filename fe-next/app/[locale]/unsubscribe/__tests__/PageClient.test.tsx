/**
 * @vitest-environment jsdom
 */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

let params = new URLSearchParams();
const push = vi.fn();
vi.mock('next/navigation', () => ({
  useSearchParams: () => params,
  useRouter: () => ({ push }),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'he', t: (key: string) => key }),
}));
vi.mock('@/components/ui/PageLoader', () => ({ PageLoader: () => <div data-testid="loader" /> }));
vi.mock('framer-motion', () => ({ m: { div: (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} /> } }));

import UnsubscribePageClient from '../PageClient';

describe('unsubscribe page', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('shows success after the API route redirect', async () => {
    params = new URLSearchParams('success=true');
    render(<UnsubscribePageClient />);
    expect(await screen.findByText('unsubscribe.successTitle')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('unsubscribes from a token (Android app opens email links itself)', async () => {
    params = new URLSearchParams(`token=${'a'.repeat(64)}`);
    fetchMock.mockResolvedValue({ ok: true });
    render(<UnsubscribePageClient />);
    expect(await screen.findByText('unsubscribe.successTitle')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(`/api/email/unsubscribe?token=${'a'.repeat(64)}`, { method: 'POST' });
  });

  it('shows the error state when the token is not found', async () => {
    params = new URLSearchParams('token=bad');
    fetchMock.mockResolvedValue({ ok: false });
    render(<UnsubscribePageClient />);
    expect(await screen.findByText('unsubscribe.errorTitle')).toBeInTheDocument();
  });

  it('does not call a visit without a link an error', async () => {
    params = new URLSearchParams();
    render(<UnsubscribePageClient />);
    await waitFor(() => expect(screen.getByTestId('unsubscribe-manage')).toBeInTheDocument());
    expect(screen.queryByText('unsubscribe.errorTitle')).not.toBeInTheDocument();
    expect(screen.getByText('unsubscribe.manageButton')).toBeInTheDocument();
  });
});
