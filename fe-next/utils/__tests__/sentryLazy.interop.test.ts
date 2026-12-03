import { describe, expect, it, vi } from 'vitest';

const captureMessage = vi.fn();
vi.mock('@/lib/sentry/clientInit', () => ({}));
// The Node server loads the SDK's CommonJS build: everything sits under `default`.
vi.mock('@sentry/nextjs', () => ({ captureMessage: undefined, default: { captureMessage } }));

describe('loadSentry under CommonJS interop', () => {
  it('returns a module whose capture functions are callable', async () => {
    const { loadSentry } = await import('../sentryLazy');
    (await loadSentry()).captureMessage('boom');
    expect(captureMessage).toHaveBeenCalledWith('boom');
  });
});
