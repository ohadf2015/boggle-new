import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { QuickPlayHub } from '../QuickPlayHub';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn() } }));
vi.mock('@/components/ui/BackButton', () => ({ BackButton: () => null }));
vi.mock('@/hooks/useBackOneLevel', () => ({ useBackOneLevel: () => vi.fn() }));
vi.mock('../lightningPath', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lightningPath')>()),
  strikeHoldMs: () => 1,
}));
vi.mock('../adapters/QuickModeAdapter', () => ({
  QuickModeAdapter: ({ config }: { config: { mode: string } }) => <div data-testid="mock-round" data-mode={config.mode} />,
}));

describe('QuickPlayHub start mode deep link', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockImplementation((url: string, init?: { body?: string }) => {
      if (String(url).includes('/round')) {
        const { mode } = JSON.parse(init?.body ?? '{}');
        return Promise.resolve({ ok: true, json: async () => ({ mode, seed: 's', language: 'en', durationSec: 60, grid: [['a']], totalWords: 1, perfectScore: 1 }) });
      }
      return Promise.resolve({ ok: false, json: async () => null });
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  const roundCalls = () => fetchMock.mock.calls.filter(([u]) => String(u).includes('/round'));

  it('given startMode=blast, when the hub mounts, then a blast round starts without a wheel tap', async () => {
    const { findByTestId } = render(<QuickPlayHub startMode="blast" />);
    expect((await findByTestId('mock-round')).getAttribute('data-mode')).toBe('blast');
    expect(roundCalls()).toHaveLength(1);
  });

  it('given startMode=random, then exactly one round of some quick mode starts', async () => {
    const { findByTestId } = render(<QuickPlayHub startMode="random" />);
    expect(['classic', 'blast', 'word-hunt', 'wheel-rush']).toContain((await findByTestId('mock-round')).getAttribute('data-mode'));
    expect(roundCalls()).toHaveLength(1);
  });

  it('given no startMode, then a random round starts on its own (no picker screen)', async () => {
    const { findByTestId } = render(<QuickPlayHub />);
    expect(['classic', 'blast', 'word-hunt', 'wheel-rush']).toContain((await findByTestId('mock-round')).getAttribute('data-mode'));
    expect(roundCalls()).toHaveLength(1);
  });

  it('given a challenge link, then startMode waits for the challenge, which owns the round', async () => {
    render(<QuickPlayHub startMode="blast" challengeId="c1" />);
    await waitFor(() => expect(roundCalls()).toHaveLength(1));
    await new Promise((r) => setTimeout(r, 30));
    expect(roundCalls()).toHaveLength(1);
  });

  it('asks for a starter word only on a first uncoached round', async () => {
    localStorage.removeItem('lexiclash_quick_guest_v1');
    const { unmount } = render(<QuickPlayHub startMode="classic" />);
    await waitFor(() => expect(roundCalls()).toHaveLength(1));
    expect(JSON.parse(roundCalls()[0][1].body).firstRound).toBe(true);
    unmount();

    localStorage.setItem('lexiclash_quick_guest_v1', JSON.stringify({ history: [40] }));
    render(<QuickPlayHub startMode="classic" />);
    await waitFor(() => expect(roundCalls()).toHaveLength(2));
    expect(JSON.parse(roundCalls()[1][1].body).firstRound).toBeUndefined();
    localStorage.removeItem('lexiclash_quick_guest_v1');
  });
});
