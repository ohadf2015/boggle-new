import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QuickPlayHub } from '../QuickPlayHub';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn() } }));
vi.mock('@/components/ui/BackButton', () => ({ BackButton: () => <button /> }));
vi.mock('@/hooks/useBackOneLevel', () => ({ useBackOneLevel: () => vi.fn() }));
vi.mock('../lightningPath', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lightningPath')>();
  return { ...actual, strikeHoldMs: () => 10, STRIKE_HOLD_MS: 10, STRIKE_HOLD_REDUCED_MS: 10 };
});
vi.mock('../adapters/QuickModeAdapter', () => ({
  QuickModeAdapter: () => <div data-testid="mock-round" />,
}));
vi.mock('../QuickPlayResults', () => ({ QuickPlayResults: () => <div /> }));

function respondWith(body: unknown) {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => body })) as any);
}

describe('QuickPlayHub — round response shape', () => {
  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => undefined));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows the error state, not a board, when a 200 round has no grid, language or duration', async () => {
    respondWith({});
    render(<QuickPlayHub startMode="classic" />);
    await waitFor(() => expect(screen.queryByTestId('quick-load-error')).toBeTruthy());
    expect(screen.queryByTestId('mock-round')).toBeNull();
  });

  it('plays a well-formed round', async () => {
    respondWith({ mode: 'classic', seed: 's', language: 'en', durationSec: 60, grid: [['A']], ghosts: [] });
    render(<QuickPlayHub startMode="classic" />);
    await waitFor(() => expect(screen.queryByTestId('mock-round')).toBeTruthy());
  });
});
